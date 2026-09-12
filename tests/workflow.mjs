import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.TEST_ORIGIN||'http://localhost:5173';
if(!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(base))throw new Error('Only a local test server is permitted');
const built=process.env.TEST_BUILT==='1';
const owner=built?{'oai-authenticated-user-id':'test-owner','oai-authenticated-user-email':'ngfinance212@gmail.com'}:{Cookie:'__sites_local_auth=1'};
const advisor={'oai-authenticated-user-id':'test-advisor','oai-authenticated-user-email':'riasathwara191@gmail.com'};
const stranger={'oai-authenticated-user-id':'test-stranger','oai-authenticated-user-email':'not-authorised@example.invalid'};
async function call(path,options={}){const r=await fetch(base+path,{...options,signal:AbortSignal.timeout(45000)});const raw=await r.text();let body;try{body=JSON.parse(raw)}catch{body=null}return {status:r.status,body,raw}}
const post=(path,body,auth=owner)=>call(path,{method:'POST',headers:{Origin:base,'Content-Type':'application/json',...auth},body:JSON.stringify(body)});
assert.equal((await call('/api/admin')).status,403,'Anonymous admin access blocked');
if(built)assert.equal((await call('/api/admin',{headers:stranger})).status,403,'Unauthorised account blocked');
let overview=await call('/api/admin',{headers:owner});assert.equal(overview.status,200,JSON.stringify(overview.body));assert.equal(overview.body.user.role,'owner');assert.equal(overview.body.integrations.sheets,false,'Never send synthetic leads to configured integrations');assert.equal(overview.body.integrations.whatsapp,false);
const record={submissionId:crypto.randomUUID(),name:'QA Workflow Test',mobile:'9999999999',email:'qa@example.invalid',city:'Test only',service:'home-loan',message:'Synthetic local test — not a real customer',website:'',consent:true,callback:'Morning',details:{'Amount required (₹)':'100000'},source:'QA',utm:{utm_source:'QA'},landingPage:'/services/home-loan',referrer:'',device:'Test'};
assert.equal((await post('/api/leads',{...record,mobile:'123'},{})).status,400,'Invalid mobile rejected');
assert.equal((await post('/api/leads',{...record,consent:false},{})).status,400,'Consent required');
assert.equal((await call('/api/leads',{method:'POST',headers:{Origin:'https://untrusted.invalid','Content-Type':'application/json'},body:JSON.stringify(record)})).status,403,'Foreign origin rejected');
const created=await post('/api/leads',record,{});assert.equal(created.status,201,JSON.stringify(created));assert.match(created.body.reference,/^NG-\d{8}-[A-F0-9]{8}$/);
const duplicate=await post('/api/leads',record,{});assert.equal(duplicate.status,200);assert.equal(duplicate.body.reference,created.body.reference,'Retry does not duplicate lead');
overview=await call('/api/admin?q=QA%20Workflow%20Test',{headers:owner});const lead=overview.body.leads.find(l=>l.reference===created.body.reference);assert.ok(lead,'Lead visible in owner list');fs.mkdirSync('work',{recursive:true});fs.writeFileSync('work/test-records.json',JSON.stringify({id:lead.id,reference:lead.reference}));
let details=await call('/api/admin?id='+lead.id,{headers:owner});assert.equal(details.body.lead.source,'QA');assert.equal(details.body.lead.sheets_status,'NOT CONFIGURED');
if(built)assert.equal((await call('/api/admin?id='+lead.id,{headers:advisor})).status,404,'Advisor cannot read unassigned lead');
const update={action:'update',id:lead.id,status:'FOLLOW-UP',advisor:'riasathwara191@gmail.com',priority:'HIGH',followUp:new Date(Date.now()-3600000).toISOString(),lastContacted:new Date().toISOString(),lostReason:'',documents:['Income proof / ITR'],note:'QA follow-up saved'};
assert.equal((await post('/api/admin',update)).status,200,'Owner assigns and schedules lead');
details=await call('/api/admin?id='+lead.id,{headers:owner});assert.equal(details.body.lead.status,'FOLLOW-UP');assert.ok(details.body.notes.some(n=>n.body.includes('QA follow-up saved')),'Audit note persisted');
if(built){assert.equal((await call('/api/admin?id='+lead.id,{headers:advisor})).status,200,'Assigned advisor can read');assert.equal((await post('/api/admin',{...update,advisor:'shivamshukl280@gmail.com'},advisor)).status,403,'Advisor cannot reassign');assert.equal((await post('/api/admin',{action:'content',kind:'faq',slug:'qa-test',title:'QA test',body:'Test',data:'{}',active:false},advisor)).status,403,'Advisor cannot publish');}
assert.equal((await post('/api/admin',{...update,status:'CLOSED'})).status,400,'Closure reason required');
assert.equal((await post('/api/admin',{...update,status:'CONVERTED',followUp:''})).status,200,'Conversion persisted');
const content={action:'content',kind:'service',slug:'qa-hidden-service',title:'QA hidden service',body:'Synthetic content, deliberately unpublished.',data:JSON.stringify({category:'loans',documents:[],questions:[]}),active:false};assert.equal((await post('/api/admin',content)).status,200,'Owner content save works');
const catalog=await call('/api/services');assert.equal(catalog.status,200);assert.ok(!catalog.body.some(s=>s.slug==='qa-hidden-service'),'Hidden content stays private');
for(const path of ['/','/services','/contact','/calculators','/services/home-loan','/admin','/manifest.webmanifest','/sitemap.xml','/robots.txt']){const r=await fetch(base+path,{headers:owner,signal:AbortSignal.timeout(45000)});assert.equal(r.status,200,path);await r.text()}
assert.equal((await fetch(base+'/this-page-does-not-exist',{signal:AbortSignal.timeout(45000)})).status,404);
console.log('PASS: validation, consent, same-origin writes, durable capture, idempotency, owner workflow, follow-up notes, conversion, content visibility, core routes'+(built?', advisor isolation and permission checks':''));
