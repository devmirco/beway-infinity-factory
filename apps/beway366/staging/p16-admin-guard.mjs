/* P16: visual guard only. No UI check substitutes for server-side RBAC. */
export function canShowAdminNav(me){
 return Boolean(me?.ok===true&&me?.user?.id&&me?.user?.role_id==='admin'&&me?.server_verified===true);
}
export function adminGateLabel(me){
 return canShowAdminNav(me)?'Strumenti amministrativi disponibili secondo la sessione server':'Accesso amministrativo non autorizzato';
}