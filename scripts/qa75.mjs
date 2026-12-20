export async function run({a,b,check,json,open,root,api,assert}){
 await check('P75 57 63 consent, first available day, reload, isolation and opt-out',async()=>{
  const p=a.p,box=p.locator('.bw75'),enabled=box.locator('input');
  await open(p,'suggerimenti');
  await box.getByText('Suggerimenti disattivati.').waitFor();
  await enabled.check();
  await box.locator('[href="#giorno/1"]').waitFor();
  const day=(await json(p,'journey')).days.find(x=>x.day_number===1);
  assert.ok((await box.innerText()).includes(day.title));
  await p.reload();await box.locator('[href="#giorno/1"]').waitFor();
  await open(b.p,'suggerimenti');
  await b.p.locator('.bw75').getByText('Suggerimenti disattivati.').waitFor();
  await enabled.uncheck();await p.reload();
  await box.getByText('Suggerimenti disattivati.').waitFor();
  assert.equal(await box.locator('a').count(),0);
  assert.equal(await p.evaluate(()=>localStorage.getItem('beway366.hints.device.v1')),null)
 })
}
