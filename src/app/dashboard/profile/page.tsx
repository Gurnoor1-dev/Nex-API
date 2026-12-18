"use client";

import { useEffect, useState } from "react";
import { Avatar, Badge, Box, Button, Card, Field, Heading, HStack, Input, Text, VStack } from "@chakra-ui/react";
import { CheckCircle2, Save, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";
import { toaster } from "@/components/ui/toaster";

export default function Profile() {
  const [discord, setDiscord] = useState("");
  const [discordId, setDiscordId] = useState("");
  const [ifc, setIfc] = useState("");
  const [avatar, setAvatar] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    createClient().auth.getUser().then(({ data }) => {
      setIfc(String(data.user?.user_metadata?.if_username || "Verified Infinite Flight account"));
      setAvatar(typeof data.user?.user_metadata?.if_avatar_url === "string" ? data.user.user_metadata.if_avatar_url : "");
    });
  }, []);
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!/^\\d{17,20}$/.test(discordId)) {
      toaster.create({ title: "Invalid Discord ID", description: "Enter your Discord numeric user ID (17–20 digits).", type: "error" });
      return;
    }
    setSaving(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Your session expired. Sign in again.");
      const { error } = await supabase.from("profiles").update({
        discord_username: discord.trim(), discord_user_id: discordId.trim(), updated_at: new Date().toISOString(),
      }).eq("id", user.id);
      if (error) throw new Error(error.message);
      toaster.create({ title: "Profile saved", description: "Your developer contact details have been updated.", type: "success" });
    } catch (error) {
      toaster.create({ title: "Could not save profile", description: error instanceof Error ? error.message : "Please retry.", type: "error" });
    } finally { setSaving(false); }
  }
  return (
    <Box>
      <div className="nex-kicker">ACCOUNT / DEVELOPER PROFILE</div>
      <Heading as="h1" mt="3">Community identity</Heading>
      <Text color="fg.muted" fontSize="sm" mt="2">Manage the contact details associated with your NEX developer account.</Text>
      <Card.Root className="nex-panel" mt="6" maxW="760px">
        <Card.Body gap="5">
          <HStack gap="4">
            <Avatar.Root size="2xl"><Avatar.Fallback name={ifc}/>{avatar&&<Avatar.Image src={avatar}/>}</Avatar.Root>
            <Box><Heading size="md">{ifc}</Heading><HStack mt="2"><Badge colorPalette="green"><CheckCircle2 size={11}/> Verified by Infinite Flight</Badge><Badge colorPalette="blue">OAuth profile</Badge></HStack><Text color="fg.muted" fontSize="xs" mt="2">Your avatar is read from the verified Infinite Flight sign-in profile when the provider supplies one.</Text></Box>
          </HStack>
          <form onSubmit={save}>
            <VStack align="stretch" gap="4">
              <Field.Root><Field.Label>Infinite Flight account</Field.Label><Input value={ifc} readOnly/><Field.HelperText>Verified during Infinite Flight sign-in. This identity cannot be edited here.</Field.HelperText></Field.Root>
              <Field.Root required><Field.Label>Discord username</Field.Label><Input required maxLength={80} value={discord} onChange={(event) => setDiscord(event.target.value)} placeholder="username"/></Field.Root>
              <Field.Root required><Field.Label>Discord numeric user ID</Field.Label><Input required inputMode="numeric" pattern="[0-9]{17,20}" maxLength={20} value={discordId} onChange={(event) => setDiscordId(event.target.value)} placeholder="17–20 digit ID"/><Field.HelperText>Used for application approval notifications and secure one-time credential delivery.</Field.HelperText></Field.Root>
              <HStack justify="flex-end"><Button type="submit" colorPalette="blue" loading={saving}><Save size={14}/> Save profile</Button></HStack>
            </VStack>
          </form>
          <HStack color="fg.muted" fontSize="xs"><ShieldCheck size={14}/><Text>Your Infinite Flight identity is verified server-side.</Text></HStack>
        </Card.Body>
      </Card.Root>
    </Box>
  );
}
