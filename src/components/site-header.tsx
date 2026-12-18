"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar, Badge, Box, Button, Flex, HStack, IconButton, NavigationMenu, Text } from "@chakra-ui/react";
import { ArrowUpRight, BookOpen, CalendarDays, LayoutDashboard, Menu, Moon, RadioTower, ShieldCheck, Sun, X } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";

function applyTheme(dark: boolean) {
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.dataset.theme = dark ? "dark" : "light";
  try { localStorage.setItem("veyro-theme", dark ? "dark" : "light"); } catch {}
}

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => { const root=document.documentElement; setDark(root.dataset.theme==="dark"||root.classList.contains("dark")); }, []);
  return <IconButton aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} variant="ghost" size="sm" onClick={() => { const next=!dark; setDark(next); applyTheme(next); }}>{dark ? <Sun size={17}/> : <Moon size={17}/>}</IconButton>;
}

export function SiteHeader() {
  const [dark, setDark] = useState(false);
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [avatar, setAvatar] = useState("");
  const [username, setUsername] = useState("");
  useEffect(() => {
    const root = document.documentElement;
    setDark(root.dataset.theme === "dark" || root.classList.contains("dark"));
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      const user = data.user;
      setSignedIn(!!user);
      setAvatar(typeof user?.user_metadata?.if_avatar_url === "string" ? user.user_metadata.if_avatar_url : "");
      setUsername(String(user?.user_metadata?.if_username || ""));
    }).catch(() => setSignedIn(false));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(!!session?.user);
      setAvatar(typeof session?.user?.user_metadata?.if_avatar_url === "string" ? session.user.user_metadata.if_avatar_url : "");
      setUsername(String(session?.user?.user_metadata?.if_username || ""));
    });
    return () => subscription.unsubscribe();
  }, []);
  const toggleTheme = () => { const next = !dark; setDark(next); applyTheme(next); };
  const nav = <NavigationMenu.Root className="nex-navigation" positioning={{ gutter: 8 }}>
    <NavigationMenu.List>
      <NavigationMenu.Item value="docs">
        <NavigationMenu.Trigger>Documentation</NavigationMenu.Trigger>
        <NavigationMenu.Content>
          <Box display="grid" gridTemplateColumns="repeat(2,minmax(150px,1fr))" gap="2" p="3" minW="340px">
            <NavigationMenu.Link asChild><Link href="/docs/quickstart"><BookOpen size={14}/> Quickstart</Link></NavigationMenu.Link>
            <NavigationMenu.Link asChild><Link href="/docs/authorization"><ShieldCheck size={14}/> Authorization</Link></NavigationMenu.Link>
            <NavigationMenu.Link asChild><Link href="/docs/events"><CalendarDays size={14}/> Events API</Link></NavigationMenu.Link>
            <NavigationMenu.Link asChild><Link href="/docs/atc-schedule"><RadioTower size={14}/> ATC schedule</Link></NavigationMenu.Link>
          </Box>
        </NavigationMenu.Content>
      </NavigationMenu.Item>
      <NavigationMenu.Item value="sandbox"><NavigationMenu.Link asChild><Link href="/sandbox">Sandbox</Link></NavigationMenu.Link></NavigationMenu.Item>
      <NavigationMenu.Item value="pricing"><NavigationMenu.Link asChild><Link href="/pricing">Pricing</Link></NavigationMenu.Link></NavigationMenu.Item>
      <NavigationMenu.Item value="status"><NavigationMenu.Link asChild><Link href="/status">Status</Link></NavigationMenu.Link></NavigationMenu.Item>
    </NavigationMenu.List>
  </NavigationMenu.Root>;
  return (
    <header className="nex-header">
      <Link href="/" className="nex-brand"><img src="/images/nex-square.png" alt="NEX"/><span>NEX <Text as="span" color="fg.muted" fontSize="xs" fontWeight="500">/ API</Text></span></Link>
      <Box className="nex-nav">{nav}</Box>
      <HStack className="nex-header-actions" gap="2">
        {signedIn && <HStack gap="2" hideBelow="lg"><Avatar.Root size="xs"><Avatar.Fallback name={username || "Infinite Flight"}/>{avatar&&<Avatar.Image src={avatar}/>}</Avatar.Root><Text fontSize="xs" color="fg.muted">{username || "Developer"}</Text></HStack>}
        <IconButton aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} variant="ghost" size="sm" onClick={toggleTheme}>{dark ? <Sun size={17}/> : <Moon size={17}/>}</IconButton>
        <Link href={signedIn ? "/dashboard" : "/login"}><Button size="sm" colorPalette="blue">{signedIn ? <><LayoutDashboard size={14}/> Dashboard</> : <>Get API access <ArrowUpRight size={14}/></>}</Button></Link>
        <IconButton className="nex-header-mobile" aria-label={open ? "Close navigation" : "Open navigation"} variant="outline" size="sm" onClick={() => setOpen(!open)}>{open ? <X size={17}/> : <Menu size={17}/>}</IconButton>
      </HStack>
      {open && <Box position="absolute" top="calc(100% + 1px)" left="0" right="0" p="4" bg="bg.panel" borderBottomWidth="1px" borderColor="border" display="grid" gap="3" zIndex="100"><Box display="grid" gap="3" fontSize="sm"><Link href="/docs">Documentation</Link><Link href="/sandbox">Sandbox</Link><Link href="/pricing">Pricing</Link><Link href="/status">Status</Link></Box><Link href={signedIn ? "/dashboard" : "/login"}><Button w="full" colorPalette="blue">{signedIn ? "Open dashboard" : "Get API access"}</Button></Link></Box>}
    </header>
  );
}
