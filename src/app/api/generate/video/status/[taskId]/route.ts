import { NextRequest, NextResponse } from "next/server";

// ─── ✦ RUNWAY VIDEO STATUS POLLING ───────────────────────────────────────────
// Poll GET /v1/tasks/{taskId} to check if the Runway video is ready.
// Returns current status + video URL when complete.
// ─────────────────────────────────────────────────────────────────────────────

export const runtime = "nodejs";

function safeEnv(key: string): string {
  return (process.env[key] ?? "").replace(/\0/g, "").replace(/^\uFEFF/, "").trim();
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ taskId: string }> }
) {
  try {
    const { taskId } = await params;

    if (!taskId) {
      return NextResponse.json({ error: "taskId required" }, { status: 400 });
    }

    const RUNWAY_API_KEY = safeEnv("RUNWAY_API_KEY");
    
    // ── Neural Mock Mode Handler ──
    if (taskId.startsWith("mock_task_") || !RUNWAY_API_KEY) {
      return NextResponse.json({
        taskId,
        status: "SUCCEEDED",
        progress: 100,
        videoUrl: "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4", // Reliable placeholder
        failure: null,
        isDone: true,
        isMock: true
      });
    }


    const res = await fetch(`https://api.dev.runwayml.com/v1/tasks/${taskId}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${RUNWAY_API_KEY}`,
        "X-Runway-Version": "2024-11-06",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => res.statusText);
      return NextResponse.json(
        { error: `Runway status check failed: ${res.status} — ${errText.slice(0, 200)}` },
        { status: res.status }
      );
    }

    const data = await res.json();

    /*
     * Runway task status values:
     * PENDING    → queued, not started yet
     * THROTTLED  → waiting for capacity
     * RUNNING    → actively generating frames
     * SUCCEEDED  → complete, output[0] is the video URL
     * FAILED     → generation failed
     * CANCELLED  → user cancelled
     */

    const status = data.status as string;
    const videoUrl = status === "SUCCEEDED" ? (data.output?.[0] as string ?? null) : null;
    const progress = data.progress as number ?? 0;
    const failure  = data.failure as string ?? null;

    return NextResponse.json({
      taskId,
      status,
      progress: Math.round(progress * 100), // 0-100
      videoUrl,
      failure,
      isDone: status === "SUCCEEDED" || status === "FAILED" || status === "CANCELLED",
    });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Status check failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
