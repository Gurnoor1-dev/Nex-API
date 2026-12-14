import "server-only";
import {createHash,randomBytes,createCipheriv,createDecipheriv,timingSafeEqual} from "node:crypto";
export function randomCredential(prefix=""){return prefix+randomBytes(32).toString("base64url")}
export function hashCredential(value:string){return createHash("sha256").update(value+(process.env.NEX_TOKEN_PEPPER||process.env.SUPABASE_SECRET_KEY||"")).digest("hex")}
export function safeHashEqual(stored:string,candidate:string){try{if(!/^[a-f0-9]{64}$/i.test(stored)||!/^[a-f0-9]{64}$/i.test(candidate))return false;const a=Buffer.from(stored,"hex"),b=Buffer.from(candidate,"hex");return a.length===32&&b.length===32&&timingSafeEqual(a,b)}catch{return false}}
function key(){const k=Buffer.from(process.env.NEX_ENCRYPTION_KEY||"","base64");if(k.length!==32)throw new Error("NEX_ENCRYPTION_KEY must decode to 32 bytes");return k}
export function encryptSecret(value:string){const iv=randomBytes(12);const c=createCipheriv("aes-256-gcm",key(),iv);const out=Buffer.concat([c.update(value),c.final()]);return {secret_ciphertext:out.toString("base64"),secret_iv:iv.toString("base64"),secret_tag:c.getAuthTag().toString("base64")}}
export function decryptSecret(x:{secret_ciphertext:string;secret_iv:string;secret_tag:string}){const d=createDecipheriv("aes-256-gcm",key(),Buffer.from(x.secret_iv,"base64"));d.setAuthTag(Buffer.from(x.secret_tag,"base64"));return Buffer.concat([d.update(Buffer.from(x.secret_ciphertext,"base64")),d.final()]).toString()}
