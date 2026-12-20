/* P13: voluntary composition guard; sends nothing and never reads the diary. */
export function createVoluntaryDraft(text,opts={}){
 if(opts?.explicitConsent!==true)throw new Error('Consenso volontario richiesto');
 if(typeof text!=='string')throw new Error('Testo non valido');
 const value=text.trim();
 if(!value||value.length>4000)throw new Error('Lunghezza non consentita');
 return Object.freeze({text:value,publication_status:'local_unpublished',server_confirmed:false});
}