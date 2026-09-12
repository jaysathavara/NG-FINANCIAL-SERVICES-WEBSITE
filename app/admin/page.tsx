import {identity} from '@/lib/access';
import {getChatGPTUser,chatGPTSignInPath,chatGPTSignOutPath} from '@/app/chatgpt-auth';
import {OwnerApp} from '@/components/owner-app';
import {InternalLink as Link} from '@/components/internal-link';
export const dynamic='force-dynamic';
export const metadata={title:'Owner application',robots:{index:false,follow:false}};
export default async function Admin(){const user=await identity();if(!user){const signed=await getChatGPTUser();return <main className="admin-login"><Link href="/" className="text-link">← Customer website</Link><div className="login-box"><div className="logo-crop"><img src="/brand/logo.png" alt="NG Financial Services"/></div><div className="eyebrow">OWNER & ADVISOR APPLICATION</div><h1>Your business,<br/>at your fingertips.</h1><p>Manage enquiries, follow-ups and the next step for every customer.</p>{signed?<><p className="error">This account does not have owner or advisor access.</p><a className="button" href={chatGPTSignOutPath('/admin')} target="_top">Sign out and switch account</a></>:<a className="button" href={chatGPTSignInPath('/admin')} target="_top">Sign in with ChatGPT →</a>}<small>Use your approved owner or advisor email. Customer records are private.</small></div></main>}return <OwnerApp user={{email:user.email,role:user.role}}/>}
