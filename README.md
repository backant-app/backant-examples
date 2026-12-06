# Backant Examples

> **Any coding agent. Any frontend. One backend standard.**

Official, CI-verified **Contract v2 (`schemaVersion: 2`)** reference backends for [Backant](https://backant.app). Every example is continuously verified in GitHub Actions with:
- **Unit tests (`npm test`)** executing the real Contract v2 handlers and jobs (auth guards, tenant scoping, MIME/size/path-traversal checks, HTML escaping, BullMQ job enqueueing)
- **Structural & DAG validation (`backant validate`)**
- **Deterministic snapshot compilation (`backant snapshot`)**

## Examples

| Example | What It Demonstrates |
|---|---|
| [`saas-tasks/`](./saas-tasks) | Multi-tenant SaaS starter: typed MongoDB models (`Task`, `Project`), authenticated & org-scoped Contract v2 CRUD (`PATCH /tasks/:id/status`), static `config.ts` timeout manifest, strict acyclic **Flow DAG** (`POST /tasks/completed`), durable **BullMQ** job (`send-task-digest`), and frontend client wiring (`@backant-app/auth-sdk` + `@backant-app/live-sdk`). |
| [`ai-doc-pipeline/`](./ai-doc-pipeline) | Hardened media & document pipeline: authenticated direct-to-**Cloudflare R2** presigned uploads with MIME allowlist (`415`), 25 MB cap (`413`), and path-traversal guards (`400`), durable **Whisper STT** transcription job (`ctx.services.stt`), and XSS-escaped built-in **HTML → PDF** rendering (`ctx.services.pdf.render` via Gotenberg). |

## Quick Start & Local Verification

```bash
# 1. Clone and run Contract v2 handler unit tests
git clone https://github.com/backant-app/backant-examples.git
cd backant-examples
npm install
npm test

# 2. Install Backant CLI, sync AI agent skills, and validate locally
npm install -g backant-cli
backant skill sync --global
(cd saas-tasks && backant validate)
(cd ai-doc-pipeline && backant validate)

# 3. Sign in and deploy to dev
cd saas-tasks
backant login
backant push --env dev
```

## Production Readiness Checklist

Before promoting an example to `--env prod`:
1. **Authentication & Tenant Isolation:** Run `backant auth add saas` and configure BYOP email (`backant auth email configure --provider resend|ses ...`).
2. **Secrets in Account Vault:** Never hardcode API keys; bind secrets via `backant secrets ensure <KEY> --env prod` or declarative `secretBindings` in `config.ts`.
3. **Observability:** Monitor errors and trace IDs with `backant logs list --since 24h --errors` and `backant logs list --trace <traceId>`.
4. **Data Portability Backups:** Export live records to standard NDJSON + `manifest.json` anytime with `backant data export --env prod`.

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
