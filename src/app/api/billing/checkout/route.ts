import {NextRequest} from "next/server";import {createClient} from "@/lib/supabase/server";import {isInfiniteFlightUser} from "@/lib/auth";
export async function POST(req:NextRequest){
 const origin=req.headers.get("origin");const appUrl=process.env.NEXT_PUBLIC_APP_URL;
 if(!appUrl||origin!==new URL(appUrl).origin)return Response.json({error:"Invalid request origin."},{status:403});
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)return Response.json({error:"Authentication required."},{status:401});if(!(await isInfiniteFlightUser(user.id)))return Response.json({error:"Infinite Flight sign-in is required."},{status:403});
 const secret=process.env.STRIPE_SECRET_KEY,price=process.env.STRIPE_PRICE_ID;if(!secret||!price)return Response.json({error:"Billing is not configured yet."},{status:503});
 const priceResponse=await fetch("https://api.stripe.com/v1/prices/"+encodeURIComponent(price),{headers:{Authorization:"Bearer "+secret},signal:AbortSignal.timeout(8000),cache:"no-store"});
 if(!priceResponse.ok)return Response.json({error:"Configured subscription price could not be verified."},{status:503});
 const configured=await priceResponse.json() as {active?:boolean;unit_amount?:number;currency?:string;recurring?:{interval?:string}};
 if(configured.active!==true||configured.unit_amount!==299||configured.currency!=="usd"||configured.recurring?.interval!=="month")return Response.json({error:"The configured Stripe price must be active, USD 2.99 and billed monthly."},{status:503});
 const form=new URLSearchParams();form.set("mode","subscription");form.set("success_url",appUrl+"/dashboard/billing?checkout=complete");form.set("cancel_url",appUrl+"/pricing");form.set("line_items[0][price]",price);form.set("line_items[0][quantity]","1");form.set("client_reference_id",user.id);form.set("metadata[user_id]",user.id);form.set("subscription_data[metadata][user_id]",user.id);
 const response=await fetch("https://api.stripe.com/v1/checkout/sessions",{method:"POST",headers:{Authorization:"Bearer "+secret,"Content-Type":"application/x-www-form-urlencoded"},body:form.toString(),signal:AbortSignal.timeout(10000),cache:"no-store"});
 if(!response.ok)return Response.json({error:"Unable to start secure checkout."},{status:502});
 const session=await response.json() as {url?:string};if(!session.url||new URL(session.url).hostname!=="checkout.stripe.com")return Response.json({error:"Payment provider returned an invalid checkout URL."},{status:502});
 return Response.json({url:session.url},{headers:{"Cache-Control":"no-store"}});
}
