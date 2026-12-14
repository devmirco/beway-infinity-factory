import { readFileSync } from 'node:fs';
const m=JSON.parse(readFileSync(new URL('../protection/PROTECTED_LIVE_3D.json',import.meta.url),'utf8'));
const entries=Object.entries(m.published_sha256||{});
if(m.schema!=='beway-protected-3d/1'||entries.length!==7)throw Error('Incorrect locked-3D manifest');
if(!m.published_url.startsWith('https://beway366-pwa-mobius200.crabbyeco.workers.dev'))throw Error('Unexpected published visual authority');
for(const [path,sha] of entries){
 if(!path.startsWith('/366/')||!/^[a-f0-9]{64}$/.test(sha))throw Error('Invalid 3D lock: '+path);
}
console.log('PASS: 7 immutable published SHA-256 references verified structurally (not remote content).');
