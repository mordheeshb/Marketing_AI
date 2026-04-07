import { NextRequest, NextResponse } from "next/server";
import { Platform, VALID_PLATFORMS, tokenCookieName } from "@/lib/oauth";

// GET /api/auth/[platform]/status
// Returns whether the platform has a stored token (is connected).
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ platform: string }> }
) {
  const { platform: rawPlatform } = await params;
  const platform = rawPlatform as Platform;

  if (!VALID_PLATFORMS.includes(platform)) {
    return NextResponse.json({ connected: false, error: "Unknown platform" });
  }

  const cookie = request.cookies.get(tokenCookieName(platform));
  if (!cookie?.value) {
    return NextResponse.json({ connected: false });
  }

  try {
    const token = JSON.parse(cookie.value);
    return NextResponse.json({
      connected: true,
      issuedAt: token.issued_at,
    });
  } catch {
    return NextResponse.json({ connected: false });
  }
}

// DELETE /api/auth/[platform]/status
// Disconnects the platform by clearing its token cookie.
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ platform: string }> }
) {
  const { platform: rawPlatform } = await params;
  const platform = rawPlatform as Platform;

  const response = NextResponse.json({ disconnected: true });
  response.cookies.delete(tokenCookieName(platform));
  return response;
}
