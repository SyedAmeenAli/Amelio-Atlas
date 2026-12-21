# Assistant (AI features)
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
