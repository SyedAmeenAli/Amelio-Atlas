R='C:/amelio_atlas/'
def rw(p,f):
    s=open(R+p,encoding='utf8').read();n=f(s);assert n!=s,p;open(R+p,'w',encoding='utf8').write(n)
open(R+'SETUP_REQUIRED.md','w',encoding='utf8').write("""# Setup required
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
""")
rw('src/pages/Status.tsx',lambda s:s.replace("  ['Optical-illusion lab'","  ['Assistant (ask the book, explain a page, design brief, concept directions)','Prototype','Local tools work with no model and are labelled search or rule-based. Optional text-model proxy (Anthropic or OpenAI-compatible) keeps keys on the server. Proxy, error paths and labelling were tested only against a stand-in server that returns canned text; no real provider was called, so real answer quality is untested. See docs/AI_ASSISTANT.md'],\n  ['Optical-illusion lab'",1))
rw('AMELIO_FEATURE_STATUS.md',lambda s:s.rstrip()+"\n| Assistant (text AI) | Prototype | Local tools verified; model path verified only against a stand-in server, not a real provider. See docs/AI_ASSISTANT.md |\n")
rw('docs/BUILD_PLAN.md',lambda s:s.replace("the book viewer now uses PDF.js","the book viewer now uses PDF.js; Assistant page with optional text-model proxy"))
rw('docs/INFORMATION_ARCHITECTURE.md',lambda s:s.replace("`/book/:pdfPage` or `?folio=` viewer","`/book/:pdfPage` or `?folio=` viewer · `/assistant` ask/explain/brief/concepts (optional AI proxy)",1))
open(R+'KNOWN_LIMITATIONS.md','a',encoding='utf8').write("""
## Assistant and AI
- Only text tasks exist. No image generation, image understanding, segmentation or glyph assistance.
- The model path was tested against a local stand-in that returns canned text, not a real Anthropic or OpenAI-compatible service. Prompt quality, answer accuracy, page-citation accuracy and cost were not evaluated.
- With a model on, the user's input and up to six page excerpts (1,500 characters each) go to the provider. Nothing is sent when no provider is configured or when “Use the AI model” is off.
- “Ask the book” without a model is ranked text search, not an answer. “Explain a page” without a model shows the page’s own text and glossary matches. The brief and concept tools without a model are templates and keyword rules, not creative output.
- Pages that are mostly picture have little text, so answers about them are thin.
- Rate limiting is in memory per server process and per address; it is a courtesy limit, not abuse protection. Do not expose the proxy publicly without authentication.
- Static hosting has no proxy, so the page shows “No AI model connected”.
""")
open(R+'docs/AI_ASSISTANT.md','w',encoding='utf8').write("""# Assistant (AI features)
Route `/assistant`. Code: `src/pages/Assistant.tsx`, `src/lib/ai.ts` (client, local tools), `server/atlas-ai.mjs` (proxy). Setup: `SETUP_REQUIRED.md`.

## Tools
| Tool | With a model | Without a model |
|---|---|---|
| Ask the book | Top 5 pages by text search are sent as numbered passages; the model must cite `[p.N]` and say when the passages do not answer | Ranked pages with snippets, labelled “Search result (no model)” |
| Explain a page | Page text sent; plain-language note | Page text, glossary terms found on it, nearby pages; labelled rule-based |
| Design brief | Form sent; model writes sections and marks assumptions | Template filled from the form, missing fields listed as open questions |
| Concept directions | Three routes from the description | Three routes picked by keyword match from the atlas palettes and fonts |

## Honesty rules in the UI
Every result carries a badge: AI-written (with provider and model), Rule-based (no model), or Search result (no model). The connection box says whether a model is connected and what is sent. Model output carries a reminder to check page references. Results can be copied or downloaded as Markdown with the badge included.

## Proxy
Zero dependencies. `GET /api/ai/status`, `POST /api/ai/text`. Providers: Anthropic Messages API, any OpenAI-compatible chat endpoint. System prompts are fixed on the server (the browser sends only task, input, passages), include instructions not to invent sources and not to imitate a living artist’s exact style or an existing trademarked identity. Errors mapped: 429 (with retry time), bad credentials, timeout, network, empty reply, oversized request.

## Tested
Local tools in the browser (all four tabs, empty-input errors). Model path through the proxy against a stand-in server: connected status, AI badge, passages sent (5), 429 and 401 messages, toggle off falls back to local tools, unknown task rejected, proxy through the Vite preview server. Not tested: any real provider, Anthropic path, streaming (not implemented), long outputs, concurrency.
""")
