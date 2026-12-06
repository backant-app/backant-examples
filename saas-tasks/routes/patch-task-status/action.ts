const ALLOWED_STATUSES = ["todo", "in_progress", "done"] as const;
type TaskStatus = (typeof ALLOWED_STATUSES)[number];
const MAX_ID_LENGTH = 128;

export default async function (ctx: any) {
  const userId = ctx.req.user?.id;
  if (!userId) {
    return ctx.error(401, "UNAUTHORIZED", "Authentication required.");
  }

  const id = String(ctx.req.params?.id || "").trim();
  const status = String(ctx.req.body?.status || "").trim() as TaskStatus;

  if (!id || id.length > MAX_ID_LENGTH || /[^a-zA-Z0-9_-]/.test(id)) {
    return ctx.error(400, "INVALID_TASK_ID", "Route parameter :id must be a valid identifier.");
  }

  if (!ALLOWED_STATUSES.includes(status)) {
    return ctx.error(
      400,
      "INVALID_STATUS",
      `Status must be one of: ${ALLOWED_STATUSES.join(", ")}`
    );
  }

  const filter: Record<string, any> = { id };
  if (ctx.req.user?.organizationId) {
    filter.organizationId = ctx.req.user.organizationId;
  }

  const updated = await ctx.models.Task.updateOne(filter, { status });
  if (!updated.success) {
    return ctx.error(404, "TASK_NOT_FOUND", updated.error || "Task not found.");
  }

  let digestJob: any = null;
  if (status === "done") {
    digestJob = await ctx.jobs.run("send-task-digest", {
      taskId: id,
      completedBy: userId,
      completedAt: new Date().toISOString(),
    });
  }

  return ctx.json({
    ok: true,
    task: updated.data,
    digestJobId: digestJob?.jobId ?? null,
  });
}
