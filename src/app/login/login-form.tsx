"use client";
import Link from "next/link";
import {useSearchParams} from "next/navigation";

export default function LoginForm(){
 const search=useSearchParams();
 const requested=search.get("next")||"/dashboard";
 const next=requested.startsWith("/")&&!requested.startsWith("//")?requested:"/dashboard";
 const error=search.get("error");
 const message=error==="access_denied"?"Infinite Flight authorization was cancelled.":error==="oauth_callback"?"Infinite Flight sign-in could not be completed. Please try again.":error?"Infinite Flight sign-in failed. Please try again.":null;
 return <main className="auth"><div className="authcard">
  <Link className="brand-glyph auth-logo" href="/" aria-label="NEX home"><img src="/images/nex-square.png" alt="NEX"/></Link>
  <section style={{marginTop:28}}><div className="eyebrow">DEVELOPER PORTAL</div><h1 style={{fontSize:36,margin:"20px 0 10px"}}>Welcome to NEX.</h1>
   <p className="muted">Use your Infinite Flight account to access the NEX developer platform.</p>
   <a className="btn primary if-login-button" href={"/auth/infinite-flight?next="+encodeURIComponent(next)}>
    <span aria-hidden="true" style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:30,height:30,background:"#111",borderRadius:7,padding:5,flexShrink:0}}><img src="https://webcdn.infiniteflight.com/static/svgs/logo_white.svg" alt="" style={{width:"100%",height:"100%",objectFit:"contain"}}/></span>
    Continue with Infinite Flight <span aria-hidden="true">↗</span>
   </a>
   {message&&<p className="auth-message" role="alert">{message}</p>}
   <p className="auth-footnote">New to NEX? Your developer account is created automatically after your first Infinite Flight sign-in.</p>
  </section>
 </div></main>;
}
