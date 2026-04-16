import { google } from "@ai-sdk/google";
import { streamText } from "ai";

export async function POST(req: Request) {
  try {
    const { messages, sheetContext } = await req.json();

    if (!sheetContext) {
      return new Response("No context provided", { status: 400 });
    }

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
`;

    // Extract the latest query to possibly help Gemini limit its output search. 
    // The previous messages and system prompt ensure proper boundaries.
    const result = streamText({
      model: google("gemini-1.5-pro-latest"),
      system: systemPrompt,
      messages: messages as any,
      temperature: 0.1, // low temperature to reduce hallucination
    });

    // @ts-ignore
    return result.toDataStreamResponse ? result.toDataStreamResponse() : result.toTextStreamResponse();
  } catch (error) {
    console.error("Error in chat route:", error);
    return new Response(JSON.stringify({ error: "Ocorreu um erro ao processar a requisição." }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
