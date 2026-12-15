import {createHash,timingSafeEqual,randomBytes} from "node:crypto";
import {NextRequest,NextResponse} from "next/server";
import {createClient,createAdminClient} from "@/lib/supabase/server";

type TokenResponse={access_token?:string;token_type?:string;expires_in?:number;error?:string};
type UserInfo={sub?:string;preferred_username?:string;username?:string;name?:string;nickname?:string};

function redirectToLogin(req:NextRequest,error:string){
 const response=NextResponse.redirect(new URL("/login?error="+encodeURIComponent(error),req.url));
 for(const name of ["if_oauth_state","if_oauth_verifier","if_oauth_next"])response.cookies.delete(name);
 return response;
}

export async function GET(req:NextRequest){
 const code=req.nextUrl.searchParams.get("code");
 const returnedState=req.nextUrl.searchParams.get("state")||"";
 const storedState=req.cookies.get("if_oauth_state")?.value||"";
 const verifier=req.cookies.get("if_oauth_verifier")?.value;
 const nextValue=req.cookies.get("if_oauth_next")?.value||"/dashboard";
 const next=nextValue.startsWith("/")&&!nextValue.startsWith("//")?nextValue:"/dashboard";
 const providerError=req.nextUrl.searchParams.get("error");
 if(providerError)return redirectToLogin(req,providerError==="access_denied"?"access_denied":"oauth_callback");
 if(!code||!storedState||!verifier||!returnedState)return redirectToLogin(req,"oauth_callback");
 const a=Buffer.from(returnedState),b=Buffer.from(storedState);
 if(a.length!==b.length||!timingSafeEqual(a,b))return redirectToLogin(req,"oauth_callback");

 const clientId=process.env.IF_CLIENT_ID,clientSecret=process.env.IF_CLIENT_SECRET,redirectUri=process.env.IF_REDIRECT_URI;
 if(!clientId||!clientSecret||!redirectUri)return redirectToLogin(req,"configuration");

 try{
  const tokenResponse=await fetch("https://api.infiniteflight.com/auth/v2/connect/token",{
   method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded","Accept":"application/json"},
   body:new URLSearchParams({grant_type:"authorization_code",client_id:clientId,client_secret:clientSecret,code,redirect_uri:redirectUri,code_verifier:verifier}),
   cache:"no-store",signal:AbortSignal.timeout(10000),
  });
  const tokens=await tokenResponse.json() as TokenResponse;
  if(!tokenResponse.ok||!tokens.access_token)throw new Error("Infinite Flight token exchange failed.");

  const discoveryResponse=await fetch("https://auth.infiniteflight.com/.well-known/openid-configuration",{cache:"no-store",signal:AbortSignal.timeout(8000)});
  if(!discoveryResponse.ok)throw new Error("Infinite Flight identity discovery failed.");
  const discovery=await discoveryResponse.json() as {userinfo_endpoint?:string};
  if(!discovery.userinfo_endpoint)throw new Error("Infinite Flight userinfo endpoint is unavailable.");
  const userInfoUrl=new URL(discovery.userinfo_endpoint);
  if(userInfoUrl.protocol!=="https:"||(userInfoUrl.hostname!=="infiniteflight.com"&&!userInfoUrl.hostname.endsWith(".infiniteflight.com")))throw new Error("Invalid identity endpoint.");
  const userResponse=await fetch(userInfoUrl,{headers:{Authorization:"Bearer "+tokens.access_token,Accept:"application/json"},cache:"no-store",signal:AbortSignal.timeout(8000)});
  if(!userResponse.ok)throw new Error("Infinite Flight identity verification failed.");
  const identity=await userResponse.json() as UserInfo;
  if(!identity.sub||typeof identity.sub!=="string"||identity.sub.length>255)throw new Error("Infinite Flight did not return a stable account identifier.");
  const ifUsername=(identity.preferred_username||identity.username||identity.nickname||identity.name||"").trim().slice(0,80);
  if(!ifUsername)throw new Error("Infinite Flight did not return a profile username.");

  const admin=createAdminClient();
  const {data:linked,error:linkedError}=await admin.from("if_identities").select("user_id").eq("if_subject",identity.sub).maybeSingle();
  if(linkedError)throw new Error("Unable to look up the Infinite Flight account link.");
  let userId=linked?.user_id as string|undefined;
  let userEmail:string|undefined;

  if(userId){
   const {data,error}=await admin.auth.admin.getUserById(userId);
   if(error||!data.user?.email)throw new Error("The linked NEX account could not be loaded.");
   userEmail=data.user.email;
  }else{
   // Link a legacy NEX account only when its previously verified IFC username matches exactly and uniquely.
   const {data:matches,error}=await admin.from("profiles").select("id").eq("ifc_username",ifUsername).limit(2);
   if(error)throw new Error("Unable to match the existing NEX developer account.");
   if(matches&&matches.length>1)throw new Error("This Infinite Flight username matches multiple NEX accounts. Contact NEX support.");
   if(matches&&matches.length===1){
    const matchedUserId=String(matches[0].id);
    userId=matchedUserId;
    const {data,error:getError}=await admin.auth.admin.getUserById(matchedUserId);
    if(getError||!data.user?.email)throw new Error("The existing NEX account could not be loaded.");
    userEmail=data.user.email;
   }else{
    const syntheticEmail="if-"+createHash("sha256").update(identity.sub).digest("hex")+"@identity.nex.invalid";
    const {data,error}=await admin.auth.admin.createUser({
     email:syntheticEmail,email_confirm:true,password:randomBytes(48).toString("base64url"),
     user_metadata:{auth_provider:"infinite_flight",if_subject:identity.sub,if_username:ifUsername},
     app_metadata:{provider:"infinite_flight",providers:["infinite_flight"]},
    });
    if(error||!data.user)throw new Error("Unable to create your NEX account.");
    userId=data.user.id;userEmail=data.user.email;
   }
   const {error:linkError}=await admin.from("if_identities").insert({if_subject:identity.sub,user_id:userId,if_username:ifUsername});
   if(linkError){
    const {data:race}=await admin.from("if_identities").select("user_id").eq("if_subject",identity.sub).maybeSingle();
    if(!race?.user_id)throw new Error("Unable to link your Infinite Flight account.");
    const racedUserId=String(race.user_id);
    userId=racedUserId;
    const {data:getUser,error:getError}=await admin.auth.admin.getUserById(racedUserId);
    if(getError||!getUser.user?.email)throw new Error("The linked NEX account could not be loaded.");
    userEmail=getUser.user.email;
   }
  }

  if(!userId||!userEmail)throw new Error("NEX account setup was incomplete.");
  const {error:profileError}=await admin.from("profiles").update({ifc_username:ifUsername,updated_at:new Date().toISOString()}).eq("id",userId);
  if(profileError)throw new Error("Unable to update the verified Infinite Flight profile.");
  const {data:authUser}=await admin.auth.admin.getUserById(userId);
  const {error:metadataError}=await admin.auth.admin.updateUserById(userId,{user_metadata:{...(authUser.user?.user_metadata||{}),auth_provider:"infinite_flight",if_subject:identity.sub,if_username:ifUsername}});
  if(metadataError)throw new Error("Unable to update NEX account identity.");

  // Supabase issues the app session; no email is sent and users never enter email credentials.
  const {data:magic,error:magicError}=await admin.auth.admin.generateLink({type:"magiclink",email:userEmail});
  const tokenHash=magic?.properties?.hashed_token;
  if(magicError||!tokenHash)throw new Error("Unable to establish the NEX session.");
  const supabase=await createClient();
  const {error:sessionError}=await supabase.auth.verifyOtp({token_hash:tokenHash,type:"magiclink"});
  if(sessionError)throw new Error("Unable to establish the NEX session.");

  const response=NextResponse.redirect(new URL(next,req.url));
  for(const name of ["if_oauth_state","if_oauth_verifier","if_oauth_next"])response.cookies.delete(name);
  response.headers.set("Cache-Control","no-store");
  return response;
 }catch(error){
  console.error("Infinite Flight OAuth callback failed:",error instanceof Error?error.message:"unknown error");
  return redirectToLogin(req,"oauth_callback");
 }
}
