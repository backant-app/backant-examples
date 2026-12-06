export default async function (ctx) {
  const tasks = await ctx.models.Task.find({}, { sort: { createdAt: -1 }, limit: 50 });
  return { tasks };
}
