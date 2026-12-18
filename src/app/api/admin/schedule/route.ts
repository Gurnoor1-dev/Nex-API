import { NextRequest } from "next/server";
import { z } from "zod";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { isSameOrigin } from "@/lib/csrf";
import { isInfiniteFlightUser } from "@/lib/auth";

async function admin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !(await isInfiniteFlightUser(user.id))) return null;
  const db = createAdminClient();
  const { data: profile } = await db.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
  return profile?.is_admin ? { user, db } : null;
}

const dateSchema = z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/).refine((value) => {
  const date = new Date(value + "T00:00:00.000Z");
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}, "Enter a valid calendar date.");
const airportSchema = z.string().trim().max(120, "Airport labels can be up to 120 characters.").nullable().optional().transform((value) => value || null);
const schema = z.object({
  schedule_date: dateSchema,
  departure_airport: airportSchema,
  arrival_airport: airportSchema,
  featured_airports: z.array(z.string().trim().min(2, "Each featured airport must contain at least 2 characters.").max(120, "Airport labels can be up to 120 characters.")).max(30, "You can add up to 30 featured airports.").optional().default([]),
  notes: z.string().trim().max(1000, "Notes can be up to 1,000 characters.").nullable().optional().transform((value) => value || null),
}).strict();

export async function GET(req: NextRequest) {
  const auth = await admin();
  if (!auth) return Response.json({ error: "Forbidden" }, { status: 403 });
  const month = req.nextUrl.searchParams.get("month");
  if (month) {
    const match = /^(\\d{4})-(\\d{2})$/.exec(month);
    if (!match || Number(match[2]) < 1 || Number(match[2]) > 12) return Response.json({ error: "Month must use YYYY-MM format." }, { status: 400 });
  }
  let query = auth.db.from("atc_schedule_days").select("*").order("schedule_date");
  if (month) {
    const [year, monthNumber] = month.split("-").map(Number);
    const start = month + "-01";
    const next = new Date(Date.UTC(year, monthNumber, 1));
    query = query.gte("schedule_date", start).lt("schedule_date", next.toISOString().slice(0, 10));
  }
  const { data, error } = await query;
  if (error) return Response.json({ error: "Unable to load schedule." }, { status: 500 });
  return Response.json({ data: data || [] }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  const auth = await admin();
  if (!auth) return Response.json({ error: "Forbidden" }, { status: 403 });
  if (Number(req.headers.get("content-length") || 0) > 16384) return Response.json({ error: "Request body too large." }, { status: 413 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || "form");
      if (!fields[key]) fields[key] = issue.message;
    }
    return Response.json({ error: "Please correct the highlighted schedule fields.", fields }, { status: 400 });
  }

  const values = parsed.data;
  const { data, error } = await auth.db.from("atc_schedule_days").upsert({
    schedule_date: values.schedule_date,
    departure_airport: values.departure_airport,
    arrival_airport: values.arrival_airport,
    featured_airports: values.featured_airports,
    notes: values.notes,
    updated_by: auth.user.id,
    updated_at: new Date().toISOString(),
  }, { onConflict: "schedule_date" }).select().single();

  if (error) {
    console.error("NEX admin schedule upsert failed:", error.message);
    return Response.json({ error: "The schedule could not be saved. Please retry." }, { status: 500 });
  }
  return Response.json({ data }, { headers: { "Cache-Control": "no-store" } });
}
