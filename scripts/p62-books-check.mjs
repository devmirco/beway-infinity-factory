import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {workbook} from './p62-private.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const original=readFileSync(process.argv[2]);
assert.equal(hash(original),'28fff344877b10d22ce9a505512d801da6fd0260cd12f25268b2a2b105b48a5f');
const sections=original.toString().split(/(?=^# Workbook Operativo BEWAY 366 · Ramo 0[1-7] · )/m).slice(1);
assert.equal(sections.length,7);
assert(original.toString().endsWith(sections.join('')));
const hashes=sections.map(hash),books=sections.map(s=>gzipSync(s));
const me={ok:true,user:{id:'qa',status:'active'},entitlement:{status:'none',server_verified:true,product_id:'BEWAY366_INFINITY',entitlement:'BEWAY366_FULL_ACCESS',has_full_access:false}};
const env={API:{fetch:async r=>{assert.equal(new URL(r.url).pathname,'/api/v1/me');return Response.json(me)}}};
const req=(i,headers={Cookie:'test'})=>new Request('https://localhost/366/media/workbooks/'+i,{headers});
assert.equal((await workbook(req(1,{}),env,books,hashes)).status,401);
assert.equal((await workbook(req(1),env,books,hashes)).status,403);
me.entitlement.status='active';me.entitlement.has_full_access=true;
for(let i=1;i<=7;i++){
 const r=await workbook(req(i),env,books,hashes);assert.equal(r.status,200);
 assert.equal(r.headers.get('Cache-Control'),'private, no-store');assert.equal(await r.text(),sections[i-1])
}
assert.equal((await workbook(req(8),env,books,hashes)).status,404);
assert.equal((await workbook(req(1),env,books,[])).status,503);
me.entitlement.server_verified=false;
assert.equal((await workbook(req(1),env,books,hashes)).status,403);
console.log('PASS 7 exact original chapters · access fixture only · 401/403/404/503 and no-store');
if(process.argv[3])process.getBuiltinModule('fs').writeFileSync(process.argv[3],JSON.stringify({hashes,books:books.map(b=>b.toString('base64'))}),{mode:0o600});
