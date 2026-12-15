"use client";
import {useState} from "react";

export default function Access(){
 const [name,setName]=useState(""),[developer,setDeveloper]=useState(""),[url,setUrl]=useState(""),[type,setType]=useState("confidential");
 const [scopes,setScopes]=useState(["events"]),[redirects,setRedirects]=useState(""),[reason,setReason]=useState(""),[position,setPosition]=useState("");
 const [msg,setMsg]=useState(""),[reveal,setReveal]=useState(""),[clientId,setClientId]=useState(""),[busy,setBusy]=useState(false);
 const wantsWrite=scopes.includes("events:write");
 function toggleScope(scope:string,checked:boolean){setScopes(old=>checked?[...old,scope]:old.filter(x=>x!==scope));}
 async function submit(e:React.FormEvent){
  e.preventDefault();setBusy(true);setReveal("");setClientId("");
  try{
   const r=await fetch("/api/clients",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({client_name:name,developer_name:developer,website_url:url,client_type:type,scopes,redirect_uris:redirects.split("\n").map(x=>x.trim()).filter(Boolean),event_write_reason:reason,ifc_community_position:position})});
   const d=await r.json();setMsg(r.ok?(d.status==="pending"?"Application submitted for administrator review.":"Client created."):(d.error||"Request failed."));
   if(r.ok){setClientId(d.client_id||"");if(d.reveal_url)setReveal(d.reveal_url);}
  }catch{setMsg("Could not submit the application. Please try again.");}finally{setBusy(false);}
 }
 return <section className="panel">
  <div className="eyebrow">API ACCESS</div><h2>Register an application.</h2>
  <p className="muted">Create separate credentials and request only the scopes your integration needs. Confidential clients are server-side; public clients use PKCE.</p>
  <form className="form" onSubmit={submit}>
   <div className="field"><label>Client name</label><input required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)}/></div>
   <div className="field"><label>Developer name</label><input required minLength={2} maxLength={80} value={developer} onChange={e=>setDeveloper(e.target.value)}/></div>
   <div className="field"><label>Website URL</label><input required type="url" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://your-website.com"/><small className="muted">This website origin is registered for browser API access automatically after your application is approved. You can use additional paths on the same domain.</small></div>
   <div className="field"><label>OAuth client type</label><select value={type} onChange={e=>setType(e.target.value)}><option value="confidential">Confidential — server side</option><option value="public">Public PKCE — browser / mobile / desktop</option></select></div>
   {type==="public"&&<div className="field"><label>Redirect URIs (one per line)</label><textarea required rows={3} value={redirects} onChange={e=>setRedirects(e.target.value)} placeholder="https://your-app.example/callback"/></div>}
   <div className="field"><label>API permissions</label>
    {["events","atc-schedule"].map(s=><label key={s} className="muted scope-option"><input type="checkbox" checked={scopes.includes(s)} onChange={e=>toggleScope(s,e.target.checked)}/> <span><strong>{s}</strong><small>{s==="events"?"Read community event listings.":"Read IFATC schedule data."}</small></span></label>)}
    <label className="muted scope-option restricted-scope"><input type="checkbox" checked={wantsWrite} onChange={e=>toggleScope("events:write",e.target.checked)}/> <span><strong>POST · Add event <em>Admin approval required</em></strong><small>Submit a new community event. This permission is reviewed separately and is not granted automatically.</small></span></label>
   </div>
   {wantsWrite&&<div className="event-write-request">
    <div className="eyebrow">RESTRICTED ENDPOINT REQUEST</div>
    <p className="muted">To request POST /v1/events access, tell us how your integration will use it and what responsibility you hold in the Infinite Flight Community. This information is included in the administrator review.</p>
    <div className="field"><label>Why does your application need to submit events?</label><textarea required minLength={20} maxLength={1200} rows={4} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Explain the events you organize or manage, who will use this integration, and why API submission is needed."/></div>
    <div className="field"><label>Your position in the Infinite Flight Community</label><textarea required minLength={3} maxLength={300} rows={2} value={position} onChange={e=>setPosition(e.target.value)} placeholder="e.g. Event Coordinator at [organization], community staff, event host..."/></div>
   </div>}
   <button className="btn primary" disabled={busy||!scopes.length|| (wantsWrite&&(reason.trim().length<20||position.trim().length<3))}>{busy?"Submitting…":"Submit application"}</button>
  </form>
  <p className="muted">{msg}</p>
  {clientId&&<div className="panel"><p className="muted">Client ID</p><input readOnly value={clientId}/></div>}
  {reveal&&<div className="panel"><p className="muted">One-time secret reveal link — copy it now. It expires in 30 minutes and can be opened once.</p><a className="btn primary" href={reveal}>Reveal credentials ↗</a></div>}
 </section>;
}
