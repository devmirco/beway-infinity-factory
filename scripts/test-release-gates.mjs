import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const base={...process.env,GITHUB_REPOSITORY_VISIBILITY:'public'};
for(const k of Object.keys(base))if(k.startsWith('BEWAY_'))delete base[k];
test('Public repository cannot deploy without source rights and P1 evidence',()=>{
 const r=spawnSync(process.execPath,['scripts/check-release-gates.mjs'],{encoding:'utf8',env:base});
 assert.notEqual(r.status,0,'Release must fail closed');
 const out=r.stdout+'\n'+r.stderr;
 assert.match(out,/DEPLOY BLOCKED/);
 assert.match(out,/Public source distribution has not been approved/);
 assert.match(out,/Missing published-source rights manifest/);
 assert.match(out,/has not been imported/);
 assert.match(out,/BEWAY_BACKEND_VERIFIED is not VERIFIED/);
});
test('Unknown repository visibility never deploys',()=>{
 const r=spawnSync(process.execPath,['scripts/check-release-gates.mjs'],{encoding:'utf8',env:{...base,GITHUB_REPOSITORY_VISIBILITY:'unknown'}});
 assert.notEqual(r.status,0);
 assert.match(r.stdout+'\n'+r.stderr,/Repository visibility unknown/);
});
