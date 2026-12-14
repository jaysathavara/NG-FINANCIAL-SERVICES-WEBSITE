import {identity} from '@/lib/access';

import {OwnerApp} from '@/components/owner-app';
import {InternalLink as Link} from '@/components/internal-link';
export const dynamic='force-dynamic';
export const metadata={title:'Owner application',robots:{index:false,follow:false}};
export default async function Admin({searchParams}:{searchParams:Promise<{login?:string}>}){const user=await identity();if(!user){
const local=process.env.NODE_ENV==='development';
const {login}=await searchParams;
const error=login==='configuration'?'Google sign-in is not configured. Contact the site owner.':
login==='denied'?'This Google account does not have owner or advisor access. Choose another account.':
login==='retry'?'Sign-in was interrupted or expired. Please try again.':null;
return <main className="admin-login"><Link href="/" className="text-link">← Customer website</Link><div className="login-box"><div className="logo-crop"><img src="/brand/logo.png" alt="NG Financial Services"/></div><div className="eyebrow">OWNER & ADVISOR APPLICATION</div><h1>Your business,<br/>at your fingertips.</h1><p>Manage enquiries, follow-ups and the next step for every customer.</p>
{error&&<p role="alert" className="error">{error}</p>}
<a className="button" href={local?'/signin-with-chatgpt?return_to=/admin':'/api/auth/google?action=start'} target="_top">{local?'Local test sign-in':'Sign in with Google'}</a>
<small>Use your approved owner or advisor email. Customer records are private.</small></div></main>}return <OwnerApp user={{email:user.email,role:user.role}}/>}
