# AIdotIO Web (`aidotio-web`)

Web client for the RAG Document Assistant, built with **React 19**, **React Router**, **Vite** and **Tailwind CSS v4**. Ask questions about technical documents and get streamed answers with citations. It talks to [`aidotio-api`](https://github.com/masadullahna/aidotio-api).

## Features
- Projects: a dashboard with the user's projects, a page to create one, and a project page with its documents (upload, re-index, delete) and its saved chats. Chats answer only from that project's documents.
- Real-time streaming answers (SSE) with a citation drawer showing the retrieved passages.
- Markdown rendering with syntax-highlighted code blocks and a copy button.
- Sign in / sign up, a profile page, and a chat sidebar with search, a "New Chat" button and "Load more" paging.
- Server data (projects, documents, chats, sessions) is fetched and cached with React Query, so going back to a page shows it at once.
- Shimmer skeletons and a "server is waking up" hint while the server or database starts, and sign-in restore that retries before giving up.
- Document types accepted: md, txt, pdf, docx, pptx, xlsx, csv, json, yaml, html.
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
| `npm test` | Runs the unit and component tests (Vitest, jsdom, Testing Library) |

## Demo Video
A 70 second run at 1920x1080: sign up, create a project, upload a document, ask a question, open the sources. Click the picture to play it.

[![Demo video](docs/screenshots/18-answer.png)](docs/demo.mp4)

## Screenshots
A full run with a 463-page PDF (*Eloquent JavaScript*): sign up, create a project, upload, ask, open the sources.

| Landing | Projects |
| --- | --- |
| ![Landing](docs/screenshots/01-landing.png) | ![Projects](docs/screenshots/09-projects-list.png) |
| **Document uploaded** | **All documents (search, re-index, delete)** |
| ![Uploaded](docs/screenshots/12-uploaded.png) | ![Documents](docs/screenshots/13-documents-page.png) |
| **Streamed answer** | **Sources under the answer** |
| ![Answer](docs/screenshots/18-answer.png) | ![Sources](docs/screenshots/19-sources-open.png) |

![Citation drawer](docs/screenshots/20-citation-drawer.png)

## Project Layout
```
aidotio-web/
├── app/
│   ├── components/
│   │   ├── ui/                 button, card, input, label, search-input (small building blocks)
│   │   ├── Dashboard.tsx       the chat screen
│   │   ├── Sidebar.tsx         chat history, search, "New Chat", "Load more"
│   │   ├── ChatMessage.tsx     one bubble (markdown, sources, shimmer while waiting)
│   │   ├── CitationDrawer.tsx  retrieved passages
│   │   ├── ProjectsView.tsx    project grid/list with search
│   │   ├── DocumentRow.tsx, UploadButton.tsx
│   │   ├── Header.tsx, Footer.tsx, ThemeMenu.tsx, Skeleton.tsx
│   │   └── AuthForm.tsx, ProfileForm.tsx, CodeBlock.tsx, MarkdownContent.tsx
│   ├── context/                auth and theme providers
│   ├── lib/                    projects.ts (API calls), use-documents.ts, utils.ts
│   ├── routes/                 landing, sign-in, sign-up, dashboard, profile,
│   │                           project, project-documents, project-chat, new-project
│   ├── types/                  shared TypeScript types
│   ├── app.css                 Tailwind v4 theme
│   ├── routes.ts, root.tsx
├── test/                       Vitest tests: API client, chat bubble, document row, upload button
├── docs/                       demo.mp4 (demo video) and screenshots/ (pictures used in this README)
├── public/                     logos
├── .env.example
└── react-router.config.ts, vite.config.ts, vitest.config.ts
```
- Routes: `/`, `/sign-in`, `/sign-up`, `/dashboard`, `/profile`, `/projects/new`, `/projects/:id`, `/projects/:id/documents`, `/projects/:id/chat`
