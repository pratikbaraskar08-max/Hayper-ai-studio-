import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: Context) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Please sign in to open saved chats." }, { status: 401 });
  }

  const { id } = await context.params;
  const { data: conversation, error: conversationError } = await supabase
    .from("conversations")
    .select("id,title")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (conversationError || !conversation) {
    return NextResponse.json({ error: "Chat not found." }, { status: 404 });
  }

  const { data: messages, error: messagesError } = await supabase
    .from("messages")
    .select("id,role,content,created_at")
    .eq("conversation_id", id)
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(200);

  if (messagesError) return NextResponse.json({ error: "Could not load this chat." }, { status: 500 });
  return NextResponse.json({ conversation, messages: messages ?? [] });
}
