import { useState, useEffect } from 'react'
import { LoginForm } from '@/components/auth/LoginForm'
import { SignupForm } from '@/components/auth/SignupForm'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function Auth() {
  const { user } = useAuth()
  const navigate = useNavigate()

  // 🔁 Redirection automatique si l'utilisateur est déjà connecté
  useEffect(() => {
    console.log('Auth page - user state:', user)
    if (user) {
      console.log('User is logged in, redirecting...')
      // ✅ Redirection selon le rôle
      if (user.role === 'agent') {
        navigate('/agent/interventions', { replace: true })
      } else {
        navigate('/tickets', { replace: true })
      }
    }
  }, [user, navigate])

  // Si l'utilisateur est connecté, ne pas afficher la page d'auth
  if (user) {
    return null
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <div className="w-full max-w-md">
        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Connexion</TabsTrigger>
            <TabsTrigger value="signup">Inscription</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="mt-6">
            <LoginForm />
          </TabsContent>

          <TabsContent value="signup" className="mt-6">
            <SignupForm />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
