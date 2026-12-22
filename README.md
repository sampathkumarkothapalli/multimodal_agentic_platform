# Multimodal Agentic RAG Platform

Full-stack multimodal retrieval-augmented generation (RAG) workspace built with Google ADK, Gemini Embedding 2 (768-dimensional embeddings), FastAPI, and React + Vite with JWT/bcrypt authentication.

## Live Demo

- **Live Frontend (Vercel):** https://multimodal-agentic-platform-2gywlelfh.vercel.app
- **Backend API (Render):** https://multimodal-agentic-platform.onrender.com
- **Health Check:** https://multimodal-agentic-platform.onrender.com/health

## Screenshots

![Login and Signup](docs/screenshots/auth.png)

![Source Ingestion Workspace](docs/screenshots/sources.png)

![Grounded Q&A and Agent Trace](docs/screenshots/ask.png)

## Architecture & Tech Stack

- **Frontend (`frontend/`):** React + Vite single-page application with Vercel rewrite routing, signup/login/current-user authentication flow (`/auth/signup`, `/auth/login`, `/auth/me`), source ingestion UI, and grounded Q&A view.
- **Backend (`backend/`):** Python 3.12 FastAPI service in `backend/server.py`, with `CORSMiddleware`, PyJWT and bcrypt authentication, a SQLite user store, and an in-memory/ephemeral `RAG_STORE`.
- **Agentic RAG:** Google ADK `Runner` with `InMemorySessionService`, Gemini Embedding 2 at 768 dimensions, and PCA-based 3D projection metadata for visualizing the embedding space.

## Key API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Service and ADK readiness with a space summary |
| `POST` | `/auth/signup` | Register a user and return a JWT access token |
| `POST` | `/auth/login` | Authenticate a user and return a JWT access token |
| `GET` | `/auth/me` | Fetch the current authenticated user |
| `GET` | `/space` | Get current sources, chunks, and projection snapshot |
| `POST` | `/sources/text` | Add a text source |
| `POST` | `/sources/url` | Fetch and ingest a public URL |
| `POST` | `/sources/file` | Upload a file (up to 120 MB) |
| `DELETE` | `/sources/{source_id}` | Remove a source |
| `POST` | `/ask` | Retrieve matches (`top_k`) and run ADK synthesis |

## Environment Variables

Configure these variables for deployment:

**Render (`backend/`)**

| Variable | Value or purpose |
| --- | --- |
| `GOOGLE_API_KEY` | Google API key for Gemini Embedding 2 and the ADK answer flow |
| `JWT_SECRET_KEY` | A strong, private signing secret |
| `JWT_ALGORITHM` | `HS256` |
| `JWT_EXPIRE_MINUTES` | `60` |
| `ALLOWED_ORIGINS` | Comma-separated allowed origins, including `http://localhost:5177,https://multimodal-agentic-platform-2gywlelfh.vercel.app` |

**Vercel (`frontend/`)**

| Variable | Value |
| --- | --- |
| `VITE_API_URL` | `https://multimodal-agentic-platform.onrender.com` |

## Local Development

You will need Python 3.12, Node.js/npm, and a Google API key. Configure `backend/.env` with the required environment variables; `backend/.env.example` provides a starting point.

**Backend** — from the repository root:

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
# Create .env from .env.example and set GOOGLE_API_KEY and JWT_SECRET_KEY.
python server.py
```

The API listens on port `8897` by default. It uses the `PORT` environment variable when one is set.

**Frontend** — in a separate terminal, from the repository root:

```bash
cd frontend
npm install
npm run dev
```

The frontend uses `VITE_API_URL` when set and otherwise connects to the local backend at `http://127.0.0.1:8897`.

## Notes & Limitations

Render's local filesystem is ephemeral, so SQLite users and `RAG_STORE` data reset on restarts or redeploys. The first `/ask` request after an idle period may also experience cold-start latency.

## Acknowledgment

This project is adapted from [Shubhamsaboo/awesome-llm-apps](https://github.com/Shubhamsaboo/awesome-llm-apps), specifically [`rag_tutorials/multimodal_agentic_rag`](https://github.com/Shubhamsaboo/awesome-llm-apps/tree/main/rag_tutorials/multimodal_agentic_rag). Credit for the original project and tutorial belongs to its authors and contributors.

## Author

Sampath Kumar Kothapalli — [GitHub](https://github.com/sampathkumarkothapalli) | [LinkedIn](https://www.linkedin.com/in/sampath-kumar-kothapalli)
