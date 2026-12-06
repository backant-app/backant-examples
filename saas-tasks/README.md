# `saas-tasks` — Multi-Tenant SaaS Starter

A complete Contract v2 (`schemaVersion: 2`) Backant backend demonstrating:

- **Typed MongoDB Models:** `models/Task/model.json` and `models/Project/model.json` (with index)
- **Pure Contract v2 HTTP Routes:** `GET /tasks`, `POST /tasks`, `PATCH /tasks/:id/status`
- **Strict Acyclic Flow DAG:** `flows/task-completed/flow.json` wired to `POST /tasks/completed` (`trigger` → `if` → branching `action` nodes)
- **BullMQ Background Job:** `jobs/send-task-digest/job.ts` enqueued via `ctx.jobs.run()`
- **Frontend SDK Integration:** `client/sdk-example.ts` combining `@backant-app/auth-sdk` (Auth + Organizations) and `@backant-app/live-sdk` (SSE Live Queries)

## Run & Deploy

```bash
cd saas-tasks
backant validate
backant login
backant auth add saas   # optional: enable multi-tenant SaaS auth & organizations
backant push --env dev
```
