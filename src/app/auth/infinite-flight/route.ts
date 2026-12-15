import {createHash,randomBytes} from "node:crypto";
import {NextRequest,NextResponse} from "next/server";

const COOKIE_OPTIONS={httpOnly:true,secure:true,sameSite:"lax" as const,path:"/auth/infinite-flight",maxAge:600};

export async function GET(req:NextRequest){
 const clientId=process.env.IF_CLIENT_ID;
 const redirectUri=process.env.IF_REDIRECT_URI;
 if(!clientId||!process.env.IF_CLIENT_SECRET||!redirectUri){
  return NextResponse.redirect(new URL("/login?error=configuration",req.url));
 }
 let registeredRedirect:string;
 try{const parsed=new URL(redirectUri);if(parsed.protocol!=="https:")throw new Error("HTTPS required");registeredRedirect=parsed.toString();}
 catch{return NextResponse.redirect(new URL("/login?error=configuration",req.url));}
 const state=randomBytes(32).toString("base64url");
 const nonce=randomBytes(32).toString("base64url");
 const verifier=randomBytes(48).toString("base64url");
 const challenge=createHash("sha256").update(verifier).digest("base64url");
 const requested=req.nextUrl.searchParams.get("next")||"/dashboard";
 const next=requested.startsWith("/")&&!requested.startsWith("//")?requested:"/dashboard";
 const authorize=new URL("https://api.infiniteflight.com/auth/v2/connect/authorize");
 authorize.searchParams.set("response_type","code");
 authorize.searchParams.set("client_id",clientId);
 authorize.searchParams.set("redirect_uri",registeredRedirect);
 authorize.searchParams.set("scope","openid profile");
 authorize.searchParams.set("state",state);
 authorize.searchParams.set("nonce",nonce);
 authorize.searchParams.set("code_challenge",challenge);
 authorize.searchParams.set("code_challenge_method","S256");
 const response=NextResponse.redirect(authorize);
 response.cookies.set("if_oauth_state",state,COOKIE_OPTIONS);
 response.cookies.set("if_oauth_nonce",nonce,COOKIE_OPTIONS);
 response.cookies.set("if_oauth_verifier",verifier,COOKIE_OPTIONS);
 response.cookies.set("if_oauth_next",next,COOKIE_OPTIONS);
 return response;
}
