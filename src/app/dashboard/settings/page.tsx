import {requireUser,profile} from "@/lib/auth";import Link from "next/link";
export default async function Settings(){
 const user=await requireUser();const userProfile=await profile(user.id);
 const username=String(user.user_metadata?.if_username||userProfile?.ifc_username||"Infinite Flight account");
 return <><div className="eyebrow">ACCOUNT / SETTINGS</div><h1>Account settings</h1><div className="surface"><h2>Signed-in account</h2><p className="muted">{username}</p><p className="muted">Authentication is provided exclusively by Infinite Flight. NEX does not use email/password sign-in.</p><Link className="btn" href="/dashboard/profile">Edit developer profile ↗</Link><p className="muted">Two-factor authentication and active-session management depend on the connected identity provider and are not represented as enabled here.</p></div></>;
}
