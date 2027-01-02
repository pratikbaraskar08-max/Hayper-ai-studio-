"use client";
import { ShieldCheck, LockKeyhole, Mail, Bot, AlertCircle } from "lucide-react";

export default function AdminHome() {
  return <main className="admin-shell">
    <section className="admin-card">
      <div className="admin-mark"><Bot size={30}/></div>
      <div className="admin-kicker"><ShieldCheck size={14}/> PRIVATE CONTROL CENTER</div>
      <h1>HAYPER AI <span>Admin</span></h1>
      <p className="subtitle">Manage your AI workspace, users and services from one secure place.</p>
      <div className="field"><label htmlFor="email">Administrator email</label><div><Mail size={17}/><input id="email" type="email" placeholder="admin@example.com" autoComplete="username"/></div></div>
      <div className="field"><label htmlFor="password">Password</label><div><LockKeyhole size={17}/><input id="password" type="password" placeholder="Enter your password" autoComplete="current-password"/></div></div>
      <button className="login" disabled>Authentication setup required</button>
      <div className="setup-note"><AlertCircle size={16}/><span>Admin sign-in is not active yet. Connect a verified authentication provider and enforce server-side admin roles before enabling access.</span></div>
      <small>HAYPER AI Admin · Separate application</small>
    </section>
  </main>;
}