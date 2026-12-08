# Elegant Options · AI client journey

One link you send to clients. They answer a few questions, Claude designs a
WhatsApp / Instagram chatbot journey for their business, they try it on a live
phone preview, ask for changes in their own words, and approve it. The approved
journey is saved under their company name and exported for the build team.

Clients need no Claude account: the Claude API key lives only on the server.

## How it works

- `src/` React + Vite + Tailwind interface (Arabic first, English too).
- `api/` Vercel functions.
  - `POST /api/generate` designs or refines a journey with Claude
    (`claude-opus-5-5` by default). Without `ANTHROPIC_API_KEY`, or if Claude
    fails, it falls back to the fixed template generator.
  - `/api/journeys` saves approved journeys and lists them for the team.
- `shared/blueprints.js` fixed template per business type: the questions the
  client sees and the stages Claude must include. Edit this file to change what
  every restaurant / clinic / salon journey contains.
- `shared/exporters.js` exports: importable n8n workflow (WhatsApp Cloud API),
  universal JSON (for ManyChat, Make, developers), WhatsApp API payloads,
  Markdown script.
- Team dashboard: `/admin` (password = `ADMIN_PASSWORD`).

## Deploy on Vercel

1. Import this repository in Vercel (framework: Vite).
2. Environment variables (see `.env.example`): `ANTHROPIC_API_KEY`,
   `ADMIN_PASSWORD`, optional `CLAUDE_MODEL`, `CLAUDE_EFFORT`,
   `GENERATION_LIMIT_PER_HOUR`, `VITE_TEAM_WHATSAPP`.
3. Storage > add **Upstash for Redis** to the project. It sets
   `KV_REST_API_URL` and `KV_REST_API_TOKEN`; without it saved journeys are
   lost when the server sleeps.
4. Redeploy and send clients the site link.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in what you need
npm run dev                  # the /api routes run inside the dev server
```
