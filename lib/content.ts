import {all} from './db';
import {services,Service} from './catalog';
export type ContentRow={id:string;kind:string;slug:string;title:string;body:string;data:string;active:number;updated_at:string};
export async function getServices():Promise<Service[]>{let rows:ContentRow[];try{rows=await all<ContentRow>("SELECT * FROM content WHERE kind = ?",['service'])}catch{return services}const mapped=new Map(services.map(s=>[s.slug,s]));for(const r of rows){if(!r.active){mapped.delete(r.slug);continue;}let d:Partial<Service>={};try{d=JSON.parse(r.data)}catch{}mapped.set(r.slug,{slug:r.slug,name:r.title,category:d.category||'accounting',description:r.body,documents:d.documents||[],questions:d.questions||[],featured:d.featured||false})}return [...mapped.values()]}
export async function getContent(kind:string){try{return await all<ContentRow>('SELECT * FROM content WHERE kind = ? AND active = 1 ORDER BY updated_at DESC',[kind])}catch{return []}}
