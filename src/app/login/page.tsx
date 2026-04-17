'use client'

import { useState } from 'react'
import { login, signup } from './actions'
import { TableProperties } from 'lucide-react'

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    setErrorMsg(null)
    
    // Convert logic to safely capture formdata natively and send it to server actions
    const formData = new FormData(e.currentTarget)
    try {
      const response = isLogin ? await login(formData) : await signup(formData)
      if (response?.error) {
         setErrorMsg(response.error)
      }
    } catch(err) {
      setErrorMsg("Ocorreu um erro no servidor.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="flex justify-center">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30">
               <TableProperties className="text-white w-8 h-8" />
            </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-foreground">
          DataTalk IA
        </h2>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Faça login para interagir com suas planilhas de forma segura
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="bg-card py-8 px-4 shadow-xl sm:rounded-2xl border border-border/50 sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {errorMsg && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-sm p-3 rounded-xl mb-4">
                    {errorMsg}
                </div>
            )}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-foreground">
                Email
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="block w-full appearance-none rounded-xl border border-input bg-background px-3 py-2 text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground">
                Senha
              </label>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="block w-full appearance-none rounded-xl border border-input bg-background px-3 py-2 text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary sm:text-sm"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full justify-center rounded-xl bg-primary py-2.5 px-4 text-sm font-medium text-primary-foreground shadow-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background disabled:opacity-70 transition-all font-semibold"
              >
                {isLoading ? "Aguarde..." : (isLogin ? "Acessar Conta" : "Cadastrar Conta")}
              </button>
            </div>
            
            <div className="text-center mt-4">
                <p className="text-sm text-muted-foreground">
                    {isLogin ? "Não possui conta? " : "Já possui conta? "}
                    <button 
                        type="button" 
                        onClick={() => setIsLogin(!isLogin)} 
                        className="text-primary hover:underline font-medium"
                    >
                        {isLogin ? "Cadastre-se" : "Faça Login"}
                    </button>
                </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
