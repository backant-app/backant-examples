import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Loads a Contract v2 TypeScript handler (action.ts / job.ts) directly via
 * TypeScript transpileModule so tests execute the exact source files.
 */
async function loadHandler(relPath) {
  const source = fs.readFileSync(path.join(ROOT, relPath), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const dataUrl = `data:text/javascript;base64,${Buffer.from(outputText, "utf8").toString("base64")}`;
  const mod = await import(dataUrl);
  return mod.default;
}

function createMockCtx(overrides = {}) {
  return {
    env: "dev",
    req: {
      params: {},
      body: {},
      query: {},
      headers: {},
      user: { id: "user_1", organizationId: "org_1" },
      ...(overrides.req || {}),
    },
    input: overrides.input || {},
    models: overrides.models || {},
    jobs: overrides.jobs || { run: async () => ({ jobId: "job_1" }) },
    assets: overrides.assets || {},
    services: overrides.services || {},
    json: (data, status = 200) => ({ __type: "json", status, data }),
    error: (status, code, message) => ({ __type: "error", status, code, message }),
  };
}

describe("saas-tasks Contract v2 handlers & jobs", () => {
  it("PATCH /tasks/:id/status rejects unauthenticated requests with 401", async () => {
    const handler = await loadHandler("saas-tasks/routes/patch-task-status/action.ts");
    const res = await handler(
      createMockCtx({ req: { user: null, params: { id: "task_1" }, body: { status: "done" } } })
    );
    assert.equal(res.__type, "error");
    assert.equal(res.status, 401);
    assert.equal(res.code, "UNAUTHORIZED");
  });

  it("PATCH /tasks/:id/status rejects invalid task IDs and invalid statuses with 400", async () => {
    const handler = await loadHandler("saas-tasks/routes/patch-task-status/action.ts");

    const badId = await handler(
      createMockCtx({ req: { params: { id: "../evil" }, body: { status: "done" } } })
    );
    assert.equal(badId.status, 400);
    assert.equal(badId.code, "INVALID_TASK_ID");

    const badStatus = await handler(
      createMockCtx({ req: { params: { id: "task_1" }, body: { status: "deleted" } } })
    );
    assert.equal(badStatus.status, 400);
    assert.equal(badStatus.code, "INVALID_STATUS");
  });

  it("PATCH /tasks/:id/status enforces organizationId scope, returns 404 when missing, and enqueues digest job on done", async () => {
    const handler = await loadHandler("saas-tasks/routes/patch-task-status/action.ts");

    let capturedFilter = null;
    let enqueuedJob = null;

    const notFound = await handler(
      createMockCtx({
        req: { params: { id: "task_missing" }, body: { status: "done" } },
        models: { Task: { updateOne: async () => ({ success: false, error: "Not found" }) } },
      })
    );
    assert.equal(notFound.status, 404);
    assert.equal(notFound.code, "TASK_NOT_FOUND");

    const ok = await handler(
      createMockCtx({
        req: { params: { id: "task_42" }, body: { status: "done" } },
        models: {
          Task: {
            updateOne: async (filter, update) => {
              capturedFilter = filter;
              return { success: true, data: { ...filter, ...update } };
            },
          },
        },
        jobs: {
          run: async (jobId, payload) => {
            enqueuedJob = { jobId, payload };
            return { jobId: "bull_99" };
          },
        },
      })
    );

    assert.equal(ok.status, 200);
    assert.deepEqual(capturedFilter, { id: "task_42", organizationId: "org_1" });
    assert.equal(ok.data.digestJobId, "bull_99");
    assert.equal(enqueuedJob.jobId, "send-task-digest");
    assert.equal(enqueuedJob.payload.completedBy, "user_1");
  });

  it("send-task-digest job computes open and completed counts", async () => {
    const job = await loadHandler("saas-tasks/jobs/send-task-digest/job.ts");
    const res = await job(
      createMockCtx({
        models: {
          Task: {
            count: async (q) => (q.status === "todo" ? 3 : 7),
          },
        },
      })
    );
    assert.equal(res.ok, true);
    assert.deepEqual(res.summary, { openTasks: 3, completedTasks: 7 });
  });
});

describe("ai-doc-pipeline Contract v2 handlers & jobs", () => {
  it("POST /documents/upload-url enforces auth, safe filename, MIME allowlist (415), and 25 MB cap (413)", async () => {
    const handler = await loadHandler("ai-doc-pipeline/routes/post-upload-url/action.ts");

    const unauth = await handler(createMockCtx({ req: { user: null } }));
    assert.equal(unauth.status, 401);

    const traversal = await handler(
      createMockCtx({
        req: { body: { filename: "../../etc/passwd", mimeType: "audio/mpeg", size: 1024 } },
      })
    );
    assert.equal(traversal.status, 400);
    assert.equal(traversal.code, "INVALID_FILENAME");

    const badMime = await handler(
      createMockCtx({
        req: { body: { filename: "script.exe", mimeType: "application/x-msdownload", size: 1024 } },
      })
    );
    assert.equal(badMime.status, 415);
    assert.equal(badMime.code, "UNSUPPORTED_MEDIA_TYPE");

    const tooLarge = await handler(
      createMockCtx({
        req: { body: { filename: "big.mp3", mimeType: "audio/mpeg", size: 30 * 1024 * 1024 } },
      })
    );
    assert.equal(tooLarge.status, 413);
    assert.equal(tooLarge.code, "PAYLOAD_TOO_LARGE");

    const ok = await handler(
      createMockCtx({
        req: { body: { filename: "meeting.mp3", mimeType: "audio/mpeg", size: 1024 } },
        assets: {
          getUploadUrl: async (opts) => ({
            uploadId: "up_1",
            uploadUrl: "https://r2.example/put",
            visibility: opts.visibility,
          }),
        },
      })
    );
    assert.equal(ok.status, 201);
    assert.equal(ok.data.upload.visibility, "private");
  });

  it("POST /documents/:id/pdf escapes HTML, renders PDF, stores in R2, and returns signed download URL", async () => {
    const handler = await loadHandler("ai-doc-pipeline/routes/post-generate-pdf/action.ts");
    let renderedHtml = "";

    const res = await handler(
      createMockCtx({
        req: { params: { id: "doc_1" } },
        models: {
          Document: {
            findOneById: async () => ({
              id: "doc_1",
              title: '<script>alert("xss")</script>',
              transcript: "Hello & welcome",
            }),
            updateOne: async () => ({ success: true }),
          },
        },
        services: {
          pdf: {
            render: async ({ html }) => {
              renderedHtml = html;
              return { buffer: Buffer.from("%PDF-1.7"), mimeType: "application/pdf", size: 8 };
            },
          },
        },
        assets: {
          create: async () => ({ id: "asset_pdf_1" }),
          getSignedUrl: async () => ({ url: "https://r2.example/doc_1.pdf?sig=1" }),
        },
      })
    );

    assert.equal(res.status, 200);
    assert.equal(res.data.pdfAssetId, "asset_pdf_1");
    assert.match(renderedHtml, /&lt;script&gt;alert\(&quot;xss&quot;\)&lt;\/script&gt;/);
    assert.ok(!renderedHtml.includes("<script>"));
  });

  it("transcribe-audio job reads R2 buffer, transcribes via Whisper STT, and updates Document", async () => {
    const job = await loadHandler("ai-doc-pipeline/jobs/transcribe-audio/job.ts");
    let updatedPayload = null;

    const res = await job(
      createMockCtx({
        input: { documentId: "doc_1", assetId: "asset_audio_1" },
        assets: {
          getBuffer: async () => ({ buffer: Buffer.from("audio-bytes"), mimeType: "audio/mpeg" }),
        },
        services: {
          stt: {
            transcribe: async () => ({ text: "Quarterly roadmap review" }),
          },
        },
        models: {
          Document: {
            updateOne: async (_q, update) => {
              updatedPayload = update;
              return { success: true };
            },
          },
        },
      })
    );

    assert.equal(res.ok, true);
    assert.equal(res.characters, 24);
    assert.deepEqual(updatedPayload, {
      transcript: "Quarterly roadmap review",
      status: "transcribed",
    });
  });
});
