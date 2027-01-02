import { NextResponse } from "next/server";
export async function GET() {
  return NextResponse.json({
    app: "HAYPER AI",
    status: "scaffold-ready",
    aiConfigured: Boolean(process.env.OPENAI_API_KEY)
  });
}