import test from 'node:test';
import assert from 'node:assert/strict';
import {assertCalendar366,dateForDay} from '../apps/beway366/staging/p9-journey-calendar-check.mjs';
import {assertScores} from '../apps/beway366/staging/p11-assessment-check.mjs';
import {previewQuizScore} from '../apps/beway366/staging/p12-quiz-preview.mjs';
import {createVoluntaryDraft} from '../apps/beway366/staging/p13-voluntary-share.mjs';
import {canEnableAssistant,assistantUnavailableReason} from '../apps/beway366/staging/p14-consent-guard.mjs';
import {canShowAdminNav} from '../apps/beway366/staging/p16-admin-guard.mjs';
import {validateMediaDescriptor} from '../apps/beway366/staging/p10-verified-player.mjs';
import {pricing} from '../apps/beway366/staging/p15-billing-presentation.mjs';
// These are isolated contract/guard tests. No live Cloudflare, backend, PayPal or publication is exercised.
const days=Array.from({length:366},(_,i)=>{const n=i+1,v=Math.min(70,Math.floor(i*70/366)+1);return {day_number:n,branch_id:Math.ceil(v/10),volume_id:v,title:n===366?'IL MARE':'Fixture',is_extra_day:n===366};});
test('P9: 366 dates include the extra date',()=>{assert.equal(assertCalendar366(days),true);assert.equal(dateForDay(1),'2027-01-01');assert.equal(dateForDay(365),'2027-12-31');assert.equal(dateForDay(366),'2028-01-01')});
test('P9: duplicate day fails closed',()=>{const bad=structuredClone(days);bad[20].day_number=20;assert.throws(()=>assertCalendar366(bad))});
test('P9: malformed extra day fails closed',()=>{const bad=structuredClone(days);bad[365].is_extra_day=false;assert.throws(()=>assertCalendar366(bad))});
test('P11: eight numeric areas accepted',()=>{const k=Array.from({length:8},(_,i)=>'area'+i),input=Object.fromEntries(k.map(x=>[x,10]));assert.equal(Object.keys(assertScores(input,k)).length,8)});
test('P11: no fractional, string, extra or missing keys',()=>{const keys=['a','b','c','d','e'];for(const input of [{a:1,b:2,c:3,d:4,e:5,f:6},{a:1,b:2,c:3,d:4},{a:1,b:2,c:3,d:4,e:0.5},{a:1,b:2,c:3,d:4,e:'5'}])assert.throws(()=>assertScores(input,keys))});
test('P12: 75 percent is threshold but never official',()=>{assert.deepEqual(previewQuizScore(3,4),{correct:3,total:4,percentage:75,meets_threshold:true,official_result:false});assert.equal(previewQuizScore(2,4).meets_threshold,false)});
test('P12: impossible quiz counts rejected',()=>{assert.throws(()=>previewQuizScore(5,4));assert.throws(()=>previewQuizScore(0,0))});
test('P13: voluntary draft never has published state',()=>{const draft=createVoluntaryDraft('  Testo originale  ',{explicitConsent:true});assert.equal(draft.text,'Testo originale');assert.equal(draft.server_confirmed,false);assert.equal(draft.publication_status,'local_unpublished')});
test('P13: no opt-in means no draft',()=>assert.throws(()=>createVoluntaryDraft('test')));
test('P14: assistant access fails without server-verified consent',()=>{const me={user:{id:'u1'}};assert.equal(canEnableAssistant(me,{granted:true}),false);assert.equal(canEnableAssistant(me,{granted:true,server_verified:true}),true);assert.equal(canEnableAssistant(me,{granted:true,server_verified:true,revoked:true}),false);assert.match(assistantUnavailableReason(null,{}),/Accedi/)});
test('P16: admin navigation deny by default',()=>{assert.equal(canShowAdminNav({ok:true,user:{id:'u1',role_id:'admin'}}),false);assert.equal(canShowAdminNav({ok:true,user:{id:'u1',role_id:'admin'},server_verified:true}),true);assert.equal(canShowAdminNav({ok:true,user:{id:'u1',role_id:'user'},server_verified:true}),false)});
test('P10: reject unverified media and external URLs',()=>{const base={kind:'audio',media_integrity_status:'verified',rights_status:'approved',stream_url:'/366/api/v1/media/audio/1',sha256:'a'.repeat(64)};assert.equal(validateMediaDescriptor(base).kind,'audio');assert.throws(()=>validateMediaDescriptor({...base,rights_status:'unknown'}));assert.throws(()=>validateMediaDescriptor({...base,stream_url:'https://example.com/audio'}));assert.throws(()=>validateMediaDescriptor({...base,sha256:'bad'}))});
test('P15: only validated server catalog may be shown',()=>{const catalog={ok:true,catalog:{product_id:'BEWAY366_INFINITY',entitlement:'BEWAY366_FULL_ACCESS',currency:'EUR',billing_options:[{billing_option:'MONTHLY',currency:'EUR',amount_minor_units:3600,interval:'MONTH',interval_count:1,recurring:true},{billing_option:'YEARLY',currency:'EUR',amount_minor_units:36600,interval:'YEAR',interval_count:1,recurring:true}]}};const p=pricing(catalog);assert.equal(p.yearly_savings_percent,15.28);assert.throws(()=>pricing({...catalog,ok:false}));assert.throws(()=>pricing({ok:true,catalog:{...catalog.catalog,billing_options:[{...catalog.catalog.billing_options[0],amount_minor_units:3700},catalog.catalog.billing_options[1]]}}))});

test('P10: reject paths escaping the authorized media directory',()=>{
 for (const tail of ['../me','%2e%2e/me','x/../../me','x\\..\\me','//host','audio/1?redirect=me','']) {
  assert.throws(()=>validateMediaDescriptor({kind:'video',media_integrity_status:'verified',rights_status:'approved',stream_url:'/366/api/v1/media/'+tail,sha256:'a'.repeat(64)}))
 }
})
