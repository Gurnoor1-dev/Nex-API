import {NextRequest,NextResponse} from "next/server";
export function middleware(req:NextRequest){
 const origin=req.headers.get("origin");const allowed=(process.env.NEX_CORS_ORIGINS||"").split(",").map(x=>x.trim()).filter(Boolean);
 const isAllowed=!!origin&&allowed.includes(origin);
 if(req.method==="OPTIONS"){
  if(!isAllowed)return new NextResponse(null,{status:403,headers:{"Vary":"Origin"}});
  return new NextResponse(null,{status:204,headers:{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Authorization, Content-Type","Access-Control-Max-Age":"600","Vary":"Origin"}});
 }
 const response=NextResponse.next();
 if(origin){response.headers.append("Vary","Origin");if(isAllowed){response.headers.set("Access-Control-Allow-Origin",origin);response.headers.set("Access-Control-Allow-Methods","GET, POST, OPTIONS");response.headers.set("Access-Control-Allow-Headers","Authorization, Content-Type");}}
 return response;
}
export const config={matcher:["/v1/:path*","/oauth/token"]};
