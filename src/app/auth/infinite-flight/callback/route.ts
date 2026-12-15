import {createHash,timingSafeEqual,randomBytes} from "node:crypto";
import {NextRequest,NextResponse} from "next/server";
import {createClient,createAdminClient} from "@/lib/supabase/server";

type TokenResponse={access_token?:string;id_token?:string;token_type?:string;expires_in?:number;error?:string};
type IdTokenClaims={iss?:string;aud?:string|string[];exp?:number;iat?:number;nonce?:string;sub?:string;usi?:string;user_id?:string;userId?:string;username?:string;preferred_username?:string;discourse_username?:string;name?:string;us?:string;nickname?:string};
type UserGradeResponse={errorCode?:number;result?:{userId?:string;discourseUsername?:string|null}};

function redirectToLogin(req:NextRequest,error:string){
 const response=NextResponse.redirect(new URL("/login?error="+encodeURIComponent(error),req.url));
 for(const name of ["if_oauth_state","if_oauth_verifier","if_oauth_next","if_oauth_nonce"])response.cookies.delete(name);
 return response;
}

export async function GET(req:NextRequest){
 const code=req.nextUrl.searchParams.get("code");
 const returnedState=req.nextUrl.searchParams.get("state")||"";
 const storedState=req.cookies.get("if_oauth_state")?.value||"";
 const verifier=req.cookies.get("if_oauth_verifier")?.value;
 const storedNonce=req.cookies.get("if_oauth_nonce")?.value;
 const nextValue=req.cookies.get("if_oauth_next")?.value||"/dashboard";
 const next=nextValue.startsWith("/")&&!nextValue.startsWith("//")?nextValue:"/dashboard";
 const providerError=req.nextUrl.searchParams.get("error");
 if(providerError)return redirectToLogin(req,providerError==="access_denied"?"access_denied":"oauth_callback");
 if(!code||!storedState||!verifier||!storedNonce||!returnedState)return redirectToLogin(req,"oauth_callback");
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
  if(!tokenResponse.ok||!tokens.access_token||!tokens.id_token)throw new Error("Infinite Flight did not return the required sign-in tokens.");

  // Infinite Flight's official API Playground reads the signed-in profile from the ID-token claims.
  // No OIDC discovery or undocumented UserInfo endpoint is used.
  const idTokenParts=tokens.id_token.split(".");
  if(idTokenParts.length!==3)throw new Error("Infinite Flight returned an invalid ID token.");
  let claims:IdTokenClaims;
  try{claims=JSON.parse(Buffer.from(idTokenParts[1],"base64url").toString("utf8")) as IdTokenClaims;}
  catch{throw new Error("Infinite Flight returned an unreadable ID token.");}
  const audience=Array.isArray(claims.aud)?claims.aud:[claims.aud];
  const now=Math.floor(Date.now()/1000);
  if(claims.iss!=="https://auth.infiniteflight.com/"||!audience.includes(clientId)||
     typeof claims.exp!=="number"||claims.exp<=now||
     typeof claims.iat!=="number"||claims.iat>now+60||
     claims.nonce!==storedNonce||typeof claims.sub!=="string"||!claims.sub||
     claims.sub.length>255)throw new Error("Infinite Flight ID-token validation failed.");

  const ifUserId=claims.usi||claims.user_id||claims.userId||claims.sub;
  if(typeof ifUserId!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(ifUserId))
   throw new Error("Infinite Flight did not provide a valid user ID.");

  // Confirm the claimed account through the authenticated PublicApi v3 user-grade endpoint.
  const profileResponse=await fetch("https://api.infiniteflight.com/public/v3/users/"+encodeURIComponent(ifUserId),{
   headers:{Authorization:"Bearer "+tokens.access_token,Accept:"application/json"},
   cache:"no-store",signal:AbortSignal.timeout(8000),
  });
  if(!profileResponse.ok)throw new Error("Infinite Flight account verification failed.");
  const profile=await profileResponse.json() as UserGradeResponse;
  if(profile.errorCode!==0||!profile.result?.userId||
     profile.result.userId.toLowerCase()!==ifUserId.toLowerCase())
   throw new Error("Infinite Flight account verification failed.");

  const ifUsername=(claims.preferred_username||claims.username||claims.discourse_username||
    claims.us||claims.name||profile.result.discourseUsername||"").trim().slice(0,80);
  if(!ifUsername)throw new Error("Infinite Flight did not return a profile username.");

  const admin=createAdminClient();
  const {data:linked,error:linkedError}=await admin.from("if_identities").select("user_id").eq("if_subject",claims.sub).maybeSingle();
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
    const syntheticEmail="if-"+createHash("sha256").update(claims.sub).digest("hex")+"@identity.nex.invalid";
    const {data,error}=await admin.auth.admin.createUser({
     email:syntheticEmail,email_confirm:true,password:randomBytes(48).toString("base64url"),
     user_metadata:{auth_provider:"infinite_flight",if_subject:claims.sub,if_user_id:ifUserId,if_username:ifUsername},
     app_metadata:{provider:"infinite_flight",providers:["infinite_flight"]},
    });
    if(error||!data.user)throw new Error("Unable to create your NEX account.");
    userId=data.user.id;userEmail=data.user.email;
   }
   const {error:linkError}=await admin.from("if_identities").insert({if_subject:claims.sub,user_id:userId,if_username:ifUsername});
   if(linkError){
    const {data:race}=await admin.from("if_identities").select("user_id").eq("if_subject",claims.sub).maybeSingle();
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
  const {error:metadataError}=await admin.auth.admin.updateUserById(userId,{user_metadata:{...(authUser.user?.user_metadata||{}),auth_provider:"infinite_flight",if_subject:claims.sub,if_username:ifUsername}});
  if(metadataError)throw new Error("Unable to update NEX account identity.");

  // Supabase issues the app session; no email is sent and users never enter email credentials.
  const {data:magic,error:magicError}=await admin.auth.admin.generateLink({type:"magiclink",email:userEmail});
  const tokenHash=magic?.properties?.hashed_token;
  if(magicError||!tokenHash)throw new Error("Unable to establish the NEX session.");
  const supabase=await createClient();
  const {error:sessionError}=await supabase.auth.verifyOtp({token_hash:tokenHash,type:"magiclink"});
  if(sessionError)throw new Error("Unable to establish the NEX session.");

  const response=NextResponse.redirect(new URL(next,req.url));
  for(const name of ["if_oauth_state","if_oauth_verifier","if_oauth_next","if_oauth_nonce"])response.cookies.delete(name);
  response.headers.set("Cache-Control","no-store");
  return response;
 }catch(error){
  console.error("Infinite Flight OAuth callback failed:",error instanceof Error?error.message:"unknown error");
  return redirectToLogin(req,"oauth_callback");
 }
}
