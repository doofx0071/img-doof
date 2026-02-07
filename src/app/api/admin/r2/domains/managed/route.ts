import { NextRequest, NextResponse } from "next/server";

const CF_API = "https://api.cloudflare.com/client/v4";

// PUT — toggle r2.dev public URL
export async function PUT(request: NextRequest) {
  try {
    const token = process.env.CF_API_TOKEN;
    if (!token) {
      return NextResponse.json(
        { error: "CF_API_TOKEN not configured" },
        { status: 500 }
      );
    }

    const { enabled } = await request.json();
    if (typeof enabled !== "boolean") {
      return NextResponse.json(
        { error: "enabled (boolean) is required" },
        { status: 400 }
      );
    }

    const accountId = process.env.R2_ACCOUNT_ID!;
    const bucket = process.env.R2_BUCKET_NAME!;

    const res = await fetch(
      `${CF_API}/accounts/${accountId}/r2/buckets/${bucket}/domains/managed`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ enabled }),
      }
    );

    const data = await res.json();
    if (!data.success) {
      return NextResponse.json(
        {
          error:
            data.errors?.[0]?.message ?? "Failed to update managed domain",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ result: data.result });
  } catch (error) {
    console.error("R2 managed domain PUT error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to update",
      },
      { status: 500 }
    );
  }
}
