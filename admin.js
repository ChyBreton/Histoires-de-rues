(() => {
'use strict';
const API='https://script.google.com/macros/s/AKfycbyIvwelPYYoxsm_7poiKNl1SJUieiZO4gu6KTiPoAbNLd7J03X3AzzHS8vCPlNpsyp4ag/exec';
const el=id=>document.getElementById(id), status=s=>el('admin-status').textContent=s;
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
let timer;
function logout(s='Tu es déconnecté.') {clearTimeout(timer);el('admin-profile').hidden=true;el('admin-login').hidden=false;for(const id of ['admin-name','admin-email','admin-role'])el(id).textContent='';status(s);}
async function post(body){const r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(body),credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error('Serveur indisponible.');return r.json();}
el('google-login').onclick=async()=>{el('google-login').disabled=true;try{const proof=hex(crypto.getRandomValues(new Uint8Array(32)));const challenge=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(proof)));sessionStorage.setItem('hdr-oauth-proof',proof);status('Redirection vers Google…');location.assign(API+'?action=start&challenge='+challenge);}catch(e){status('Impossible de démarrer la connexion.');el('google-login').disabled=false;}};
el('admin-logout').onclick=()=>logout();
const hash=new URLSearchParams(location.hash.slice(1));const ticket=hash.get('hdr_ticket');
if(ticket||hash.has('hdr_error')){history.replaceState(null,'',location.pathname+location.search);document.querySelector('nav button[data-tab="admin"]').click();const proof=sessionStorage.getItem('hdr-oauth-proof');sessionStorage.removeItem('hdr-oauth-proof');if(!ticket||!proof){logout('Connexion interrompue ou refusée. Réessaie dans la même fenêtre.');return;}status('Vérification des droits…');el('google-login').disabled=true;(async()=>{try{const d=await post({action:'redeem',ticket,proof});if(!d.success)throw Error('Accès refusé ou connexion expirée.');el('admin-name').textContent=d.administrateur.nom;el('admin-email').textContent=d.administrateur.email;el('admin-role').textContent=d.administrateur.role==='SUPER_ADMIN'?'Super administrateur':'Administrateur';el('admin-login').hidden=true;el('admin-profile').hidden=false;status('Identité et droits vérifiés.');timer=setTimeout(()=>logout('Session expirée.'),15*60*1000);}catch(e){logout('Connexion impossible ou refusée. Réessaie.');}finally{el('google-login').disabled=false;}})();}
})();
