# Setup required
The site runs with no keys, no backend and no network. Everything in it works that way, including the Assistant page, which then uses local search and templates only and says so on every result.

## Optional: connect a text model (Assistant page)
Keys stay on a small server (`server/atlas-ai.mjs`, no dependencies). The browser only talks to `/api/ai/*` and never sees a key.

1. Set environment variables for ONE provider, then run `node server/atlas-ai.mjs` (listens on 127.0.0.1:8787).
   - Anthropic: `ANTHROPIC_API_KEY` (optional `ANTHROPIC_MODEL`, default `claude-sonnet-5-5`).
   - OpenAI-compatible (OpenAI, OpenRouter, Ollama, LM Studio…): `OPENAI_COMPAT_BASE_URL` (e.g. `http://127.0.0.1:11434/v1`), `OPENAI_COMPAT_MODEL`, and `OPENAI_COMPAT_API_KEY` unless the endpoint is on localhost.
   - If both are set, `AI_PROVIDER=anthropic` or `openai-compatible` chooses.
2. Run the site with `npm run dev` or `npx vite preview`: both proxy `/api` to port 8787. On other hosting, route `/api` to this server yourself.
3. Open the Assistant page: the status box shows the provider and model when connected.

Limits built in: 20 requests per minute per address, 64 KB request size, 60 s timeout, provider rate-limit and credential errors shown in plain words. No provider means no AI buttons pretending to work.

## Not implemented (needs a provider and design work)
Image generation, image understanding, background removal and glyph assistance have no provider interface yet. Manual tools remain in the Image studio.

## Other optional work
Cloud sync; font binary export (check each licence first).
Run: `npm install`, `npm run dev` (port 5173) or `npm run build` then serve `dist/`.
