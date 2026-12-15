import {NextRequest} from "next/server";import {createClient,createAdminClient} from "@/lib/supabase/server";import {isInfiniteFlightUser} from "@/lib/auth";
export async function POST(req:NextRequest){
 const origin=req.headers.get("origin"),appUrl=process.env.NEXT_PUBLIC_APP_URL,secret=process.env.STRIPE_SECRET_KEY;
 if(!appUrl||origin!==new URL(appUrl).origin)return Response.json({error:"Invalid request origin."},{status:403});
 const auth=await createClient();const {data:{user}}=await auth.auth.getUser();if(!user)return Response.json({error:"Authentication required."},{status:401});if(!(await isInfiniteFlightUser(user.id)))return Response.json({error:"Infinite Flight sign-in is required."},{status:403});
 if(!secret)return Response.json({error:"Billing portal is not configured."},{status:503});
 const db=createAdminClient();const {data:sub}=await db.from("billing_subscriptions").select("provider_customer_id").eq("user_id",user.id).not("provider_customer_id","is",null).order("created_at",{ascending:false}).limit(1).maybeSingle();
 if(!sub?.provider_customer_id)return Response.json({error:"No payment customer is linked to this account yet."},{status:404});
 const form=new URLSearchParams({customer:sub.provider_customer_id,return_url:appUrl+"/dashboard/billing"});
 const response=await fetch("https://api.stripe.com/v1/billing_portal/sessions",{method:"POST",headers:{Authorization:"Bearer "+secret,"Content-Type":"application/x-www-form-urlencoded"},body:form.toString(),signal:AbortSignal.timeout(10000),cache:"no-store"});
 if(!response.ok)return Response.json({error:"Unable to open billing portal."},{status:502});
 const portal=await response.json() as {url?:string};if(!portal.url||new URL(portal.url).hostname!=="billing.stripe.com")return Response.json({error:"Payment provider returned an invalid portal URL."},{status:502});
 return Response.json({url:portal.url},{headers:{"Cache-Control":"no-store"}});
}
