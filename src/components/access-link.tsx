"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import {createClient} from "@/lib/supabase/browser";
export function AccessLink({className="btn primary",children="Get API access"}:{className?:string;children?:React.ReactNode}){
 const [signedIn,setSignedIn]=useState(false);
 useEffect(()=>{const supabase=createClient();supabase.auth.getUser().then(({data})=>setSignedIn(!!data.user)).catch(()=>setSignedIn(false));const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>setSignedIn(!!session?.user));return()=>subscription.unsubscribe()},[]);
 return <Link className={className} href={signedIn?"/dashboard":"/login"}>{signedIn?"Dashboard":children}</Link>;
}
