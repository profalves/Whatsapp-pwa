import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const CACHE_NAME = "whatsapp-pwa-v2";

function createCache() {
  const cache = {
    add: vi.fn(async (url) => {
      if (url === "/icon-512.png") {
        throw new Error("network");
      }
    }),
    put: vi.fn(async () => undefined),
  };
  const stored = new Map();
  const caches = {
    open: vi.fn(async () => cache),
    keys: vi.fn(async () => [CACHE_NAME, "old-cache"]),
    delete: vi.fn(async () => true),
    match: vi.fn(async (request) => {
      const key = typeof request === "string" ? request : request.url;
      return stored.get(key);
    }),
  };

  return { cache, caches, stored };
}

async function dispatch(handler, event) {
  let responsePromise;
  const pending = [];
  handler({
    ...event,
    waitUntil(promise) {
      pending.push(promise);
    },
    respondWith(promise) {
      responsePromise = promise;
      pending.push(promise);
    },
  });
  await Promise.all(pending);
  await Promise.resolve();
  await Promise.resolve();
  return responsePromise;
}

describe("service worker", () => {
  let handlers;
  let cache;
  let caches;
  let stored;
  let fetchMock;

  beforeEach(async () => {
    vi.resetModules();
    ({ cache, caches, stored } = createCache());
    fetchMock = vi.fn();
    handlers = new Map();
    vi.spyOn(window, "addEventListener").mockImplementation((type, handler) => {
      handlers.set(type, handler);
    });
    window.skipWaiting = vi.fn(async () => undefined);
    window.clients = { claim: vi.fn(async () => undefined) };
    vi.stubGlobal("caches", caches);
    vi.stubGlobal("fetch", fetchMock);
    await import("../public/sw.js");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("installs the shell even when one asset fails and then activates", async () => {
    await dispatch(handlers.get("install"), {});
    await dispatch(handlers.get("activate"), {});

    expect(cache.add).toHaveBeenCalledWith("/");
    expect(cache.add).toHaveBeenCalledWith("/icon-512.png");
    expect(window.skipWaiting).toHaveBeenCalled();
    expect(caches.delete).toHaveBeenCalledTimes(1);
    expect(caches.delete).toHaveBeenCalledWith("old-cache");
    expect(window.clients.claim).toHaveBeenCalled();
  });

  it("ignores requests that the worker should not handle", async () => {
    const origin = window.location.origin;

    await dispatch(handlers.get("fetch"), {
      request: new Request(`${origin}/send`, { method: "POST" }),
    });
    await dispatch(handlers.get("fetch"), {
      request: new Request("https://other.test/icon.png"),
    });
    await dispatch(handlers.get("fetch"), {
      request: new Request(`${origin}/@vite/client`),
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("stores a successful basic response", async () => {
    const response = {
      status: 200,
      type: "basic",
      clone() {
        return { cloned: true };
      },
    };
    fetchMock.mockResolvedValueOnce(response);

    await dispatch(handlers.get("fetch"), {
      request: new Request(`${window.location.origin}/manifest.json`),
    });

    expect(cache.put).toHaveBeenCalledWith(expect.any(Request), {
      cloned: true,
    });
  });

  it("does not store responses that are missing, failed, or opaque", async () => {
    const origin = window.location.origin;
    fetchMock.mockResolvedValueOnce(undefined);
    await dispatch(handlers.get("fetch"), {
      request: new Request(`${origin}/missing`),
    });

    fetchMock.mockResolvedValueOnce({
      status: 404,
      type: "basic",
      clone() {
        return this;
      },
    });
    await dispatch(handlers.get("fetch"), {
      request: new Request(`${origin}/missing-page`),
    });

    fetchMock.mockResolvedValueOnce({
      status: 200,
      type: "opaque",
      clone() {
        return this;
      },
    });
    await dispatch(handlers.get("fetch"), {
      request: new Request(`${origin}/opaque`),
    });

    expect(cache.put).not.toHaveBeenCalled();
  });

  it("returns a cached response when the network fails", async () => {
    const cached = { ok: true };
    const url = `${window.location.origin}/manifest.json`;
    stored.set(url, cached);
    fetchMock.mockRejectedValueOnce(new Error("offline"));

    await expect(
      dispatch(handlers.get("fetch"), {
        request: { method: "GET", url, mode: "cors" },
      })
    ).resolves.toBe(cached);
  });

  it("falls back to the app shell for a navigation and otherwise reports offline", async () => {
    const origin = window.location.origin;
    const shell = { url: "/" };
    stored.set("/", shell);
    fetchMock.mockRejectedValueOnce(new Error("offline"));

    await expect(
      dispatch(handlers.get("fetch"), {
        request: {
          method: "GET",
          url: `${origin}/agenda`,
          mode: "navigate",
        },
      })
    ).resolves.toBe(shell);

    stored.clear();
    fetchMock.mockRejectedValueOnce(new Error("offline"));
    const navigationResponse = await dispatch(handlers.get("fetch"), {
      request: {
        method: "GET",
        url: `${origin}/agenda`,
        mode: "navigate",
      },
    });
    expect(navigationResponse.status).toBe(503);
    await expect(navigationResponse.text()).resolves.toBe("No connection");

    fetchMock.mockRejectedValueOnce(new Error("offline"));
    const assetResponse = await dispatch(handlers.get("fetch"), {
      request: {
        method: "GET",
        url: `${origin}/icon-192.png`,
        mode: "cors",
      },
    });
    expect(assetResponse.status).toBe(503);
  });
});
