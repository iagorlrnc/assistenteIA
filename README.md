# 📊 DataTalk IA - Converse com suas Planilhas

Bem-vindo ao **DataTalk IA**! Esta é uma aplicação web moderna estilo SaaS que permite que você faça upload de planilhas de dados (CSV ou XLSX) e converse de forma natural com um Analista de Dados baseado em Inteligência Artificial utilizando o modelo **Gemini** do Google.

A grande vantagem deste projeto é que a IA está **estritamente contida no contexto da sua planilha**. Ou seja, ela responderá suas perguntas baseada **apenas** nos dados fornecidos, evitando as famosas "alucinações" (inventar respostas).

---

## 🛠️ Tecnologias Utilizadas

- **Next.js 15 (App Router)**: Framework React para a interface e rotas (Backend/Frontend em um único projeto).
- **React & TypeScript**: Tipagem estática e componentes de interface reativos.
- **Tailwind CSS**: Estilização moderna e utilitária (incluindo cores variadas, glassmorphism, suporte ao modo escuro).
- **Vercel AI SDK**: Facilita a comunicação em tempo real (streaming) entre a aplicação e a IA, cuidando de todo o histórico da conversa e dos conectores.
- **Google Gemini API** (`@ai-sdk/google`): O "cérebro" por trás do Analista de Dados.
- **PapaParse & SheetJS (XLSX)**: Para a leitura veloz e a extração dos dados tanto em formato `.csv` quanto `.xlsx`.
- **Lucide React**: Biblioteca de ícones elegantes.

---

## 🧠 Como Funciona?

1. **Upload e Leitura**: Na interface, o usuário joga um arquivo Excel (`.xlsx`) ou um arquivo de texto separado por vírgulas (`.csv`).
2. **Transformação de Dados**: O navegador lê este arquivo utilizando as bibliotecas `papaparse` ou `xlsx` e o transforma em um formato de arrays/objetos (JSON) em memória. Tudo isso localmente, sem enviar o arquivo integral para um banco de dados de terceiros.
3. **Pré-visualização e Limite**: A interface lista as 5 primeiras linhas para você conferir. Para não ultrapassar os limites de Tokens do modelo de IA (e economizar banda/custos), nós injetamos apenas as primeiras 1.000 linhas da sua planilha no contexto.
4. **Prompt Restritivo de Defesa**: A aplicação molda automaticamente uma "Regra Mestra" (System Prompt) que acopla seus dados lidos e proíbe terminantemente o robô de dar respostas utilizando conhecimento prévio do mundo, obrigando ele a responder `Não encontrei essa informação na planilha` caso a resposta solicitada não esteja contida lá.
5. **Comunicação por Streaming**: Ao enviar a pergunta, a rota backend `/api/chat` processa a requisição usando a API do Gemini e começa a gerar a resposta palavra por palavra na tela, como se fosse o ChatGPT.

---

## 🚀 Como Configurar e Rodar o Projeto

Garantimos que rodar este projeto é muito simples! Siga o passo a passo abaixo:

### 1. Pré-requisitos

- Você precisa ter o **Node.js** (versão 18.17 ou superior) instalado no seu computador.
- **Chave de API do Google AI**: Crie a sua chave acessando [Google AI Studio](https://aistudio.google.com/). A criação e o teste num modo de uso moderado costuma ser gratuito.

### 2. Instalação

Abra o terminal na pasta do projeto e instale todas as dependências:

```bash
npm install
```

### 3. Variáveis de Ambiente

Para que o aplicativo tenha permissão de acessar a inteligência do Gemini, é necessário colocar sua Chave Privada em um arquivo protegido que não é exportado por acidente.

Na raiz do projeto já deixamos um modelo chamado `.env.example`.

1. **Renomeie** este arquivo para `.env.local` (ou simplesmente crie um arquivo novo chamado `.env.local`).
2. Cole sua chave de API nele, assim:

```env
GOOGLE_GENERATIVE_AI_API_KEY="COLE_SUA_CHAVE_AQUI"
```

### 4. Rodar o Servidor

Tudo pronto! Inicie o modo de desenvolvimento:

```bash
npm run dev
```

Abra o seu navegador de preferência e visite: [http://localhost:3000](http://localhost:3000)

---

## 💡 Dicas de Uso

- **Como organizar sua planilha**: A IA consegue ler muito bem as suas planilhas se elas tiverem boas colunas descritivas. A primeira linha do seu arquivo sempre deverá ser o **Nome das Colunas** (Cabeçalho).
- **Como Limpar a Conversa / Trocar a Planilha**: Ao lado do título "Analista de Dados Inteligente" na tela de chat existe um botão de lixeira. Ou então feche o arquivo em "Remover arquivo" localizado em cima da tabela. A janela da IA também vai resetar completamente suas memórias provisórias para ficar 100% pronta para a próxima demanda!

Boas análises de dados! Se divirta. 🪄📈
