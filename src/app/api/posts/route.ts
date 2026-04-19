import { NextRequest, NextResponse } from "next/server";

// This is a mock API for the prototype.
// In a real app, this would save to a database (Supabase/PostgreSQL).
// For now, we simulate a successful deployment and suggest how to persist it.

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, platform, content, imageUrl, status, scheduledDate, campaignId } = body;


    if (!title || !platform) {
      return NextResponse.json({ error: "Title and Platform are required." }, { status: 400 });
    }

    // Simulate network delay for a "premium" feel
    await new Promise((r) => setTimeout(r, 1500));

    // Prepare the record
    const postRecord = {
      id: Math.floor(Math.random() * 100000),
      title,
      platform,
      content,
      imageUrl,
      campaignId: campaignId || null,
      status: status || "Published",
      date: scheduledDate || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      syncedAt: new Date().toISOString(),

    };

    // Note: Since this is a serverless function, we can't save to a global variable.
    // The client will handle persistence in localStorage for the prototype.

    return NextResponse.json({ 
      success: true, 
      message: status === "Scheduled" ? "Neural node scheduled successfully." : "Post synchronized to global stream.",
      post: postRecord 
    });
    
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET() {
   // In a real app: return all posts from DB.
   return NextResponse.json({ posts: [] });
}
