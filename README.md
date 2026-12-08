# AIdotIO Web (`aidotio-web`)

Web client for the RAG Document Assistant, built with **React 19**, **React Router**, **Vite** and **Tailwind CSS v4**. Ask questions about technical documents and get streamed answers with citations. It talks to [`aidotio-api`](https://github.com/masadullahna/aidotio-api).

## Features
- Real-time streaming answers (SSE) with a citation drawer showing the retrieved passages.
- Markdown rendering with syntax-highlighted code blocks and a copy button.
- Sign in / sign up, saved chat sessions in the sidebar, and a "New Chat" button.
- Profile modal and document upload modal (`.md`, `.txt`).
- Light, dark and system themes, with no flash on load.

## Configuration
Copy `.env.example` to `.env`:

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | API address (default `http://localhost:3000/api/v1`) |

## Running Locally
Start `aidotio-ai` and `aidotio-api` first, then:
```bash
npm install
npm run dev
```
Open http://localhost:5173.

## Scripts
| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | Generate route types and run `tsc` |

## Docker
```bash
docker build -t aidotio-web .
docker run -p 3000:3000 aidotio-web
```

## Project Layout
- `app/components/` — one component per file (`Dashboard`, `ChatMessage`, `CitationDrawer`, modals, ...)
- `app/context/` — auth and theme providers
- `app/routes/` — route entry points
- `app/app.css` — Tailwind v4 theme and shared utilities
