import {NextResponse} from 'next/server';
import type {NextRequest} from 'next/server';
export function middleware(req:NextRequest){const r=NextResponse.next();r.headers.set('X-Content-Type-Options','nosniff');r.headers.set('Referrer-Policy','strict-origin-when-cross-origin');r.headers.set('Permissions-Policy','camera=(), microphone=(), geolocation=()');if(req.nextUrl.pathname.startsWith('/admin')||req.nextUrl.pathname.startsWith('/api')){r.headers.set('Cache-Control','no-store');r.headers.set('X-Robots-Tag','noindex, nofollow')}return r}
