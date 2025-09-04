import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MessageCircle, Clock, Phone } from 'lucide-react'
import { Toaster } from 'sonner'
import AddNumberForm from './components/AddNumberForm'
import ScheduleMessageForm from './components/ScheduleMessageForm'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState('add-number')

  return (
    <div className="min-h-screen bg-whatsapp-bg">
      <div className="container mx-auto px-4 py-8 max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <MessageCircle className="w-12 h-12 text-whatsapp-green mr-2" />
            <h1 className="text-2xl font-bold text-whatsapp-dark">WhatsApp PWA</h1>
          </div>
          <p className="text-gray-600">Envie mensagens e agende contatos</p>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="add-number" className="flex items-center gap-2">
              <Phone className="w-4 h-4" />
              Adicionar Número
            </TabsTrigger>
            <TabsTrigger value="schedule" className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Agendar Mensagem
            </TabsTrigger>
          </TabsList>

          <TabsContent value="add-number">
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
          </TabsContent>

          <TabsContent value="schedule">
            <Card className="border-whatsapp-green/20">
              <CardHeader>
                <CardTitle className="text-whatsapp-dark">Agendar Mensagem</CardTitle>
                <CardDescription>
                  Escreva uma mensagem e agende o envio para um contato
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScheduleMessageForm />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      <Toaster position="top-center" richColors />
    </div>
  )
}

export default App
