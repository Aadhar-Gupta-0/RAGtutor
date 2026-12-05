# Deploying RAGtutor

This puts both parts on [Render](https://render.com) from one file, [`render.yaml`](render.yaml):

| Service | What it is | URL (example) |
|---|---|---|
| `ragtutor-api` | Python agentic-RAG API (Docker) | `https://ragtutor-api.onrender.com` |
| `ragtutor-web` | Next.js whiteboard: the site people open | `https://ragtutor-web.onrender.com` |

The website is password-protected, and the API only answers the website. That way nobody else can spend your OpenAI credit.

## Before you start

1. **Course files.** Put the PDFs the tutor should know in `backend/course_data/`, for example OpenStax chapters. Commit and push them. The API indexes them every time it starts.
   - Keep the total under about 100 MB. Commit only material you're allowed to share. OpenStax is CC BY 4.0, which allows sharing with attribution.
2. **An API key.** OpenAI makes everything work. A **Gemini** key works for the backend (Q&A, quiz, citations) but not the voice professor; set `GEMINI_API_KEY` on the API and leave `OPENAI_API_KEY` empty everywhere. For OpenAI, billing must be on. Indexing a full textbook with `text-embedding-3-small` usually costs a few cents. Check the actual charges on your OpenAI usage page.
3. **tldraw license key** (free trial) from https://tldraw.dev. Without it, the production whiteboard shows a license warning.
4. **A site password** that you'll share with your professor and group.

## Deploy

1. Sign in to Render with GitHub. Allow it to access the `RAGtutor` repository.
2. Click **New + → Blueprint**, pick `RAGtutor`, and keep the branch as `main`.
3. Render reads `render.yaml` and asks for these values:
   - `OPENAI_API_KEY`: needed by both services.
   - `SITE_PASSWORD`: your chosen password.
   - `RAG_API_URL`: enter `https://ragtutor-api.onrender.com`. If Render gives the API a different address, fix this value after the first deploy (step 5).
   - `NEXT_PUBLIC_TLDRAW_LICENSE_KEY`: your tldraw key.
4. Click **Apply**. The first build takes several minutes.
5. Open the **ragtutor-api** service and copy its URL. If it differs from what you entered, go to **ragtutor-web → Environment**, set `RAG_API_URL` to the real URL, and redeploy.
6. Open `<api-url>/health`. You should see `"ok": true`. While indexing runs, `"seed"` shows `indexing`; when it finishes, it shows `done`.
7. Open the **ragtutor-web** URL. Any username works; the password is your `SITE_PASSWORD`. Open **Course → Ask** and ask a question about your files.

## What to expect on the free plan

- **Sleep:** free services sleep after about 15 minutes without traffic. The first visit afterwards takes 30–60 seconds, and longer for the API if it has to re-index. Open both URLs a few minutes before a demo.
- **Index rebuilds:** free services have no persistent disk. The API rebuilds its index from `backend/course_data/` after each restart, so files uploaded in the app's Library tab disappear after a restart. To keep uploads, move the API to a paid plan and enable the disk block in `render.yaml` (plus `RAG_DATA_DIR=/var/data`).
- **Saved sessions** (`/tmp/trace.sqlite`) are also reset on restart. Whiteboards are stored in each visitor's browser, so they're kept.
- **Code cells:** C and C++ cells need the macOS sandbox, so they don't work on the hosted site. Python and JavaScript cells do.

## Checks after deploying

- [ ] `<api-url>/health` shows `openai_key_configured: true` and `seed.state: done`.
- [ ] Calling the API directly without the token is refused: `<api-url>/documents` returns 401.
- [ ] The site asks for a password, and the wrong password is rejected.
- [ ] Ask returns a cited answer; an off-topic question is declined.
- [ ] The microphone works. It needs HTTPS, which Render provides.

## Alternative: frontend on Vercel

Vercel can host `frontend/` (set Root Directory to `frontend`), with the API still on Render. Set the same environment variables there, plus `RAG_API_TOKEN` copied from the API service. Limits to know:
- Vercel functions accept request bodies up to about 4.5 MB, so larger PDF uploads through the Library tab will fail.
- Saved sessions only live in `/tmp`.

Render for both is simpler.

## Environment variables reference

| Variable | Service | Purpose |
|---|---|---|
| `OPENAI_API_KEY` | both | OpenAI access. Never commit it. |
| `RAG_API_TOKEN` | both | Shared secret. The API rejects requests that don't send it. |
| `RAG_SEED_DIR` | api | Folder indexed at startup (`course_data`) |
| `RAG_DATA_DIR` | api | Where the index lives; point it at a disk on paid plans |
| `RAG_CHAT_MODEL`, `RAG_EMBEDDING_MODEL`, `RAG_HYBRID` | api | Model choice, and turning BM25 on or off |
| `SITE_PASSWORD` | web | Password for the whole site; unset means no password (local use) |
| `RAG_API_URL` | web | Public URL of the API service |
| `NEXT_PUBLIC_TLDRAW_LICENSE_KEY` | web | tldraw production license |
| `TRACE_DATABASE_PATH` | web | Where saved sessions are stored |
