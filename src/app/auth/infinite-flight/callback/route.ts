import {createHash,timingSafeEqual,randomBytes} from "node:crypto";
import {createServerClient} from "@supabase/ssr";
import {NextRequest,NextResponse} from "next/server";
import {createAdminClient} from "@/lib/supabase/server";

type TokenResponse={access_token?:string;id_token?:string;error?:string};
type IdTokenClaims={iss?:string;aud?:string|string[];exp?:number;iat?:number;nonce?:string;sub?:string;usi?:string;user_id?:string;userId?:string;username?:string;preferred_username?:string;discourse_username?:string;name?:string;us?:string;picture?:string;avatar_url?:string};
type UserGradeResponse={errorCode?:number;result?:{userId?:string;discourseUsername?:string|null}};

function redirectToLogin(req:NextRequest,error:string){
 const response=NextResponse.redirect(new URL("/login?error="+encodeURIComponent(error),req.url));
 for(const name of ["if_oauth_state","if_oauth_verifier","if_oauth_next","if_oauth_nonce"])response.cookies.set(name,"",{path:"/auth/infinite-flight",maxAge:0,httpOnly:true,secure:true,sameSite:"lax"});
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
  const parts=tokens.id_token.split(".");
  if(parts.length!==3)throw new Error("Infinite Flight returned an invalid ID token.");
  let claims:IdTokenClaims;
  try{claims=JSON.parse(Buffer.from(parts[1],"base64url").toString("utf8")) as IdTokenClaims;}
  catch{throw new Error("Infinite Flight returned an unreadable ID token.");}
  const audience=Array.isArray(claims.aud)?claims.aud:[claims.aud],now=Math.floor(Date.now()/1000);
  if(claims.iss!=="https://auth.infiniteflight.com/"||!audience.includes(clientId)||
   typeof claims.exp!=="number"||claims.exp<=now||typeof claims.iat!=="number"||claims.iat>now+60||
   claims.nonce!==storedNonce||typeof claims.sub!=="string"||!claims.sub||claims.sub.length>255)
   throw new Error("Infinite Flight ID-token validation failed.");

  const ifUserId=claims.usi||claims.user_id||claims.userId||claims.sub;
  if(typeof ifUserId!=="string"||!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(ifUserId))
   throw new Error("Infinite Flight did not provide a valid user ID.");

  const profileResponse=await fetch("https://api.infiniteflight.com/public/v3/users/"+encodeURIComponent(ifUserId),{
   headers:{Authorization:"Bearer "+tokens.access_token,Accept:"application/json"},cache:"no-store",signal:AbortSignal.timeout(8000),
  });
  if(!profileResponse.ok)throw new Error("Infinite Flight account verification failed.");
  const verified=await profileResponse.json() as UserGradeResponse;
  if(verified.errorCode!==0||!verified.result?.userId||verified.result.userId.toLowerCase()!==ifUserId.toLowerCase())
   throw new Error("Infinite Flight account verification failed.");

  const ifUsername=(claims.preferred_username||claims.username||claims.discourse_username||claims.us||claims.name||verified.result.discourseUsername||"").trim().slice(0,80);
  const rawAvatar=claims.picture||claims.avatar_url||"";
  let ifAvatarUrl="";
  try{const candidate=new URL(rawAvatar);if(candidate.protocol==="https:")ifAvatarUrl=candidate.toString();}catch{/* The provider may omit a profile image. */}
  if(!ifUsername)throw new Error("Infinite Flight did not return a profile username.");
  const admin=createAdminClient();

  // The Infinite Flight user UUID is the canonical key. OIDC subject is retained for audit/legacy mapping,
  // but is not relied on as the only identity because a subject can change between OAuth registrations.
  const {data:byIfId,error:ifIdError}=await admin.from("if_identities").select("user_id,if_subject").eq("if_user_id",ifUserId).maybeSingle();
  if(ifIdError)throw new Error("Unable to look up the Infinite Flight account link.");
  const {data:bySubject,error:subjectError}=byIfId?{data:null,error:null}:await admin.from("if_identities").select("user_id,if_subject").eq("if_subject",claims.sub).maybeSingle();
  if(subjectError)throw new Error("Unable to look up the Infinite Flight account link.");
  let userId=(byIfId?.user_id||bySubject?.user_id) as string|undefined;
  let userEmail:string|undefined;

  if(!userId){
   // Preserve legacy NEX profiles only when the verified IFC username matches exactly and uniquely.
   const {data:matches,error}=await admin.from("profiles").select("id").eq("ifc_username",ifUsername).limit(2);
   if(error)throw new Error("Unable to match the existing NEX developer account.");
   if(matches&&matches.length>1)throw new Error("This Infinite Flight username matches multiple NEX accounts. Contact NEX support.");
   if(matches?.length===1)userId=String(matches[0].id);
  }
  if(userId){
   const {data,error}=await admin.auth.admin.getUserById(userId);
   if(error||!data.user?.email)throw new Error("The linked NEX account could not be loaded.");
   userEmail=data.user.email;
  }else{
   const syntheticEmail="if-"+createHash("sha256").update(ifUserId.toLowerCase()).digest("hex")+"@identity.nex.invalid";
   const {data,error}=await admin.auth.admin.createUser({
    email:syntheticEmail,email_confirm:true,password:randomBytes(48).toString("base64url"),
    user_metadata:{auth_provider:"infinite_flight",if_subject:claims.sub,if_user_id:ifUserId,if_username:ifUsername,...(ifAvatarUrl?{if_avatar_url:ifAvatarUrl}:{})},
    app_metadata:{provider:"infinite_flight",providers:["infinite_flight"]},
   });
   if(error||!data.user)throw new Error("Unable to create your NEX account.");
   userId=data.user.id;userEmail=data.user.email;
  }
  if(!userId||!userEmail)throw new Error("NEX account setup was incomplete.");

  // Upsert by the stable Infinite Flight UUID. If the subject changed, update the legacy subject key.
  if(byIfId){
   const {error:identityError}=await admin.from("if_identities").update({if_subject:claims.sub,if_username:ifUsername,updated_at:new Date().toISOString()}).eq("if_user_id",ifUserId);
   if(identityError)throw new Error("Unable to update the Infinite Flight account link.");
  }else if(bySubject){
   const {error:identityError}=await admin.from("if_identities").update({if_user_id:ifUserId,if_username:ifUsername,updated_at:new Date().toISOString()}).eq("if_subject",claims.sub);
   if(identityError)throw new Error("Unable to update the Infinite Flight account link.");
  }else{
   const {error:identityError}=await admin.from("if_identities").insert({if_subject:claims.sub,if_user_id:ifUserId,user_id:userId,if_username:ifUsername});
   if(identityError){
    const {data:race}=await admin.from("if_identities").select("user_id").eq("if_user_id",ifUserId).maybeSingle();
    if(!race?.user_id||race.user_id!==userId)throw new Error("Unable to link your Infinite Flight account.");
   }
  }

  const {error:profileError}=await admin.from("profiles").update({ifc_username:ifUsername,updated_at:new Date().toISOString()}).eq("id",userId);
  if(profileError)throw new Error("Unable to update the verified Infinite Flight profile.");
  const {data:authUser}=await admin.auth.admin.getUserById(userId);
  const {error:metadataError}=await admin.auth.admin.updateUserById(userId,{user_metadata:{...(authUser.user?.user_metadata||{}),auth_provider:"infinite_flight",if_subject:claims.sub,if_user_id:ifUserId,if_username:ifUsername,...(ifAvatarUrl?{if_avatar_url:ifAvatarUrl}:{})}});
  if(metadataError)throw new Error("Unable to update NEX account identity.");

  const {data:magic,error:magicError}=await admin.auth.admin.generateLink({type:"magiclink",email:userEmail});
  const tokenHash=magic?.properties?.hashed_token;
  if(magicError||!tokenHash)throw new Error("Unable to establish the NEX session.");

  // Write refreshed Supabase cookies directly onto the redirect response. This guarantees that
  // the session survives the OAuth redirect and every subsequent App Router navigation.
  const response=NextResponse.redirect(new URL(next,req.url));
  response.headers.set("Cache-Control","no-store");
  const supabase=createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{
   cookieOptions:{path:"/",maxAge:60*60*24*365,sameSite:"lax",secure:true},
   cookies:{
    getAll:()=>req.cookies.getAll(),
    setAll:(items)=>items.forEach(({name,value,options})=>response.cookies.set(name,value,{...options,path:"/",sameSite:"lax",secure:true})),
   },
  });
  const {error:sessionError}=await supabase.auth.verifyOtp({token_hash:tokenHash,type:"magiclink"});
  if(sessionError)throw new Error("Unable to establish the NEX session.");
  for(const name of ["if_oauth_state","if_oauth_verifier","if_oauth_next","if_oauth_nonce"])response.cookies.set(name,"",{path:"/auth/infinite-flight",maxAge:0,httpOnly:true,secure:true,sameSite:"lax"});
  return response;
 }catch(error){
  console.error("Infinite Flight OAuth callback failed:",error instanceof Error?error.message:"unknown error");
  return redirectToLogin(req,"oauth_callback");
 }
}
