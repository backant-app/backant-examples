const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB
const MAX_FILENAME_LENGTH = 180;
const ALLOWED_MIME_TYPES = [
  "audio/mpeg",
  "audio/mp4",
  "audio/wav",
  "audio/webm",
  "audio/ogg",
  "application/pdf",
] as const;

export default async function (ctx: any) {
  if (!ctx.req.user?.id) {
    return ctx.error(401, "UNAUTHORIZED", "Authentication required.");
  }

  const filename = String(ctx.req.body?.filename || "").trim();
  const mimeType = String(ctx.req.body?.mimeType || "").trim().toLowerCase();
  const size = Number(ctx.req.body?.size || 0);

  if (
    !filename ||
    filename.length > MAX_FILENAME_LENGTH ||
    filename.includes("..") ||
    filename.includes("/") ||
    filename.includes("\\")
  ) {
    return ctx.error(400, "INVALID_FILENAME", "Provide a safe filename without path separators.");
  }

  if (!ALLOWED_MIME_TYPES.includes(mimeType as any)) {
    return ctx.error(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      `Unsupported mimeType. Allowed: ${ALLOWED_MIME_TYPES.join(", ")}`
    );
  }

  if (!Number.isFinite(size) || size <= 0) {
    return ctx.error(400, "INVALID_SIZE", "Size must be a positive number of bytes.");
  }

  if (size > MAX_UPLOAD_BYTES) {
    return ctx.error(413, "PAYLOAD_TOO_LARGE", `File size exceeds ${MAX_UPLOAD_BYTES} byte limit.`);
  }

  const upload = await ctx.assets.getUploadUrl({
    filename,
    mimeType,
    size,
    visibility: "private",
  });

  return ctx.json({ ok: true, upload }, 201);
}
