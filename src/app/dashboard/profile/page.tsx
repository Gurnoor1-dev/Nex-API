"use client";
import {useEffect,useState} from "react";
import {createClient} from "@/lib/supabase/browser";

export default function Profile(){
 const [discord,setDiscord]=useState(""),[discordId,setDiscordId]=useState(""),[ifc,setIfc]=useState(""),[msg,setMsg]=useState("");
 useEffect(()=>{createClient().auth.getUser().then(({data})=>setIfc(String(data.user?.user_metadata?.if_username||"Verified Infinite Flight account")));},[]);
 async function save(e:React.FormEvent){
  e.preventDefault();
  if(!/^\d{17,20}$/.test(discordId)){setMsg("Enter your Discord numeric user ID (17–20 digits) so NEX can send your credentials by DM.");return;}
  const s=createClient();const {data:{user}}=await s.auth.getUser();
  if(!user){setMsg("Sign in again.");return;}
  const {error}=await s.from("profiles").update({discord_username:discord,discord_user_id:discordId,updated_at:new Date().toISOString()}).eq("id",user.id);
  setMsg(error?.message||"Profile saved.");
 }
 return <section className="panel"><div className="eyebrow">DEVELOPER PROFILE</div><h2>Community identity</h2><form className="form" onSubmit={save}>
  <div className="field"><label>Infinite Flight account</label><input value={ifc} readOnly aria-readonly="true"/><small className="muted">Verified by Infinite Flight. This identity cannot be edited here.</small></div>
  <div className="field"><label>Discord username</label><input required value={discord} onChange={e=>setDiscord(e.target.value)}/></div>
  <div className="field"><label>Discord numeric user ID</label><input required inputMode="numeric" pattern="[0-9]{17,20}" value={discordId} onChange={e=>setDiscordId(e.target.value)}/><small className="muted">Required so NEX can deliver approval and one-time credential links by direct message.</small></div>
  <button className="btn primary">Save profile</button></form><p className="muted">{msg}</p></section>;
}
