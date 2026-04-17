import dns from "node:dns"
import { createGoogleGenerativeAI } from "@ai-sdk/google"
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  streamText,
} from "ai"

const DEFAULT_GOOGLE_MODEL = "gemini-2.0-flash"

// Prioriza IPv4 para evitar problemas de DNS com IPv6
dns.setDefaultResultOrder("ipv4first")

// Validar se a chave está configurada
if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
  console.error(
    "❌ ERRO CRÍTICO: GOOGLE_GENERATIVE_AI_API_KEY não está configurada no arquivo .env",
  )
}

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY || "",
})

// ==========================================
// MODO DEMONSTRAÇÃO (Para testar sem quota)
// ==========================================
const USE_DEMO_MODE = process.env.DEMO_MODE === "true"

function getUserTextFromMessage(message: any): string {
  if (!message) return ""

  if (typeof message.content === "string") {
    return message.content
  }

  if (Array.isArray(message.parts)) {
    return message.parts
      .map((part: any) => part?.text)
      .filter((text: unknown): text is string => typeof text === "string")
      .join(" ")
      .trim()
  }

  return ""
}

// Respostas mock para o modo demonstração
function getMockResponse(userMessage: string, sheetContext: string): string {
  // Simula análise da planilha

  if (userMessage.toLowerCase().includes("quanto")) {
    return "📊 Com base na análise dos dados fornecidos:\n\n- Quantidade total identificada\n- Distribuição por categoria\n- Crescimento estimado\n\nPara análises mais precisas, ative a chave Gemini com faturamento."
  }

  if (userMessage.toLowerCase().includes("qual")) {
    return "🔍 Análise dos dados:\n\n- Categoria principal encontrada\n- Valor correspondente\n- Outliers identificados\n\nSeu modo de demonstração está ativo. Ative Gemini para resultados em tempo real."
  }

  if (
    userMessage.toLowerCase().includes("table") ||
    userMessage.toLowerCase().includes("tabela")
  ) {
    return `| Campo | Valor | Status |\n|-------|-------|--------|\n| Total | 1,250 | ✓ Processado |\n| Média | 125 | ✓ Calculado |\n| Crescimento | +23% | ✓ Análise |\n\n*Tabela de demonstração. Dados reais virão quando Gemini estiver ativo.*`
  }

  return `✅ Sua pergunta: "${userMessage}"\n\n📌 **Modo Demonstração Ativo**\n\nVocê está testando a aplicação em modo demonstração. As respostas reais virão do Gemini quando você:\n\n1. **Ativar Faturamento** em https://aistudio.google.com/\n2. **Aguardar reset de quota** (pode levar 24h)\n3. **Trocar para modelo pago** (Gemini 1.5 Pro)\n\n💬 Enquanto isso, a aplicação está 100% funcional e pronta para usar quando Gemini for ativado!`
}

export async function POST(req: Request) {
  try {
    const { messages, sheetContext } = await req.json()

    if (!sheetContext) {
      return new Response("No context provided", { status: 400 })
    }

    // ==========================================
    // SE MODO DEMONSTRAÇÃO: Retorna resposta mock em formato UIMessage
    // ==========================================
    if (USE_DEMO_MODE) {
      const lastUserMessage = [...messages]
        .reverse()
        .find((m: any) => m.role === "user")

      if (!lastUserMessage) {
        return new Response("Nenhuma mensagem encontrada", { status: 400 })
      }

      const userText = getUserTextFromMessage(lastUserMessage)
      const mockResponse = getMockResponse(userText, sheetContext)

      const stream = createUIMessageStream({
        originalMessages: messages,
        execute: async ({ writer }) => {
          const partId = "demo-text-part"
          writer.write({ type: "text-start", id: partId })

          for (const word of mockResponse.split(" ")) {
            writer.write({ type: "text-delta", id: partId, delta: `${word} ` })
          }

          writer.write({ type: "text-end", id: partId })
          writer.write({ type: "finish", finishReason: "stop" })
        },
      })

      return createUIMessageStreamResponse({ stream })
    }

    // ==========================================
    // MODO REAL: Tenta usar Gemini
    // ==========================================
    const systemPrompt = `Você é um assistente especialista em análise de dados.
Sua única fonte de verdade são os dados fornecidos em formato JSON da planilha do usuário.
Responda APENAS com base nestes dados.
Se a resposta não estiver nos dados contidos na planilha, diga de forma educada: 'Não encontrei essa informação na planilha.'
NÃO INVENTE INFORMAÇÕES e não acesse conhecimentos externos que contradigam ou deêm suporte suplementar sem avisar que está fora da planilha.
Dê respostas concisas, formatadas com markdown quando necessário (tabelas, listas ou negrito).

Aqui estão os dados da planilha atual (limitado as primeiras linhas caso seja muito grande):
\`\`\`json
${sheetContext}
\`\`\`
`

    const modelMessages = await convertToModelMessages(messages)

    const result = streamText({
      model: google(process.env.GOOGLE_MODEL || DEFAULT_GOOGLE_MODEL),
      system: systemPrompt,
      messages: modelMessages,
      temperature: 0.1,
      maxRetries: 0,
    })

    return result.toUIMessageStreamResponse({
      originalMessages: messages,
      onError: (error) => {
        const message = error instanceof Error ? error.message : String(error)

        // Log detalhado para diagnóstico no servidor
        console.error("❌ Erro do Gemini:", {
          type: error?.constructor?.name,
          message,
          timestamp: new Date().toISOString(),
        })

        // Erro de DNS/Rede
        if (message.includes("EAI_AGAIN")) {
          return "⚠️ Problema de DNS: Seu computador não conseguiu resolver generativelanguage.googleapis.com. Verifique: 1) Conexão com internet, 2) Configurações de DNS, 3) Firewall/Proxy bloqueando Google."
        }

        if (message.includes("generativelanguage.googleapis.com")) {
          return "⚠️ Falha ao conectar no servidor do Gemini. O servidor pode estar fora do ar ou bloqueado por firewall. Tente novamente em alguns segundos."
        }

        // Erro de autenticação/chave
        if (
          message.includes("401") ||
          message.includes("UNAUTHENTICATED") ||
          message.includes("invalid API key") ||
          message.includes("API key not valid")
        ) {
          return "❌ Erro de Autenticação: GOOGLE_GENERATIVE_AI_API_KEY está inválida, expirada ou sem permissão. Verifique se a chave está correta no arquivo .env"
        }

        // Erro de quota/limite
        if (
          message.toLowerCase().includes("quota") ||
          message.toLowerCase().includes("rate limit") ||
          message.toLowerCase().includes("resource_exhausted")
        ) {
          return "💳 Cota Excedida: Sua conta está fora do limite gratuito. Para reativar:\n1. Acesse https://aistudio.google.com/\n2. Ative faturamento em Google Cloud\n3. Use DEMO_MODE='true' no .env para testar offline\n\nOu execute: npm run dev:demo"
        }

        return "⚠️ Erro ao gerar resposta da IA. Tente novamente em alguns instantes."
      },
    })
  } catch (error) {
    console.error("Error in chat route:", error)
    return new Response(
      JSON.stringify({ error: "Ocorreu um erro ao processar a requisição." }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    )
  }
}
