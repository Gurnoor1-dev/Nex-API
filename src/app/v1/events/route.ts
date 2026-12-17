import {NextRequest} from "next/server";
import {createAdminClient} from "@/lib/supabase/server";
import {authorizeApi,apiError,apiRateHeaders} from "@/lib/api-auth";
import {recordApiRequest} from "@/lib/record-api-request";
import {z} from "zod";

function addCalendarMonth(value:Date){const d=new Date(value),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+1);const last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,last));return d;}
function parseDate(value:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;const d=new Date(value+"T00:00:00.000Z");return Number.isNaN(d.getTime())||d.toISOString().slice(0,10)!==value?null:d;}

export async function GET(req:NextRequest){
 const started=Date.now(),a=await authorizeApi(req,"events");
 if(!a.ok)return apiError(a.error,a.status,{"required_scope":a.required_scope,...("rate_limit" in a?{rate_limit:a.rate_limit,used:a.used,plan:a.plan}:{})});
 const log=async(status:number)=>recordApiRequest({user_id:a.user_id,token_id:a.token_id,endpoint:"/v1/events",method:"GET",status_code:status,started_at:started});
 const p=req.nextUrl.searchParams,date=p.get("Date"),id=p.get("eventID"),timeline=p.get("Timeline");
 if([date,id,timeline].filter(Boolean).length>1){await log(400);return apiError("Use only one of Date, eventID or Timeline.",400);}
 const db=createAdminClient();
 let start:Date,end:Date;
 let q=db.from("events").select("id,event_name,event_description,event_ifc_link,event_image_link,event_start_time,event_end_time").order("event_start_time");
 if(id){
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)){await log(400);return apiError("eventID must be a UUID.",400);}
  q=q.eq("id",id);start=new Date();end=new Date();
 }else if(date){
  const parsed=parseDate(date);if(!parsed){await log(400);return apiError("Date must be a valid YYYY-MM-DD calendar date.",400);}
  start=parsed;end=new Date(start);end.setUTCDate(end.getUTCDate()+1);
  q=q.lt("event_start_time",end.toISOString()).gte("event_end_time",start.toISOString());
 }else if(timeline){
  const parts=timeline.split("/");
  if(parts.length!==2){await log(400);return apiError("Timeline must be YYYY-MM-DD/YYYY-MM-DD.",400);}
  const first=parseDate(parts[0]),last=parseDate(parts[1]);
  if(!first||!last||last<first){await log(400);return apiError("Timeline must contain valid, ordered calendar dates.",400);}
  start=first;end=new Date(last);end.setUTCHours(23,59,59,999);
  if(end.getTime()-start.getTime()>31*86400000){await log(400);return apiError("Timeline range cannot exceed 31 days.",400);}
  q=q.lte("event_start_time",end.toISOString()).gte("event_end_time",start.toISOString());
 }else{
  start=new Date();end=addCalendarMonth(start);
  q=q.lte("event_start_time",end.toISOString()).gte("event_end_time",start.toISOString());
 }
 const {data,error}=await q;
 if(error){await log(500);return apiError("Unable to load events.",500);}
 if(id&&data?.[0]){start=new Date(data[0].event_start_time);end=new Date(data[0].event_end_time);}
 const rows=(data||[]).filter(e=>id?true:new Date(e.event_start_time)<=end&&new Date(e.event_end_time)>=start)
  .map(e=>({EventID:e.id,EventName:e.event_name,EventDescription:e.event_description,EventIfcLink:e.event_ifc_link,EventImageLink:e.event_image_link,EventStartTime:e.event_start_time,EventEndTime:e.event_end_time}));
 await log(200);
 return Response.json({StartDate:start.toISOString(),EndDate:end.toISOString(),NumberOfEvents:rows.length,Events:rows},{headers:{"Cache-Control":"private, no-store",...apiRateHeaders(a)}});
}

const writeSchema=z.object({
 EventName:z.string().trim().min(2).max(180),EventDescription:z.string().max(4000).optional().default(""),
 EventIfcLink:z.string().url().max(2048).nullable().optional(),EventImageLink:z.string().url().max(2048).nullable().optional(),
 EventStartTime:z.string().min(10).max(64).refine(v=>Number.isFinite(Date.parse(v))),
 EventEndTime:z.string().min(10).max(64).refine(v=>Number.isFinite(Date.parse(v)))
}).strict().superRefine((v,ctx)=>{if(Date.parse(v.EventEndTime)<=Date.parse(v.EventStartTime))ctx.addIssue({code:"custom",path:["EventEndTime"],message:"EventEndTime must be later than EventStartTime."});});

export async function POST(req:NextRequest){
 const started=Date.now(),a=await authorizeApi(req,"events:write");
 if(!a.ok)return apiError(a.error,a.status,{"required_scope":a.required_scope,...("rate_limit" in a?{rate_limit:a.rate_limit,used:a.used,plan:a.plan}:{})});
 const log=async(status:number)=>recordApiRequest({user_id:a.user_id,token_id:a.token_id,endpoint:"/v1/events",method:"POST",status_code:status,started_at:started});
 if(!a.event_write_approved){await log(403);return apiError("This client has not been approved to submit events through POST /v1/events.",403,{required_scope:"events:write",approval_required:true});}
 if(Number(req.headers.get("content-length")||0)>16384){await log(413);return apiError("Request body exceeds the 16 KB limit.",413);}
 const parsed=writeSchema.safeParse(await req.json().catch(()=>null));
 if(!parsed.success){await log(400);return apiError("Invalid event payload.",400,{details:parsed.error.issues.map(i=>({field:i.path.join("."),message:i.message}))});}
 const b=parsed.data;
 const {data,error}=await createAdminClient().from("events").insert({event_name:b.EventName,event_description:b.EventDescription,event_ifc_link:b.EventIfcLink||null,event_image_link:b.EventImageLink||null,event_start_time:new Date(b.EventStartTime).toISOString(),event_end_time:new Date(b.EventEndTime).toISOString(),created_by:a.user_id}).select("id,event_name,event_description,event_ifc_link,event_image_link,event_start_time,event_end_time,created_at").single();
 if(error){await log(500);return apiError("Unable to create event.",500);}
 await log(201);return Response.json({data},{status:201,headers:{"Cache-Control":"no-store",...apiRateHeaders(a)}});
}
