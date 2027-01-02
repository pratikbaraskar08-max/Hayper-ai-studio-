"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Bot, MessageSquare, Search, Code2, Image as ImageIcon, Video,
  Mic2, Folder, Settings, Plus, Paperclip, ArrowUp, Sparkles,
  Menu, PanelLeftClose, Globe2, X
} from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };
type Conversation = { id: string; title: string; updated_at: string };

const tools = [
  { label: "Web Search", icon: Search },
  { label: "Deep Research", icon: Globe2 },
  { label: "Code Studio", icon: Code2 },
  { label: "Image Studio", icon: ImageIcon },
  { label: "Video Motion", icon: Video },
  { label: "Voice Studio", icon: Mic2 }
];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/conversations").then(async response => {
      if (!response.ok) return;
      const data = await response.json();
      if (active) setConversations(data.conversations ?? []);
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  async function openConversation(id: string) {
    if (busy) return;
    setNotice("");
    try {
      const response = await fetch(`/api/conversations/${id}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not open chat.");
      setConversationId(data.conversation.id);
      setMessages((data.messages ?? []).map((item: { role: "user" | "assistant"; content: string }) => ({ role: item.role, content: item.content })));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not open chat.");
    }
  }

  async function sendMessage(event?: FormEvent) {
    event?.preventDefault();
    const text = prompt.trim();
    if (!text || busy) return;
    setPrompt("");
    setNotice("");
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setBusy(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, conversationId })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The AI service is not configured yet.");
      setMessages([...next, { role: "assistant", content: data.reply }]);
      if (data.conversationId) {
        setConversationId(data.conversationId);
        const historyResponse = await fetch("/api/conversations");
        if (historyResponse.ok) {
          const historyData = await historyResponse.json();
          setConversations(historyData.conversations ?? []);
        }
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="shell">
      {sidebarOpen && <aside className="sidebar">
        <div className="brand"><img src="/hayper-logo.svg" alt="HAYPER AI" /><span>HAYPER <b>AI</b></span></div>
        <button className="new-chat" onClick={() => { setMessages([]); setConversationId(null); setNotice(""); }}><Plus size={17}/> New chat</button>
        <div className="nav-label">RECENT CHATS</div>
        <div className="history-list">
          {conversations.length === 0 ? <div className="history-empty">Your saved chats will appear here.</div> : conversations.map(chat => <button className={`history-item ${conversationId === chat.id ? "selected" : ""}`} key={chat.id} onClick={() => void openConversation(chat.id)} title={chat.title}><MessageSquare size={14}/><span>{chat.title}</span></button>)}
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          <button className="nav-item active"><MessageSquare/> AI Chat</button>
          <button className="nav-item"><Search/> Web Search</button>
          <button className="nav-item"><Code2/> Code Studio</button>
          <button className="nav-item"><ImageIcon/> Image Studio</button>
          <button className="nav-item"><Video/> Video Motion</button>
          <button className="nav-item"><Mic2/> Voice Studio</button>
          <button className="nav-item"><Folder/> My Files</button>
        </nav>
        <div className="sidebar-bottom">
          <Link className="nav-item" href="/memories"><Settings/> Memory & Settings</Link>
          <div className="profile"><div className="avatar">H</div><div><strong>Guest workspace</strong><small>Sign in to sync chats</small></div></div>
        </div>
      </aside>}
      <section className="main-panel">
        <header className="topbar">
          <button className="icon-button" aria-label="Toggle sidebar" onClick={() => setSidebarOpen(!sidebarOpen)}>{sidebarOpen ? <PanelLeftClose/> : <Menu/>}</button>
          <div className="model-pill"><Sparkles size={15}/> HAYPER AI <span>Preview</span></div>
          <Link className="signin" href="/login">Log in</Link>
        </header>
        <div className="content">
          {messages.length === 0 ? <div className="welcome">
            <div className="hero-logo"><img src="/hayper-logo.svg" alt="HAYPER AI robot logo"/></div>
            <div className="eyebrow"><Sparkles size={14}/> YOUR AI WORKSPACE</div>
            <h1>What will you<br/><em>create today?</em></h1>
            <p>Ask anything, explore ideas, or start building something amazing.</p>
            <div className="tool-grid">
              {tools.map(({label, icon: Icon}) => <button className="tool-card" key={label} onClick={() => setNotice(label + " integration is planned; it is not connected yet.")}><Icon/><span>{label}</span></button>)}
            </div>
          </div> : <div className="conversation">
            {messages.map((message, index) => <div className={`message ${message.role}`} key={index}>
              <div className="message-avatar">{message.role === "assistant" ? <Bot size={18}/> : "You"}</div>
              <div className="message-body">{message.content}</div>
            </div>)}
            {busy && <div className="message assistant"><div className="message-avatar"><Bot size={18}/></div><div className="message-body typing">HAYPER AI is thinking…</div></div>}
          </div>}
          {notice && <div className="notice"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15}/></button></div>}
          <form className="composer" onSubmit={sendMessage}>
            <textarea value={prompt} onChange={e => setPrompt(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void sendMessage(); } }} placeholder="Message HAYPER AI…" rows={2}/>
            <div className="composer-footer"><button type="button" className="attach" onClick={() => setNotice("File upload will be enabled in the files module.")}><Paperclip size={17}/><span>Attach</span></button><span className="hint">AI can make mistakes. Verify important information.</span><button className="send" type="submit" disabled={!prompt.trim() || busy} aria-label="Send message"><ArrowUp size={19}/></button></div>
          </form>
          <footer>HAYPER AI · Built for curiosity and creation</footer>
        </div>
      </section>
    </main>
  );
}