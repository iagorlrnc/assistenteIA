"use client"

import React, { useEffect, useRef, useState } from "react"
import { useChat } from "@ai-sdk/react"
import { Bot, User, Send, Trash2 } from "lucide-react"

interface ChatProps {
  sheetContext: string | null
  onClearContext?: () => void
}

export default function Chat({ sheetContext, onClearContext }: ChatProps) {
  const { messages, sendMessage, status, error, setMessages } = useChat()

  const [input, setInput] = useState("")
  const isLoading = status === "submitted" || status === "streaming"

  const getMessageText = (message: {
    content?: unknown
    parts?: Array<{ type?: string; text?: string }>
  }) => {
    if (
      typeof message.content === "string" &&
      message.content.trim().length > 0
    ) {
      return message.content
    }

    if (!Array.isArray(message.parts)) return ""

    return message.parts
      .filter((part) => part.type === "text" || part.type === "reasoning")
      .map((part) => part.text ?? "")
      .join("\n")
      .trim()
  }

  const handleSubmit = async (event?: { preventDefault?: () => void }) => {
    event?.preventDefault?.()

    const text = input.trim()
    if (!text || !sheetContext || isLoading) return

    await sendMessage({ text }, { body: { sheetContext } })
    setInput("")
  }

  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleClearChat = () => {
    setMessages([])
    if (onClearContext) {
      onClearContext()
    }
  }

  return (
    <div className="flex flex-col h-full bg-card border border-border rounded-xl overflow-hidden shadow-sm">
      <div className="flex bg-card items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-card-foreground">
            Analista de Dados IA
          </h2>
        </div>
        <button
          onClick={handleClearChat}
          className="text-muted-foreground hover:text-red-500 transition-colors p-1"
          title="Limpar conversa"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center opacity-70">
            <Bot className="w-12 h-12 mb-3 text-muted-foreground" />
            <p className="text-muted-foreground max-w-sm">
              {sheetContext
                ? "Planilha carregada! Faça uma pergunta sobre os dados."
                : "Faça upload de uma planilha para iniciar a conversa."}
            </p>
          </div>
        ) : (
          messages.map((m) => {
            const messageText = getMessageText(m)

            return (
              <div
                key={m.id}
                className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.role === "assistant" && (
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-primary" />
                  </div>
                )}

                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 leading-relaxed text-sm ${
                    m.role === "user"
                      ? "bg-primary text-primary-foreground rounded-tr-sm"
                      : "bg-[#f4f4f5] dark:bg-[#27272a] text-foreground rounded-tl-sm"
                  }`}
                  style={{ wordBreak: "break-word", whiteSpace: "pre-wrap" }}
                >
                  {messageText}
                </div>

                {m.role === "user" && (
                  <div className="w-8 h-8 rounded-full bg-border flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-foreground" />
                  </div>
                )}
              </div>
            )
          })
        )}
        {error && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-red-500" />
            </div>
            <div className="bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 rounded-2xl rounded-tl-sm px-4 py-3 text-sm max-w-[80%]">
              {error.message || "Erro ao obter resposta da IA."}
            </div>
          </div>
        )}
        {isLoading && (
          <div className="flex gap-3 justify-start">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 text-primary" />
            </div>
            <div className="bg-[#f4f4f5] dark:bg-[#27272a] text-foreground rounded-2xl rounded-tl-sm px-4 py-3 text-sm flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce"></span>
              <span
                className="w-1.5 h-1.5 bg-current rounded-full animate-bounce"
                style={{ animationDelay: "0.2s" }}
              ></span>
              <span
                className="w-1.5 h-1.5 bg-current rounded-full animate-bounce"
                style={{ animationDelay: "0.4s" }}
              ></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          handleSubmit(e)
        }}
        className="p-4 bg-card border-t border-border flex items-end gap-2"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            sheetContext
              ? "Pergunte sobre os dados..."
              : "Aguardando planilha..."
          }
          disabled={!sheetContext || isLoading}
          className="flex-1 max-h-32 min-h-[44px] bg-background border border-input rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none disabled:opacity-50"
          rows={1}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              if (input?.trim() && sheetContext && !isLoading) {
                const submitButton = e.currentTarget.form?.querySelector(
                  'button[type="submit"]',
                ) as HTMLButtonElement | null
                if (submitButton) submitButton.click()
              }
            }
          }}
        />
        <button
          type="submit"
          disabled={!input?.trim() || !sheetContext || isLoading}
          className="bg-primary text-primary-foreground p-3 rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  )
}
