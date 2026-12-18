"use client";

import { useState } from "react";
import { Button } from "@chakra-ui/react";
import { Ban } from "lucide-react";
import { toaster } from "@/components/ui/toaster";

export function RevokeToken({ id }: { id: string }) {
  const [busy, setBusy] = useState(false);
  async function revoke() {
    if (!window.confirm("Revoke this API token? Existing integrations using it will stop working.")) return;
    setBusy(true);
    try {
      const response = await fetch("/api/tokens/revoke", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token_id: id }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Unable to revoke token.");
      toaster.create({ title: "Token revoked", description: "Refresh the page to update the credential list.", type: "success" });
    } catch (error) {
      toaster.create({ title: "Could not revoke token", description: error instanceof Error ? error.message : "Please retry.", type: "error" });
    } finally { setBusy(false); }
  }
  return <Button size="xs" variant="outline" colorPalette="red" loading={busy} onClick={revoke}><Ban size={12}/> Revoke</Button>;
}
