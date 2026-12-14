import {cookies} from 'next/headers';
import {getChatGPTUser} from '@/app/chatgpt-auth';
import {config} from './db';
import {account,OWNER,readSession,sessionCookie} from './admin-session';
export {OWNER,OWNER_ACCOUNTS,ADVISOR} from './admin-session';

export async function identity(){
  if(process.env.NODE_ENV==='development'){
    const user=await getChatGPTUser();
    if(user?.email==='seedy@sites.test') return account(OWNER);
  }
  const token=(await cookies()).get(sessionCookie)?.value;
  return token?readSession(token,config('ADMIN_SESSION_SECRET')):null;
}
export function validOrigin(req:Request){return req.headers.get('origin')===new URL(req.url).origin}
export const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
