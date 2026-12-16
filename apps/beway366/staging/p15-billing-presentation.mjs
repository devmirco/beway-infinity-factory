/* BEWAY P15: approved offer is read ONLY from GET /catalog; never grants access. */
export const ENTITLEMENT='BEWAY366_FULL_ACCESS';
const prices=new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'});
export function pricing(catalogResponse){
 const catalog=catalogResponse?.catalog;
 if(catalogResponse?.ok!==true||catalog?.product_id!=='BEWAY366_INFINITY'||catalog?.entitlement!==ENTITLEMENT||catalog?.currency!=='EUR'||!Array.isArray(catalog?.billing_options)||catalog.billing_options.length!==2)throw new Error('Catalogo abbonamenti non verificato');
 const plans=new Map(catalog.billing_options.map(x=>[x?.billing_option,x]));
 if(plans.size!==2)throw new Error('Opzioni duplicate');
 for(const [code,amount,interval] of [['MONTHLY',3600,'MONTH'],['YEARLY',36600,'YEAR']]){
  const p=plans.get(code);
  if(!p||p.currency!=='EUR'||p.amount_minor_units!==amount||p.interval!==interval||p.interval_count!==1||p.recurring!==true)throw new Error('Opzione non conforme');
 }
 const monthly=plans.get('MONTHLY').amount_minor_units,yearly=plans.get('YEARLY').amount_minor_units;
 return Object.freeze({monthly:prices.format(monthly/100),yearly:prices.format(yearly/100),yearly_savings:prices.format((monthly*12-yearly)/100),yearly_savings_percent:Number(((1-yearly/(monthly*12))*100).toFixed(2))});
}
export function renderSubscriptionOffer(parent,catalogResponse){
 if(!(parent instanceof Element))throw new TypeError('Contenitore non valido');
 let p;try{p=pricing(catalogResponse)}catch{const note=document.createElement('p');note.setAttribute('role','alert');note.textContent='Prezzi non verificabili dal server: nessuna offerta disponibile.';parent.replaceChildren(note);return false;}
 const root=document.createElement('section');root.setAttribute('aria-label','Abbonamento BEWAY 366');
 const h=document.createElement('h2');h.textContent='Un unico accesso. Due periodicità.';root.append(h);
 for(const [code,price,term] of [['MONTHLY',p.monthly,'mese'],['YEARLY',p.yearly,'anno']]){
  const item=document.createElement('p');item.textContent=code+' · '+price+' / '+term;root.append(item);
 }
 const note=document.createElement('p');note.textContent='Rinnovo automatico fino a disdetta. Stessi contenuti e funzioni. Risparmio annuale di '+p.yearly_savings+' rispetto a dodici mensilità ('+p.yearly_savings_percent+'%). Il pagamento non è attivo in questa vista.';root.append(note);
 parent.replaceChildren(root);return true;
}