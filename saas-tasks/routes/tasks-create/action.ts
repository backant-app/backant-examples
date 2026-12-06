export default async function (ctx) {
  const title = String(ctx.req.body?.title || "").trim();
  if (!title) {
    return ctx.json({ error: "title is required" }, 400);
  }
  const created = await ctx.models.Task.create({
    title,
    status: ctx.req.body?.status || "open",
    priority: ctx.req.body?.priority || "medium",
  });
  if (!created.success) {
    return ctx.json({ error: created.error, validation: created.validation }, 400);
  }
  return ctx.json({ ok: true, task: created.data }, 201);
}
