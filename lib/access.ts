import {getChatGPTUser} from '@/app/chatgpt-auth';
export const OWNER='shivamshukl280@gmail.com';
export const OWNER_ACCOUNTS=[OWNER,'ngfinance212@gmail.com'];
export const ADVISOR='riasathwara191@gmail.com';
export async function identity(){const user=await getChatGPTUser();if(!user)return null;const email=user.email.toLowerCase();if(OWNER_ACCOUNTS.includes(email))return {...user,email,role:'owner' as const};if(email===ADVISOR)return {...user,email,role:'advisor' as const};if(process.env.NODE_ENV==='development'&&email==='seedy@sites.test')return {...user,email:OWNER,role:'owner' as const};return null}
export function validOrigin(req:Request){return req.headers.get('origin')===new URL(req.url).origin}
export const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
