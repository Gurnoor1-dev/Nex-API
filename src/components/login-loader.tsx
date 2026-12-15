"use client";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
export function LoginLoader(){
 const [ready,setReady]=useState(false);
 useEffect(()=>{const timer=window.setTimeout(()=>setReady(true),1250);return()=>window.clearTimeout(timer)},[]);
 if(ready)return null;
 return <div className="boot-screen" role="status" aria-live="polite"><img className="boot-logo" src="/images/nex-square.png" alt=""/><div className="boot-line"><span/></div><p>PREPARING YOUR NEX WORKSPACE</p><small>SECURE ACCESS · INFINITE FLIGHT</small></div>;
}
export function NavigationLoader(){
 const pathname=usePathname();const [visible,setVisible]=useState(false);
 useEffect(()=>{setVisible(true);const timer=window.setTimeout(()=>setVisible(false),1100);return()=>window.clearTimeout(timer)},[pathname]);
 if(!visible)return null;
 return <div className="route-loader" role="status" aria-label="Loading page"><span/></div>;
}
