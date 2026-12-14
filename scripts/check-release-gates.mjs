import {readFileSync,existsSync} from 'node:fs';
const {execFileSync}=await import('node:child_process');
const required=['BEWAY_SOURCE_V0210_RECONCILED','BEWAY_BACKEND_VERIFIED','BEWAY_P1_E2E_PASS','BEWAY_PRIVACY_E2E_PASS','BEWAY_MEDIA_RIGHTS_PASS','BEWAY_PAYPAL_SANDBOX_PASS','BEWAY_MOBILE_QA_PASS'];
const errors=[];
if(process.env.GITHUB_REPOSITORY_VISIBILITY==='public'){
 if(process.env.BEWAY_PUBLIC_SOURCE_APPROVED!=='VERIFIED')errors.push('Public source distribution has not been approved');
 if(!existsSync('apps/beway366/PUBLIC_SOURCE_RIGHTS.json'))errors.push('Missing published-source rights manifest');
} else if(process.env.GITHUB_REPOSITORY_VISIBILITY!=='private')errors.push('Repository visibility unknown');
for(const name of required)if(process.env[name]!=='VERIFIED')errors.push(name+' is not VERIFIED');
if(!existsSync('apps/beway366/package.json'))errors.push('The current v0.21.0 application source has not been imported');
else {
 try {
 const pkg=JSON.parse(readFileSync('apps/beway366/package.json','utf8'));
 if(pkg.version==='0.18.0')errors.push('v0.18.0 source cannot overwrite published 3D v0.21.0');
 if(!pkg.scripts?.test||!pkg.scripts?.build)errors.push('Missing actual frontend build or test scripts');
 }catch(e){errors.push('Invalid app package metadata');}
}
try{execFileSync('node',['scripts/verify-protection-manifest.mjs'],{stdio:'inherit'});}catch(e){errors.push('3D lock manifest failed');}
if(errors.length){console.error('DEPLOY BLOCKED:\n- '+errors.join('\n- '));process.exitCode=1;}
else console.log('Configuration gate passed; functional evidence still requires independent verification.');
