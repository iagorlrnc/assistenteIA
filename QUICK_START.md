# ⚡ QUICK START - 3 Passos Para Rodar

## 1️⃣ Abra o Terminal e Execute:

```bash
npm run dev
```

## 2️⃣ Abra no Navegador:

```
http://localhost:3000
```

## 3️⃣ Carregue uma Planilha e Converse!

```
✅ O chat já responde (modo demonstração ativado)
✅ Não precisa de quota Gemini agora
✅ Pode fazer upload de CV ou XLSX
✅ Pergunte sobre os dados
```

---

## 🎯 Próximas Ações

### **Se quiser respostas REAIS da IA:**

1. Acesse: https://aistudio.google.com/
2. Ative faturamento em seu Google Cloud
3. Abra `.env` e altere `DEMO_MODE="false"`
4. Execute `npm run dev` novamente

### **Se quiser testar EM MODO OFFLINE:**

Pronto! Já está funcionando assim. Apenas execute:

```bash
npm run dev
```

---

## ❓ FAQ Rápido

**P: O chat não responde?**  
R: Reinicie o servidor: `npm run dev` (Ctrl+C e execute novamente)

**P: Posso fazer perguntas em português?**  
R: Sim! A aplicação suporta totalmente português.

**P: E quando eu quiser respostas REAIS do Gemini?**  
R: Ative faturamento em Google AI Studio e altere `DEMO_MODE="false"` no `.env`

---

## 📁 Estrutura Rápida

```
src/
├── app/
│   ├── api/chat/route.ts      ← Backend (donde as respostas vêm)
│   └── page.tsx               ← Página principal
├── components/
│   └── chat.tsx               ← Componente do chat
```

---

## ✅ Pronto!

A aplicação está funcionando. Comece a usar agora! 🚀
