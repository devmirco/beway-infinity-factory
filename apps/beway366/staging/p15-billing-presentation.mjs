/* BEWAY P15: approved subscription presentation only; never grants access. */
export const PLANS=Object.freeze({
 MONTHLY:Object.freeze({code:'MONTHLY',price_cents:3600,interval:'MONTH',interval_count:1}),
 YEARLY:Object.freeze({code:'YEARLY',price_cents:36600,interval:'YEAR',interval_count:1})
});
export const ENTITLEMENT='BEWAY366_FULL_ACCESS';
export function pricing(){
 const monthly=PLANS.MONTHLY.price_cents*12;
 return Object.freeze({monthly_eur:'36,00',yearly_eur:'366,00',twelve_months_cents:monthly,yearly_savings_cents:monthly-PLANS.YEARLY.price_cents,yearly_savings_percent:Number(((monthly-PLANS.YEARLY.price_cents)/monthly*100).toFixed(2))});
}
export function renderSubscriptionOffer(parent){
 if(!(parent instanceof Element))throw new TypeError('Contenitore non valido');
 const root=document.createElement('section');root.setAttribute('aria-label','Abbonamento BEWAY 366');
 const h=document.createElement('h2');h.textContent='Un unico accesso. Due periodicità.';root.append(h);
 const p=pricing();
 for(const [code,price,term] of [['MONTHLY',p.monthly_eur,'mese'],['YEARLY',p.yearly_eur,'anno']]){
  const item=document.createElement('p');item.textContent=code+' · €'+price+' / '+term;root.append(item);
 }
 const note=document.createElement('p');note.textContent='Rinnovo automatico fino a disdetta. Stessi contenuti e funzioni. Risparmio annuale di €66 rispetto a dodici mensilità ('+p.yearly_savings_percent+'%). Il pagamento non è attivo in questa vista.';root.append(note);
 parent.replaceChildren(root);return root;
}