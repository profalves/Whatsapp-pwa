import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { MessageCircle } from 'lucide-react'
import { Toaster } from 'sonner'
import AddNumberForm from './components/AddNumberForm'
import './App.css'

function App() {
  return (
    <div className="min-h-screen bg-whatsapp-bg">
      <div className="container mx-auto px-4 py-8 max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <MessageCircle className="w-12 h-12 text-whatsapp-green mr-2" />
            <h1 className="text-2xl font-bold text-whatsapp-dark">WhatsApp PWA</h1>
          </div>
          <p className="text-gray-600">Envie uma mensagem para um número</p>
        </div>

        <Card className="border-whatsapp-green/20">
          <CardHeader>
            <CardTitle className="text-whatsapp-dark">Adicionar Número</CardTitle>
            <CardDescription>
              Digite um número de telefone para enviar uma mensagem via WhatsApp
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AddNumberForm />
          </CardContent>
        </Card>
      </div>
      <Toaster position="top-center" richColors />
    </div>
  )
}

export default App
