function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default async function (ctx: any) {
  const id = String(ctx.req.params?.id || "").trim();
  if (!id) {
    return ctx.error(400, "DOCUMENT_ID_REQUIRED", "Route parameter :id is required.");
  }

  const doc = await ctx.models.Document.findOneById(id);
  if (!doc) {
    return ctx.error(404, "DOCUMENT_NOT_FOUND", "Document not found.");
  }

  const html = `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; padding: 32px; color: #111; }
      h1 { font-size: 22px; margin-bottom: 8px; }
      p { line-height: 1.6; white-space: pre-wrap; }
    </style>
  </head>
  <body>
    <h1>${escapeHtml(String(doc.title || "Untitled Document"))}</h1>
    <p>${escapeHtml(String(doc.transcript || "No transcript available yet."))}</p>
  </body>
</html>`;

  const rendered = await ctx.services.pdf.render({
    html,
    format: "A4",
  });

  const saved = await ctx.assets.create({
    buffer: rendered.buffer,
    filename: `${id}.pdf`,
    mimeType: rendered.mimeType || "application/pdf",
    visibility: "private",
  });

  await ctx.models.Document.updateOne(
    { id },
    { pdfAssetId: saved.id, status: "pdf_ready" }
  );

  const signed = await ctx.assets.getSignedUrl(saved.id, { download: true });

  return ctx.json({
    ok: true,
    pdfAssetId: saved.id,
    downloadUrl: signed.url,
    size: rendered.size,
  });
}
