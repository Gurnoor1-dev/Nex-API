"use client";
import Link from "next/link";
import {useState} from "react";
import {useRouter,useSearchParams} from "next/navigation";
import {createClient} from "@/lib/supabase/browser";
export default function LoginForm(){
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[msg,setMsg]=useState(""),[busy,setBusy]=useState(false);
 const router=useRouter(),search=useSearchParams(),db=createClient();
 async function submit(e:React.FormEvent){
  e.preventDefault();setBusy(true);setMsg("");
  try{const {error}=await db.auth.signInWithPassword({email,password});if(error)throw error;const next=search.get("next")||"/dashboard";router.push(next.startsWith("/")&&!next.startsWith("//")?next:"/dashboard");router.refresh();}
  catch(error){setMsg(error instanceof Error?error.message:"Unable to sign in.");}finally{setBusy(false);}
 }
 return <main className="auth"><div className="authcard">
  <Link className="brand-glyph auth-logo" href="/" aria-label="NEX home"><img src="/images/nex-square.png" alt="NEX"/></Link>
  <section style={{marginTop:28}}><div className="eyebrow">DEVELOPER PORTAL</div><h1 style={{fontSize:36,margin:"20px 0 10px"}}>Welcome to NEX.</h1>
   <p className="muted">Sign in with your Infinite Flight account or use your existing email credentials.</p>
   <a className="btn primary if-login-button" href="/auth/infinite-flight"><span className="if-mark">IF</span> Continue with Infinite Flight <span aria-hidden="true">↗</span></a>
   <div className="auth-separator"><span>OR SIGN IN WITH EMAIL</span></div>
   <form className="form" onSubmit={submit}>
    <div className="field"><label htmlFor="email">Email address</label><input id="email" required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></div>
    <div className="field"><label htmlFor="password">Password</label><input id="password" required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password"/></div>
    <button className="btn" disabled={busy}>{busy?"Signing in…":"Sign in with email"}</button>
   </form>
   {msg&&<p className="auth-message" role="alert">{msg}</p>}
   <p className="auth-footnote">New to NEX? Sign in with Infinite Flight to get started.</p>
  </section>
 </div></main>;
}
