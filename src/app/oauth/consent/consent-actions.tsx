"use client";

import { useState } from "react";
import { Button } from "@chakra-ui/react";
import { ShieldCheck } from "lucide-react";
import { toaster } from "@/components/ui/toaster";

export default function ConsentActions({ params }: { params: Record<string, string> }) {
  const [busy, setBusy] = useState(false);
  async function approve() {
    setBusy(true);
    try {
      const response = await fetch("/oauth/authorize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...params, decision: "approve" }) });
      const body = await response.json();
      if (!response.ok || !body.redirect_url) throw new Error(body.error || "Authorization failed.");
      window.location.assign(body.redirect_url);
    } catch (error) {
      toaster.create({ title: "Authorization failed", description: error instanceof Error ? error.message : "Please retry.", type: "error" });
      setBusy(false);
    }
  }
  return <Button colorPalette="blue" w="full" loading={busy} onClick={approve}><ShieldCheck size={15}/> Authorize application</Button>;
}
