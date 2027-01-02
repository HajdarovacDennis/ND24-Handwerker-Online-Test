/* Public browser configuration only. No private credentials. */
(() => {
 'use strict';
 const ORIGIN = 'https://hajdarovacdennis.github.io';
 const PREFIX = '/ND24-Handwerker-Online-Test/';
 const API = 'https://opqpfgwqvtecmcgvvtpy.supabase.co';
 const PUBLIC_KEY = "sb_publishable_aYp9rvuDw-Hrh52iHotWjQ_bfS0sJ4T";
 const pages = ['', 'index.html', 'Kunden.html', 'Kundenkonto.html', 'Kundenkonto-Passkey.html', 'Partner.html', 'Partner-Sicherheit.html', 'Verwaltung.html'];
 const good = window.isSecureContext && window.top === window.self &&
   location.origin === ORIGIN && location.pathname.startsWith(PREFIX) &&
   pages.includes(location.pathname.slice(PREFIX.length)) &&
   typeof PUBLIC_KEY === 'string' && PUBLIC_KEY.length > 20 &&
   !navigator.serviceWorker?.controller;
 if (!good) {
   const note=document.createElement('p');note.setAttribute('role','alert');
   note.textContent='ND24 Online-Test: unsicherer Standort oder bereits aktiver Service Worker. Bitte die genaue Online-Test-Adresse in einem getrennten Browserprofil öffnen.';
   document.body.replaceChildren(note);
   throw Error('ND24_ONLINE_CONTEXT');
 }
 Object.defineProperty(window,'ND24_AUSBAU_ONLINE',{value:Object.freeze({
   ready:true,api:API,publicKey:PUBLIC_KEY,geoapifyEnabled:true,
   stripeCheckoutEnabled:['Kundenkonto.html','Kundenkonto-Passkey.html'].includes(location.pathname.slice(PREFIX.length)),externalServicesEnabled:false
 }),writable:false,configurable:false});
})();
