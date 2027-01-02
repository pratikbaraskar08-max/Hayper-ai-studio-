import { NextResponse } from "next/server";

export const runtime = "nodejs";

type ChatMessage = { role: "user" | "assistant"; content: string };

export async function POST(request: Request) {
  try {
    const body = await request.json() as { messages?: ChatMessage[] };
    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return NextResponse.json({ error: "Please send at least one message." }, { status: 400 });
    }
    const messages = body.messages.slice(-20);
    if (messages.some((m) => !["user", "assistant"].includes(m.role) || typeof m.content !== "string")) {
      return NextResponse.json({ error: "Invalid message format." }, { status: 400 });
    }
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "AI is not connected yet. Add OPENAI_API_KEY to the server environment to enable chat." }, { status: 503 });
    }
    const upstream = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are HAYPER AI, a helpful, honest, multilingual assistant. Reply in the user's language. Never claim tools or live access that are not available." },
          ...messages
        ],
        temperature: 0.7
      })
    });
    const result = await upstream.json();
    if (!upstream.ok) {
      return NextResponse.json({ error: result.error?.message || "The AI provider request failed." }, { status: upstream.status });
    }
    const reply = result.choices?.[0]?.message?.content;
    if (typeof reply !== "string") return NextResponse.json({ error: "The AI provider returned an empty response." }, { status: 502 });
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: "Unable to process this request." }, { status: 500 });
  }
}