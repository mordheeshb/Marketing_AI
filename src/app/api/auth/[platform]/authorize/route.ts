import { NextRequest, NextResponse } from "next/server";
import {
  Platform,
  VALID_PLATFORMS,
  PLATFORM_CONFIG,
  getRedirectUri,
  generateCodeVerifier,
  generateCodeChallenge,
  PKCE_COOKIE,
  CUSTOM_CONFIG_COOKIE,
} from "@/lib/oauth";

// Authorize route: builds the OAuth URL.
// Supports GET (uses .env.local) or POST (accepts user credentials).
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ platform: string }> }
) {
  return handleAuthorize(request, params);
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ platform: string }> }
) {
  return handleAuthorize(request, params);
}

async function handleAuthorize(
  request: NextRequest,
  paramsData: Promise<{ platform: string }>
) {
  const { platform: rawPlatform } = await paramsData;
  const platform = rawPlatform as Platform;

  if (!VALID_PLATFORMS.includes(platform)) {
    return NextResponse.json({ error: `Unknown platform: ${platform}` }, { status: 400 });
  }

  // Check for custom credentials in request body (POST)
  let customClientId: string | undefined;
  let customClientSecret: string | undefined;

  if (request.method === "POST") {
    try {
      const body = await request.json();
      customClientId = body.clientId;
      customClientSecret = body.clientSecret;
    } catch (e) {}
  }

  const config = PLATFORM_CONFIG[platform];
  const clientId = customClientId ?? config.clientId();
  const clientSecret = customClientSecret ?? config.clientSecret();

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { error: `${platform} is not configured yet. Please enter your credentials to connect.` },
      { status: 503 }
    );
  }

  const redirectUri = getRedirectUri(platform);
  const state = crypto.randomUUID();
  const scope = config.scopes.join(config.scopeJoiner);

  const authParams = new URLSearchParams({
    response_type: "code",
    redirect_uri: redirectUri,
    state,
    scope,
  });

  if (platform === "tiktok") {
    authParams.set("client_key", clientId);
  } else {
    authParams.set("client_id", clientId);
  }

  if (platform === "youtube") {
    authParams.set("access_type", "offline");
    authParams.set("prompt", "consent");
  }

  const response = NextResponse.json({ url: `${config.authUrl}?${authParams.toString()}` });

  // Store custom config in cookie so callback can use it for token exchange
  if (customClientId && customClientSecret) {
    response.cookies.set(CUSTOM_CONFIG_COOKIE, JSON.stringify({
      platform,
      clientId: customClientId,
      clientSecret: customClientSecret
    }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 600, // 10 minutes (long enough for OAuth flow)
      path: "/",
    });
  }

  // Handle PKCE (Twitter)
  if (config.pkce) {
    const verifier = generateCodeVerifier();
    const challenge = await generateCodeChallenge(verifier);
    authParams.set("code_challenge", challenge);
    authParams.set("code_challenge_method", "S256");

    response.cookies.set(PKCE_COOKIE, verifier, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 600,
      path: "/",
    });

    return NextResponse.json(
      { url: `${config.authUrl}?${authParams.toString()}` },
      { headers: response.headers }
    );
  }

  return response;
}
