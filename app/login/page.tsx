"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Mail, Lock, Chrome, Sparkles } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [mode,setMode] = useState<"login"|"signup">("login");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const supabase = createClient();
      const result = mode === "login"
        ? await supabase.auth.signInWithPassword({email,password})
        : await supabase.auth.signUp({email,password,options:{emailRedirectTo: location.origin + "/auth/callback"}});
      if (result.error) throw result.error;
      if (mode === "signup" && !result.data.session) setMessage("Account created. Check your email to confirm your address, then log in.");
      else router.replace("/");
    } catch (err) { setMessage(err instanceof Error ? err.message : "Authentication failed."); }
    finally { setBusy(false); }
  }
  async function google() {
    setBusy(true); setMessage("");
    try {
      const supabase=createClient();
      const {error}=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+"/auth/callback"}});
      if(error) throw error;
    } catch(err) {setMessage(err instanceof Error?err.message:"Google sign-in failed.");setBusy(false);}
  }
  return <main className="auth-shell"><section className="auth-card"><Link href="/" className="auth-brand"><img src="/hayper-logo.svg" alt="HAYPER AI"/> HAYPER <b>AI</b></Link><div className="auth-eyebrow"><Sparkles size={14}/> YOUR AI WORKSPACE</div><h1>{mode==="login"?"Welcome back":"Create your account"}</h1><p>Sign in to sync your HAYPER AI chats and workspace.</p><button className="google-auth" onClick={google} disabled={busy}><Chrome size={18}/> Continue with Google</button><div className="auth-separator">or continue with email</div><form onSubmit={submit}><label>Email address</label><div className="auth-input"><Mail size={17}/><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></div><label>Password</label><div className="auth-input"><Lock size={17}/><input type="password" required minLength={6} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters"/></div><button className="auth-submit" disabled={busy}>{busy?"Please wait…":mode==="login"?"Log in":"Create account"}</button></form>{message&&<div className="auth-message" role="status">{message}</div>}<div className="auth-switch">{mode==="login"?"New to HAYPER AI?":"Already have an account?"} <button onClick={()=>{setMode(mode==="login"?"signup":"login");setMessage("");}}>{mode==="login"?"Sign up":"Log in"}</button></div><Link className="guest-link" href="/">Continue as guest</Link></section></main>;
}
