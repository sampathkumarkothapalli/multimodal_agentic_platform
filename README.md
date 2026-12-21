# Multimodal Agentic RAG

A full-stack retrieval-augmented generation app for ingesting text, URLs, PDFs, and images into one searchable multimodal workspace. It uses **Gemini Embedding 2** to create shared **768-dimensional embeddings**, offers a 3D view of source and query embeddings, and uses **Google ADK** to answer questions grounded in retrieved content with citations.

![Multimodal Agentic RAG architecture](assets/multimodal-agentic-rag-architecture.png)

## Features

- Ingest text snippets, public URLs, PDF documents, and images.
- Embed sources and questions in the same 768-dimensional Gemini Embedding 2 space.
- Explore the embedding space in 3D, including source and query points.
- Ask questions with Google ADK; answers are grounded in retrieved sources and surfaced with citations.
- Register and sign in with backend-verified passwords and expiring JWT access tokens.
- Use the FastAPI backend and React interface locally.

## Tech stack

| Area | Technologies |
| --- | --- |
| Backend | Python 3.12, FastAPI, Uvicorn, Google ADK, Gemini Embedding 2 |
| Frontend | React, Vite |

## Project structure

```text
multimodal_agentic_rag/
├── .gitignore
├── README.md
├── assets/
│   └── multimodal-agentic-rag-architecture.png
├── backend/
│   ├── .env.example
│   ├── agentic_rag_agent/
│   │   ├── __init__.py
│   │   └── agent.py
│   ├── auth.py
│   ├── app_state.py
│   ├── rag_store.py
│   ├── requirements.txt
│   ├── server.py
│   ├── test_auth.py
│   ├── test_concurrent_requests.py
│   ├── test_projection.py
│   └── test_request_correctness.py
└── frontend/
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── tsconfig.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx
        ├── api.ts
        ├── auth/
        │   └── AuthContext.tsx
        ├── main.tsx
        ├── pages/
        │   └── AuthPage.tsx
        ├── styles.css
        └── vite-env.d.ts
```

## Local setup (Windows PowerShell)

You will need Python 3.12, Node.js/npm, and a Google API key enabled for Gemini.

### 1. Configure and run the backend

From the project root:

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
notepad .env
```

Replace `YOUR_GOOGLE_API_KEY` and `replace_with_a_strong_random_secret` in `backend\.env` with your own values. Generate a JWT secret in PowerShell with:

```powershell
python -c "import secrets; print(secrets.token_hex(48))"
```

Set that value as `JWT_SECRET_KEY` in `backend\.env`. Keep the `.env` file private. The SQLite user database is created as `backend\users.db` on startup and is ignored by Git. Then start the API:

```powershell
python -m uvicorn server:app --host 127.0.0.1 --port 8897
```

The backend is available at [http://127.0.0.1:8897](http://127.0.0.1:8897). Check [http://127.0.0.1:8897/health](http://127.0.0.1:8897/health) for setup status and open [http://127.0.0.1:8897/docs](http://127.0.0.1:8897/docs) for the API documentation.

### 2. Install and run the frontend

Open a second PowerShell window at the project root:

```powershell
cd frontend
npm install
$env:VITE_API_URL = "http://127.0.0.1:8897"
npm run dev
```

Open [http://localhost:5177](http://localhost:5177). The Vite server uses port `5177`; `VITE_API_URL` points the frontend to the backend.

Create an account or sign in through the app. The frontend stores the issued access token in browser `localStorage` and validates it against `/auth/me` on load. The backend protects the RAG routes with that token; `/health` and `/docs` remain public.

## Attribution

This project is adapted from [Shubhamsaboo/awesome-llm-apps](https://github.com/Shubhamsaboo/awesome-llm-apps), specifically [`rag_tutorials/multimodal_agentic_rag`](https://github.com/Shubhamsaboo/awesome-llm-apps/tree/main/rag_tutorials/multimodal_agentic_rag). Credit for the original project and tutorial belongs to its authors and contributors.
