export default async function (ctx: any) {
  const documentId = String(ctx.input?.documentId || "").trim();
  const assetId = String(ctx.input?.assetId || "").trim();

  if (!documentId || !assetId) {
    throw new Error("documentId and assetId are required.");
  }

  const { buffer, mimeType } = await ctx.assets.getBuffer(assetId);
  const result = await ctx.services.stt.transcribe({
    buffer,
    mimeType: mimeType || "audio/mpeg",
  });

  await ctx.models.Document.updateOne(
    { id: documentId },
    {
      transcript: result.text || "",
      status: "transcribed",
    }
  );

  return {
    ok: true,
    documentId,
    characters: (result.text || "").length,
  };
}
