import {env} from 'cloudflare:workers';
export function database(){if(!env.DB)throw new Error('Lead storage is unavailable. Please try again shortly.');return env.DB}
export function config(key:string){return (env as unknown as Record<string,string|undefined>)[key]||process.env[key]||''}
export async function all<T=Record<string,unknown>>(sql:string,values:unknown[]=[]):Promise<T[]>{const r=await database().prepare(sql).bind(...values).all<T>();return r.results}
export async function first<T=Record<string,unknown>>(sql:string,values:unknown[]=[]):Promise<T|null>{return database().prepare(sql).bind(...values).first<T>()}
export async function run(sql:string,values:unknown[]=[]){return database().prepare(sql).bind(...values).run()}
