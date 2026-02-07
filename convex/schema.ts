import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
  ...authTables,

  // Override the users table with our custom fields
  users: defineTable({
    // Convex Auth required fields
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
    // Custom fields
    role: v.optional(v.union(v.literal("user"), v.literal("admin"))),
    disabled: v.optional(v.boolean()),
    createdAt: v.optional(v.number()),
  })
    .index("email", ["email"])
    .index("phone", ["phone"]),

  images: defineTable({
    shortId: v.string(),
    r2Key: v.string(),
    filename: v.string(),
    mimeType: v.string(),
    size: v.number(),
    userId: v.optional(v.id("users")),
    uploadedAt: v.number(),
    views: v.number(),
    flagged: v.boolean(),
  })
    .index("by_shortId", ["shortId"])
    .index("by_userId", ["userId"])
    .index("by_uploadedAt", ["uploadedAt"]),

  analytics: defineTable({
    date: v.string(),
    uploads: v.number(),
    totalSize: v.number(),
    uniqueUsers: v.number(),
  }).index("by_date", ["date"]),

  settings: defineTable({
    key: v.string(),
    value: v.string(),
  }).index("by_key", ["key"]),
});
