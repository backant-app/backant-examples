export default async function (ctx: any) {
  const openCount = await ctx.models.Task.count({ status: "todo" });
  const doneCount = await ctx.models.Task.count({ status: "done" });

  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    summary: {
      openTasks: openCount,
      completedTasks: doneCount,
    },
  };
}
