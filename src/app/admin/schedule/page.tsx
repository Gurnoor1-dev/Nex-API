"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AbsoluteCenter, Badge, Box, Button, Card, Field, Flex, Grid, Heading, HStack,
  IconButton, Input, Separator, SimpleGrid, Spinner, Text, Textarea, VStack,
} from "@chakra-ui/react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, PlaneTakeoff, RadioTower, Send, Save } from "lucide-react";
import { toaster } from "@/components/ui/toaster";

type ScheduleRow = {
  schedule_date: string;
  departure_airport: string | null;
  arrival_airport: string | null;
  featured_airports: string[] | null;
  notes: string | null;
};

const localDate = () => {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
};
const monthKey = (date: string) => date.slice(0, 7);

export default function Schedule() {
  const [date, setDate] = useState(localDate);
  const [month, setMonth] = useState(monthKey(localDate()));
  const [departure, setDeparture] = useState("");
  const [arrival, setArrival] = useState("");
  const [featured, setFeatured] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<ScheduleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const load = useCallback(async (value: string) => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/schedule?month=" + encodeURIComponent(value), { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not load the schedule.");
      setItems(Array.isArray(body.data) ? body.data : []);
    } catch (error) {
      toaster.create({ title: "Schedule unavailable", description: error instanceof Error ? error.message : "Please try again.", type: "error" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(month); }, [load, month]);

  const selectedRow = useMemo(() => items.find((item) => item.schedule_date === date), [items, date]);
  useEffect(() => {
    setDeparture(selectedRow?.departure_airport || "");
    setArrival(selectedRow?.arrival_airport || "");
    setFeatured((selectedRow?.featured_airports || []).join(", "));
    setNotes(selectedRow?.notes || "");
  }, [selectedRow]);

  const firstDay = new Date(month + "-01T12:00:00");
  const dayCount = new Date(firstDay.getFullYear(), firstDay.getMonth() + 1, 0).getDate();
  const offset = firstDay.getDay();
  const days = Array.from({ length: dayCount }, (_, index) => index + 1);
  const hasEntry = (day: number) => items.some((item) => item.schedule_date === month + "-" + String(day).padStart(2, "0"));

  function changeMonth(delta: number) {
    const next = new Date(firstDay.getFullYear(), firstDay.getMonth() + delta, 1);
    const key = next.getFullYear() + "-" + String(next.getMonth() + 1).padStart(2, "0");
    setMonth(key);
    setDate(key + "-01");
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch("/api/admin/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          schedule_date: date,
          departure_airport: departure.trim() || null,
          arrival_airport: arrival.trim() || null,
          featured_airports: featured.split(",").map((value) => value.trim()).filter(Boolean),
          notes: notes.trim() || null,
        }),
      });
      const body = await response.json();
      if (!response.ok) {
        const detail = body.fields ? Object.values(body.fields as Record<string, string>).join(" ") : body.error;
        throw new Error(detail || "The schedule could not be saved.");
      }
      toaster.create({ title: "Schedule saved", description: "The " + date + " ATC schedule has been updated.", type: "success" });
      await load(month);
    } catch (error) {
      toaster.create({ title: "Unable to save schedule", description: error instanceof Error ? error.message : "Please check the fields and try again.", type: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function publish() {
    setPublishing(true);
    try {
      const response = await fetch("/api/admin/discord-publish", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "atc", month }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Discord publishing failed.");
      toaster.create({ title: "Schedule published", description: "The monthly ATC schedule was sent to Discord.", type: "success" });
    } catch (error) {
      toaster.create({ title: "Publishing failed", description: error instanceof Error ? error.message : "Please try again.", type: "error" });
    } finally {
      setPublishing(false);
    }
  }

  return (
    <Box>
      <Flex className="nex-page-heading" align="flex-end">
        <Box><div className="nex-kicker">ADMINISTRATION / AIR TRAFFIC CONTROL</div><Heading as="h1">Schedule planner</Heading><Text color="fg.muted" fontSize="sm">Build and publish the monthly featured-airport calendar.</Text></Box>
        <HStack gap="2"><Badge colorPalette="green" variant="subtle" px="3" py="2" borderRadius="full"><RadioTower size={12}/> Live calendar</Badge><Button variant="outline" size="sm" onClick={() => load(month)}><Clock3 size={14}/> Refresh</Button></HStack>
      </Flex>

      <SimpleGrid columns={{ base: 1, xl: 2 }} gap="5" alignItems="start">
        <Card.Root className="nex-panel" overflow="hidden">
          <Card.Header pb="3">
            <Flex align="center" justify="space-between">
              <Box><HStack><CalendarDays size={17}/><Heading size="md">Monthly overview</Heading></HStack><Text fontSize="xs" color="fg.muted" mt="1">{items.length} scheduled {items.length === 1 ? "day" : "days"}</Text></Box>
              <HStack><IconButton aria-label="Previous month" size="sm" variant="outline" onClick={() => changeMonth(-1)}><ArrowLeft size={15}/></IconButton><IconButton aria-label="Next month" size="sm" variant="outline" onClick={() => changeMonth(1)}><ArrowRight size={15}/></IconButton></HStack>
            </Flex>
          </Card.Header>
          <Card.Body pt="1">
            <Text fontWeight="700" fontSize="lg" mb="4">{firstDay.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</Text>
            <Grid templateColumns="repeat(7,minmax(0,1fr))" gap="1.5" mb="2">
              {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map((day) => <Text key={day} textAlign="center" fontSize="10px" color="fg.muted" fontWeight="700">{day}</Text>)}
            </Grid>
            <Box position="relative" minH="300px">
              {loading && <Box position="absolute" inset="0" zIndex="2" bg="bg/70" borderRadius="lg"><AbsoluteCenter><Spinner color="blue.500"/></AbsoluteCenter></Box>}
              <Grid templateColumns="repeat(7,minmax(0,1fr))" gap="1.5">
                {Array.from({ length: offset }, (_, index) => <Box key={"empty-" + index}/>)}
                {days.map((day) => {
                  const key = month + "-" + String(day).padStart(2, "0");
                  const active = date === key;
                  const scheduled = hasEntry(day);
                  return <Button key={key} className="nex-calendar-day" variant={active ? "solid" : "outline"} colorPalette={active ? "blue" : "gray"} data-selected={active} data-has-entry={scheduled} onClick={() => setDate(key)}>
                    <Text fontWeight="700" fontSize="sm">{day}</Text>
                    <HStack w="full" justify="space-between"><Box w="5px" h="5px" borderRadius="full" bg={scheduled ? "green.500" : "transparent"}/>{scheduled&&<Text as="span" fontSize="8px" color="fg.muted">SET</Text>}</HStack>
                  </Button>;
                })}
              </Grid>
            </Box>
            <Separator my="4"/>
            <HStack gap="4" fontSize="xs" color="fg.muted"><HStack><Box w="7px" h="7px" borderRadius="full" bg="green.500"/><Text>Schedule configured</Text></HStack><HStack><Box w="7px" h="7px" borderRadius="full" bg="blue.500"/><Text>Selected day</Text></HStack></HStack>
          </Card.Body>
          <Card.Footer borderTopWidth="1px" borderColor="border.subtle">
            <Button w="full" colorPalette="blue" onClick={publish} loading={publishing}><Send size={15}/> Publish month to Discord</Button>
          </Card.Footer>
        </Card.Root>

        <Card.Root className="nex-panel">
          <Card.Header>
            <HStack justify="space-between">
              <Box><div className="nex-kicker">DAILY CONFIGURATION</div><Heading size="md" mt="2">Edit schedule day</Heading><Text color="fg.muted" fontSize="xs" mt="1">{new Date(date + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</Text></Box>
              <Badge colorPalette={selectedRow ? "green" : "gray"}>{selectedRow ? "Configured" : "Draft"}</Badge>
            </HStack>
          </Card.Header>
          <Card.Body>
            <form onSubmit={save}>
              <VStack align="stretch" gap="4">
                <Field.Root required>
                  <Field.Label>Schedule date</Field.Label>
                  <Input type="date" value={date} onChange={(event) => { setDate(event.target.value); setMonth(monthKey(event.target.value)); }} />
                </Field.Root>
                <SimpleGrid columns={{ base: 1, md: 2 }} gap="3">
                  <Field.Root>
                    <Field.Label><HStack><PlaneTakeoff size={13}/> Departure airport</HStack></Field.Label>
                    <Input value={departure} onChange={(event) => setDeparture(event.target.value)} maxLength={120} placeholder="VIDP — Indira Gandhi International"/>
                    <Field.HelperText>ICAO code or ICAO code with airport name.</Field.HelperText>
                  </Field.Root>
                  <Field.Root>
                    <Field.Label><HStack><PlaneTakeoff size={13}/> Arrival airport</HStack></Field.Label>
                    <Input value={arrival} onChange={(event) => setArrival(event.target.value)} maxLength={120} placeholder="VABB — Chhatrapati Shivaji Maharaj"/>
                    <Field.HelperText>Full airport labels are supported.</Field.HelperText>
                  </Field.Root>
                </SimpleGrid>
                <Field.Root>
                  <Field.Label>Other featured airports</Field.Label>
                  <Textarea value={featured} onChange={(event) => setFeatured(event.target.value)} rows={3} maxLength={4000} placeholder="EGLL — London Heathrow, KJFK — John F. Kennedy, OMDB — Dubai International"/>
                  <Field.HelperText>Separate airports with commas. Up to 30 entries.</Field.HelperText>
                </Field.Root>
                <Field.Root>
                  <Field.Label>Schedule notes</Field.Label>
                  <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} maxLength={1000} placeholder="Optional briefing notes for pilots and controllers."/>
                </Field.Root>
                <Separator/>
                <Flex justify="space-between" align="center" gap="3" wrap="wrap">
                  <Text fontSize="xs" color="fg.muted">{selectedRow ? "Changes replace this day's existing schedule." : "A new schedule entry will be created for this day."}</Text>
                  <Button type="submit" colorPalette="blue" loading={saving}><Save size={15}/> Save schedule</Button>
                </Flex>
              </VStack>
            </form>
          </Card.Body>
        </Card.Root>
      </SimpleGrid>
    </Box>
  );
}
