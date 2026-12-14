import {NextRequest} from "next/server";import {createHmac,timingSafeEqual} from "node:crypto";import {createAdminClient} from "@/lib/supabase/server";
export const runtime="nodejs";
type JsonRecord=Record<string,unknown>;
function isRecord(value:unknown):value is JsonRecord{return typeof value==="object"&&value!==null&&!Array.isArray(value);}
function validSignature(raw:string,header:string,secret:string){const fields=header.split(",").map(x=>x.trim().split("="));const timestamp=fields.find(x=>x[0]==="t")?.[1];const signatures=fields.filter(x=>x[0]==="v1").map(x=>x[1]);if(!timestamp||!/^[0-9]{1,12}$/.test(timestamp)||Math.abs(Date.now()/1000-Number(timestamp))>300)return false;const expected=createHmac("sha256",secret).update(timestamp+"."+raw).digest();return signatures.some(s=>{if(!/^[a-f0-9]{64}$/i.test(s))return false;const actual=Buffer.from(s,"hex");return actual.length===expected.length&&timingSafeEqual(actual,expected)});}
export async function POST(req:NextRequest){
 const secret=process.env.STRIPE_WEBHOOK_SECRET;if(!secret)return Response.json({error:"Webhook is not configured."},{status:503});
 const raw=await req.text();if(raw.length>1024*1024)return Response.json({error:"Payload too large."},{status:413});
 if(!validSignature(raw,req.headers.get("stripe-signature")||"",secret))return Response.json({error:"Invalid webhook signature."},{status:400});
 let parsed:unknown;try{parsed=JSON.parse(raw)}catch{return Response.json({error:"Invalid payload."},{status:400})}
 if(!isRecord(parsed)||typeof parsed.id!=="string"||typeof parsed.type!=="string"||!isRecord(parsed.data)||!isRecord(parsed.data.object))return Response.json({error:"Invalid event."},{status:400});
 const eventId=parsed.id,eventType=parsed.type,sub=parsed.data.object,db=createAdminClient();const supported=["customer.subscription.created","customer.subscription.updated","customer.subscription.deleted"];
 if(!supported.includes(eventType)){const {error}=await db.from("stripe_webhook_events").insert({event_id:eventId,event_type:eventType});if(error&&error.code!=="23505")return Response.json({error:"Webhook receipt could not be stored."},{status:500});return Response.json({received:true});}
 const metadata=isRecord(sub.metadata)?sub.metadata:{},userId=metadata.user_id;
 if(typeof userId!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId))return Response.json({error:"Subscription metadata is missing a valid account."},{status:400});
 if(typeof sub.id!=="string"||typeof sub.status!=="string")return Response.json({error:"Invalid subscription event."},{status:400});
 const status=eventType==="customer.subscription.deleted"?"canceled":(["active","trialing","past_due","canceled","unpaid"].includes(sub.status)?sub.status:"inactive");
 const items=isRecord(sub.items)&&Array.isArray(sub.items.data)?sub.items.data:[],first=items[0],price=isRecord(first)&&isRecord(first.price)?first.price:{},priceId=typeof price.id==="string"?price.id:null,verifiedPrice=!!priceId&&priceId===process.env.STRIPE_PRICE_ID;
 const customer=typeof sub.customer==="string"?sub.customer:isRecord(sub.customer)&&typeof sub.customer.id==="string"?sub.customer.id:null;
 const periodStart=typeof sub.current_period_start==="number"&&Number.isFinite(sub.current_period_start)?new Date(sub.current_period_start*1000).toISOString():null;
 const periodEnd=typeof sub.current_period_end==="number"&&Number.isFinite(sub.current_period_end)?new Date(sub.current_period_end*1000).toISOString():null;
 const {error:saveError}=await db.from("billing_subscriptions").upsert({user_id:userId,provider:"stripe",provider_customer_id:customer,provider_subscription_id:sub.id,provider_price_id:priceId,status:verifiedPrice?status:"inactive",current_period_start:periodStart,current_period_end:periodEnd,cancel_at_period_end:sub.cancel_at_period_end===true,updated_at:new Date().toISOString()},{onConflict:"provider_subscription_id"});
 if(saveError)return Response.json({error:"Subscription update could not be saved."},{status:500});
 const {error:receiptError}=await db.from("stripe_webhook_events").insert({event_id:eventId,event_type:eventType});
 if(receiptError&&receiptError.code!=="23505")return Response.json({error:"Webhook receipt could not be stored."},{status:500});
 return Response.json({received:true});
}
