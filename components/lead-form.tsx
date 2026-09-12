"use client";
import {useState,useEffect} from 'react';
import {ArrowUpRight,LockKeyhole,CheckCircle2} from 'lucide-react';
import {services,Service,wa} from '@/lib/catalog';
import {Choice} from './choice';
import {InternalLink as Link} from '@/components/internal-link';
import {Checkbox} from '@/components/ui/checkbox';

const attributionKeys=['utm_source','utm_medium','utm_campaign','utm_term','utm_content'];

export function LeadForm({service,compact=false}:{service?:Service;compact?:boolean}){
  const [available,setAvailable]=useState(services);
  const [selected,setSelected]=useState(service?.slug||'');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [consent,setConsent]=useState(false);
  const [ref,setRef]=useState('');
  const [time,setTime]=useState('Any time during business hours');
  const [details,setDetails]=useState(false);
  const [submissionId]=useState(()=>crypto.randomUUID());
  const selectedService=available.find(item=>item.slug===selected);

  useEffect(()=>{let active=true;fetch('/api/services').then(response=>response.json()).then(rows=>{if(active&&Array.isArray(rows))setAvailable(rows)}).catch(()=>{});return()=>{active=false}},[]);

  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();
    setError('');
    if(!selected||!consent){setError('Choose your requirement and allow us to contact you about this enquiry.');return;}
    setBusy(true);
    const form=new FormData(event.currentTarget);
    const extra:Record<string,string>={};
    form.forEach((value,key)=>{if(key.startsWith('detail:'))extra[key.slice(7)]=String(value)});
    try{
      const query=new URLSearchParams(location.search);
      const utm=Object.fromEntries(attributionKeys.flatMap(key=>{const value=query.get(key);return value&&value.length<=300?[[key,value]]:[]}));
      const response=await fetch('/api/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:form.get('name'),mobile:form.get('mobile'),email:form.get('email')||'',city:form.get('city')||'',service:selected,message:form.get('message')||'',website:form.get('website')||'',consent,callback:time,details:extra,source:(query.get('utm_source')||'Direct').slice(0,100),utm,landingPage:location.pathname,referrer:document.referrer,device:matchMedia('(max-width:768px)').matches?'Mobile':'Desktop',submissionId})});
      const data=await response.json() as {error?:string;reference:string};
      if(!response.ok)throw new Error(data.error||'Unable to save your enquiry. Please try again.');
      setRef(data.reference);
    }catch(err){setError(err instanceof Error?err.message:'Something went wrong. Please try again.');}finally{setBusy(false)}
  }

  if(ref)return <div className="form-success" role="status"><CheckCircle2 size={38}/><h3>Your enquiry is saved.</h3><p>Reference <strong>{ref}</strong></p><p>Our team will review your requirement and contact you. A preferred callback time is not a confirmed appointment.</p><a className="button" href={wa(selectedService?.name)}>Chat with an advisor <ArrowUpRight size={17}/></a>{selectedService&&<><h4>Prepare for your conversation</h4><ul>{selectedService.documents.map(document=><li key={document}>{document}</li>)}</ul><small>Requirements vary by provider and applicant profile.</small></>}</div>;

  return <form onSubmit={submit} className="lead-form" id="enquiry"><div className="eyebrow">LET’S START WITH YOU</div><h3>{compact?'A little guidance. A clearer path.':`Get assistance${service?' with '+service.name.toLowerCase():''}`}</h3><p>Tell us what you need. We’ll help with the next step.</p><label>Your name<input name="name" autoComplete="name" required minLength={2} maxLength={100} placeholder="Full name"/></label><label>Mobile number<div className="phone-input"><span>+91</span><input name="mobile" autoComplete="tel-national" inputMode="tel" pattern="[6-9][0-9]{9}" required maxLength={10} placeholder="10-digit mobile number" aria-label="Mobile number"/></div></label><label>I’m looking for<Choice value={selected} onChange={setSelected} label="Choose your requirement" options={available.map(item=>({value:item.slug,label:item.name}))}/></label>{!compact&&<><div className="two-columns"><label>Email (optional)<input type="email" name="email" maxLength={200}/></label><label>City (optional)<input name="city" maxLength={100}/></label></div><label>Preferred callback time<Choice value={time} onChange={setTime} label="Callback time" options={['Any time during business hours','Morning','Afternoon','Evening'].map(value=>({value,label:value}))}/></label><button type="button" className="text-link" onClick={()=>setDetails(!details)}>{details?'Hide':'Add'} optional requirement details</button>{details&&selectedService?.questions.map(question=><label key={question}>{question}<input name={'detail:'+question} maxLength={250}/></label>)}<label>Anything you would like us to know? (optional)<textarea name="message" maxLength={1500} rows={3}/></label></>}<label className="trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label><label className="consent"><Checkbox checked={consent} onCheckedChange={value=>setConsent(value===true)} aria-label="Allow contact about this enquiry"/><span>I agree to be contacted about this enquiry and have read the <Link href="/privacy-policy">privacy notice</Link>.</span></label>{error&&<p role="alert" className="error">{error}</p>}<button className="button full" disabled={busy} type="submit">{busy?'Saving your enquiry…':'Request a callback'}<ArrowUpRight size={18}/></button><div className="form-note"><LockKeyhole size={13}/> Your details are handled according to our privacy notice.</div></form>;
}
