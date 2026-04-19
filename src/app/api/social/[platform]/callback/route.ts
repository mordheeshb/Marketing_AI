import { NextRequest, NextResponse } from "next/server";
import {
  Platform,
  VALID_PLATFORMS,
  PLATFORM_CONFIG,
  getRedirectUri,
  tokenCookieName,
  PKCE_COOKIE,
  CUSTOM_CONFIG_COOKIE,
  buildCallbackHtml,
} from "@/lib/oauth";

// Callback route: Exchanges auth code for access token.
// Checks if CUSTOM_CONFIG_COOKIE exists (if user provided their own keys in the UI).
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ platform: string }> }
) {
  const { platform: rawPlatform } = await params;
  const platform = rawPlatform as Platform;

  if (!VALID_PLATFORMS.includes(platform)) {
    return new NextResponse(buildCallbackHtml(platform as Platform, false, "Unknown platform"), {
      headers: { "Content-Type": "text/html" },
    });
  }

  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const error = searchParams.get("error");
  const errorDesc = searchParams.get("error_description");

  if (error || !code) {
    return new NextResponse(
      buildCallbackHtml(platform, false, errorDesc ?? error ?? "Authorization denied"),
      { headers: { "Content-Type": "text/html" } }
    );
  }

  const config = PLATFORM_CONFIG[platform];
  const redirectUri = getRedirectUri(platform);

  // ── Retrieve Credentials ──────────────────────────────────────────────
  // Check cookie first, fallback to .env.local
  let clientId = config.clientId();
  let clientSecret = config.clientSecret();

  const customConfigRaw = request.cookies.get(CUSTOM_CONFIG_COOKIE)?.value;
  if (customConfigRaw) {
    try {
      const custom = JSON.parse(customConfigRaw);
      if (custom.platform === platform && custom.clientId) {
        clientId = custom.clientId;
        clientSecret = custom.clientSecret;
      }
    } catch (e) {}
  }

  try {
    const tokenBody = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    });

    if (platform === "tiktok") {
      tokenBody.set("client_key", clientId);
      tokenBody.set("client_secret", clientSecret);
    } else {
      tokenBody.set("client_id", clientId);
      tokenBody.set("client_secret", clientSecret);
    }

    if (config.pkce) {
      const verifier = request.cookies.get(PKCE_COOKIE)?.value;
      if (!verifier) {
        return new NextResponse(buildCallbackHtml(platform, false, "PKCE verifier missing."), {
          headers: { "Content-Type": "text/html" },
        });
      }
      tokenBody.set("code_verifier", verifier);
    }

    let authHeader: string | undefined;
    if (platform === "twitter") {
      authHeader = "Basic " + Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    }

    const tokenRes = await fetch(config.tokenUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        ...(authHeader ? { Authorization: authHeader } : {}),
        Accept: "application/json",
      },
      body: tokenBody.toString(),
    });

    const tokenData = await tokenRes.json();

    if (!tokenRes.ok || !tokenData.access_token) {
      const msg = tokenData?.error_description ?? tokenData?.error ?? `Token exchange failed (${tokenRes.status})`;
      return new NextResponse(buildCallbackHtml(platform, false, msg), {
        headers: { "Content-Type": "text/html" },
      });
    }

    // ── Success ───────────────────────────────────────────────────────────
    const htmlResponse = new NextResponse(buildCallbackHtml(platform, true), {
      headers: { "Content-Type": "text/html" },
    });

    htmlResponse.cookies.set(tokenCookieName(platform), JSON.stringify({
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token ?? null,
      expires_in: tokenData.expires_in ?? null,
      token_type: tokenData.token_type ?? "Bearer",
      issued_at: Date.now(),
    }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 60, // 60 days
      path: "/",
      sameSite: "lax",
    });

    // Clean up temporary cookies
    htmlResponse.cookies.delete(CUSTOM_CONFIG_COOKIE);
    if (config.pkce) htmlResponse.cookies.delete(PKCE_COOKIE);

    return htmlResponse;

  } catch (err: any) {
    return new NextResponse(buildCallbackHtml(platform, false, "Server error during token exchange."), {
      headers: { "Content-Type": "text/html" },
    });
  }
}
