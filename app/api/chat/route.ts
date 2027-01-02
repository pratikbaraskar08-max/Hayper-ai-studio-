import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type ChatMessage = { role: "user" | "assistant"; content: string };

export async function POST(request: Request) {
  try {
    const body = await request.json() as { messages?: ChatMessage[]; conversationId?: string | null };
    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return NextResponse.json({ error: "Please send at least one message." }, { status: 400 });
    }
    const messages = body.messages.slice(-20);
    if (messages.some((m) => !m || !["user", "assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 30000)) {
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

    // Save only for authenticated users. Guest chats remain available in the current browser session.
    let savedConversationId: string | null = null;
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        let conversationId = body.conversationId || null;
        if (conversationId) {
          const { data: ownedConversation } = await supabase
            .from("conversations").select("id").eq("id", conversationId).eq("user_id", user.id).maybeSingle();
          if (!ownedConversation) conversationId = null;
        }
        if (!conversationId) {
          const firstUserMessage = messages.find((m) => m.role === "user")?.content || "New chat";
          const title = firstUserMessage.replace(/\\s+/g, " ").slice(0, 72);
          const { data: conversation, error } = await supabase
            .from("conversations").insert({ user_id: user.id, title }).select("id").single();
          if (error) throw error;
          conversationId = conversation.id;
        }
        const lastUserMessage = [...messages].reverse().find((m) => m.role === "user");
        const rows = [
          ...(lastUserMessage ? [{ conversation_id: conversationId, user_id: user.id, role: "user", content: lastUserMessage.content }] : []),
          { conversation_id: conversationId, user_id: user.id, role: "assistant", content: reply }
        ];
        const { error: messageError } = await supabase.from("messages").insert(rows);
        if (messageError) throw messageError;
        await supabase.from("conversations").update({ updated_at: new Date().toISOString() }).eq("id", conversationId).eq("user_id", user.id);
        savedConversationId = conversationId;
      }
    } catch (saveError) {
      // Do not discard a successful AI answer if chat-history persistence is temporarily unavailable.
      console.error("HAYPER AI chat history save failed:", saveError);
    }
    return NextResponse.json({ reply, conversationId: savedConversationId });
  } catch {
    return NextResponse.json({ error: "Unable to process this request." }, { status: 500 });
  }
}
