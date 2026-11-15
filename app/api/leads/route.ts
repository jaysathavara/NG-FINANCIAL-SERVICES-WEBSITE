import {z} from 'zod';
import {database,first} from '@/lib/db';
import {getServices} from '@/lib/content';
import {json,validOrigin} from '@/lib/access';
import {deliver,integrationState} from '@/lib/integrations';

const schema=z.object({submissionId:z.string().uuid(),name:z.string().trim().min(2).max(100),mobile:z.string().regex(/^[6-9]\d{9}$/),email:z.union([z.string().email().max(200),z.literal('')]),city:z.string().max(100),service:z.string().max(120),message:z.string().max(1500),website:z.literal(''),consent:z.literal(true),callback:z.string().max(100),details:z.record(z.string().max(250)).refine(value=>Object.keys(value).length<=20),source:z.string().max(100),utm:z.record(z.string().max(300)).refine(value=>Object.keys(value).length<=5),landingPage:z.string().max(500),referrer:z.string().max(1000),device:z.string().max(30)});

export async function POST(req:Request){
  try{
    if(Number(req.headers.get('content-length')||0)>16000){await req.body?.cancel();return json({error:'Enquiry is too large.'},413);}
    const raw=await req.text();
    if(raw.length>16000)return json({error:'Enquiry is too large.'},413);
    if(!validOrigin(req))return json({error:'Request origin is not allowed.'},403);
    let input:unknown;
    try{input=JSON.parse(raw)}catch{return json({error:'Please check your enquiry and try again.'},400);}
    const parsed=schema.safeParse(input);
    if(!parsed.success)return json({error:'Please check your name, mobile number, requirement and contact consent.'},400);
    const data=parsed.data;
    const existing=await first<{reference:string}>('SELECT reference FROM leads WHERE submission_id = ?',[data.submissionId]);
    if(existing)return json(existing);
    if(!(await getServices()).some(service=>service.slug===data.service))return json({error:'Please select an available service.'},400);

    const now=new Date().toISOString();
    const expiry=Date.now()+3600000;
    const epoch=Math.floor(Date.now()/3600000);
    const ip=req.headers.get('cf-connecting-ip');
    if(!ip&&process.env.NODE_ENV!=='development'){
      console.error('Lead rate limit unavailable: Cloudflare client IP header is missing.');
      return json({error:'Enquiries are temporarily unavailable. Please try again later or call 9773172110.'},503);
    }
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip||'local-development'));
    const key=Array.from(new Uint8Array(digest)).map(value=>value.toString(16).padStart(2,'0')).join('')+':'+epoch;
    await database().prepare('DELETE FROM rate_limits WHERE expires_at <= ?').bind(Date.now()).run();
    const rate=await first<{count:number}>('INSERT INTO rate_limits (key,count,expires_at) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count',[key,expiry]);
    if((rate?.count||0)>15)return json({error:'Too many requests. Please try again later or call us.'},429);

    const id=crypto.randomUUID();
    const reference='NG-'+now.slice(0,10).replace(/-/g,'')+'-'+crypto.randomUUID().slice(0,8).toUpperCase();
    const state=integrationState();
    await database().prepare('INSERT INTO leads (id,reference,submission_id,name,mobile,email,city,service,message,details,callback,source,utm,landing_page,referrer,device,consent_at,created_at,updated_at,sheets_status,whatsapp_status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(submission_id) DO NOTHING').bind(id,reference,data.submissionId,data.name,data.mobile,data.email,data.city,data.service,data.message,JSON.stringify(data.details),data.callback,data.source,JSON.stringify(data.utm),data.landingPage,data.referrer,data.device,now,now,now,state.sheets?'PENDING':'NOT CONFIGURED',state.whatsapp?'PENDING':'NOT CONFIGURED').run();
    const canonical=await first<{reference:string}>('SELECT reference FROM leads WHERE submission_id = ?',[data.submissionId]);
    if(!canonical)throw new Error('Idempotent enquiry could not be retrieved.');
    if(canonical.reference!==reference)return json(canonical);
    await Promise.allSettled([deliver(id,'sheets'),deliver(id,'whatsapp')]);
    return json({reference},201);
  }catch(error){console.error('Lead save failed',error instanceof Error?error.message:'unknown');return json({error:'We could not confirm your enquiry was saved. Please retry or call 9773172110.'},503);}
}
