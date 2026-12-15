import {createServerClient} from "@supabase/ssr";
import {NextRequest,NextResponse} from "next/server";

const CACHE_TTL=60_000;
type OriginCache={expiresAt:number;origins:Set<string>};
let originCache:OriginCache|undefined;

function normalizeOrigin(value:string):string|null{
 try{
  const url=new URL(value);
  if(url.protocol!=="https:"&&url.hostname!=="localhost"&&url.hostname!=="127.0.0.1")return null;
  return url.origin;
 }catch{return null;}
}

async function getApprovedClientOrigins():Promise<Set<string>>{
 if(originCache&&originCache.expiresAt>Date.now())return originCache.origins;
 const base=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!base||!key)return new Set();
 try{
  const response=await fetch(new URL("/rest/v1/oauth_clients?select=website_url&status=eq.approved&website_url=not.is.null&limit=1000",base),{
   headers:{apikey:key,Authorization:"Bearer "+key,Accept:"application/json"},
   cache:"no-store",
   signal:AbortSignal.timeout(2500),
  });
  if(!response.ok)return originCache?.origins||new Set();
  const rows=await response.json() as Array<{website_url?:string|null}>;
  const origins=new Set(rows.map(row=>row.website_url?normalizeOrigin(row.website_url):null).filter((value):value is string=>!!value));
  originCache={origins,expiresAt:Date.now()+CACHE_TTL};
  return origins;
 }catch{return originCache?.origins||new Set();}
}

export async function middleware(req:NextRequest){
 const origin=req.headers.get("origin");
 const configured=(process.env.NEX_CORS_ORIGINS||"").split(",").map(x=>normalizeOrigin(x.trim())).filter((x):x is string=>!!x);
 const isConfigured=!!origin&&configured.includes(origin);
 const isRegistered=!!origin&&!isConfigured&&(await getApprovedClientOrigins()).has(origin);
 const isAllowed=isConfigured||isRegistered;

 if(req.method==="OPTIONS"){
  if(!isAllowed)return new NextResponse(null,{status:403,headers:{"Vary":"Origin"}});
  return new NextResponse(null,{status:204,headers:{
   "Access-Control-Allow-Origin":origin!,
   "Access-Control-Allow-Methods":"GET, POST, OPTIONS",
   "Access-Control-Allow-Headers":"Authorization, Content-Type",
   "Access-Control-Max-Age":"600",
   "Vary":"Origin",
  }});
 }

 // Refresh the Supabase session on every page/API request so navigation never
 // depends on a one-page in-memory login state.
 let response=NextResponse.next({request:req});
 const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const supabaseKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(supabaseUrl&&supabaseKey){
  const supabase=createServerClient(supabaseUrl,supabaseKey,{
   cookieOptions:{path:"/",maxAge:60*60*24*365,sameSite:"lax",secure:true},
   cookies:{
    getAll(){return req.cookies.getAll();},
    setAll(cookiesToSet){
     cookiesToSet.forEach(({name,value})=>req.cookies.set(name,value));
     response=NextResponse.next({request:req});
     cookiesToSet.forEach(({name,value,options})=>response.cookies.set(name,value,options));
    },
   },
  });
  await supabase.auth.getUser();
 }

 if(origin){
  response.headers.append("Vary","Origin");
  if(isAllowed){
   response.headers.set("Access-Control-Allow-Origin",origin);
   response.headers.set("Access-Control-Allow-Methods","GET, POST, OPTIONS");
   response.headers.set("Access-Control-Allow-Headers","Authorization, Content-Type");
  }
 }
 return response;
}

export const config={matcher:["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"]};
