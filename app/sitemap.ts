import type {MetadataRoute} from 'next';
import {getServices,getContent} from '@/lib/content';
import {categories} from '@/lib/catalog';
import {siteOrigin} from '@/lib/site-origin';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{return ['','/about','/contact','/services','/calculators','/resources','/faq','/privacy-policy','/terms','/disclaimer',...categories.map(c=>'/'+c.slug),...(await getServices()).map(s=>'/services/'+s.slug),...(await getContent('blog')).map(p=>'/blog/'+p.slug)].map(path=>({url:siteOrigin+path}))}
