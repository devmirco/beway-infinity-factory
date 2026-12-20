/* P14: deny-by-default UI guard; server handles consent persistence and authorization. */
export function canEnableAssistant(me,consent){
 return Boolean(me&&typeof me.user?.id==='string'&&me.user.id&&consent?.server_verified===true&&consent?.revoked!==true&&consent?.granted===true);
}
export function assistantUnavailableReason(me,consent){
 if(!me?.user?.id)return 'Accedi per utilizzare gli strumenti personali.';
 if(!canEnableAssistant(me,consent))return 'Consenso AI non verificato o revocato: servizio non disponibile.';
 return null;
}