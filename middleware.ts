import {NextResponse} from 'next/server';
import type {NextRequest} from 'next/server';
function trustedFrameAncestors(){
  return (process.env.TRUSTED_FRAME_ANCESTORS||'').split(',').map(value=>{
    const candidate=value.trim();
    try{
      const url=new URL(candidate);
      return url.protocol==='https:'&&url.origin===candidate?url.origin:null;
    }catch{return null}
  }).filter((value):value is string=>value!==null);
}
export function middleware(req:NextRequest){
  const r=NextResponse.next();
  const pathname=req.nextUrl.pathname;
  const admin=pathname==='/admin'||pathname.startsWith('/admin/');
  const privatePath=admin||pathname.startsWith('/api');
  const allowedFrameAncestors=admin?trustedFrameAncestors():[];
  const frameAncestors=admin?["'self'",...allowedFrameAncestors].join(' '):"'none'";
  r.headers.set('X-Content-Type-Options','nosniff');
  r.headers.set('Referrer-Policy','strict-origin-when-cross-origin');
  r.headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');
  r.headers.set('Content-Security-Policy',[
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "form-action 'self'",
    `frame-ancestors ${frameAncestors}`,
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    "connect-src 'self' https://oauth2.googleapis.com https://sheets.googleapis.com https://graph.facebook.com",
    "manifest-src 'self'",
    "worker-src 'self'",
  ].join('; '));
  if(admin){
    if(allowedFrameAncestors.length===0)r.headers.set('X-Frame-Options','SAMEORIGIN');
  }else{
    r.headers.set('X-Frame-Options','DENY');
  }
  if(process.env.NODE_ENV==='production'&&req.nextUrl.protocol==='https:'){
    r.headers.set('Strict-Transport-Security','max-age=15552000');
    r.headers.set('Content-Security-Policy',`${r.headers.get('Content-Security-Policy')}; upgrade-insecure-requests`);
  }
  if(privatePath){r.headers.set('Cache-Control','no-store');r.headers.set('X-Robots-Tag','noindex, nofollow')}
  return r;
}
