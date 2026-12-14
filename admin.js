(() => {
  'use strict';
  const CLIENT_ID = '941333909737-7ksh6f8etv8hd3qiec0i7keamcav7qne.apps.googleusercontent.com';
  const ADMIN_API = 'https://script.google.com/macros/s/AKfycbyIvwelPYYoxsm_7poiKNl1SJUieiZO4gu6KTiPoAbNLd7J03X3AzzHS8vCPlNpsyp4ag/exec';
  const el = id => document.getElementById(id);
  let loading = false, initialized = false, attempt = 0, expiryTimer;
  function status(message) { el('admin-status').textContent = message; }
  function logout(message = 'Tu es déconnecté.') {
    attempt++; clearTimeout(expiryTimer);
    el('admin-profile').hidden = true; el('admin-login').hidden = false;
    for (const id of ['admin-name','admin-email','admin-role']) el(id).textContent = '';
    window.google?.accounts?.id?.disableAutoSelect(); status(message);
  }
  async function authenticate(result) {
    const current = ++attempt;
    status('Vérification des droits administrateur…');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
      if (!result?.credential) throw new Error('Connexion Google incomplète.');
      const response = await fetch(ADMIN_API, {method:'POST', headers:{'Content-Type':'text/plain;charset=UTF-8'}, body:JSON.stringify({action:'authentification',credential:result.credential}), credentials:'omit', cache:'no-store', signal:controller.signal});
      if (!response.ok) throw new Error('Serveur indisponible.');
      const data = await response.json();
      if (current !== attempt) return;
      if (data.success !== true || data.authentifie !== true || !data.administrateur) {logout('Accès refusé. Vérifie que ton compte Google figure dans ADMINISTRATEURS.');return;}
      const expires = Number(data.expiration)*1000-Date.now();
      if (!Number.isFinite(expires)||expires<=0) throw new Error('Session expirée.');
      el('admin-name').textContent = data.administrateur.nom || 'Administrateur';
      el('admin-email').textContent = data.administrateur.email || '';
      el('admin-role').textContent = data.administrateur.role === 'SUPER_ADMIN' ? 'Super administrateur' : 'Administrateur';
      el('admin-login').hidden = true; el('admin-profile').hidden = false;
      status('Identité et droits vérifiés.'); clearTimeout(expiryTimer);
      expiryTimer = setTimeout(() => logout('Session expirée. Reconnecte-toi.'), Math.min(expires,2147483647));
    } catch (error) {if(current===attempt) logout('Connexion impossible. Réessaie. Si le problème persiste, vérifie le déploiement Admin et les autorisations OAuth.');}
    finally {clearTimeout(timer);}
  }
  function init() {
    if (initialized || loading) return;
    loading = true; el('admin-retry').hidden = true; status('Chargement de la connexion Google…');
    function failed(){loading=false; status('Impossible de charger la connexion Google.');el('admin-retry').hidden=false;}
    function ready(){try{google.accounts.id.initialize({client_id:CLIENT_ID,callback:authenticate,auto_select:false,ux_mode:'popup',use_fedcm_for_button:false});google.accounts.id.renderButton(el('google-login'),{theme:'outline',size:'large',text:'signin_with',click_listener:()=>status('Bouton Google activé. Si aucune fenêtre ne s’ouvre, utilise le diagnostic ci-dessous.'),width:Math.min(300,Math.max(200,el('google-login').clientWidth))});initialized=true;loading=false;status('Service Google chargé.');}catch(e){failed();}}
    if(window.google?.accounts?.id){ready();return;}
    const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;script.onload=ready;script.onerror=()=>{script.remove();failed();};document.head.append(script);
  }
  el('admin-diagnostic').addEventListener('click',()=>{status('Diagnostic : Google '+(window.google?.accounts?.id?'chargé':'non chargé')+' ; bouton '+(el('google-login').querySelector('iframe')?'iframe présent':'iframe absent')+' ; origine '+location.origin+' ; navigateur '+navigator.userAgent);});
  document.querySelector('nav button[data-tab="admin"]').addEventListener('click',init);
  el('admin-retry').addEventListener('click',init);
  el('admin-logout').addEventListener('click',()=>logout());
})();
