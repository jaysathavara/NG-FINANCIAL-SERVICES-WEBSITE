import {getContent} from '@/lib/content';
import {notFound} from 'next/navigation';
import {Header,Footer,PageIntro} from '@/components/site-shell';
import {InternalLink as Link} from '@/components/internal-link';
export default async function Article({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const post=(await getContent('blog')).find(p=>p.slug===slug);if(!post)notFound();return <><Header/><PageIntro eyebrow="FINANCIAL KNOWLEDGE" title={post.title} description="NG Financial Services"/><article className="section prose narrow">{post.body.split('\n').filter(Boolean).map((p,i)=><p key={i}>{p}</p>)}<Link href="/contact" className="button">Discuss your requirement</Link></article><Footer/></>}
