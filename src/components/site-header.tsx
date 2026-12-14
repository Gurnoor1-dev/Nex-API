"use client";
import Link from "next/link";
import {useState} from "react";
const links=[["Product","/"],["Documentation","/docs"],["Pricing","/pricing"],["Sandbox","/sandbox"],["Status","/status"],["Changelog","/changelog"]];
export function SiteHeader(){
 const [open,setOpen]=useState(false);
 return <header className="site-header wrap">
  <Link className="brand-glyph header-logo" href="/" onClick={()=>setOpen(false)} aria-label="NEX home"><img src="/images/nex-square.png" alt="NEX"/></Link>
  <nav className="site-nav-desktop" aria-label="Main navigation">{links.map(([label,href])=><Link href={href} key={href}>{label}</Link>)}</nav>
  <div className="header-menu-wrap">
   <button className={"menu-toggle"+(open?" is-open":"")} aria-label={open?"Close menu":"Open menu"} aria-expanded={open} aria-controls="site-menu" onClick={()=>setOpen(!open)}><span/><span/><span/></button>
   <div id="site-menu" className={"site-menu"+(open?" is-open":"")} aria-hidden={!open}>
    <div className="site-menu-label">EXPLORE NEX</div>
    {links.map(([label,href])=><Link href={href} key={href} tabIndex={open?0:-1} onClick={()=>setOpen(false)}>{label}<span>↗</span></Link>)}
    <div className="site-menu-divider"/>
    <Link className="site-menu-cta" href="/login" tabIndex={open?0:-1} onClick={()=>setOpen(false)}>Get API access <span>↗</span></Link>
   </div>
  </div>
 </header>;
}
