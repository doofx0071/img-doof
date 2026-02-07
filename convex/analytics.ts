import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const trackUpload = mutation({
  args: {
    size: v.number(),
    userId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const today = new Date().toISOString().split("T")[0];

    const existing = await ctx.db
      .query("analytics")
      .withIndex("by_date", (q) => q.eq("date", today))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        uploads: existing.uploads + 1,
        totalSize: existing.totalSize + args.size,
        uniqueUsers: args.userId
          ? existing.uniqueUsers + 1
          : existing.uniqueUsers,
      });
    } else {
      await ctx.db.insert("analytics", {
        date: today,
        uploads: 1,
        totalSize: args.size,
        uniqueUsers: args.userId ? 1 : 0,
      });
    }
  },
});

export const getDailyStats = query({
  args: { days: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const numDays = args.days ?? 30;
    const stats = await ctx.db
      .query("analytics")
      .withIndex("by_date")
      .order("desc")
      .take(numDays);

    return stats.reverse();
  },
});
