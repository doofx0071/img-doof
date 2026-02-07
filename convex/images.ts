import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const saveImage = mutation({
  args: {
    shortId: v.string(),
    r2Key: v.string(),
    filename: v.string(),
    mimeType: v.string(),
    size: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    const id = await ctx.db.insert("images", {
      ...args,
      userId: userId ?? undefined,
      uploadedAt: Date.now(),
      views: 0,
      flagged: false,
    });
    return id;
  },
});

export const getByShortId = query({
  args: { shortId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("images")
      .withIndex("by_shortId", (q) => q.eq("shortId", args.shortId))
      .first();
  },
});

export const incrementViews = mutation({
  args: { shortId: v.string() },
  handler: async (ctx, args) => {
    const image = await ctx.db
      .query("images")
      .withIndex("by_shortId", (q) => q.eq("shortId", args.shortId))
      .first();
    if (image) {
      await ctx.db.patch(image._id, { views: image.views + 1 });
    }
  },
});

export const listByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("images")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

export const deleteImage = mutation({
  args: { imageId: v.id("images") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    const image = await ctx.db.get(args.imageId);
    if (!image) throw new Error("Image not found");

    // Check ownership: must be owner or admin
    if (userId) {
      const user = await ctx.db.get(userId);
      const isAdmin = user?.role === "admin";
      if (!isAdmin && image.userId !== userId) {
        throw new Error("Not authorized");
      }
    } else {
      throw new Error("Not authenticated");
    }

    await ctx.db.delete(args.imageId);
    return { r2Key: image.r2Key };
  },
});

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("images")
      .order("desc")
      .take(100);
  },
});

export const flagImage = mutation({
  args: { imageId: v.id("images"), flagged: v.boolean() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");
    const user = await ctx.db.get(userId);
    if (!user || user.role !== "admin") throw new Error("Not authorized");
    await ctx.db.patch(args.imageId, { flagged: args.flagged });
  },
});

export const getStats = query({
  args: {},
  handler: async (ctx) => {
    const allImages = await ctx.db.query("images").collect();
    const totalUploads = allImages.length;
    const totalSize = allImages.reduce((acc, img) => acc + img.size, 0);
    const totalViews = allImages.reduce((acc, img) => acc + img.views, 0);
    const flaggedCount = allImages.filter((img) => img.flagged).length;

    return { totalUploads, totalSize, totalViews, flaggedCount };
  },
});
