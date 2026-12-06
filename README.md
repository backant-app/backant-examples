# Backant Examples

> **Any coding agent. Any frontend. One backend standard.**

Official, CI-verified **Contract v2 (`schemaVersion: 2`)** reference backends for [Backant](https://backant.app). Every example in this repository is continuously validated with `backant validate` via GitHub Actions.

## Examples

| Example | What It Demonstrates |
|---|---|
| [`saas-tasks/`](./saas-tasks) | Multi-tenant SaaS starter: typed MongoDB models (`Task`, `Project`), Contract v2 CRUD routes, strict acyclic **Flow DAG** (`POST /tasks/completed`), durable **BullMQ** job (`send-task-digest`), and frontend client wiring (`@backant-app/auth-sdk` + `@backant-app/live-sdk`). |
| [`ai-doc-pipeline/`](./ai-doc-pipeline) | Media & document pipeline: direct-to-**Cloudflare R2** presigned uploads (`ctx.assets`), durable **Whisper STT** transcription job (`ctx.services.stt`), and built-in **HTML → PDF** rendering (`ctx.services.pdf.render` via Gotenberg). |

## Quick Start

```bash
# 1. Install the Backant CLI & sync AI agent skills
npm install -g backant-cli
backant skill sync --global

# 2. Clone this repository and validate locally
git clone https://github.com/backant-app/backant-examples.git
cd backant-examples/saas-tasks
backant validate

# 3. Sign in and deploy to dev
backant login
backant push --env dev
```

## Connect Your AI Coding Agent (MCP)

```bash
claude mcp add backant -- npx -y backant-cli mcp
```

See https://backant.app/docs/mcp.html for Cursor, Antigravity, Codex, and Windsurf setup.

## Resources

- **Documentation:** https://backant.app/docs/
- **AI Discovery Map:** https://backant.app/llms.txt · https://backant.app/llms-full.txt
- **OpenAPI 3.1 Spec:** https://backant.app/openapi.json
- **Comparison (vs. Convex, Supabase, Appwrite, Encore.ts, Firebase):** https://backant.app/docs/compare.html
- **Security Policy:** https://backant.app/docs/security.html

## License

MIT — see [LICENSE](./LICENSE).
