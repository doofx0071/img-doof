import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { getPresignedUploadUrl } from "@/lib/r2";
import { fetchQuery } from "convex/nextjs";
import { api } from "../../../../convex/_generated/api";

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
];

const MAX_SIZE_GUEST = 5 * 1024 * 1024; // 5MB
const MAX_SIZE_USER = 10 * 1024 * 1024; // 10MB

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { filename, contentType, size, isAuthenticated } = body;

    if (!filename || !contentType || !size) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(contentType)) {
      return NextResponse.json(
        { error: "File type not allowed. Supported: JPEG, PNG, GIF, WebP" },
        { status: 400 }
      );
    }

    const maxSize = isAuthenticated ? MAX_SIZE_USER : MAX_SIZE_GUEST;
    if (size > maxSize) {
      const limitMB = maxSize / (1024 * 1024);
      return NextResponse.json(
        { error: `File too large. Maximum size: ${limitMB}MB` },
        { status: 400 }
      );
    }

    const shortId = nanoid(10);
    const ext = filename.split(".").pop() || "jpg";
    const r2Key = `uploads/${shortId}.${ext}`;

    const presignedUrl = await getPresignedUploadUrl(r2Key, contentType);

    // Read public URL from Convex settings, fall back to env var
    let baseUrl = process.env.R2_PUBLIC_URL || "";
    try {
      const savedUrl = await fetchQuery(api.settings.get, {
        key: "r2_public_url",
      });
      if (savedUrl) baseUrl = savedUrl;
    } catch {
      // Convex not available yet, use env fallback
    }
    const publicUrl = `${baseUrl}/${r2Key}`;

    return NextResponse.json({
      presignedUrl,
      r2Key,
      shortId,
      publicUrl,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Failed to generate upload URL" },
      { status: 500 }
    );
  }
}
