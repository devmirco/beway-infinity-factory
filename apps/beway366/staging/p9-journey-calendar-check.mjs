/* P9: pure structural checks; not an authority for unlocking or canonical editorial mapping. */
export function assertCalendar366(days){
 if(!Array.isArray(days)||days.length!==366)throw Error('Sono attesi esattamente 366 giorni');
 const seen=new Set(),volumeIds=new Set(),branchVolumes=new Map();
 for(const x of days){
  const n=x?.day_number,b=x?.branch_id,v=x?.volume_id;
  if(!Number.isInteger(n)||n<1||n>366||seen.has(n))throw Error('Numerazione del giorno non valida');
  if(!Number.isInteger(b)||b<1||b>7||!Number.isInteger(v)||v<1||v>70)throw Error('Ramo o volume non valido');
  if(n===366&&(x.title!=='IL MARE'||x.is_extra_day!==true))throw Error('Giorno extra non valido');
  if(n!==366&&x.is_extra_day===true)throw Error('Giorno extra duplicato');
  seen.add(n);volumeIds.add(v);
  if(!branchVolumes.has(b))branchVolumes.set(b,new Set());branchVolumes.get(b).add(v);
 }
 if(seen.size!==366||volumeIds.size!==70||branchVolumes.size!==7)throw Error('Struttura 366/70/7 incompleta');
 for(const volumes of branchVolumes.values())if(volumes.size!==10)throw Error('Un ramo non contiene dieci volumi');
 return true;
}
export function dateForDay(n){
 if(!Number.isInteger(n)||n<1||n>366)throw new RangeError('Giorno fuori intervallo');
 return new Date(Date.UTC(2027,0,n)).toISOString().slice(0,10);
}