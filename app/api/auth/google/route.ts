import {NextRequest,NextResponse} from 'next/server';
import {config} from '@/lib/db';
import {account,base64url,issueSession,sessionCookie,sessionSeconds} from '@/lib/admin-session';

const origin='https://ngfinance.co.in';
const callback=origin+'/api/auth/google';
const flowCookie='__Host-ng-google';
const options={secure:true,httpOnly:true,sameSite:'lax' as const,path:'/'};
const random=()=>base64url(crypto.getRandomValues(new Uint8Array(32)));

function redirect(url:string){
  const response=NextResponse.redirect(url,303);
  response.headers.set('Cache-Control','no-store');
  response.headers.set('Referrer-Policy','no-referrer');
  return response;
}
function finish(error?:string){
  const response=redirect(origin+'/admin'+(error?'?login='+error:''));
  response.cookies.set(flowCookie,'',{...options,maxAge:0});
  return response;
}

export async function GET(req:NextRequest){
  const params=req.nextUrl.searchParams;
  if(req.nextUrl.origin!==origin) return redirect(origin+'/admin');
  if(params.get('action')==='logout'){
    const response=finish();
    response.cookies.set(sessionCookie,'',{...options,maxAge:0});
    return response;
  }
  const client_id=config('GOOGLE_OAUTH_CLIENT_ID');
  const client_secret=config('GOOGLE_OAUTH_CLIENT_SECRET');
  const secret=config('ADMIN_SESSION_SECRET');
  if(!client_id||!client_secret||secret.length<32) return finish('configuration');

  if(params.get('action')==='start'){
    const state=random(), verifier=random();
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier));
    const query=new URLSearchParams({
      client_id,redirect_uri:callback,response_type:'code',scope:'openid email',
      prompt:'select_account',state,code_challenge_method:'S256',
      code_challenge:base64url(new Uint8Array(digest))
    });
    const response=redirect('https://accounts.google.com/o/oauth2/v2/auth?'+query);
    response.cookies.set(flowCookie,state+'.'+verifier,{...options,maxAge:600});
    return response;
  }

  const [state,verifier]=(req.cookies.get(flowCookie)?.value||'').split('.');
  const code=params.get('code');
  if(!state||state!==params.get('state')||!verifier||!code) return finish('retry');
  try{
    // Workers only support manual or follow. Reject redirects via the ok checks
    // so neither the client secret nor the bearer token follows a redirect.
    const token=await fetch('https://oauth2.googleapis.com/token',{
      method:'POST',redirect:'manual',body:new URLSearchParams({
        code,client_id,client_secret,redirect_uri:callback,
        grant_type:'authorization_code',code_verifier:verifier
      })
    });
    if(!token.ok) return finish('retry');
    const {access_token}=await token.json() as {access_token?:string};
    if(!access_token) return finish('retry');
    const profile=await fetch('https://openidconnect.googleapis.com/v1/userinfo',{
      headers:{Authorization:'Bearer '+access_token},redirect:'manual',cache:'no-store'
    });
    if(!profile.ok) return finish('retry');
    const info=await profile.json() as {email?:string,email_verified?:boolean};
    const user=info.email_verified===true&&info.email?account(info.email):null;
    if(!user) return finish('denied');
    const response=finish();
    response.cookies.set(sessionCookie,await issueSession(user.email,secret),{...options,maxAge:sessionSeconds});
    return response;
  }catch{return finish('retry')}
}
