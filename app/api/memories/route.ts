import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Please sign in to view memories." }, { status: 401 });

    const { data, error } = await supabase
      .from("user_memories")
      .select("id,content,created_at,updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(100);

    if (error) return NextResponse.json({ error: "Could not load memories." }, { status: 500 });
    return NextResponse.json({ memories: data ?? [] });
  } catch {
    return NextResponse.json({ error: "Unable to load memories." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Please sign in to save memories." }, { status: 401 });

    const body = await request.json() as { content?: unknown };
    if (typeof body.content !== "string" || !body.content.trim() || body.content.trim().length > 2000) {
      return NextResponse.json({ error: "Memory must contain 1–2000 characters." }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("user_memories")
      .insert({ user_id: user.id, content: body.content.trim() })
      .select("id,content,created_at,updated_at")
      .single();

    if (error) return NextResponse.json({ error: "Could not save memory." }, { status: 500 });
    return NextResponse.json({ memory: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Unable to save memory." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Please sign in to delete memories." }, { status: 401 });

    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "A memory ID is required." }, { status: 400 });

    const { error } = await supabase
      .from("user_memories")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) return NextResponse.json({ error: "Could not delete memory." }, { status: 500 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Unable to delete memory." }, { status: 500 });
  }
}
