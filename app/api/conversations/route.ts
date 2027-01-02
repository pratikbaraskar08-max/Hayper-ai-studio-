import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Please sign in to view saved chats." }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("conversations")
    .select("id,title,updated_at")
    .eq("user_id", user.id)
    .eq("archived", false)
    .order("updated_at", { ascending: false })
    .limit(40);

  if (error) return NextResponse.json({ error: "Could not load chat history." }, { status: 500 });
  return NextResponse.json({ conversations: data ?? [] });
}
