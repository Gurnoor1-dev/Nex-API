import {NextRequest} from "next/server";import {z} from "zod";import {createClient,createAdminClient} from "@/lib/supabase/server";import {isInfiniteFlightUser} from "@/lib/auth";import {discordRequest} from "@/lib/discord";import {isSameOrigin} from "@/lib/csrf";
type ScheduleRow={schedule_date:string;departure_airport:string|null;arrival_airport:string|null;featured_airports:string[]|null;notes:string|null};
type EventRow={id:string;event_name:string;event_description:string|null;event_start_time:string;event_end_time:string};
const schema=z.object({kind:z.enum(["events","atc"]),month:z.string().regex(/^\d{4}-\d{2}$/)}).strict();
export async function POST(req:NextRequest){
 if(!isSameOrigin(req))return Response.json({error:"Invalid request origin."},{status:403});
 if(Number(req.headers.get("content-length")||0)>8192)return Response.json({error:"Request body too large."},{status:413});
 const s=await createClient();const {data:{user}}=await s.auth.getUser();if(!user)return Response.json({error:"Unauthorized"},{status:401});if(!(await isInfiniteFlightUser(user.id)))return Response.json({error:"Infinite Flight sign-in is required."},{status:403});
 const db=createAdminClient();const {data:p}=await db.from("profiles").select("is_admin").eq("id",user.id).maybeSingle();if(!p?.is_admin)return Response.json({error:"Forbidden"},{status:403});
 const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return Response.json({error:"Provide kind=events|atc and month=YYYY-MM."},{status:400});
 const {kind,month}=parsed.data,start=month+"-01",date=new Date(start+"T00:00:00Z");if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,7)!==month)return Response.json({error:"Invalid calendar month."},{status:400});date.setUTCMonth(date.getUTCMonth()+1);const end=date.toISOString().slice(0,10);
 const channel=kind==="events"?process.env.DISCORD_EVENTS_CHANNEL_ID:process.env.DISCORD_ATC_CHANNEL_ID;if(!channel)return Response.json({error:"Discord channel ID is not configured."},{status:503});
 let content="";const controls:unknown[]=[];
 if(kind==="atc"){
  const {data,error}=await db.from("atc_schedule_days").select("schedule_date,departure_airport,arrival_airport,featured_airports,notes").gte("schedule_date",start).lt("schedule_date",end).order("schedule_date");if(error)return Response.json({error:"Unable to load the ATC schedule."},{status:500});
  const rows=(data||[]) as ScheduleRow[];content="## IFATC featured airports · "+month+"\n"+(rows.map(x=>"**"+x.schedule_date+"** · "+[x.departure_airport,x.arrival_airport,...(x.featured_airports||[])].filter(Boolean).join(", ")).join("\n")||"No schedule entries have been published.");
  const days=new Date(date.getTime()-86400000).getUTCDate();for(let group=0;group<Math.ceil(days/25);group++){const options:Array<{label:string;value:string;description:string}>=[];for(let i=group*25+1;i<=Math.min(days,(group+1)*25);i++){const value=month+"-"+String(i).padStart(2,"0"),row=rows.find(x=>x.schedule_date===value);options.push({label:String(i)+" · "+(row?.departure_airport||"Edit schedule"),value,description:String(row?.arrival_airport||"No arrival set").slice(0,90)});}controls.push({type:1,components:[{type:3,custom_id:"nex:schedule-select:"+month+":"+group,placeholder:"Choose a day to edit · "+(group+1),min_values:1,max_values:1,options}]});}
 }else{
  const {data,error}=await db.from("events").select("id,event_name,event_description,event_start_time,event_end_time").lt("event_start_time",end+"T00:00:00Z").gte("event_end_time",start+"T00:00:00Z").order("event_start_time");if(error)return Response.json({error:"Unable to load community events."},{status:500});
  const rows=(data||[]) as EventRow[];content="## NEX community events · "+month+"\n"+(rows.slice(0,25).map(x=>"**"+x.event_name+"** · "+new Date(x.event_start_time).toISOString()+"\n"+String(x.event_description||"").slice(0,130)).join("\n\n")||"No events are scheduled for this month.");
  if(rows.length)controls.push({type:1,components:[{type:3,custom_id:"nex:event-select:"+month,placeholder:"Choose an event to edit",min_values:1,max_values:1,options:rows.slice(0,25).map(x=>({label:String(x.event_name).slice(0,100),value:x.id,description:new Date(x.event_start_time).toISOString().slice(0,16)}))}]});
  controls.push({type:1,components:[{type:2,style:1,label:"Add event",custom_id:"nex:event-add:"+month},{type:2,style:5,label:"Open events manager",url:(process.env.NEXT_PUBLIC_APP_URL||"https://nex.veyro-group.com")+"/admin/events"}]});
 }
 const message=await discordRequest("/channels/"+channel+"/messages",{flags:32768,components:[{type:17,components:[{type:10,content:content.slice(0,3900)},...controls]}]});return Response.json({ok:true,message_id:message.id},{headers:{"Cache-Control":"no-store"}});
}
