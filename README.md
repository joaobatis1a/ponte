# PONTE

**Plataforma que transforma o que jovens já sabem fazer em habilidades reconhecidas por empresas** · HTML · CSS · JavaScript · FastAPI

[![Site no ar](https://img.shields.io/badge/site-online-FBBF24?style=flat-square)](https://ponte-demo.vercel.app)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com)

> **Projeto acadêmico desenvolvido em equipe (5 pessoas), 1º lugar como melhor proposta na banca avaliadora da UNIFAFIRE.**
> Minha atuação: liderei o front-end e atuei como Scrum Master; refiz a interface inteira, com identidade visual, logo animada e as três áreas da plataforma.
> Repositório original da equipe: [guifigueireedo/ponte-mvp](https://github.com/guifigueireedo/ponte-mvp)

O PONTE liga jovens de Pernambuco a desafios curtos publicados por empresas do bairro. O jovem conta o que faz no dia a dia para o Manguelito, um caranguejo assistente, e descobre que aquilo já é habilidade. Cada desafio entregue vira experiência no Ponte Pass, um currículo que a empresa consegue conferir.

🔗 **Site no ar:** [ponte-demo.vercel.app](https://ponte-demo.vercel.app)

![Painel do jovem no PONTE, com nível, conversa com o Manguelito e desafios, no computador e no celular](docs/img/preview.png)

## Sobre

- Três contas com área própria: Jovem (laranja), Empresa (azul) e Gestor (verde).
- 19 telas, contando a entrada e as páginas de perfil de cada conta.
- Jovem: painel com nível e sequência de dias, 8 desafios com filtro por trilha, conversa com o Manguelito e o Ponte Pass com frente e verso.
- Empresa: painel com funil por período, estúdio para publicar desafio, aprovação de entregas e busca de talentos.
- Gestor: mapa com 9 bairros, fila de empresas para aprovar, revisão de desafios antes de irem ao ar e relatório que pode ser copiado ou impresso.
- Um desafio liberado pelo gestor aparece na hora para o jovem.

## Decisões de design

- **Identidade:** paleta "Frevo" (chocolate, creme, laranja, amarelo, verde, azul e rosa), com Bagel Fat One nos títulos e Onest no texto.
- **Mascote:** o Manguelito é um SVG com pernas e pinças separadas, que andam, piscam e reagem à conversa.
- **Movimento:** cada conta entra com uma transição própria; a do gestor faz a água do mangue subir e o caranguejo pular para fora.
- **Texturas:** ondas de mangue que correm devagar no fundo dos cards escuros e da área bege.
- **Acessibilidade:** foco visível no teclado e animações reduzidas quando o sistema pede menos movimento.

## Stack

- **[HTML](https://developer.mozilla.org/docs/Web/HTML), [CSS](https://developer.mozilla.org/docs/Web/CSS) e [JavaScript](https://developer.mozilla.org/docs/Web/JavaScript)**: o site inteiro, como uma SPA com rotas por hash. Sem framework e sem build.
- **[Web Animations API](https://developer.mozilla.org/docs/Web/API/Web_Animations_API)**: transições entre contas, pulos do caranguejo e confete.
- **[Google Fonts](https://fonts.google.com)**: Bagel Fat One e Onest.
- **[FastAPI](https://fastapi.tiangolo.com)** com **[MongoDB](https://www.mongodb.com)** (Motor e Beanie): API da equipe, com cadastro, login, feed de desafios, perfil e chat com IA pela [Groq](https://console.groq.com).

O site usa dados de exemplo no navegador e ainda não chama a API.

## Requisitos

- Para o site: só um navegador atual. Python 3 serve a pasta localmente.
- Para a API: Python 3.10 ou mais recente, uma instância do MongoDB e uma chave da Groq.

## Como rodar localmente

```bash
git clone https://github.com/joaobatis1a/ponte.git
cd ponte/frontend
python -m http.server 5500
```

Acesse `http://localhost:5500` e escolha uma das três contas. No macOS e no Linux, troque `python` por `python3` se for preciso.

Para subir a API, crie um `.env` na raiz do projeto:

```bash
MONGODB_URL=mongodb+srv://USUARIO:SENHA@CLUSTER.mongodb.net/
DATABASE_NAME=ponte-mvp
GROQ_API_KEY=sua_chave_da_groq
GROQ_MODEL=llama-3.1-8b-instant
```

```bash
python -m venv .venv
.venv\Scripts\activate          # macOS e Linux: source .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn backend.app:app --reload
```

A API sobe em `http://localhost:8000`, com a documentação em `http://localhost:8000/docs`. Sem `MONGODB_URL`, ela não inicia. O `.env` já está no `.gitignore`.

## Build / deploy

Não há build. O site é publicado na Vercel com **Root Directory** `frontend`, preset **Other** e sem comando de build.

## Estrutura

```
ponte/
├── frontend/          # site (SPA em HTML, CSS e JavaScript)
│   ├── index.html     # ponto de entrada
│   ├── app.js         # rotas, telas das três contas e dados de exemplo
│   ├── styles.css     # tema, componentes e animações
│   ├── logo.js        # SVG do Manguelito com pernas e pinças separadas
│   ├── icons.js       # ícones em SVG
│   └── assets/        # logo em SVG (favicon)
├── backend/           # API em FastAPI
│   ├── routes/        # auth, chat, feed e profile
│   ├── services/      # regras de negócio e motor de IA
│   ├── models/        # modelos do MongoDB (Beanie)
│   └── prompts/       # prompts do Manguelito
└── docs/img/          # captura do README
```

## Status do desenvolvimento

- ✅ Interface das três contas, com dados de exemplo
- ✅ API com cadastro, login, feed, perfil e chat
- 🚧 Ligação do site com a API

## Créditos

Pessoas com commits no repositório da equipe, com o nome como aparece no histórico:

- **João Batista Neto** (joaobatis1a): front-end, Scrum Master e a nova interface
- **Arthur Figueiredo**: integração, merges das sprints e ajustes no back-end
- **guiaraujo**: modelos, serviços e rotas do back-end
- **Pedro Bezerra Velôso**: rotas de chat, perfil e feed
- **anabeatrizlsf**: primeiras telas de login, cadastro, chat e submissão
- **enrico-rns06**: integração do front com a API em JavaScript

## Autor

**João Batista Neto**
Front-end Lead & Scrum Master

- GitHub: [@joaobatis1a](https://github.com/joaobatis1a)
- LinkedIn: [joao-batista-silva-neto](https://linkedin.com/in/joao-batista-silva-neto)
- E-mail: [profissionalba1is1a@gmail.com](mailto:profissionalba1is1a@gmail.com)

## Licença

Projeto acadêmico sem licença de uso aberta: todos os direitos pertencem aos autores.
