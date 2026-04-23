import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY || "fallback_key_for_build");

export async function POST(req: Request) {
  try {
    const { email, workspaceName } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // In a development environment without an API key, we simulate the email dispatch
    if (!process.env.RESEND_API_KEY) {
      console.warn("⚠️ RESEND_API_KEY is not defined in .env.local. Simulating email dispatch to: " + email);
      
      // Simulate network cluster parsing delay
      await new Promise((resolve) => setTimeout(resolve, 800));
      return NextResponse.json({ message: "Network simulated. Provide RESEND_API_KEY to strictly transmit." });
    }

    const { data, error } = await resend.emails.send({
      from: "SIDAZ-M Core <onboarding@resend.dev>", // Note: Resend requires a verified domain in production. onboarding@resend.dev works for testing to your own email.
      to: [email],
      subject: `[SIDAZ-M] Operational Invitation: ${workspaceName}`,
      html: `
        <div style="font-family: 'Courier New', Courier, monospace; background-color: #050505; color: #ffffff; padding: 40px; text-align: center; border: 2px solid #DFFF00;">
          <h1 style="color: #DFFF00; letter-spacing: 4px; text-transform: uppercase;">SIDAZ-M CORE ENGINE</h1>
          <p style="color: #888888; font-size: 12px; text-transform: uppercase; letter-spacing: 2px;">Secure Node Transmission</p>
          <hr style="border: 0; border-top: 1px dashed #DFFF00; margin: 30px 0;" />
          <h2 style="margin-bottom: 20px; font-weight: normal;">You have been assigned to an operational cluster.</h2>
          <p style="font-size: 18px; font-weight: bold; padding: 15px 30px; border: 1px solid rgba(223, 255, 0, 0.3); background-color: rgba(223, 255, 0, 0.05); display: inline-block; border-radius: 12px; text-transform: uppercase;">
            Cluster: ${workspaceName}
          </p>
          <p style="margin-top: 40px; color: #555555; text-transform: uppercase; font-size: 12px; letter-spacing: 1px;">Initialize network protocols to accept.</p>
          <a href="${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}" style="display: inline-block; margin-top: 20px; padding: 16px 32px; background-color: #DFFF00; color: #000000; text-decoration: none; font-weight: 900; border-radius: 8px; text-transform: uppercase; letter-spacing: 2px;">Accept Invitation</a>
        </div>
      `,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ message: "Email payload successfully transmitted." });

  } catch (error: any) {
    console.error("Mailer Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
