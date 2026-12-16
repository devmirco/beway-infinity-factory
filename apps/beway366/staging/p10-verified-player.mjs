/* BEWAY P10: authorization-aware media view component. No guessed media URLs. */
export function validateMediaDescriptor(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new TypeError('Descrittore mancante');
 if(input.media_integrity_status!=='verified'||input.rights_status!=='approved')throw new Error('Media non pubblicabile');
 if(!['audio','video','pdf','image'].includes(input.kind))throw new Error('Formato non supportato');
 if(typeof input.stream_url!=='string'||!/^[/]366[/]api[/]v1[/]media[/][a-zA-Z0-9_-]+(?:[/.][a-zA-Z0-9_-]+)*$/.test(input.stream_url))throw new Error('URL media non autorizzato');
 if(typeof input.sha256!=='string'||!/^[a-f0-9]{64}$/i.test(input.sha256))throw new Error('Hash non valido');
 return Object.freeze({kind:input.kind,stream_url:input.stream_url,sha256:input.sha256,title:String(input.title||'Media BEWAY').slice(0,200)});
}
export function renderVerifiedMedia(parent,descriptor){
 if(!(parent instanceof Element))throw new TypeError('Contenitore non valido');
 let d;try{d=validateMediaDescriptor(descriptor)}catch{
  const msg=document.createElement('p');msg.setAttribute('role','status');msg.textContent='Questo contenuto non è ancora verificato per la pubblicazione.';parent.replaceChildren(msg);return false;
 }
 let node;
 if(d.kind==='audio'||d.kind==='video'){
  node=document.createElement(d.kind);node.controls=true;node.preload='none';node.src=d.stream_url;
  node.setAttribute('aria-label',d.title);node.setAttribute('controlsList','nodownload');
 }else if(d.kind==='image'){
  node=document.createElement('img');node.src=d.stream_url;node.alt=d.title;node.loading='lazy';
 }else{
  node=document.createElement('a');node.href=d.stream_url;node.textContent='Apri il documento: '+d.title;node.target='_blank';node.rel='noopener noreferrer';
 }
 parent.replaceChildren(node);
 return true;
}