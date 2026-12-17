/* P11: client input guards only. Server validation remains Gemini's responsibility. */
export function assertScores(input,keys){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Dati non validi');
 if(!Array.isArray(keys)||![5,8].includes(keys.length)||new Set(keys).size!==keys.length||keys.some(k=>typeof k!=='string'||!k))throw new Error('Chiavi canoniche non fornite');
 const actual=Object.keys(input);
 if(actual.length!==keys.length||actual.some(k=>!keys.includes(k)))throw new Error('Le aree non corrispondono alla specifica');
 for(const k of keys)if(!Number.isInteger(input[k])||input[k]<0||input[k]>10)throw new Error('Punteggio fuori intervallo');
 return Object.freeze(Object.fromEntries(keys.map(k=>[k,input[k]])));
}