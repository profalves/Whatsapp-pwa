# WhatsApp PWA

WhatsApp PWA is a small installable web app for starting a WhatsApp chat from a phone number. You pick a country code, type the number, and optionally write a message. The app opens [WhatsApp’s click-to-chat link](https://faq.whatsapp.com/5913398998672934) (`https://wa.me/...`) with that text filled in. You confirm the send inside WhatsApp.

It does not use the WhatsApp Business API, and it does not send messages on its own. It is not affiliated with WhatsApp or Meta.

The interface is in Portuguese. This document is in English.

## Usage

1. Open the app in a browser.
2. Choose a country code. Brazil (`+55`) is the default. Brazilian numbers are formatted as you type and must have 10 or 11 digits. Other countries need at least 7 digits.
3. Enter the phone number without the country code.
4. Add a message if you want one. The message is optional and can be up to 1,000 characters.
5. Choose **Enviar via WhatsApp**.

The app builds a link such as:

```text
https://wa.me/5511999998888?text=Hello
```

WhatsApp, or WhatsApp Web, opens in a new tab with the chat ready. The fields clear after the redirect. An empty or invalid number shows an error and does not open WhatsApp.

## Install on a phone

The app is a Progressive Web App. Chrome and Samsung Internet can add it to the Android home screen when the site is served over HTTPS.

On the phone, open the deployed site in Chrome or Samsung Internet and use **Install app** or **Add to Home screen**. The installed icon opens the app in a standalone window.

`http://localhost` is secure only on that same computer. A phone cannot install the app from another machine’s `localhost`, and a plain `http://` address on a local network is not a secure origin, so the service worker and the install action stay unavailable there. Publish the production build over HTTPS when you want the home-screen icon.

The manifest and icons live in `public/`. Android uses the 192 px and 512 px PNGs, including the maskable icons that One UI crops into the launcher shape.

## Requirements

- Node.js 20 or newer
- pnpm 10.15.1, the version pinned in `package.json` (`packageManager`)

Enable Corepack, which ships with Node.js, and it will use that pnpm version:

```bash
corepack enable
corepack prepare pnpm@10.15.1 --activate
```

Yarn and npm are not the package managers for this repo. The `packageManager` field makes Yarn refuse to run the scripts.

## Development

```bash
git clone https://github.com/profalves/Whatsapp-pwa.git
cd Whatsapp-pwa
pnpm install
pnpm dev
```

Vite serves the app at [http://127.0.0.1:5173/](http://127.0.0.1:5173/).

If install fails because your npm config points at a private registry, install from the public registry:

```bash
pnpm install --registry https://registry.npmjs.org/
```

Other scripts:

| Script | Purpose |
| --- | --- |
| `pnpm dev` | Start the Vite dev server |
| `pnpm build` | Build the static app into `dist/` |
| `pnpm preview` | Serve the production build locally |
| `pnpm lint` | Run ESLint |

The production build is a static site. Host `dist/` on any static host that serves `/manifest.json`, `/sw.js`, and the PNG icons from the site root. The service worker registers at `/sw.js` and caches the app shell for a later offline open. Sending a message still needs a network connection so WhatsApp can open.

## Contributing

1. Fork [profalves/Whatsapp-pwa](https://github.com/profalves/Whatsapp-pwa).
2. Clone your fork and enter the project directory.

   ```bash
   git clone https://github.com/<your-user>/Whatsapp-pwa.git
   cd Whatsapp-pwa
   ```

3. Add the original repository as `upstream` so you can update your fork later.

   ```bash
   git remote add upstream https://github.com/profalves/Whatsapp-pwa.git
   git fetch upstream
   ```

4. Create a branch from the latest `main`.

   ```bash
   git checkout main
   git pull upstream main
   git checkout -b your-change-name
   ```

5. Install dependencies and make the change. Run `pnpm lint` before you push. For UI changes, check the flow in the browser with `pnpm dev`.
6. Commit and push the branch to your fork.

   ```bash
   git push -u origin your-change-name
   ```

7. Open a pull request against `main` on [profalves/Whatsapp-pwa](https://github.com/profalves/Whatsapp-pwa/compare). In the description, say what changed and how you tested it.

Keep pull requests focused on one change. The repository does not include a license file yet; open an issue or mention that in the pull request if your contribution depends on one.

## Project layout

```text
index.html                 App shell, manifest link, service worker registration
public/manifest.json       PWA name, icons, display mode
public/sw.js               Service worker
public/icon-*.png          Home-screen icons
src/App.tsx                Page layout
src/components/AddNumberForm.tsx
                           Country code, number, message, and wa.me link
```

## Stack

React 19, TypeScript, Vite 6, and Tailwind CSS 4. UI primitives come from Radix. Feedback toasts come from Sonner.
