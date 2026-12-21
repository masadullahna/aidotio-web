# AIdotIO Web (`aidotio-web`)

Web client for a RAG document assistant, built with **React 19**, **React Router**, **Vite** and **Tailwind CSS v4**. Upload documents into a project, ask questions, and get streamed answers with citations. It talks to [`aidotio-api`](https://github.com/masadullahna/aidotio-api), which uses [`aidotio-ai`](https://github.com/masadullahna/aidotio-ai).

## Demo
A 70 second run at 1920x1080: sign up, create a project, upload a document, ask a question, open the sources. Click the picture to play it.

[![Demo video](docs/screenshots/18-answer.png)](docs/demo.mp4)

| Streamed answer | Sources under the answer |
| --- | --- |
| ![Answer](docs/screenshots/18-answer.png) | ![Sources](docs/screenshots/19-sources-open.png) |

More pictures are in [`docs/screenshots`](docs/screenshots).

## Features
- Projects, each with its own documents (upload, re-index, delete) and saved chats. Answers use only that project's documents.
- Streaming answers with a citation drawer that shows the passages behind each source.
- Accepts md, txt, pdf, docx, pptx, xlsx, csv, json, yaml and html files.
- Markdown answers with highlighted code, search in the chat list, light and dark themes.

## Run it
Start `aidotio-ai` and `aidotio-api` first, then:
```bash
npm install
cp .env.example .env
npm run dev
```
Open http://localhost:5173. Other commands: `npm run build`, `npm test`, `npm run typecheck`.

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | API address (default `http://localhost:3000/api/v1`) |
