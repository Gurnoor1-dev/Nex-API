"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge, Box, Button, Card, Field, Flex, Heading, HStack, Input, SimpleGrid, Text, Textarea, VStack } from "@chakra-ui/react";
import { CalendarDays, ExternalLink, Pencil, Plus, Send, Trash2 } from "lucide-react";
import { toaster } from "@/components/ui/toaster";

type EventRow = { id: string; event_name: string; event_description: string; event_ifc_link: string | null; event_image_link: string | null; event_start_time: string; event_end_time: string };
const localDateTime = (value: string) => {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const toIso = (value: string) => new Date(value).toISOString();

export default function Events() {
  const [items, setItems] = useState<EventRow[]>([]);
  const [editing, setEditing] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [ifc, setIfc] = useState("");
  const [image, setImage] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [month, setMonth] = useState(() => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/events", { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Unable to load events.");
      setItems(Array.isArray(body.data) ? body.data : []);
    } catch (error) {
      toaster.create({ title: "Events unavailable", description: error instanceof Error ? error.message : "Please retry.", type: "error" });
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  function edit(event: EventRow) {
    setEditing(event.id); setName(event.event_name); setDescription(event.event_description || "");
    setIfc(event.event_ifc_link || ""); setImage(event.event_image_link || "");
    setStart(localDateTime(event.event_start_time)); setEnd(localDateTime(event.event_end_time));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function clear() {
    setEditing(""); setName(""); setDescription(""); setIfc(""); setImage(""); setStart(""); setEnd("");
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const startTime = new Date(start).getTime(), endTime = new Date(end).getTime();
    if (!start || !end || !Number.isFinite(startTime) || !Number.isFinite(endTime) || endTime <= startTime) {
      toaster.create({ title: "Check the event times", description: "The end time must be later than the start time.", type: "error" });
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/admin/events", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          ...(editing ? { id: editing } : {}),
          event_name: name.trim(), event_description: description,
          event_ifc_link: ifc.trim() || null, event_image_link: image.trim() || null,
          event_start_time: toIso(start), event_end_time: toIso(end),
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Unable to save the event.");
      toaster.create({ title: editing ? "Event updated" : "Event created", description: name, type: "success" });
      clear(); await load();
    } catch (error) {
      toaster.create({ title: "Event not saved", description: error instanceof Error ? error.message : "Please check the fields.", type: "error" });
    } finally { setSaving(false); }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this event permanently?")) return;
    try {
      const response = await fetch("/api/admin/events?id=" + encodeURIComponent(id), { method: "DELETE" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Delete failed.");
      toaster.create({ title: "Event deleted", type: "success" }); await load();
    } catch (error) {
      toaster.create({ title: "Could not delete event", description: error instanceof Error ? error.message : "Please retry.", type: "error" });
    }
  }

  async function publish() {
    setPublishing(true);
    try {
      const response = await fetch("/api/admin/discord-publish", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "events", month }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Discord publish failed.");
      toaster.create({ title: "Monthly post published", description: "The events digest was sent to Discord.", type: "success" });
    } catch (error) {
      toaster.create({ title: "Publishing failed", description: error instanceof Error ? error.message : "Please retry.", type: "error" });
    } finally { setPublishing(false); }
  }

  const now = Date.now();
  return (
    <Box>
      <Flex className="nex-page-heading">
        <Box><div className="nex-kicker">ADMINISTRATION / COMMUNITY</div><Heading as="h1">Events manager</Heading><Text color="fg.muted" fontSize="sm">Create, maintain and publish the community calendar.</Text></Box>
        <Badge colorPalette="blue" px="3" py="2" borderRadius="full">{items.length} total events</Badge>
      </Flex>
      <Card.Root className="nex-panel" mb="5">
        <Card.Header>
          <HStack justify="space-between">
            <Box><HStack><CalendarDays size={17}/><Heading size="md">{editing ? "Edit event" : "Create an event"}</Heading></HStack><Text fontSize="xs" color="fg.muted" mt="1">All times are converted to UTC before saving.</Text></Box>
            {editing && <Button size="sm" variant="outline" onClick={clear}>Cancel edit</Button>}
          </HStack>
        </Card.Header>
        <Card.Body>
          <form onSubmit={save}>
            <VStack align="stretch" gap="4">
              <SimpleGrid columns={{ base: 1, md: 2 }} gap="4">
                <Field.Root required><Field.Label>Event name</Field.Label><Input required minLength={2} maxLength={180} value={name} onChange={(e) => setName(e.target.value)} placeholder="Community fly-in / group flight"/></Field.Root>
                <Field.Root><Field.Label>Infinite Flight Community link</Field.Label><Input type="url" value={ifc} onChange={(e) => setIfc(e.target.value)} placeholder="https://community.infiniteflight.com/..."/></Field.Root>
                <Field.Root><Field.Label>Start date and time</Field.Label><Input required type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)}/></Field.Root>
                <Field.Root><Field.Label>End date and time</Field.Label><Input required type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)}/></Field.Root>
                <Field.Root gridColumn={{ md: "1 / -1" }}><Field.Label>Event image URL</Field.Label><Input type="url" value={image} onChange={(e) => setImage(e.target.value)} placeholder="https://..."/></Field.Root>
                <Field.Root gridColumn={{ md: "1 / -1" }}><Field.Label>Description</Field.Label><Textarea rows={4} maxLength={4000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Share the event details, route, server and joining instructions."/></Field.Root>
              </SimpleGrid>
              <HStack justify="flex-end"><Button type="submit" colorPalette="blue" loading={saving}>{editing ? <Pencil size={14}/> : <Plus size={14}/>} {editing ? "Save changes" : "Create event"}</Button></HStack>
            </VStack>
          </form>
        </Card.Body>
      </Card.Root>

      <Flex justify="space-between" align="center" mb="3" wrap="wrap" gap="3">
        <Box><Heading size="md">Published and upcoming</Heading><Text color="fg.muted" fontSize="xs" mt="1">Edit details or remove outdated entries.</Text></Box>
        <HStack><Input aria-label="Publication month" type="month" size="sm" width="165px" value={month} onChange={(e) => setMonth(e.target.value)}/><Button size="sm" variant="outline" onClick={publish} loading={publishing}><Send size={14}/> Publish digest</Button></HStack>
      </Flex>
      {loading ? <Card.Root className="nex-panel"><Card.Body><Text color="fg.muted" fontSize="sm">Loading events…</Text></Card.Body></Card.Root> :
        items.length === 0 ? <Card.Root className="nex-panel"><Card.Body py="12" textAlign="center"><CalendarDays size={28} opacity=".45"/><Heading size="sm" mt="3">No events yet</Heading><Text color="fg.muted" fontSize="sm" mt="1">Create your first community event above.</Text></Card.Body></Card.Root> :
        <VStack align="stretch" gap="3">{items.map((event) => {
          const upcoming = new Date(event.event_end_time).getTime() >= now;
          return <Card.Root key={event.id} className="nex-panel">
            <Card.Body>
              <Flex justify="space-between" align="flex-start" gap="4" wrap="wrap">
                <Box minW="0" flex="1">
                  <HStack mb="2" wrap="wrap"><Badge colorPalette={upcoming ? "green" : "gray"}>{upcoming ? "Upcoming / active" : "Past event"}</Badge><Text color="fg.muted" fontSize="xs">{new Date(event.event_start_time).toLocaleString()} – {new Date(event.event_end_time).toLocaleString()}</Text></HStack>
                  <Heading size="sm">{event.event_name}</Heading>
                  {event.event_description && <Text color="fg.muted" fontSize="sm" mt="2" whiteSpace="pre-wrap">{event.event_description}</Text>}
                  {event.event_ifc_link && <a href={event.event_ifc_link} target="_blank" rel="noreferrer" style={{ display: "inline-flex", gap: 6, alignItems: "center", color: "var(--nex-blue)", fontSize: 12, marginTop: 10 }}>Community post <ExternalLink size={12}/></a>}
                </Box>
                <HStack><Button size="sm" variant="outline" onClick={() => edit(event)}><Pencil size={13}/> Edit</Button><Button size="sm" variant="ghost" colorPalette="red" onClick={() => remove(event.id)}><Trash2 size={13}/> Delete</Button></HStack>
              </Flex>
            </Card.Body>
          </Card.Root>;
        })}</VStack>
      }
    </Box>
  );
}
