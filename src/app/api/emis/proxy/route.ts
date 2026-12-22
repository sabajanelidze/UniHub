import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { cookies } from "next/headers";
import { resolveEmisUrl } from "@/lib/emis-endpoints";

const EMIS_TOKEN_COOKIE = "emis_token";

/**
 * POST /api/emis/proxy
 * Proxies requests to EMIS API using the stored token.
 * Body: { endpoint: string, method?: "GET"|"POST", body?: object }
 */
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cookieStore = await cookies();
  const tokenCookie = cookieStore.get(EMIS_TOKEN_COOKIE);
  if (!tokenCookie?.value) {
    return NextResponse.json(
      { error: "EMIS not connected. Install the Chrome Extension." },
      { status: 403 }
    );
  }

  try {
    const { endpoint, method = "POST", body } = await request.json();

    if (!endpoint || typeof endpoint !== "string") {
      return NextResponse.json({ error: "Missing endpoint" }, { status: 400 });
    }

    const emisUrl = resolveEmisUrl(endpoint);
    if (!emisUrl) {
      return NextResponse.json({ error: "Endpoint not allowed" }, { status: 403 });
    }
    if (method !== "GET" && method !== "POST") {
      return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
    }

    const fetchOptions: RequestInit = {
      method,
      // Only the checked address gets the token, so never follow a redirect.
      redirect: "manual",
      headers: {
        Authorization: `Bearer ${tokenCookie.value}`,
        "Content-Type": "application/json",
      },
    };

    if (method === "POST") {
      fetchOptions.body = JSON.stringify(body || {});
    }

    const emisResponse = await fetch(emisUrl, fetchOptions);

    if (emisResponse.status >= 300 && emisResponse.status < 400) {
      return NextResponse.json({ error: "Unexpected redirect from EMIS" }, { status: 502 });
    }

    if (!emisResponse.ok) {
      const errorText = await emisResponse.text().catch(() => "");
      // Token might be expired
      if (emisResponse.status === 401) {
        return NextResponse.json(
          { error: "EMIS token expired. Visit emis.campus.edu.ge to refresh." },
          { status: 401 }
        );
      }
      return NextResponse.json(
        { error: `EMIS returned ${emisResponse.status}`, detail: errorText.slice(0, 200) },
        { status: emisResponse.status }
      );
    }

    const text = await emisResponse.text();
    try {
      const data = JSON.parse(text);
      return NextResponse.json(data);
    } catch {
      // EMIS returned non-JSON
      return NextResponse.json({ raw: text.slice(0, 500) });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Proxy error";
    console.error("[EMIS Proxy]", message, err instanceof Error ? err.stack : "");
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
