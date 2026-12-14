export const OWNER='shivamshukl280@gmail.com';
export const OWNER_ACCOUNTS=[OWNER,'ngfinance212@gmail.com'];
export const ADVISOR='riasathwara191@gmail.com';
export const sessionCookie='__Host-ng-admin';
export const sessionSeconds=8*60*60;

export function account(address:string){
  const email=address.toLowerCase();
  if(OWNER_ACCOUNTS.includes(email)) return {email,role:'owner' as const};
  if(email===ADVISOR) return {email,role:'advisor' as const};
  return null;
}

const encoder=new TextEncoder();
export function base64url(bytes:Uint8Array){
  return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
function key(secret:string){
  if(secret.length<32) throw new Error('Missing session signing key');
  return crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
export async function issueSession(email:string,secret:string){
  const payload=base64url(encoder.encode(JSON.stringify({email,expires:Date.now()+sessionSeconds*1000})));
  const signature=await crypto.subtle.sign('HMAC',await key(secret),encoder.encode(payload));
  return payload+'.'+base64url(new Uint8Array(signature));
}
export async function readSession(token:string,secret:string){
  if(!token || secret.length<32) return null;
  try{
    const parts=token.split('.');
    if(parts.length!==2) return null;
    const [payload,signature]=parts;
    const decode=(s:string)=>atob(s.replaceAll('-','+').replaceAll('_','/'));
    const bytes=Uint8Array.from(decode(signature),c=>c.charCodeAt(0));
    if(!await crypto.subtle.verify('HMAC',await key(secret),bytes,encoder.encode(payload))) return null;
    const {email,expires}=JSON.parse(decode(payload));
    return Number.isFinite(expires)&&expires>Date.now()?account(email):null;
  }catch{return null}
}
