# 🤖 Guia de Configuração e Diagnóstico - Gemini IA

## 📋 Resumo Executivo

Seu projeto está 100% configurado para usar **Google Gemini** como provedor de IA. O erro `"Falha de rede ao conectar com o Gemini (DNS)"` ocorre por **problemas de rede ou autenticação**, não por configuração de código.

---

## 🔍 Causas do Erro "Falha de rede ao conectar com o Gemini (DNS)"

### 1️⃣ **Erro `EAI_AGAIN` (Falha de DNS)**

```
Node.js não consegue converter o nome "generativelanguage.googleapis.com" para IP
```

**Causas possíveis:**

- ❌ Sem conexão com a internet
- ❌ DNS do seu sistema está lento/offline
- ❌ Firewall/Proxy bloqueando requisições Google
- ❌ VPN com DNS problemático
- ❌ Seu ISP bloqueando APIs Google

**Solução:**

```bash
# Teste sua conexão DNS
nslookup generativelanguage.googleapis.com

# Ou use ping
ping generativelanguage.googleapis.com

# Se falhar, tente trocar DNS para Google:
# Windows: Settings > Network > Status > Change Adapter Options
# Altere DNS para 8.8.8.8 e 8.8.4.4
```

---

### 2️⃣ **Erro de Autenticação (API Key Inválida)**

```
GOOGLE_GENERATIVE_AI_API_KEY não está configurada ou é inválida
```

**Causas possíveis:**

- ❌ Variável não configurada no arquivo `.env`
- ❌ Chave foi revogada pelo Google
- ❌ Chave pertence a conta sem faturamento ativado
- ❌ Chave copiada incorretamente (faltam caracteres)

**Solução:**

```bash
# Verifique se o arquivo .env existe na raiz do projeto:
ls -la | grep .env

# Conteúdo esperado do .env:
# GOOGLE_GENERATIVE_AI_API_KEY="AIza..." ou "AQ..."
# GOOGLE_MODEL="gemini-2.0-flash"

# Se estiver faltando, copie de .env.example:
cp .env.example .env

# Depois edite o arquivo .env com sua chave real
```

---

### 3️⃣ **Erro de Quota (Cota Esgotada)**

```
Resource exhausted / Rate limit exceeded
```

**Causas possíveis:**

- ❌ Sua conta Google AI atingiu limite mensal/daily
- ❌ Faturamento não está ativado na conta
- ❌ Muitas requisições simultâneas

**Solução:**

```
1. Acesse: https://aistudio.google.com/
2. Clique em sua conta (canto direito)
3. Verifique: Google Cloud Project > Billing
4. Ative ou atualize o método de pagamento
5. Aguarde ~5 minutos para a quota resetar
```

---

### 4️⃣ **Servidor Gemini Fora do Ar**

```
Cannot connect to: generativelanguage.googleapis.com
```

**Causas possíveis:**

- ❌ Google Gemini API em manutenção
- ❌ Interrupção de serviço Google
- ❌ Sua região geográfica bloqueada (alguns países)

**Solução:**

```bash
# Verifique status do Gemini:
# https://status.cloud.google.com/

# Tente novamente em 5-10 minutos
# Se persistir, entre em contato com Google Cloud Support
```

---

## ✅ Checklist de Configuração

- [ ] **Arquivo `.env` existe?**

  ```bash
  # Deve conter:
  GOOGLE_GENERATIVE_AI_API_KEY="sua-chave-aqui"
  GOOGLE_MODEL="gemini-2.0-flash"
  ```

- [ ] **Chave é válida?**
  - Começa com `AIza...` ou `AQ...`
  - Tem pelo menos 30 caracteres
  - Foi copiada do https://aistudio.google.com/

- [ ] **Internet funciona?**

  ```bash
  ping google.com
  ```

- [ ] **DNS funciona?**

  ```bash
  nslookup generativelanguage.googleapis.com
  ```

- [ ] **Faturamento ativado?**
  - Acesse https://aistudio.google.com/
  - Verifique se há aviso sobre faturamento

- [ ] **Firewall não está bloqueando?**
  - Desative firewall temporariamente para testar
  - Ou adicione exceção para `generativelanguage.googleapis.com`

---

## 📦 Configuração de Código (Já Implementada)

### Arquivo: `src/app/api/chat/route.ts`

```typescript
// ✅ Valida se a chave está configurada
if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
  console.error(
    "❌ ERRO CRÍTICO: GOOGLE_GENERATIVE_AI_API_KEY não está configurada",
  )
}

// ✅ Prioriza IPv4 para evitar problemas de DNS com IPv6
dns.setDefaultResultOrder("ipv4first")

// ✅ Inicializa provider Gemini com a chave
const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
})

// ✅ Tratamento detalhado de erros
onError: (error) => {
  if (message.includes("EAI_AGAIN")) {
    return "⚠️ Problema de DNS..."
  }
  if (message.includes("UNAUTHENTICATED")) {
    return "❌ Erro de Autenticação: API Key inválida"
  }
  if (message.includes("quota") || message.includes("rate limit")) {
    return "💳 Cota Excedida: Ative faturamento"
  }
}
```

---

## 🚀 Variáveis de Ambiente Obrigatórias (Gemini)

| Variável                       | Valor Esperado       | Obrigatória?        | Onde Obter                   |
| ------------------------------ | -------------------- | ------------------- | ---------------------------- |
| `GOOGLE_GENERATIVE_AI_API_KEY` | `AIza...` ou `AQ...` | ✅ SIM              | https://aistudio.google.com/ |
| `GOOGLE_MODEL`                 | `gemini-2.0-flash`   | ❌ Não (tem padrão) | Documentação Gemini          |

---

## 🧪 Como Testar Sem Rodar a App

```bash
# 1. Verifique se a chave está configurada
echo $GOOGLE_GENERATIVE_AI_API_KEY

# Se retornar vazio, a chave não está no .env

# 2. Teste conexão com servidor Gemini
curl -X POST https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent \
  -H "Content-Type: application/json" \
  -d "{\"contents\": [{\"parts\": [{\"text\": \"Hello\"}]}]}" \
  -H "x-goog-api-key: YOUR_KEY_HERE"

# 3. Verifique logs do servidor
npm run dev
# Procure por mensagens ❌ ERRO CRÍTICO ou ⚠️
```

---

## 📝 Resumo das Correções Implementadas

✅ **Adicionado validação de chave** na inicialização do servidor  
✅ **Melhorado DNS** com `ipv4first`  
✅ **Mensagens de erro detalhadas** para cada tipo de problema  
✅ **Arquivo `.env.example` expandido** com instruções  
✅ **Documentação em `.env` com explicações**

---

## 🔗 Links Úteis

- 🌐 Google AI Studio: https://aistudio.google.com/
- 📚 Documentação Gemini: https://ai.google.dev/docs
- 🆘 Status Google Cloud: https://status.cloud.google.com/
- 💬 Comunidade AI SDK: https://github.com/vercel/ai/discussions

---

## 💬 Próximos Passos

1. **Verifique o arquivo `.env`** e confirme que contém a chave correta
2. **Teste a conexão**: `npm run dev` e tente enviar uma mensagem no chat
3. **Leia a mensagem de erro** (agora mais detalhada) e siga as soluções
4. **Consulte os links acima** se o problema persistir

---

**Última atualização:** 16 de Abril de 2026  
**Projeto:** DataTalk IA v1.0  
**Provedor:** Google Gemini API
