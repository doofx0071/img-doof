import { NextRequest, NextResponse } from "next/server";

const CF_API = "https://api.cloudflare.com/client/v4";

function getCfHeaders() {
  const token = process.env.CF_API_TOKEN;
  if (!token) throw new Error("CF_API_TOKEN not configured");
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

function getAccountId() {
  return process.env.R2_ACCOUNT_ID!;
}

function getBucketName() {
  return process.env.R2_BUCKET_NAME!;
}

// GET — return r2.dev status + custom domains + zones
export async function GET() {
  try {
    const accountId = getAccountId();
    const bucket = getBucketName();
    const headers = getCfHeaders();

    const [managedRes, customRes, zonesRes] = await Promise.all([
      fetch(
        `${CF_API}/accounts/${accountId}/r2/buckets/${bucket}/domains/managed`,
        { headers }
      ),
      fetch(
        `${CF_API}/accounts/${accountId}/r2/buckets/${bucket}/domains/custom`,
        { headers }
      ),
      fetch(`${CF_API}/zones?account.id=${accountId}&per_page=50`, {
        headers,
      }),
    ]);

    const [managed, custom, zones] = await Promise.all([
      managedRes.json(),
      customRes.json(),
      zonesRes.json(),
    ]);

    return NextResponse.json({
      managed: managed.result ?? null,
      customDomains: custom.result?.domains ?? [],
      zones: (zones.result ?? []).map(
        (z: { id: string; name: string; status: string }) => ({
          id: z.id,
          name: z.name,
          status: z.status,
        })
      ),
    });
  } catch (error) {
    console.error("R2 domains GET error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch" },
      { status: 500 }
    );
  }
}

// POST — attach a custom domain
export async function POST(request: NextRequest) {
  try {
    const { domain, zoneId } = await request.json();
    if (!domain || !zoneId) {
      return NextResponse.json(
        { error: "domain and zoneId are required" },
        { status: 400 }
      );
    }

    const accountId = getAccountId();
    const bucket = getBucketName();

    const res = await fetch(
      `${CF_API}/accounts/${accountId}/r2/buckets/${bucket}/domains/custom`,
      {
        method: "POST",
        headers: getCfHeaders(),
        body: JSON.stringify({ domain, enabled: true, zoneId }),
      }
    );

    const data = await res.json();
    if (!data.success) {
      return NextResponse.json(
        {
          error:
            data.errors?.[0]?.message ?? "Failed to attach custom domain",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ result: data.result });
  } catch (error) {
    console.error("R2 domains POST error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to add domain" },
      { status: 500 }
    );
  }
}

// DELETE — remove a custom domain
export async function DELETE(request: NextRequest) {
  try {
    const { domain } = await request.json();
    if (!domain) {
      return NextResponse.json(
        { error: "domain is required" },
        { status: 400 }
      );
    }

    const accountId = getAccountId();
    const bucket = getBucketName();

    const res = await fetch(
      `${CF_API}/accounts/${accountId}/r2/buckets/${bucket}/domains/custom/${domain}`,
      {
        method: "DELETE",
        headers: getCfHeaders(),
      }
    );

    const data = await res.json();
    if (!data.success) {
      return NextResponse.json(
        {
          error:
            data.errors?.[0]?.message ?? "Failed to remove custom domain",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ result: data.result });
  } catch (error) {
    console.error("R2 domains DELETE error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to remove domain",
      },
      { status: 500 }
    );
  }
}
