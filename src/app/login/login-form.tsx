"use client";
import Link from "next/link";
import {useState} from "react";
import {useRouter, useSearchParams} from "next/navigation";
import {createClient} from "@/lib/supabase/browser";

export default function LoginForm() {
  const [mode, setMode] = useState("login"), [email, setEmail] = useState(""), [password, setPassword] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const router = useRouter(), search = useSearchParams(), db = createClient();
  async function submit(e:React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg("");
    try {
      if (mode === "signup") {
        const {error} = await db.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+"/auth/callback?next=/dashboard"}});
        if (error) throw error; setMsg("Check your email to confirm your account, then sign in.");
      } else {
        const {error} = await db.auth.signInWithPassword({email,password});
        if (error) throw error; const next=search.get("next")||"/dashboard";
        router.push(next.startsWith("/")&&!next.startsWith("//")?next:"/dashboard"); router.refresh();
      }
    } catch (error) { setMsg(error instanceof Error?error.message:"Authentication failed."); }
    finally { setBusy(false); }
  }
  async function oauth(provider:"github"|"google") {
    setBusy(true); setMsg("");
    try { const {error}=await db.auth.signInWithOAuth({provider,options:{redirectTo:window.location.origin+"/auth/callback?next=/dashboard"}}); if(error) throw error; }
    catch(error) { setMsg(error instanceof Error?error.message:"OAuth sign-in failed."); setBusy(false); }
  }
  async function reset() {
    if(!email){setMsg("Enter your email address first.");return;} setBusy(true);
    try { const {error}=await db.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+"/auth/callback?next=/reset-password"}); if(error)throw error; setMsg("If the account exists, a password reset link has been sent."); }
    catch(error) { setMsg(error instanceof Error?error.message:"Unable to request password reset."); }
    finally { setBusy(false); }
  }
  return (
    <main className="auth"><div className="authcard">
      <Link className="wordmark" href="/" aria-label="NEX home"><span className="brand-glyph"><img src="/images/nex-square.png" alt="" /></span><span>NEX</span><small>/ VEYRO</small></Link>
      <section style={{marginTop:28}}>
        <div className="eyebrow">DEVELOPER PORTAL</div>
        <h1 style={{fontSize:36,margin:"20px 0 10px"}}>{mode==="login"?"Welcome back.":"Create your account."}</h1>
        <p className="muted">Manage your NEX applications, scopes and credentials.</p>
        <div className="form" style={{marginTop:22}}>
          <button className="btn" disabled={busy} onClick={()=>oauth("github")}>Continue with GitHub</button>
          <button className="btn" disabled={busy} onClick={()=>oauth("google")}>Continue with Google</button>
        </div>
        <p className="muted" style={{marginTop:24}}>OR CONTINUE WITH EMAIL</p>
        <form className="form" onSubmit={submit}>
          <div className="field"><label htmlFor="email">Email</label><input id="email" required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></div>
          <div className="field"><label htmlFor="password">Password</label><input id="password" required minLength={8} type="password" autoComplete={mode==="login"?"current-password":"new-password"} value={password} onChange={e=>setPassword(e.target.value)}/></div>
          <button className="btn primary" disabled={busy}>{busy?"Please wait…":mode==="login"?"Sign in":"Create account"}</button>
        </form>
        {mode==="login"&&<button className="btn" style={{marginTop:12}} disabled={busy} onClick={reset}>Forgot password?</button>}
        {msg&&<p className="muted" role="status">{msg}</p>}
        <p className="muted" style={{marginTop:22}}>{mode==="login"?"New to NEX?":"Already registered?"}{" "}
          <button className="btn" onClick={()=>setMode(mode==="login"?"signup":"login")}>{mode==="login"?"Create account":"Sign in"}</button>
        </p>
      </section>
    </div></main>
  );
}
