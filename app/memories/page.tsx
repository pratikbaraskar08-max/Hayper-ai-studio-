"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Brain, Plus, Trash2 } from "lucide-react";

type Memory = { id: string; content: string; created_at: string };

export default function MemoriesPage() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  async function loadMemories() {
    setLoading(true);
    try {
      const response = await fetch("/api/memories");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load memories.");
      setMemories(data.memories ?? []);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not load memories.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadMemories(); }, []);

  async function addMemory(event: FormEvent) {
    event.preventDefault();
    if (!content.trim() || saving) return;
    setSaving(true);
    setNotice("");
    try {
      const response = await fetch("/api/memories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save memory.");
      setMemories(current => [data.memory, ...current]);
      setContent("");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not save memory.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteMemory(id: string) {
    const response = await fetch("/api/memories?id=" + encodeURIComponent(id), { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) {
      setNotice(data.error || "Could not delete memory.");
      return;
    }
    setMemories(current => current.filter(memory => memory.id !== id));
  }

  return (
    <main className="memory-page">
      <header className="memory-header">
        <Link href="/" className="memory-back"><ArrowLeft size={18}/> Back to chat</Link>
        <div className="memory-brand"><Brain size={20}/> HAYPER AI Memory</div>
        <Link href="/login" className="memory-login">Log in</Link>
      </header>
      <section className="memory-content">
        <div className="memory-eyebrow">PERSONALIZATION</div>
        <h1>Memory</h1>
        <p className="memory-intro">Save details you want HAYPER AI to use in future conversations. You can review or delete each memory here.</p>
        <form className="memory-form" onSubmit={addMemory}>
          <label htmlFor="memory-content">Add a memory</label>
          <textarea id="memory-content" value={content} onChange={event => setContent(event.target.value)} maxLength={2000} placeholder="Example: I prefer concise answers in Hindi." rows={3}/>
          <div className="memory-form-footer"><span>{content.length}/2000</span><button type="submit" disabled={!content.trim() || saving}><Plus size={16}/>{saving ? "Saving…" : "Save memory"}</button></div>
        </form>
        {notice && <div className="memory-notice">{notice}</div>}
        <div className="memory-list-title">Saved memories <span>{memories.length}</span></div>
        {loading ? <p className="memory-empty">Loading memories…</p> : memories.length === 0 ? <p className="memory-empty">No saved memories yet. Add one above to get started.</p> : memories.map(memory => (
          <article className="memory-item" key={memory.id}>
            <p>{memory.content}</p>
            <button aria-label="Delete memory" onClick={() => void deleteMemory(memory.id)}><Trash2 size={16}/></button>
          </article>
        ))}
        <p className="memory-footnote">Memories are private to your signed-in account and protected by database row-level security.</p>
      </section>
    </main>
  );
}
