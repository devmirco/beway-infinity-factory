/* P12: preview only, NEVER certifies passing a real quiz or grants XP. */
export function previewQuizScore(correct,total){
 if(!Number.isInteger(total)||total<=0||!Number.isInteger(correct)||correct<0||correct>total)throw new RangeError('Conteggio quiz non valido');
 const percent=100*correct/total;
 return Object.freeze({correct,total,percentage:percent,meets_threshold:percent>=75,official_result:false});
}