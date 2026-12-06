# `ai-doc-pipeline` — Cloudflare R2 + Whisper STT + Built-in HTML→PDF

A Contract v2 (`schemaVersion: 2`) Backant backend demonstrating Backant's built-in media & document primitives with zero external Puppeteer or S3 boilerplate:

- **Direct-to-R2 Presigned Uploads:** `POST /documents/upload-url` via `ctx.assets.getUploadUrl()`
- **Durable Whisper Transcription Job:** `jobs/transcribe-audio/job.ts` using `ctx.assets.getBuffer()` + `ctx.services.stt.transcribe()` inside BullMQ (300s default / 600s max deadline)
- **Built-in HTML → PDF Rendering:** `POST /documents/:id/pdf` using `ctx.services.pdf.render()` (isolated Gotenberg sidecar) + `ctx.assets.create()` + `ctx.assets.getSignedUrl()`

## Run & Deploy

```bash
cd ai-doc-pipeline
backant validate
backant login
backant push --env dev
```
