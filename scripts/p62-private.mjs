// Staging-only private copy. Nothing under /366/media/ is in public ASSETS or cache.
export async function workbook(request,env,books,hashes){
 const headers={'Cache-Control':'private, no-store','Vary':'Cookie','X-Content-Type-Options':'nosniff','Content-Type':'text/plain; charset=utf-8','Cross-Origin-Resource-Policy':'same-origin','X-Robots-Tag':'noindex'};
 const reject=status=>new Response(null,{status,headers});
 const url=new URL(request.url),match=url.pathname.match(/^\/366\/media\/workbooks\/([1-7])$/);
 if(!match||url.search)return reject(404);
 if(request.method!=='GET')return reject(405);
 const cookie=request.headers.get('Cookie');
 if(!cookie)return reject(401);
 try{
  const response=await env.API.fetch(new Request(new URL('/api/v1/me',url).toString(),{headers:{Cookie:cookie,Accept:'application/json'},redirect:'manual'}));
  if(!response.ok)return reject(response.status===401?401:503);
  const me=await response.json(),e=me.entitlement;
  if(me.ok!==true||!me.user?.id||me.user.status!=='active'||e?.server_verified!==true||e.product_id!=='BEWAY366_INFINITY'||e.entitlement!=='BEWAY366_FULL_ACCESS'||e.status!=='active'||e.has_full_access!==true)return reject(403);
  const i=Number(match[1])-1;
  const buffer=await new Response(new Blob([books[i]]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer)),n=>n.toString(16).padStart(2,'0')).join('');
  if(hash!==hashes[i])return reject(503);
  return new Response(buffer,{headers:{...headers,'X-Content-SHA256':hash}});
 }catch{return reject(503)}
}
