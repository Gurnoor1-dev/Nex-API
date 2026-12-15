import "server-only";
import {createServerClient} from "@supabase/ssr";
import {createClient as createSupabaseClient} from "@supabase/supabase-js";
import {cookies} from "next/headers";

const AUTH_COOKIE_OPTIONS={path:"/",maxAge:60*60*24*365,sameSite:"lax" as const,secure:true};

export async function createClient(){
 const jar=await cookies();
 return createServerClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  {
   cookieOptions:AUTH_COOKIE_OPTIONS,
   cookies:{
    getAll:()=>jar.getAll(),
    setAll:(items)=>{
     try{items.forEach(({name,value,options})=>jar.set(name,value,{...AUTH_COOKIE_OPTIONS,...options}));}
     catch{/* Server components cannot write cookies; middleware refreshes them. */}
    },
   },
  },
 );
}

export function createAdminClient(){
 const key=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!key)throw new Error("Missing SUPABASE_SECRET_KEY");
 return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,key,{auth:{autoRefreshToken:false,persistSession:false}});
}
