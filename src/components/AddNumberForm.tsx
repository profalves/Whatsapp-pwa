import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MessageCircle, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'

interface CountryCode {
  code: string
  country: string
  flag: string
}

const countryCodes: CountryCode[] = [
  { code: '+55', country: 'Brasil', flag: '🇧🇷' },
  { code: '+1', country: 'Estados Unidos', flag: '🇺🇸' },
  { code: '+44', country: 'Reino Unido', flag: '🇬🇧' },
  { code: '+49', country: 'Alemanha', flag: '🇩🇪' },
  { code: '+33', country: 'França', flag: '🇫🇷' },
  { code: '+34', country: 'Espanha', flag: '🇪🇸' },
  { code: '+39', country: 'Itália', flag: '🇮🇹' },
  { code: '+351', country: 'Portugal', flag: '🇵🇹' },
  { code: '+54', country: 'Argentina', flag: '🇦🇷' },
  { code: '+52', country: 'México', flag: '🇲🇽' }
]

const AddNumberForm: React.FC = () => {
  const [countryCode, setCountryCode] = useState('+55')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [message, setMessage] = useState('')

  const formatPhoneNumber = (value: string) => {
    // Remove todos os caracteres não numéricos
    const numbers = value.replace(/\D/g, '')
    
    // Aplica formatação brasileira se for +55
    if (countryCode === '+55') {
      if (numbers.length <= 2) return numbers
      if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`
      if (numbers.length <= 11) return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`
    }
    
    return numbers
  }

  const validatePhoneNumber = (number: string): boolean => {
    const cleanNumber = number.replace(/\D/g, '')
    
    if (countryCode === '+55') {
      // Validação para números brasileiros (10 ou 11 dígitos)
      return cleanNumber.length === 10 || cleanNumber.length === 11
    }
    
    // Validação básica para outros países (mínimo 7 dígitos)
    return cleanNumber.length >= 7
  }

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value)
    setPhoneNumber(formatted)
  }

  const handleSendMessage = () => {
    if (!phoneNumber.trim()) {
      toast.error('Por favor, digite um número de telefone')
      return
    }

    if (!validatePhoneNumber(phoneNumber)) {
      toast.error('Número de telefone inválido')
      return
    }

    const cleanNumber = phoneNumber.replace(/\D/g, '')
    const fullNumber = `${countryCode}${cleanNumber}`
    
    // Codifica a mensagem para URL
    const encodedMessage = message ? encodeURIComponent(message) : ''
    
    // Gera o link do WhatsApp
    const whatsappUrl = `https://wa.me/${fullNumber.replace('+', '')}${encodedMessage ? `?text=${encodedMessage}` : ''}`
    
    // Abre o WhatsApp
    window.open(whatsappUrl, '_blank')
    
    toast.success('Redirecionando para o WhatsApp...')
    
    // Limpa os campos após o envio
    setPhoneNumber('')
    setMessage('')
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="country-code">Código do País</Label>
        <Select value={countryCode} onValueChange={setCountryCode}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {countryCodes.map((country) => (
              <SelectItem key={country.code} value={country.code}>
                <span className="flex items-center gap-2">
                  <span>{country.flag}</span>
                  <span>{country.code}</span>
                  <span className="text-sm text-gray-500">{country.country}</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone-number">Número de Telefone</Label>
        <Input
          id="phone-number"
          type="tel"
          placeholder={countryCode === '+55' ? '(11) 99999-9999' : 'Digite o número'}
          value={phoneNumber}
          onChange={handlePhoneNumberChange}
          className="text-lg"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">Mensagem (Opcional)</Label>
        <textarea
          id="message"
          placeholder="Digite sua mensagem aqui..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full min-h-[100px] p-3 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-whatsapp-green focus:border-transparent"
          maxLength={1000}
        />
        <div className="text-sm text-gray-500 text-right">
          {message.length}/1000 caracteres
        </div>
      </div>

      <Button
        onClick={handleSendMessage}
        className="w-full bg-whatsapp-green hover:bg-whatsapp-dark-green text-white font-medium py-3 text-lg"
        size="lg"
      >
        <MessageCircle className="w-5 h-5 mr-2" />
        Enviar via WhatsApp
        <ExternalLink className="w-4 h-4 ml-2" />
      </Button>
    </div>
  )
}

export default AddNumberForm

