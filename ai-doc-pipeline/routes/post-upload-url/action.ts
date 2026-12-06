export default async function (ctx: any) {
  const filename = String(ctx.req.body?.filename || "").trim();
  const mimeType = String(ctx.req.body?.mimeType || "application/octet-stream").trim();
  const size = Number(ctx.req.body?.size || 0);

  if (!filename || !Number.isFinite(size) || size <= 0) {
    return ctx.error(400, "INVALID_UPLOAD_REQUEST", "Provide filename and positive size in bytes.");
  }

  const upload = await ctx.assets.getUploadUrl({
    filename,
    mimeType,
    size,
    visibility: "private",
  });

  return ctx.json({
    ok: true,
    upload,
  }, 201);
}
