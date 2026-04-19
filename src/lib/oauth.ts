// Shared OAuth 2.0 configuration for all social platforms.
// Route handlers read these at runtime from process.env.

export type Platform =
  | "instagram"
  | "twitter"
  | "linkedin"
  | "facebook"
  | "tiktok"
  | "youtube";

export const VALID_PLATFORMS: Platform[] = [
  "instagram", "twitter", "linkedin", "facebook", "tiktok", "youtube",
];

const BASE_URL = () =>
  process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

export function getRedirectUri(platform: Platform): string {
  return `${BASE_URL()}/api/social/${platform}/callback`;
}

// Cookie names for various storage needs
export function tokenCookieName(platform: Platform): string {
  return `sidaz_token_${platform}`;
}

export const PKCE_COOKIE = "sidaz_pkce_verifier";
export const CUSTOM_CONFIG_COOKIE = "sidaz_custom_oauth";

// ─── Platform Config ──────────────────────────────────────────────────────────

export interface PlatformConfig {
  authUrl: string;
  tokenUrl: string;
  scopes: string[];
  clientId: () => string;
  clientSecret: () => string;
  pkce: boolean; // Twitter requires PKCE
  scopeJoiner: string; // comma vs space vs %20
}

export const PLATFORM_CONFIG: Record<Platform, PlatformConfig> = {
  instagram: {
    authUrl: "https://www.facebook.com/v18.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v18.0/oauth/access_token",
    scopes: [
      "instagram_basic",
      "pages_show_list",
      "instagram_content_publish",
      "pages_read_engagement",
    ],
    clientId: () => process.env.META_CLIENT_ID ?? "",
    clientSecret: () => process.env.META_CLIENT_SECRET ?? "",
    pkce: false,
    scopeJoiner: ",",
  },
  facebook: {
    authUrl: "https://www.facebook.com/v18.0/dialog/oauth",
    tokenUrl: "https://graph.facebook.com/v18.0/oauth/access_token",
    scopes: [
      "pages_manage_posts",
      "pages_read_engagement",
      "pages_show_list",
    ],
    clientId: () => process.env.META_CLIENT_ID ?? "",
    clientSecret: () => process.env.META_CLIENT_SECRET ?? "",
    pkce: false,
    scopeJoiner: ",",
  },
  twitter: {
    authUrl: "https://twitter.com/i/oauth2/authorize",
    tokenUrl: "https://api.twitter.com/2/oauth2/token",
    scopes: ["tweet.read", "tweet.write", "users.read", "offline.access"],
    clientId: () => process.env.TWITTER_CLIENT_ID ?? "",
    clientSecret: () => process.env.TWITTER_CLIENT_SECRET ?? "",
    pkce: true,
    scopeJoiner: " ",
  },
  linkedin: {
    authUrl: "https://www.linkedin.com/oauth/v2/authorization",
    tokenUrl: "https://www.linkedin.com/oauth/v2/accessToken",
    scopes: ["r_liteprofile", "r_emailaddress", "w_member_social"],
    clientId: () => process.env.LINKEDIN_CLIENT_ID ?? "",
    clientSecret: () => process.env.LINKEDIN_CLIENT_SECRET ?? "",
    pkce: false,
    scopeJoiner: " ",
  },
  tiktok: {
    authUrl: "https://www.tiktok.com/v2/auth/authorize",
    tokenUrl: "https://open.tiktokapis.com/v2/oauth/token/",
    scopes: ["user.info.basic", "video.list"],
    clientId: () => process.env.TIKTOK_CLIENT_ID ?? "",
    clientSecret: () => process.env.TIKTOK_CLIENT_SECRET ?? "",
    pkce: false,
    scopeJoiner: ",",
  },
  youtube: {
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scopes: [
      "https://www.googleapis.com/auth/youtube.readonly",
      "https://www.googleapis.com/auth/userinfo.profile",
    ],
    clientId: () => process.env.GOOGLE_CLIENT_ID ?? "",
    clientSecret: () => process.env.GOOGLE_CLIENT_SECRET ?? "",
    pkce: false,
    scopeJoiner: " ",
  },
};

// ─── PKCE Helpers (for Twitter) ───────────────────────────────────────────────

export function generateCodeVerifier(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Buffer.from(array)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

export async function generateCodeChallenge(verifier: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Buffer.from(digest)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

// ─── Post-auth popup closer HTML ──────────────────────────────────────────────

export function buildCallbackHtml(platform: Platform, success: boolean, error?: string): string {
  const payload = success
    ? `{ type: "OAUTH_SUCCESS", platform: "${platform}" }`
    : `{ type: "OAUTH_ERROR", platform: "${platform}", error: "${error ?? "Unknown error"}" }`;

  return `<!DOCTYPE html>
<html>
<head><title>Connecting...</title></head>
<body>
<script>
  try {
    if (window.opener) {
      window.opener.postMessage(${payload}, "*");
    }
  } catch(e) {}
  setTimeout(() => window.close(), 500);
</script>
<p style="font-family:sans-serif;color:#aaa;text-align:center;margin-top:40px;">
  ${success ? "✅ Connected! Closing window..." : "❌ " + (error ?? "Connection failed.")}
</p>
</body>
</html>`;
}
