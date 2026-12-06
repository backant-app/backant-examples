const ALLOWED_STATUSES = ["todo", "in_progress", "done"] as const;
type TaskStatus = (typeof ALLOWED_STATUSES)[number];

export default async function (ctx: any) {
  const id = String(ctx.req.params?.id || "").trim();
  const status = String(ctx.req.body?.status || "").trim() as TaskStatus;

  if (!id) {
    return ctx.error(400, "TASK_ID_REQUIRED", "Route parameter :id is required.");
  }

  if (!ALLOWED_STATUSES.includes(status)) {
    return ctx.error(
      400,
      "INVALID_STATUS",
      `Status must be one of: ${ALLOWED_STATUSES.join(", ")}`
    );
  }

  const updated = await ctx.models.Task.updateOne({ id }, { status });
  if (!updated.success) {
    return ctx.error(404, "TASK_NOT_FOUND", updated.error || "Task not found.");
  }

  let digestJob: any = null;
  if (status === "done") {
    digestJob = await ctx.jobs.run("send-task-digest", {
      taskId: id,
      completedAt: new Date().toISOString(),
    });
  }

  return ctx.json({
    ok: true,
    task: updated.data,
    digestJobId: digestJob?.jobId ?? null,
  });
}
