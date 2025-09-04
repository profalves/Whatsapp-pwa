import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Clock,
  Plus,
  Trash2,
  MessageCircle,
  Calendar,
  User,
} from "lucide-react";
import { toast } from "sonner";

interface Contact {
  id: string;
  name: string;
  phone: string;
}

interface ScheduledMessage {
  id: string;
  contactId: string;
  contactName: string;
  contactPhone: string;
  message: string;
  scheduledDate: string;
  scheduledTime: string;
  status: "pending" | "sent" | "cancelled";
  createdAt: string;
}

const ScheduleMessageForm: React.FC = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [scheduledMessages, setScheduledMessages] = useState<
    ScheduledMessage[]
  >([]);
  const [selectedContactId, setSelectedContactId] = useState("");
  const [message, setMessage] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContactName, setNewContactName] = useState("");
  const [newContactPhone, setNewContactPhone] = useState("");

  // Carrega dados do localStorage
  useEffect(() => {
    const savedContacts = localStorage.getItem("whatsapp-pwa-contacts");
    const savedMessages = localStorage.getItem(
      "whatsapp-pwa-scheduled-messages"
    );

    if (savedContacts) {
      setContacts(JSON.parse(savedContacts));
    }

    if (savedMessages) {
      setScheduledMessages(JSON.parse(savedMessages));
    }
  }, []);

  // Salva contatos no localStorage
  useEffect(() => {
    localStorage.setItem("whatsapp-pwa-contacts", JSON.stringify(contacts));
  }, [contacts]);

  // Salva mensagens agendadas no localStorage
  useEffect(() => {
    localStorage.setItem(
      "whatsapp-pwa-scheduled-messages",
      JSON.stringify(scheduledMessages)
    );
  }, [scheduledMessages]);

  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 7)
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    if (numbers.length <= 11)
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(
        7
      )}`;
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(
      7,
      11
    )}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setNewContactPhone(formatted);
  };

  const addContact = () => {
    if (!newContactName.trim() || !newContactPhone.trim()) {
      toast.error("Por favor, preencha nome e telefone");
      return;
    }

    const cleanPhone = newContactPhone.replace(/\D/g, "");
    if (cleanPhone.length < 10 || cleanPhone.length > 11) {
      toast.error("Número de telefone inválido");
      return;
    }

    const newContact: Contact = {
      id: Date.now().toString(),
      name: newContactName.trim(),
      phone: newContactPhone,
    };

    setContacts((prev) => [...prev, newContact]);
    setNewContactName("");
    setNewContactPhone("");
    setShowAddContact(false);
    toast.success("Contato adicionado com sucesso!");
  };

  const removeContact = (contactId: string) => {
    setContacts((prev) => prev.filter((contact) => contact.id !== contactId));
    // Remove mensagens agendadas para este contato
    setScheduledMessages((prev) =>
      prev.filter((msg) => msg.contactId !== contactId)
    );
    toast.success("Contato removido com sucesso!");
  };

  const scheduleMessage = () => {
    if (!selectedContactId) {
      toast.error("Por favor, selecione um contato");
      return;
    }

    if (!message.trim()) {
      toast.error("Por favor, digite uma mensagem");
      return;
    }

    if (!scheduledDate || !scheduledTime) {
      toast.error("Por favor, selecione data e horário");
      return;
    }

    const selectedContact = contacts.find((c) => c.id === selectedContactId);
    if (!selectedContact) {
      toast.error("Contato não encontrado");
      return;
    }

    // Verifica se a data/hora é no futuro
    const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
    const now = new Date();

    if (scheduledDateTime <= now) {
      toast.error("A data e horário devem ser no futuro");
      return;
    }

    const newScheduledMessage: ScheduledMessage = {
      id: Date.now().toString(),
      contactId: selectedContactId,
      contactName: selectedContact.name,
      contactPhone: selectedContact.phone,
      message: message.trim(),
      scheduledDate,
      scheduledTime,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    setScheduledMessages((prev) => [...prev, newScheduledMessage]);

    // Limpa o formulário
    setSelectedContactId("");
    setMessage("");
    setScheduledDate("");
    setScheduledTime("");

    toast.success("Mensagem agendada com sucesso!");
  };

  const cancelScheduledMessage = (messageId: string) => {
    setScheduledMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId ? { ...msg, status: "cancelled" as const } : msg
      )
    );
    toast.success("Mensagem cancelada");
  };

  const sendScheduledMessage = (messageId: string) => {
    const message = scheduledMessages.find((msg) => msg.id === messageId);
    if (!message) return;

    const cleanPhone = message.contactPhone.replace(/\D/g, "");
    const whatsappUrl = `https://wa.me/55${cleanPhone}?text=${encodeURIComponent(
      message.message
    )}`;

    window.open(whatsappUrl, "_blank");

    setScheduledMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId ? { ...msg, status: "sent" as const } : msg
      )
    );

    toast.success("Mensagem enviada!");
  };

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  };

  const getCurrentTime = () => {
    const now = new Date();
    return now.toTimeString().slice(0, 5);
  };

  const pendingMessages = scheduledMessages.filter(
    (msg) => msg.status === "pending"
  );

  return (
    <div className="space-y-6">
      {/* Mensagens Agendadas */}
      {pendingMessages.length > 0 && (
        <Card className={undefined}>
          <CardHeader className={undefined}>
            <CardTitle className="text-lg">Mensagens Agendadas</CardTitle>
            <CardDescription className={undefined}>
              {pendingMessages.length} mensagem(ns) pendente(s)
            </CardDescription>
          </CardHeader>
          <CardContent className={undefined}>
            <div className="space-y-3">
              {pendingMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="p-4 border border-gray-200 rounded-lg"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="font-medium">{msg.contactName}</div>
                      <div className="text-sm text-gray-600">
                        {msg.contactPhone}
                      </div>
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(
                        `${msg.scheduledDate}T${msg.scheduledTime}`
                      ).toLocaleString("pt-BR")}
                    </div>
                  </div>
                  <div className="text-sm bg-gray-50 p-2 rounded mb-3">
                    {msg.message}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => sendScheduledMessage(msg.id)}
                      size="sm"
                      className="bg-whatsapp-green hover:bg-whatsapp-dark-green"
                      variant={undefined}
                    >
                      <MessageCircle className="w-4 h-4 mr-1" />
                      Enviar Agora
                    </Button>
                    <Button
                      onClick={() => cancelScheduledMessage(msg.id)}
                      size="sm"
                      variant="outline"
                      className="text-red-500 border-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Cancelar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Agendar Mensagem */}
      <Card className={undefined}>
        <CardHeader className={undefined}>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Clock className="w-5 h-5" />
            Agendar Mensagem
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="contact-select" className={undefined}>
              Selecionar Contato
            </Label>
            <Select
              value={selectedContactId}
              onValueChange={setSelectedContactId}
            >
              <SelectTrigger className={undefined}>
                <SelectValue placeholder="Escolha um contato" />
              </SelectTrigger>
              <SelectContent className={undefined}>
                {contacts.map((contact) => (
                  <SelectItem
                    key={contact.id}
                    value={contact.id}
                    className={undefined}
                  >
                    <div className="flex flex-col">
                      <span>{contact.name}</span>
                      <span className="text-sm text-gray-500">
                        {contact.phone}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="message-text" className={undefined}>
              Mensagem
            </Label>
            <textarea
              id="message-text"
              placeholder="Digite sua mensagem..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full min-h-[100px] p-3 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-whatsapp-green focus:border-transparent"
              maxLength={1000}
            />
            <div className="text-sm text-gray-500 text-right">
              {message.length}/1000 caracteres
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="schedule-date" className={undefined}>
                Data
              </Label>
              <Input
                id="schedule-date"
                type="date"
                value={scheduledDate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setScheduledDate(e.target.value)
                }
                min={getTodayDate()}
                className={undefined}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="schedule-time" className={undefined}>
                Horário
              </Label>
              <Input
                id="schedule-time"
                type="time"
                value={scheduledTime}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setScheduledTime(e.target.value)
                }
                className={undefined}
              />
            </div>
          </div>

          <Button
            onClick={scheduleMessage}
            className="w-full bg-whatsapp-green hover:bg-whatsapp-dark-green text-white"
            disabled={contacts.length === 0}
            variant={undefined}
            size={undefined}
          >
            <Calendar className="w-4 h-4 mr-2" />
            Agendar Mensagem
          </Button>
        </CardContent>
      </Card>

      {/* Adicionar Contato */}
      <Card className={undefined}>
        <CardHeader className={undefined}>
          <CardTitle className="flex items-center gap-2 text-lg">
            <User className="w-5 h-5" />
            Gerenciar Contatos
          </CardTitle>
        </CardHeader>
        <CardContent className={undefined}>
          {!showAddContact ? (
            <Button
              onClick={() => setShowAddContact(true)}
              variant="outline"
              className="w-full border-whatsapp-green text-whatsapp-green hover:bg-whatsapp-green hover:text-white"
              size={undefined}
            >
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Novo Contato
            </Button>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="contact-name" className={undefined}>
                  Nome do Contato
                </Label>
                <Input
                  id="contact-name"
                  placeholder="Digite o nome"
                  value={newContactName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setNewContactName(e.target.value)
                  }
                  className={undefined}
                  type={undefined}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-phone" className={undefined}>
                  Telefone
                </Label>
                <Input
                  id="contact-phone"
                  placeholder="(11) 99999-9999"
                  value={newContactPhone}
                  onChange={handlePhoneChange}
                  className={undefined}
                  type={undefined}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={addContact}
                  className="bg-whatsapp-green hover:bg-whatsapp-dark-green"
                  variant={undefined}
                  size={undefined}
                >
                  Adicionar
                </Button>
                <Button
                  onClick={() => {
                    setShowAddContact(false);
                    setNewContactName("");
                    setNewContactPhone("");
                  }}
                  variant="outline"
                  className={undefined}
                  size={undefined}
                >
                  Cancelar
                </Button>
              </div>
            </div>
          )}

          {contacts.length > 0 && (
            <div className="mt-4 space-y-2">
              <h4 className="font-medium text-sm text-gray-700">
                Contatos Salvos:
              </h4>
              {contacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center justify-between p-2 bg-gray-50 rounded"
                >
                  <div>
                    <div className="font-medium">{contact.name}</div>
                    <div className="text-sm text-gray-600">{contact.phone}</div>
                  </div>
                  <Button
                    onClick={() => removeContact(contact.id)}
                    variant="ghost"
                    size="sm"
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ScheduleMessageForm;
