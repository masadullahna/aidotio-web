# AIdotIO Web (`aidotio-web`)

The web app for a document Q&A tool. Upload documents to a project, ask questions, and get answers with sources. Built with React, React Router, Vite and Tailwind.

It uses [`aidotio-api`](https://github.com/masadullahna/aidotio-api), which uses [`aidotio-ai`](https://github.com/masadullahna/aidotio-ai).

## Demo
A short run of the app, sped up 4x: sign up, create a project, upload a file, ask a question, open the sources.

![Demo](docs/demo.gif)

[Download the full video](docs/demo.mp4) (70 seconds, 1920x1080).

| Answer | Sources |
| --- | --- |
| ![Answer](docs/screenshots/18-answer.png) | ![Sources](docs/screenshots/19-sources-open.png) |

More pictures: [`docs/screenshots`](docs/screenshots).

## Features
- Projects. Each has its own documents and chats.
- Answers appear as they are written, with sources.
- Upload md, txt, pdf, docx, pptx, xlsx, csv, json, yaml and html.
- Light and dark themes.

## Run it
Start `aidotio-ai` and `aidotio-api` first. Then:
```bash
npm install
cp .env.example .env
npm run dev
```
Open http://localhost:5173. Other commands: `npm run build`, `npm test`, `npm run typecheck`.

| Variable | What it is |
| --- | --- |
| `VITE_API_BASE_URL` | API address (default `http://localhost:3000/api/v1`) |

## License
MIT. See [LICENSE](LICENSE).
