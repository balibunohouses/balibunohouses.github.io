/* BALIBUNO HOUSES — application (écrans, synchronisation, documents)
   Fonctionne avec : config.js (adresse du serveur), moteur.js (calcul des loyers). */
(() => {
'use strict';
const VERSION_APP = '1.0.1';
const M = window.Moteur, U = M.utils;

/* ============================== Outils ============================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r2 = U.r2;
const LS = {
  get(k, d) { try { const v = localStorage.getItem('bh.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('bh.' + k, JSON.stringify(v)); } catch (e) { /* stockage plein ou bloqué */ } },
  del(k) { try { localStorage.removeItem('bh.' + k); } catch (e) { /* rien */ } }
};
const uid = () => { const a = new Uint8Array(12); crypto.getRandomValues(a); return [...a].map(x => (x % 36).toString(36)).join('') + Date.now().toString(36).slice(-4); };
const MOIS_C = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const dFr = U.dateFr;
const dCourt = s => s ? (+s.slice(8, 10)) + ' ' + MOIS_C[+s.slice(5, 7) - 1] + (s.slice(0, 4) !== S.auj.slice(0, 4) ? ' ' + s.slice(0, 4) : '') : '';
const moisFr = U.nomMois;
const money = n => { const v = r2(n); return (v < 0 ? '−' : '') + (S.P.symbole || '$') + Math.abs(v).toLocaleString('fr-FR', { maximumFractionDigits: 2 }); };
const fc = n => Math.round(+n || 0).toLocaleString('fr-FR') + ' FC';
const initiales = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(x => x[0] || '').join('').toUpperCase() || '?';
const auj = () => { try { return new Intl.DateTimeFormat('en-CA', { timeZone: S.P.fuseau || 'Africa/Kinshasa' }).format(new Date()); } catch (e) { const d = new Date(); return d.getFullYear() + '-' + U.p2(d.getMonth() + 1) + '-' + U.p2(d.getDate()); } };

const ICO = {
  home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
  build: '<path d="M4 21V5l8-2v18"/><path d="M12 8l8 2.5V21"/><path d="M2 21h20M7.5 8h1M7.5 12h1M7.5 16h1M15.5 13h1M15.5 17h1"/>',
  chart: '<path d="M4 20V11M10 20V5M16 20v-7M22 20H2"/>',
  tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.2-.6-.6-2.2z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  doc: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
  sync: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  wa: '<path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 9.5c.3 2.3 2.2 4.3 4.6 4.8l1.2-1.2 1.8.9c-.2 1.1-1.1 1.8-2.2 1.7C10.8 15.4 8.6 13.2 8.3 9.9c0-1.1.7-2 1.8-2.1l.8 1.8z"/>',
  sms: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 7 8.5-7"/>',
  edit: '<path d="M4 20h4l11-11-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 7.3 19.8l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.4 14.3H3a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 4.6 7.6l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9.3A1.6 1.6 0 0 0 10.3 3.6V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6"/><path d="M17 11a3 3 0 1 0 0-6M22 21c0-3-2-5-5-5"/>',
  chat: '<path d="M4 5h16v11H8l-4 4z"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
  hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5"/>',
  sheet: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>',
  out: '<path d="M15 4h4v16h-4M10 17l5-5-5-5M15 12H3"/>',
  dl: '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
  install: '<path d="M12 3v12M7 10l5 5 5-5"/><rect x="4" y="17" width="16" height="4" rx="1"/>',
  dots: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  wifi: '<path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01"/>'
};
const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICO[n] || ''}</svg>`;

const MODES = ['Espèces', 'M-Pesa', 'Orange Money', 'Airtel Money', 'Banque', 'Autre'];
const CATS = ['Entretien', 'Réparation', 'Plomberie', 'Électricité', 'Peinture', 'REGIDESO (eau)', 'SNEL (électricité)', 'Gardiennage', 'Nettoyage', 'Taxes et impôts', 'Assurance', 'Frais de gestion', 'Autre'];
const TYPES = ['Appartement', 'Studio', 'Chambre', 'Maison', 'Magasin', 'Bureau', 'Dépôt', 'Autre'];
const ETATS = {
  retard: ['En retard', 'ko'], solde: ['Solde dû', 'ko'], du: ['Loyer dû', 'du'], bientot: ['Loyer bientôt dû', 'soon'],
  ajour: ['À jour', 'ok'], clos: ['Clôturé', 'free'], libre: ['Libre', 'free']
};
const chip = e => `<span class="chip c-${ETATS[e][1]}">${ETATS[e][0]}</span>`;
const TABLES = ['Immeubles', 'Logements', 'Baux', 'Loyers', 'Paiements', 'Depenses', 'Journal', 'Factures', 'Recettes', 'Remises'];
const NATURES = ['Eau', 'Électricité', 'Réparation ou casse', 'Gardiennage', 'Frais divers', 'Autre'];
const NATURES_ENC = ['REGIDESO', 'SNEL', 'Autre'];
const FONCTIONS = ['Propriétaire', 'Gérant', 'Gestionnaire', 'Comptable', 'Assistant'];
const ROLES = { administrateur: 'Administrateur', gerant: 'Gérant', invite: 'Invité' };

/* ============================== État ============================== */
const S = {
  serveur: '', cle: '', moi: null, P: {}, auj: '', base: null, outbox: [], data: null, calc: {}, sheetUrl: '', equipe: [], tauxHist: [],
  derniereSync: 0, chargement: false, envoi: false, enLigne: navigator.onLine,
  onglet: 'accueil', sous: '', per: '', mode: 'mois', filtreImm: '', recherche: '', defer: null
};
let IM = {}, LG = {}, BX = {}, ACT = {}, PAY = {}, DEP = {}, FAC = {}, REC = {}, REM = {};

const role = () => { const r = (S.moi && S.moi.role) || 'invite'; return { proprietaire: 'administrateur', lecture: 'invite' }[r] || r; };
const admin = () => role() === 'administrateur';
const gerant = () => role() === 'gerant';
const invite = () => role() === 'invite';
const peutEcrire = t => admin() || (gerant() && ['Paiements', 'Depenses', 'Journal', 'Baux', 'Factures', 'Recettes', 'Remises'].includes(t));
const nomPersonne = id => { const p = S.equipe.find(x => x.id === id); return p ? p.nom : ''; };
const gerants = () => S.equipe.filter(x => x.role === 'gerant');

function fusionner() {
  const d = {};
  TABLES.forEach(t => { d[t] = ((S.base && S.base[t]) || []).map(x => Object.assign({}, x)); });
  S.outbox.forEach(g => g.ops.forEach(op => {
    const L = d[op.table]; if (!L) return;
    const i = L.findIndex(x => x.id === op.objet.id);
    const o = Object.assign({}, i >= 0 ? L[i] : {}, op.objet, { _attente: true });
    if (i >= 0) L[i] = o; else L.push(o);
  }));
  S.data = d;
  S.auj = auj();
  if (!S.per) S.per = S.auj.slice(0, 7);
  IM = {}; LG = {}; BX = {}; ACT = {}; PAY = {}; DEP = {};
  d.Immeubles.forEach(x => IM[x.id] = x);
  d.Logements.forEach(x => LG[x.id] = x);
  d.Baux.forEach(b => { BX[b.id] = b; if (b.statut !== 'termine' && !b.archive) ACT[b.logementId] = b; });
  d.Paiements.forEach(x => PAY[x.id] = x);
  d.Depenses.forEach(x => DEP[x.id] = x);
  FAC = {}; REC = {}; REM = {};
  d.Factures.forEach(x => FAC[x.id] = x); d.Recettes.forEach(x => REC[x.id] = x); d.Remises.forEach(x => REM[x.id] = x);
  S.calc = M.calculerTout(donneesMoteur(), S.P, S.auj);
}
const donneesMoteur = () => ({ immeubles: S.data.Immeubles, logements: S.data.Logements, baux: S.data.Baux, loyers: S.data.Loyers,
  paiements: S.data.Paiements, depenses: S.data.Depenses, factures: S.data.Factures, recettes: S.data.Recettes, remises: S.data.Remises });
const immeubles = () => S.data.Immeubles.filter(i => !i.archive).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
const logementsDe = iid => S.data.Logements.filter(l => l.immeubleId === iid && !l.archive)
  .sort((a, b) => String(a.numero).localeCompare(String(b.numero), 'fr', { numeric: true }));
const nomLog = id => { const l = LG[id]; if (!l) return '—'; const i = IM[l.immeubleId]; return (i ? i.nom + ' · ' : '') + 'n° ' + l.numero; };
const bauxActifs = () => S.data.Baux.filter(b => b.statut !== 'termine' && !b.archive);
const loyersDe = bid => S.data.Loyers.filter(l => l.bailId === bid && !l.archive).sort((a, b) => a.dateEffet < b.dateEffet ? -1 : 1);

function sauverCache() { LS.set('cache', { moi: S.moi, P: S.P, base: S.base, sheetUrl: S.sheetUrl, t: S.derniereSync, equipe: S.equipe, tauxHist: S.tauxHist }); }
function sauverOutbox() { LS.set('outbox', S.outbox); }

/* ============================== Serveur ============================== */
async function api(action, donnees) {
  if (!S.serveur) throw Object.assign(new Error("L'adresse du serveur n'est pas configurée."), { reseau: true });
  const ctl = new AbortController(); const minuteur = setTimeout(() => ctl.abort(), 45000);
  let rep;
  try {
    rep = await fetch(S.serveur, { method: 'POST', body: JSON.stringify({ cle: S.cle, action, donnees: donnees || {} }), signal: ctl.signal, redirect: 'follow' });
  } catch (e) {
    throw Object.assign(new Error('Pas de connexion au serveur. Vérifiez internet.'), { reseau: true });
  } finally { clearTimeout(minuteur); }
  let j;
  try { j = await rep.json(); } catch (e) { throw Object.assign(new Error('Le serveur ne répond pas correctement.'), { reseau: true }); }
  if (!j.ok) throw Object.assign(new Error(j.erreur || 'Erreur du serveur'), { code: j.code });
  return j;
}

async function charger(silencieux) {
  if (S.chargement) return;
  S.chargement = true; majSync();
  try {
    const j = await api('charger');
    S.moi = j.moi; S.P = j.parametres; S.base = j.donnees; S.sheetUrl = j.sheetUrl || ''; S.equipe = j.equipe || []; S.tauxHist = j.taux || [];
    TABLES.forEach(t => { if (!S.base[t]) S.base[t] = []; });
    const premier = !S.derniereSync;
    S.derniereSync = Date.now(); S.enLigne = true;
    sauverCache(); fusionner(); rendre(); if (premier) animerChiffres();
  } catch (e) {
    if (e.code === 'acces') { deconnecter('Ce lien de connexion a été révoqué. Demandez un nouveau lien au propriétaire.'); return; }
    if (e.reseau) S.enLigne = false;
    if (!silencieux) toast(e.message, 'err');
  } finally { S.chargement = false; majSync(); }
  envoyer();
}

/** Les modifications partent dans une file d'attente : l'écran se met à jour tout de suite,
    l'envoi se fait dès que le réseau le permet (identifiants fixes : un renvoi ne crée pas de doublon). */
function modifier(ops, libelle) {
  S.outbox.push({ g: uid(), ops, libelle: libelle || '', t: Date.now() });
  sauverOutbox(); fusionner(); rendre(); majSync();
  return envoyer();
}

async function envoyer() {
  if (S.envoi || !S.outbox.length || !S.base) return;
  S.envoi = true; majSync();
  try {
    while (S.outbox.length) {
      const g = S.outbox[0];
      try {
        const j = await api('enregistrer', { ops: g.ops });
        j.objets.forEach(o => majBase(o.table, o.objet));
        S.outbox.shift(); S.enLigne = true;
      } catch (e) {
        if (e.reseau) { S.enLigne = false; break; }
        if (e.code === 'acces') { deconnecter('Accès révoqué.'); return; }
        S.outbox.shift();
        toast('Non enregistré : ' + e.message, 'err', 7000);
      }
      sauverOutbox();
    }
  } finally {
    S.envoi = false; sauverCache(); sauverOutbox(); fusionner(); rendre(); majSync();
  }
}

function majBase(table, o) {
  const L = S.base[table] || (S.base[table] = []);
  const i = L.findIndex(x => x.id === o.id);
  if (i >= 0) L[i] = o; else L.push(o);
}

/** Actions qui demandent le serveur immédiatement (annuler, fin de bail, accès, réglages). */
async function enDirect(action, donnees) {
  if (S.outbox.length) await envoyer();
  try { const j = await api(action, donnees); S.enLigne = true; return j; }
  catch (e) {
    if (e.code === 'acces') deconnecter('Accès révoqué.');
    toast(e.reseau ? 'Cette action demande une connexion internet.' : e.message, 'err', 6000);
    throw e;
  } finally { majSync(); }
}

/* ============================== Connexion ============================== */
function lireLienConnexion(texte) {
  const s = String(texte || '');
  const m = s.match(/connexion=([A-Za-z0-9]{20,})/);
  if (!m) return null;
  const sv = s.match(/serveur=([^&\s]+)/);
  let serveur = sv ? decodeURIComponent(sv[1]) : '';
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(serveur)) serveur = '';
  return { cle: m[1], serveur };
}

function seConnecter(l) {
  S.cle = l.cle; LS.set('cle', l.cle);
  if (l.serveur) LS.set('serveur', l.serveur);
  S.serveur = (window.BH_CONFIG && window.BH_CONFIG.serveur) || l.serveur || LS.get('serveur', '');
}

function deconnecter(message) {
  ['cle', 'cache', 'outbox'].forEach(LS.del);
  S.cle = ''; S.moi = null; S.base = null; S.outbox = []; S.data = null;
  fermerTout();
  ecranConnexion(message);
}

function ecranConnexion(message) {
  $('#app').innerHTML = `<div class="login"><div class="card">
    <img src="icons/icon-192.png" alt="">
    <h1>Balibuno Houses</h1>
    <p class="mut">Gestion locative</p>
    ${message ? `<div class="banner warn" style="text-align:left">${ic('alert')}<div class="tx">${esc(message)}</div></div>` : ''}
    <form class="f" id="fLogin" style="text-align:left">
      <label for="lien">Lien de connexion</label>
      <input id="lien" name="lien" autocomplete="off" placeholder="Collez ici le lien reçu" required>
      <p class="hint">Le plus simple : ouvrez directement le lien reçu par e-mail ou par WhatsApp sur cet appareil, dans Chrome.</p>
      <div class="actions"><button class="btn">Se connecter</button></div>
      <p class="err" id="lerr" hidden></p>
    </form></div></div>`;
  $('#fLogin').onsubmit = e => {
    e.preventDefault();
    const l = lireLienConnexion($('#lien').value);
    if (!l) { const er = $('#lerr'); er.hidden = false; er.textContent = "Ce lien n'est pas reconnu. Copiez le lien complet."; return; }
    seConnecter(l); demarrer();
  };
}

/* ============================== Coquille ============================== */
const ONGLETS_TOUS = { accueil: ['home', 'Accueil'], logements: ['build', 'Logements'], finances: ['chart', 'Finances'], caisse: ['cash', 'Caisse'], depenses: ['tool', 'Dépenses'], plus: ['menu', 'Plus'] };
const onglets = () => admin() ? ['accueil', 'logements', 'finances', 'depenses', 'plus'] : gerant() ? ['accueil', 'logements', 'caisse', 'depenses', 'plus'] : ['accueil', 'logements', 'plus'];
function navHtml() {
  const L = onglets();
  return `<div class="in" style="grid-template-columns:repeat(${L.length},1fr)">${L.map(k => `<button data-onglet="${k}">${ic(ONGLETS_TOUS[k][0])}<span>${ONGLETS_TOUS[k][1]}</span></button>`).join('')}</div>`;
}

function coquille() {
  $('#app').innerHTML = `
  <header class="bar"><div class="in">
    <h1 id="titre">Balibuno Houses</h1>
    <span class="sync" id="sync" role="status"><i></i><span>…</span></span>
    <button class="ib" data-a="actualiser" aria-label="Actualiser">${ic('sync')}</button>
  </div></header>
  <div class="ptr" id="ptr">Relâchez pour actualiser</div>
  <main id="vue"></main>
  <nav class="tabs" aria-label="Navigation" id="nav">${navHtml()}</nav>`;
}

function majSync() {
  const el = $('#sync'); if (!el) return;
  const n = S.outbox.length;
  let cls = '', txt = 'À jour';
  if (!navigator.onLine || !S.enLigne) { cls = 'off'; txt = n ? n + ' en attente' : 'Hors connexion'; }
  else if (S.envoi || S.chargement) { cls = 'att'; txt = 'Synchronisation…'; }
  else if (n) { cls = 'att'; txt = n + ' en attente'; }
  el.className = 'sync ' + cls; el.lastElementChild.textContent = txt;
  const r = $('[data-a=actualiser]'); if (r) r.classList.toggle('tourne', !!(S.chargement || S.envoi));
}

const TITRES = { accueil: 'Balibuno Houses', logements: 'Logements', finances: 'Finances', caisse: 'Ma caisse', depenses: 'Dépenses et encaissements', plus: 'Plus' };
const scrolls = {};

function rendre() {
  if (!S.data || !$('#vue')) return;
  if (!onglets().includes(S.onglet)) S.onglet = 'accueil';
  const nv = $('#nav'); if (nv && nv.dataset.r !== role()) { nv.innerHTML = navHtml(); nv.dataset.r = role(); }
  $$('nav.tabs button').forEach(b => b.setAttribute('aria-current', b.dataset.onglet === S.onglet ? 'page' : 'false'));
  const sous = S.onglet === 'accueil' && S.moi ? `<small>${esc(S.moi.nom)}${S.moi.fonction ? ' · ' + esc(S.moi.fonction) : ''}</small>` : '';
  $('#titre').innerHTML = esc(TITRES[S.onglet]) + sous;
  const v = { accueil: vAccueil, logements: vLogements, finances: vFinances, caisse: vCaisse, depenses: vDepenses, plus: vPlus }[S.onglet];
  const foc = document.activeElement && document.activeElement.id;
  const pos = foc && document.activeElement.selectionStart;
  $('#vue').innerHTML = v();
  pile.forEach(e => { if (e.rafraichir) e.rafraichir(); });
  if (foc && $('#' + foc)) { const el = $('#' + foc); el.focus(); try { el.setSelectionRange(pos, pos); } catch (e) { /* rien */ } }
  apresRendu();
}

function changerOnglet(o) {
  scrolls[S.onglet] = window.scrollY;
  S.onglet = o; S.sous = '';
  ressenti('tap');
  rendre(); animerChiffres();
  window.scrollTo(0, scrolls[o] || 0);
}

/* ============================== Accueil ============================== */
function vAccueil() {
  if (!S.data.Immeubles.filter(i => !i.archive).length) return vBienvenue();
  const m = S.auj.slice(0, 7);
  const g = M.indicateurs(donneesMoteur(), S.calc, m);
  const pct = g.attendu ? Math.min(100, Math.round(g.recouvre / g.attendu * 100)) : 0;
  const echu = (S.P.terme || 'echu') === 'echu';
  const baux = S.data.Baux.filter(b => S.calc[b.id]);
  const retard = baux.filter(b => ['retard', 'solde'].includes(S.calc[b.id].etat)).sort((a, b) => S.calc[b.id].arrieres - S.calc[a.id].arrieres);
  const proche = baux.filter(b => ['du', 'bientot'].includes(S.calc[b.id].etat))
    .sort((a, b) => cleProche(a) < cleProche(b) ? -1 : 1);
  const totRet = retard.reduce((s, b) => s + S.calc[b.id].arrieres, 0);
  const lim = U.ajouterJours(S.auj, +S.P.joursFinBail || 30);
  const fins = bauxActifs().filter(b => b.finPrevue && b.finPrevue <= lim).sort((a, b) => a.finPrevue < b.finPrevue ? -1 : 1);
  if (invite()) return `${bannieres()}
  <div class="kpis k2">
    <div class="kpi ${g.arrieres ? 'ko' : 'ok'}"><small>Arriérés</small><b>${esc(money(g.arrieres))}</b></div>
    <div class="kpi"><small>Occupation</small><b>${g.occupes}/${g.logements}</b></div></div>
  <section class="sec"><div class="hd"><h2>En retard</h2></div>${retard.length ? `<div class="list">${retard.map(b => ligneRappel(b, 'retard')).join('')}</div>` : vide('check', 'Aucun retard', '')}</section>
  <section class="sec"><div class="hd"><h2>À encaisser bientôt</h2></div>${proche.length ? `<div class="list">${proche.map(b => ligneRappel(b, 'proche')).join('')}</div>` : vide('cash', 'Rien dans les prochains jours', '')}</section>`;
  return `
  ${bannieres()}
  <section class="hero">
    <div class="lbl">Loyers de ${esc(moisFr(echu ? U.decalerMois(m, -1) : m))}</div>
    <div class="big" data-n="${g.recouvre}">${esc(money(g.recouvre))}</div>
    <div class="sub">encaissés sur ${esc(money(g.attendu))} attendus${g.attendu ? ' · ' + pct + ' %' : ''}</div>
    <div class="prog"><i style="width:${pct}%"></i></div>
  </section>
  <div class="kpis">
    <div class="kpi ${g.arrieres ? 'ko' : 'ok'}"><small>Arriérés</small><b data-n="${g.arrieres}">${esc(money(g.arrieres))}</b></div>
    <div class="kpi"><small>Occupation</small><b>${g.occupes}/${g.logements}</b></div>
    <div class="kpi"><small>Loyers encaissés ce mois</small><b data-n="${g.encaisse}">${esc(money(g.encaisse))}</b></div>
  </div>
  ${ligneTaux()}
  <div class="quick">
    <button data-a="paiement">${ic('cash')}Encaisser</button>
    <button data-a="depense">${ic('minus')}Dépense</button>
    ${admin() ? `<button data-a="bail">${ic('doc')}Nouveau bail</button>` : `<button data-onglet="logements">${ic('build')}Logements</button>`}
  </div>
  <section class="sec">
    <div class="hd"><h2>En retard</h2>${retard.length ? `<span class="mut small num">${esc(money(totRet))} à recouvrer</span>` : ''}</div>
    ${retard.length ? `<div class="list">${retard.map(b => ligneRappel(b, 'retard')).join('')}</div>`
      : vide('check', 'Aucun retard', 'Tous les loyers échus sont réglés.')}
  </section>
  <section class="sec">
    <div class="hd"><h2>À encaisser bientôt</h2></div>
    ${proche.length ? `<div class="list">${proche.map(b => ligneRappel(b, 'proche')).join('')}</div>`
      : vide('cash', 'Rien dans les prochains jours', `Aucune échéance dans les ${esc(S.P.joursAvant)} jours à venir.`)}
  </section>
  ${fins.length ? `<section class="sec"><div class="hd"><h2>Fins de bail proches</h2></div><div class="list">${fins.map(b => {
    const j = U.ecartJours(b.finPrevue, S.auj);
    return `<button class="item" data-a="ficheBail" data-id="${esc(b.id)}"><div class="av soon">${ic('doc')}</div><div class="tx"><b>${esc(b.locataire)}</b><span>${esc(nomLog(b.logementId))}</span><span class="${j < 0 ? 'et-ko' : 'et-soon'}" style="font-weight:600;color:${j < 0 ? 'var(--ko)' : 'var(--soon)'}">${j < 0 ? 'Bail expiré depuis ' + (-j) + ' j' : j === 0 ? "Fin aujourd'hui" : 'Fin le ' + esc(dFr(b.finPrevue)) + ' · J-' + j}</span></div></button>`;
  }).join('')}</div></section>` : ''}`;
}

/** Taux du jour, en petit sous les chiffres clés. Un administrateur le modifie d'un appui. */
function ligneTaux() {
  const t = +S.P.tauxCDF || 0, maj = S.P.tauxMaj || '';
  const vieux = !maj || U.ecartJours(S.auj, maj) > 7;
  const txt = t ? `Taux du jour : 1 $ = ${t.toLocaleString('fr-FR')} FC${maj ? ' · mis à jour le ' + dFr(maj) : ''}` : 'Taux du jour non renseigné';
  return `<${admin() ? 'button data-a="taux"' : 'div'} class="taux ${vieux ? 'vieux' : ''}">${ic('cash')}<span>${esc(txt)}${vieux && t ? ' · à vérifier' : ''}</span>${admin() ? ic('edit') : ''}</${admin() ? 'button' : 'div'}>`;
}
const cleProche = b => { const c = S.calc[b.id]; return c.etat === 'du' ? '0' : c.prochaine.ech; };

function ligneRappel(b, mode) {
  const c = S.calc[b.id];
  let mt, det, av;
  if (mode === 'retard') { mt = c.arrieres; det = c.etat === 'solde' ? 'Ancien locataire' : c.retardJours + ' j de retard'; av = 'ko'; }
  else if (c.etat === 'du') { mt = c.arrieres; det = 'Échu · délai de grâce'; av = 'du'; }
  else { mt = c.prochaine.montant; det = c.prochaine.jours === 0 ? "Aujourd'hui" : dCourt(c.prochaine.ech) + ' · J-' + c.prochaine.jours; av = 'soon'; }
  return `<div class="item rap" data-a="ficheBail" data-id="${esc(b.id)}" role="button" tabindex="0">
    <div class="av ${av}">${esc(initiales(b.locataire))}</div>
    <div class="tx"><b>${esc(b.locataire)}</b><span>${esc(nomLog(b.logementId))}</span><span class="et-${av}">${esc(det)}</span></div>
    <div class="am num">${esc(money(mt))}</div>
    <div class="acts">
      ${b.telephone && !invite() ? `<button class="icb wa" data-a="relancer" data-id="${esc(b.id)}" aria-label="Relancer ${esc(b.locataire)} par WhatsApp">${ic('wa')}</button>` : ''}
      ${peutEcrire('Paiements') ? `<button class="icb" data-a="paiement" data-bail="${esc(b.id)}" aria-label="Encaisser">${ic('plus')}</button>` : ''}
    </div></div>`;
}

function vBienvenue() {
  return `${bannieres()}
  <section class="hero"><div class="lbl">Bienvenue${S.moi ? ', ' + esc(S.moi.nom) : ''}</div>
    <div class="big" style="font-size:28px">Mettons en place vos immeubles</div>
    <div class="sub">Deux façons de commencer :</div></section>
  ${admin() ? `<div class="list" style="margin-top:14px">
    <button class="item" data-a="import">${ic('upload')}<div class="tx"><b>Importer la fiche Excel</b><span>Immeubles, logements et locataires en une fois</span></div>${ic('right')}</button>
    <button class="item" data-a="immeuble">${ic('build')}<div class="tx"><b>Ajouter un immeuble</b><span>Saisie à la main</span></div>${ic('right')}</button>
    <button class="item" data-a="reglages">${ic('gear')}<div class="tx"><b>Réglages et alertes</b><span>Nom du bailleur, e-mail, délais</span></div>${ic('right')}</button>
  </div>` : vide('build', 'Aucun immeuble', 'Le propriétaire doit d\'abord ajouter ses immeubles.')}`;
}

function bannieres() {
  let h = '';
  if (S.defer && !LS.get('installRefus', false)) h += `<div class="banner">${ic('install')}<div class="tx"><b>Installer l'application</b><br>Une icône sur l'écran d'accueil, en plein écran.</div><button class="btn sm" data-a="installer">Installer</button><button class="icb" data-a="refusInstall" aria-label="Plus tard">${ic('x')}</button></div>`;
  if (S.outbox.length && (!navigator.onLine || !S.enLigne)) h += `<div class="banner warn">${ic('wifi')}<div class="tx">${S.outbox.length} modification(s) enregistrée(s) sur cet appareil, envoi automatique dès le retour d'internet.</div></div>`;
  return h ? `<div style="margin-bottom:14px">${h}</div>` : '';
}

const vide = (i, t, s, btn) => `<div class="card empty">${ic(i)}<b>${t}</b>${s ? `<div>${s}</div>` : ''}${btn || ''}</div>`;

/* ============================== Logements ============================== */
function vLogements() {
  const q = S.recherche.trim().toLowerCase();
  const I = immeubles();
  const tuile = l => {
    const b = ACT[l.id], c = b && S.calc[b.id];
    if (!b) return `<button class="tile t-libre" data-a="ficheLogement" data-id="${esc(l.id)}"><b>${esc(l.numero)}</b><small>Libre</small></button>`;
    const s = c.etat === 'retard' ? c.retardJours + ' j' : c.etat === 'du' ? 'à payer' : c.etat === 'bientot' ? 'J-' + c.prochaine.jours : 'à jour';
    return `<button class="tile t-${c.etat}" data-a="ficheBail" data-id="${esc(b.id)}" aria-label="Logement ${esc(l.numero)}, ${esc(b.locataire)}, ${ETATS[c.etat][0]}"><b>${esc(l.numero)}</b><small>${esc(s)}</small></button>`;
  };
  let res = '';
  if (q) {
    const trouves = S.data.Baux.filter(b => !b.archive && (b.locataire + ' ' + b.telephone + ' ' + nomLog(b.logementId)).toLowerCase().includes(q));
    const libres = S.data.Logements.filter(l => !l.archive && !ACT[l.id] && nomLog(l.id).toLowerCase().includes(q));
    res = trouves.length || libres.length ? `<div class="list">${trouves.map(ligneBail).join('')}${libres.map(l => `<button class="item" data-a="ficheLogement" data-id="${esc(l.id)}"><div class="av">${esc(l.numero)}</div><div class="tx"><b>${esc(nomLog(l.id))}</b><span>Libre</span></div>${chip('libre')}</button>`).join('')}</div>`
      : vide('search', 'Aucun résultat', 'Essayez un nom, un numéro de téléphone ou un logement.');
  }
  return `
  <div class="search">${ic('search')}<input id="recherche" type="search" placeholder="Chercher un locataire, un logement…" value="${esc(S.recherche)}" aria-label="Rechercher"></div>
  ${q ? `<section class="sec">${res}</section>` : `
  <section class="sec">
    <div class="hd"><h2>${I.length} immeuble${I.length > 1 ? 's' : ''}</h2>${admin() ? `<button class="btn sm" data-a="immeuble">${ic('plus')}Immeuble</button>` : ''}</div>
    ${I.length ? `<div class="legend"><span style="--c:var(--ok)">À jour</span><span style="--c:var(--soon)">Loyer bientôt dû</span><span style="--c:var(--warn)">Loyer dû</span><span style="--c:var(--ko)">En retard</span><span style="--c:var(--free)">Libre</span></div>` : ''}
    ${I.map(i => {
      const L = logementsDe(i.id), g = M.indicateurs(donneesMoteur(), S.calc, S.auj.slice(0, 7), i.id);
      return `<article class="card imm">
        <div class="top"><div style="flex:1"><h3>${esc(i.nom)}</h3><div class="meta">${esc([i.adresse, i.ville].filter(Boolean).join(', ') || '—')}</div></div>
        ${admin() ? `<button class="icb" data-a="menuImmeuble" data-id="${esc(i.id)}" aria-label="Options de ${esc(i.nom)}">${ic('dots')}</button>` : ''}</div>
        <div class="occ"><i style="width:${g.logements ? g.occupes / g.logements * 100 : 0}%"></i></div>
        <div class="meta">${g.occupes}/${g.logements} occupés${g.arrieres ? ` · <b style="color:var(--ko)" class="num">${esc(money(g.arrieres))}</b> d'arriérés` : ''}</div>
        <div class="tiles">${L.map(tuile).join('') || '<span class="mut small">Aucun logement.</span>'}</div>
      </article>`;
    }).join('') || vide('build', 'Aucun immeuble', 'Ajoutez votre premier immeuble.', admin() ? '<div style="margin-top:12px"><button class="btn" data-a="immeuble">Ajouter un immeuble</button></div>' : '')}
  </section>`}`;
}

function ligneBail(b) {
  const c = S.calc[b.id] || { etat: 'clos', arrieres: 0 };
  return `<button class="item" data-a="ficheBail" data-id="${esc(b.id)}"><div class="av ${ETATS[c.etat][1]}">${esc(initiales(b.locataire))}</div>
    <div class="tx"><b>${esc(b.locataire)}</b><span>${esc(nomLog(b.logementId))}${b.statut === 'termine' ? ' · sorti le ' + esc(dFr(b.dateSortie)) : ''}</span></div>
    <div class="am num">${c.arrieres ? esc(money(c.arrieres)) : ''}<small>${chip(c.etat)}</small></div></button>`;
}

/* ============================== Finances ============================== */
function navPeriode() {
  const lbl = S.mode === 'mois' ? moisFr(S.per) : S.per.slice(0, 4);
  return `<div class="per">
    <div class="seg" role="group" aria-label="Période"><button data-a="mode" data-v="mois" aria-pressed="${S.mode === 'mois'}">Mois</button><button data-a="mode" data-v="annee" aria-pressed="${S.mode === 'annee'}">Année</button></div>
    <button class="nv" data-a="periode" data-v="-1" aria-label="Période précédente">${ic('left')}</button>
    <span class="lbl">${esc(lbl)}</span>
    <button class="nv" data-a="periode" data-v="1" aria-label="Période suivante">${ic('right')}</button></div>`;
}
const cleP = () => S.mode === 'mois' ? S.per : S.per.slice(0, 4);

/** Flèche d'évolution par rapport à la période précédente. bon = 'haut' si une hausse est une bonne nouvelle. */
function evo(v, v0, bon = 'haut') {
  if (!v0 && !v) return '';
  if (!v0) return '<span class="evo eq">nouveau</span>';
  const p = Math.round((v - v0) / Math.abs(v0) * 100);
  if (!p) return '<span class="evo eq">=</span>';
  const bien = (p > 0) === (bon === 'haut');
  return `<span class="evo ${bien ? 'up' : 'down'}">${p > 0 ? '↑' : '↓'} ${Math.abs(p)} %</span>`;
}
/** Logements vides : depuis quand, et manque à gagner (loyer de référence × mois vides). */
function vacance() {
  return S.data.Logements.filter(l => !l.archive && !ACT[l.id]).map(l => {
    const sorties = S.data.Baux.filter(b => b.logementId === l.id && b.statut === 'termine' && b.dateSortie).map(b => b.dateSortie).sort();
    const depuis = sorties.length ? sorties[sorties.length - 1] : '';
    const mois = depuis ? Math.max(0, Math.round(U.ecartJours(S.auj, depuis) / 30.4)) : null;
    return { l, depuis, mois, manque: mois != null ? r2((+l.loyerRef || 0) * mois) : 0 };
  }).sort((a, b) => (b.mois || 0) - (a.mois || 0));
}

function vFinances() {
  const D = donneesMoteur(), k = cleP();
  const g = M.indicateurs(D, S.calc, k);
  const k0 = S.mode === 'mois' ? U.decalerMois(S.per, -1) : String(+S.per.slice(0, 4) - 1);
  const g0 = M.indicateurs(D, S.calc, k0);
  const taux = g.taux == null ? '—' : Math.round(g.taux * 100) + ' %';
  const totAge = g.a30 + g.a60 + g.plus;
  const parImm = immeubles().map(i => [i, M.indicateurs(D, S.calc, k, i.id)]);
  const deb = S.data.Baux.filter(b => S.calc[b.id] && S.calc[b.id].arrieres > 0).sort((a, b) => S.calc[b.id].arrieres - S.calc[a.id].arrieres).slice(0, 5);
  const pays = S.data.Paiements.filter(p => !p.annule && String(p.date).startsWith(k)).sort((a, b) => a.date < b.date ? 1 : -1);
  const vides = vacance(), manque = vides.reduce((t, x) => t + x.manque, 0);
  const lp = S.mode === 'mois' ? 'le mois précédent' : "l'année précédente";
  return `${navPeriode()}
  <section class="hero"><div class="lbl">Résultat net ${S.mode === 'mois' ? 'du mois' : "de l'année"}</div>
    <div class="big" data-n="${g.net}">${esc(money(g.net))}</div>
    <div class="sub">${esc(money(g.encaisse))} de loyers${g.recettes ? ' + ' + esc(money(g.recettes)) + ' d\'autres encaissements' : ''} − ${esc(money(g.depenses))} de dépenses</div></section>
  <div class="kpis k4">
    <div class="kpi"><small>Loyers encaissés ${evo(g.encaisse, g0.encaisse)}</small><b data-n="${g.encaisse}">${esc(money(g.encaisse))}</b></div>
    <div class="kpi ${g.taux != null && g.taux >= .9 ? 'ok' : ''}"><small>Recouvrement ${g.taux != null && g0.taux != null ? evo(g.taux, g0.taux) : ''}</small><b>${taux}</b></div>
    <div class="kpi"><small>Dépenses ${evo(g.depenses, g0.depenses, 'bas')}</small><b data-n="${g.depenses}">${esc(money(g.depenses))}</b></div>
    <div class="kpi ${g.arrieres ? 'ko' : ''}"><small>Arriérés à ce jour</small><b data-n="${g.arrieres}">${esc(money(g.arrieres))}</b></div>
  </div>
  <p class="faint small" style="margin:6px 2px 0">Flèches : comparaison avec ${lp}. Loyers attendus : ${esc(money(g.attendu))} · autres encaissements : ${esc(money(g.recettes))} · cautions détenues : ${esc(money(g.cautions))}.</p>
  ${totAge ? `<section class="sec"><div class="hd"><h2>Ancienneté des impayés</h2></div><div class="card pad">
    <div class="stack"><i style="width:${g.a30 / totAge * 100}%;background:var(--warn)"></i><i style="width:${g.a60 / totAge * 100}%;background:#E8590C"></i><i style="width:${g.plus / totAge * 100}%;background:var(--ko)"></i></div>
    <div class="kv"><span>Moins de 30 jours</span><b>${esc(money(g.a30))}</b></div>
    <div class="kv"><span>31 à 60 jours</span><b>${esc(money(g.a60))}</b></div>
    <div class="kv"><span>Plus de 60 jours</span><b style="color:var(--ko)">${esc(money(g.plus))}</b></div></div></section>` : ''}
  <section class="sec"><div class="hd"><h2>Logements vides</h2><span class="mut small">${g.occupes}/${g.logements} occupés</span></div>
    ${vides.length ? `<div class="list">${vides.map(x => `<button class="item" data-a="ficheLogement" data-id="${esc(x.l.id)}"><div class="av">${esc(x.l.numero)}</div><div class="tx"><b>${esc(nomLog(x.l.id))}</b><span>${x.depuis ? 'Vide depuis le ' + esc(dFr(x.depuis)) + ' · ' + x.mois + ' mois' : 'Jamais loué dans l\'application'}</span></div><div class="am num">${x.manque ? esc(money(x.manque)) + '<small>manque à gagner</small>' : ''}</div></button>`).join('')}</div>
      ${manque ? `<p class="faint small" style="margin:6px 2px 0">Manque à gagner estimé : ${esc(money(manque))} (loyer de référence × mois vides).</p>` : ''}`
      : vide('check', 'Tous les logements sont occupés', '')}</section>
  <section class="sec"><div class="hd"><h2>Par immeuble</h2></div><div class="card"><table class="t stk">
    <thead><tr><th>Immeuble</th><th class="n">Attendu</th><th class="n">Loyers encaissés</th><th class="n">Autres</th><th class="n">Dépenses</th><th class="n">Net</th><th class="n">Arriérés</th></tr></thead>
    <tbody>${parImm.map(([i, r]) => `<tr><td>${esc(i.nom)}</td><td class="n" data-l="Attendu">${esc(money(r.attendu))}</td><td class="n" data-l="Loyers encaissés">${esc(money(r.encaisse))}</td><td class="n" data-l="Autres encaissements">${esc(money(r.recettes))}</td><td class="n" data-l="Dépenses">${esc(money(r.depenses))}</td><td class="n" data-l="Net"><b>${esc(money(r.net))}</b></td><td class="n" data-l="Arriérés" style="color:${r.arrieres ? 'var(--ko)' : 'inherit'}">${esc(money(r.arrieres))}</td></tr>`).join('') || '<tr><td class="mut">Aucun immeuble.</td></tr>'}</tbody></table></div></section>
  <section class="sec"><div class="hd"><h2>12 derniers mois</h2></div><div class="card pad"><div class="chart" id="graph"></div>
    <div class="legend2"><span style="--c:var(--accent)">Encaissé</span><span style="--c:var(--warn)">Dépenses</span><span style="--c:var(--ok)">Recouvrement %</span></div>
    <div class="gdet" id="gdet"><span class="faint">Touchez un mois pour voir le détail.</span></div></div></section>
  ${deb.length ? `<section class="sec"><div class="hd"><h2>Principaux impayés</h2></div><div class="list">${deb.map(ligneBail).join('')}</div></section>` : ''}
  <section class="sec"><div class="hd"><h2>Paiements de loyers reçus</h2>${peutEcrire('Paiements') ? `<button class="btn sm" data-a="paiement">${ic('plus')}Paiement</button>` : ''}</div>
    ${pays.length ? `<div class="list">${pays.map(lignePaiement).join('')}</div>` : vide('cash', 'Aucun paiement', 'Rien d\'encaissé sur cette période.')}</section>
  ${gerants().length ? `<section class="sec"><div class="hd"><h2>Caisse des gérants</h2></div><div class="list">${gerants().map(gp => {
    const k = M.caisse(D, gp.id);
    return `<button class="item" data-a="ficheCaisse" data-id="${esc(gp.id)}"><div class="av">${esc(initiales(gp.nom))}</div><div class="tx"><b>${esc(gp.nom)}</b><span>Encaissé ${esc(money(k.encaisse))} · remis ${esc(money(k.remis))}</span></div><div class="am num">${esc(money(k.solde))}<small>détenu</small></div></button>`;
  }).join('')}</div></section>` : ''}
  <section class="sec"><button class="btn sec2 full" data-a="export">${ic('dl')}Exporter l'année ${esc(S.per.slice(0, 4))} (Excel)</button></section>`;
}

/* ============================== Caisse ============================== */
function vCaisse() {
  const k = M.caisse(donneesMoteur(), S.moi.id);
  return `<section class="hero"><div class="lbl">Argent que je détiens</div><div class="big" data-n="${k.solde}">${esc(money(k.solde))}</div>
    <div class="sub">à remettre au propriétaire</div></section>
  <div class="kpis"><div class="kpi"><small>Encaissé</small><b>${esc(money(k.encaisse))}</b></div><div class="kpi"><small>Dépenses payées</small><b>${esc(money(k.depenses))}</b></div><div class="kpi"><small>Remis</small><b>${esc(money(k.remis))}</b></div></div>
  <div class="quick" style="grid-template-columns:1fr"><button data-a="remise">${ic('cash')}Déclarer une remise au propriétaire</button></div>
  <section class="sec"><div class="hd"><h2>Mouvements</h2></div>${listeMouvements(k)}</section>`;
}
function listeMouvements(k) {
  if (!k.mouvements.length) return vide('cash', 'Aucun mouvement', 'Les encaissements, dépenses et remises apparaîtront ici.');
  const lib = { paiement: 'Loyer encaissé', recette: 'Autre recette', depense: 'Dépense payée', remise: 'Remise au propriétaire' };
  return `<div class="list">${k.mouvements.slice(0, 150).map(m => {
    const r = m.ref, b = r.bailId ? BX[r.bailId] : null;
    const det = m.type === 'paiement' ? (b ? b.locataire : '') + ' · ' + r.mode : m.type === 'remise' ? (r.mode || '') : (r.libelle || r.categorie || '');
    const act = m.type === 'paiement' ? 'fichePaiement' : m.type === 'depense' ? 'ficheDepense' : m.type === 'recette' ? 'ficheRecette' : 'ficheRemise';
    return `<button class="item" data-a="${act}" data-id="${esc(r.id)}"><div class="av ${m.montant >= 0 ? 'ok' : 'du'}">${ic(m.montant >= 0 ? 'plus' : 'minus')}</div><div class="tx"><b>${lib[m.type]}</b><span>${esc(dCourt(m.date))} · ${esc(det)}${r._attente ? ' · en attente d\'envoi' : ''}</span></div><div class="am num" style="color:${m.montant >= 0 ? 'var(--ok)' : 'inherit'}">${m.montant >= 0 ? '+' : '−'}${esc(money(Math.abs(m.montant)))}</div></button>`;
  }).join('')}</div>`;
}
function ficheCaisse(id) {
  const p = S.equipe.find(x => x.id === id); if (!p) return;
  const k = M.caisse(donneesMoteur(), id);
  ouvrir('Caisse<small>' + esc(p.nom) + '</small>', `<div class="due"><div><div class="mut small">Détenu à ce jour</div><b>${esc(money(k.solde))}</b></div><button class="btn" data-a="rem">${ic('cash')}Remise reçue</button></div>
    <div class="box"><div class="kv"><span>Encaissé</span><b>${esc(money(k.encaisse))}</b></div><div class="kv"><span>Dépenses payées</span><b>${esc(money(k.depenses))}</b></div><div class="kv"><span>Remis au propriétaire</span><b>${esc(money(k.remis))}</b></div></div>
    <h4>Mouvements</h4>${listeMouvements(k)}`, { acts: { rem: () => remplacerPar(() => formRemise(null, id)) } });
}

function lignePaiement(p) {
  const b = BX[p.bailId] || {};
  return `<button class="item" data-a="fichePaiement" data-id="${esc(p.id)}"><div class="av ok">${ic('cash')}</div>
    <div class="tx"><b>${esc(b.locataire || '—')}</b><span>${esc(dCourt(p.date))} · ${esc(p.mode || '')}${p._attente ? ' · en attente d\'envoi' : p.numero ? ' · ' + esc(p.numero) : ''}</span></div>
    <div class="am num">${esc(money(p.montant))}${p.devise === 'CDF' ? `<small>${esc(fc(p.montantDevise))}</small>` : ''}</div></button>`;
}

function dessinerGraphique() {
  const el = $('#graph'); if (!el) return;
  const D = donneesMoteur();
  const ms = []; for (let k = 11; k >= 0; k--) ms.push(U.decalerMois(S.per, -k));
  const ser = ms.map(m => { const x = M.indicateurs(D, S.calc, m); return { m, e: x.encaisse + x.recettes, l: x.encaisse, r: x.recettes, d: x.depenses, t: x.taux }; });
  const W = el.clientWidth || 600, H = el.clientHeight || 190, bas = 22, haut = 10;
  const mx = Math.max(1, ...ser.map(x => Math.max(x.e, x.d)));
  const pas = W / 12, bw = Math.max(4, Math.min(16, pas / 2 - 4));
  const y = v => H - bas - (v / mx) * (H - bas - haut);
  const yt = t => H - bas - Math.min(1, t) * (H - bas - haut);
  const hmin = (v) => v > 0 ? Math.max(3, H - bas - y(v)) : 0; // une petite valeur reste visible
  let s2 = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Encaissements, dépenses et recouvrement sur 12 mois">`;
  [0.5, 1].forEach(f => { const yy = y(mx * f); s2 += `<line x1="0" x2="${W}" y1="${yy}" y2="${yy}" stroke="var(--line)" stroke-dasharray="3 4"/>`; });
  s2 += `<text x="0" y="${y(mx) + 10}" font-size="10.5" fill="var(--faint)">${esc(money(mx))}</text>`;
  ser.forEach((x, i) => {
    const cx = i * pas + pas / 2;
    s2 += `<g class="grp" data-i="${i}"><rect class="fond" x="${i * pas}" y="0" width="${pas}" height="${H - bas}" fill="transparent" rx="6"/>`;
    if (x.e) s2 += `<rect x="${cx - bw - 1}" y="${H - bas - hmin(x.e)}" width="${bw}" height="${hmin(x.e)}" rx="3" fill="var(--accent)"/>`;
    if (x.d) s2 += `<rect x="${cx + 1}" y="${H - bas - hmin(x.d)}" width="${bw}" height="${hmin(x.d)}" rx="3" fill="var(--warn)"/>`;
    s2 += '</g>';
    if (W > 380 || i % 2 === 0) s2 += `<text x="${cx}" y="${H - 6}" font-size="10.5" text-anchor="middle" fill="var(--mut)">${MOIS_C[+x.m.slice(5, 7) - 1].replace('.', '')}</text>`;
  });
  const pts = ser.map((x, i) => x.t == null ? null : [i * pas + pas / 2, yt(x.t)]);
  let chemin = '', ouvert = false;
  pts.forEach(pt => { if (!pt) { ouvert = false; return; } chemin += (ouvert ? 'L' : 'M') + pt[0].toFixed(1) + ' ' + pt[1].toFixed(1); ouvert = true; });
  if (chemin) s2 += `<path d="${chemin}" fill="none" stroke="var(--ok)" stroke-width="2" stroke-linejoin="round" pointer-events="none"/>`;
  pts.forEach(pt => { if (pt) s2 += `<circle cx="${pt[0]}" cy="${pt[1]}" r="3" fill="var(--card)" stroke="var(--ok)" stroke-width="2" pointer-events="none"/>`; });
  el.innerHTML = s2 + '</svg>';
  const det = $('#gdet');
  const montrer = i => {
    const x = ser[i]; if (!det) return;
    $$('.grp .fond', el).forEach((r, k) => r.setAttribute('fill', k === i ? 'var(--zone)' : 'transparent'));
    det.innerHTML = `<b style="text-transform:capitalize">${esc(moisFr(x.m))}</b><div class="kv"><span>Loyers encaissés</span><b>${esc(money(x.l))}</b></div>${x.r ? `<div class="kv"><span>Autres encaissements</span><b>${esc(money(x.r))}</b></div>` : ''}<div class="kv"><span>Dépenses</span><b>${esc(money(x.d))}</b></div><div class="kv"><span>Recouvrement des loyers</span><b>${x.t == null ? '—' : Math.round(x.t * 100) + ' %'}</b></div>`;
  };
  $$('.grp', el).forEach(g => g.addEventListener('click', () => { ressenti('tap'); montrer(+g.dataset.i); }));
}

/* ============================== Dépenses ============================== */
function vDepenses() {
  const k = cleP();
  const L = S.data.Depenses.filter(x => !x.annule && String(x.date).startsWith(k) && (!S.filtreImm || x.immeubleId === S.filtreImm)).sort((a, b) => a.date < b.date ? 1 : -1);
  const tot = L.filter(x => x.charge !== 'locataire').reduce((s, x) => s + (+x.montant || 0), 0);
  const fac = L.filter(x => x.charge === 'locataire').reduce((s, x) => s + (+x.montant || 0), 0);
  const cats = {}; L.forEach(x => { if (x.charge !== 'locataire') cats[x.categorie] = (cats[x.categorie] || 0) + (+x.montant || 0); });
  const cl = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  return `${navPeriode()}
  <div class="choices" style="margin-bottom:12px"><button data-a="filtreImm" data-v="" aria-pressed="${!S.filtreImm}">Tous</button>${immeubles().map(i => `<button data-a="filtreImm" data-v="${esc(i.id)}" aria-pressed="${S.filtreImm === i.id}">${esc(i.nom)}</button>`).join('')}</div>
  <div class="kpis k2"><div class="kpi"><small>À la charge du bailleur</small><b>${esc(money(tot))}</b></div><div class="kpi"><small>Refacturé aux locataires</small><b>${esc(money(fac))}</b></div></div>
  ${cl.length ? `<section class="sec"><div class="hd"><h2>Par catégorie</h2></div><div class="card pad bars">${cl.map(([c, v]) => `<div class="r"><span>${esc(c)}</span><b class="num">${esc(money(v))}</b><div class="b"><i style="width:${v / tot * 100}%"></i></div></div>`).join('')}</div></section>` : ''}
  ${peutEcrire('Depenses') ? `<div class="row-btns" style="margin-top:14px"><button class="btn" data-a="depense">${ic('minus')}Dépense</button><button class="btn sec2" data-a="recette">${ic('plus')}Autre encaissement</button></div>` : ''}
  <section class="sec"><div class="hd"><h2>Dépenses</h2></div>
    ${L.length ? `<div class="list">${L.map(x => `<button class="item" data-a="ficheDepense" data-id="${esc(x.id)}"><div class="av du">${ic('tool')}</div>
      <div class="tx"><b>${esc(x.libelle || x.categorie)}</b><span>${esc(dCourt(x.date))} · ${esc(x.logementId ? nomLog(x.logementId) : ((IM[x.immeubleId] || {}).nom || '') + ' · tout l\'immeuble')}</span></div>
      <div class="am num">${esc(money(x.montant))}${x.charge === 'locataire' ? '<small>au locataire</small>' : x.factureId ? '<small>refacturée</small>' : `<small>${esc(x.categorie)}</small>`}</div></button>`).join('')}</div>`
      : vide('tool', 'Aucune dépense', 'Rien sur cette période.')}</section>
  ${(() => { const R = S.data.Recettes.filter(x => !x.annule && String(x.date).startsWith(k) && (!S.filtreImm || x.immeubleId === S.filtreImm)).sort((a, b) => a.date < b.date ? 1 : -1);
    return R.length ? `<section class="sec"><div class="hd"><h2>Autres encaissements</h2><span class="mut small num">${esc(money(R.reduce((t, x) => t + (+x.montant || 0), 0)))}</span></div><div class="list">${R.map(ligneRecette).join('')}</div></section>` : ''; })()}`;
}

/* ============================== Plus ============================== */
function vPlus() {
  if (S.sous === 'locataires') return vLocataires();
  if (S.sous === 'journal') return vJournal();
  if (S.sous === 'historique') return vHistorique();
  if (S.sous === 'aide') return vAide();
  const it = (a, i, t, s, x = '') => `<button class="item" data-a="${a}" ${x}>${ic(i)}<div class="tx"><b>${t}</b><span>${s}</span></div>${ic('right', 'faint')}</button>`;
  return `
  <div class="card pad prof" style="margin-bottom:16px"><div class="av">${esc(initiales(S.moi && S.moi.nom))}</div>
    <div style="flex:1"><b>${esc(S.moi && S.moi.nom)}</b><span class="mut small">${esc(S.moi && S.moi.fonction ? S.moi.fonction + ' · ' : '')}${ROLES[role()]}${S.moi && S.moi.immeubles && S.moi.immeubles.length ? ' · ' + S.moi.immeubles.map(i => (IM[i] || {}).nom).filter(Boolean).join(', ') : ''}</span></div>
    <button class="btn sec2 sm" data-a="profil">${ic('edit')}Profil</button></div>
  <div class="list">
    ${it('sous', 'users', 'Locataires et contrats', 'Actuels et anciens, soldes', 'data-v="locataires"')}
    ${invite() ? '' : it('sous', 'chat', 'Journal des échanges', 'Messages envoyés aux locataires', 'data-v="journal"')}
  </div>
  ${admin() ? `<h4>Administration</h4><div class="list">
    ${it('reglages', 'gear', 'Réglages et alertes', S.P.alertesActives === 'non' ? 'Alertes désactivées' : 'Alertes chaque jour à ' + esc(S.P.heureAlerte) + ' h')}
    ${it('taux', 'cash', 'Taux du jour', '1 $ = ' + (+S.P.tauxCDF || 0).toLocaleString('fr-FR') + ' FC · historique')}
    ${it('acces', 'key', 'Accès et équipe', 'Administrateurs, gérants, invités')}
    ${it('import', 'upload', 'Importer la fiche Excel', 'Immeubles, logements, locataires')}
    ${it('sous', 'hist', 'Historique des modifications', 'Qui a fait quoi, et quand', 'data-v="historique"')}
    ${S.sheetUrl ? `<a class="item" href="${esc(S.sheetUrl)}" target="_blank" rel="noopener">${ic('sheet')}<div class="tx"><b>Ouvrir le classeur de données</b><span>Google Sheets, sauvegardé chaque semaine</span></div>${ic('right', 'faint')}</a>` : ''}
  </div>` : ''}
  <h4>Application</h4><div class="list">
    ${it('sens', 'phone', 'Sons et vibrations', (pref.vib() ? 'Vibrations' : 'Sans vibration') + ' · ' + (pref.son() ? 'sons' : 'sans son'))}
    ${it('pin', 'key', 'Code secret de cet appareil', LS.get('pin', '') ? 'Activé · demandé à l\'ouverture' : 'Désactivé')}
    ${it('theme', 'moon', 'Apparence', { auto: 'Automatique', light: 'Clair', dark: 'Sombre' }[LS.get('theme', 'auto')] || 'Automatique')}
    ${S.defer ? it('installer', 'install', "Installer l'application", "Icône sur l'écran d'accueil") : ''}
    ${it('sous', 'help', 'Aide', "Mode d'emploi", 'data-v="aide"')}
    ${it('maj', 'sync', 'Rechercher une mise à jour', 'Version installée : ' + VERSION_APP)}
    ${it('deconnexion', 'out', 'Se déconnecter de cet appareil', 'Le lien de connexion sera redemandé')}
  </div>
  <p class="faint small" style="text-align:center;margin-top:22px">Balibuno Houses · version ${VERSION_APP}</p>`;
}

const retour = `<button class="btn ghost sm" data-a="sous" data-v="" style="margin-bottom:14px">${ic('back')}Retour</button>`;

function vLocataires() {
  const q = S.recherche.trim().toLowerCase();
  const f = b => !q || (b.locataire + ' ' + b.telephone + ' ' + nomLog(b.logementId)).toLowerCase().includes(q);
  const act = bauxActifs().filter(f).sort((a, b) => a.locataire.localeCompare(b.locataire, 'fr'));
  const anc = S.data.Baux.filter(b => b.statut === 'termine' && !b.archive && f(b)).sort((a, b) => a.dateSortie < b.dateSortie ? 1 : -1);
  return `${retour}<div class="search">${ic('search')}<input id="recherche" type="search" placeholder="Nom, téléphone, logement…" value="${esc(S.recherche)}" aria-label="Rechercher"></div>
  <section class="sec"><div class="hd"><h2>Locataires actuels (${act.length})</h2>${admin() ? `<button class="btn sm" data-a="bail">${ic('plus')}Bail</button>` : ''}</div>
    ${act.length ? `<div class="list">${act.map(ligneBail).join('')}</div>` : vide('users', 'Aucun locataire', '')}</section>
  <section class="sec"><div class="hd"><h2>Anciens locataires (${anc.length})</h2></div>
    ${anc.length ? `<div class="list">${anc.map(ligneBail).join('')}</div>` : vide('users', 'Aucun', '')}</section>`;
}

function vJournal() {
  const J = S.data.Journal.slice().sort((a, b) => a.quand < b.quand ? 1 : -1).slice(0, 200);
  return `${retour}<section class="sec"><div class="hd"><h2>Journal des échanges</h2></div>
    ${J.length ? `<div class="list">${J.map(j => `<button class="item" data-a="ficheBail" data-id="${esc(j.bailId)}"><div class="av">${ic(j.canal === 'WhatsApp' ? 'wa' : j.canal === 'SMS' ? 'sms' : j.canal === 'E-mail' ? 'mail' : 'chat')}</div>
      <div class="tx"><b>${esc((BX[j.bailId] || {}).locataire || '—')} · ${esc(j.objet)}</b><span>${esc(dFr(String(j.quand).slice(0, 10)))} ${esc(String(j.quand).slice(11, 16))} · ${esc(j.canal)} · ${esc(j.par)}</span></div></button>`).join('')}</div>`
      : vide('chat', 'Aucun échange', 'Les messages envoyés depuis l\'application apparaîtront ici.')}</section>`;
}

let HISTO = null;
function vHistorique() {
  if (!HISTO) { enDirect('historique').then(j => { HISTO = j.historique; rendre(); }).catch(() => { HISTO = []; rendre(); }); }
  const L = HISTO || [];
  const lib = { creer: 'Création', modifier: 'Modification', archiver: 'Annulation / archivage', restaurer: 'Restauration', 'fin-bail': 'Fin de bail', parametres: 'Réglages', 'acces-creer': 'Nouveau lien', 'acces-revoquer': 'Lien révoqué' };
  return `${retour}<section class="sec"><div class="hd"><h2>Historique des modifications</h2></div>
    ${!HISTO ? '<div class="sk" style="height:220px"></div>' : L.length ? `<div class="list">${L.map(h => `<div class="item" style="cursor:default"><div class="tx"><b>${esc(lib[h.action] || h.action)} · ${esc(h.table)}</b><span>${esc(h.detail)}</span><span>${esc(dFr(h.quand.slice(0, 10)))} ${esc(h.quand.slice(11, 16))} · ${esc(h.par)}</span></div></div>`).join('')}</div>` : vide('hist', 'Rien pour le moment', '')}</section>`;
}

function vAide() {
  return `${retour}<div class="card pad" style="line-height:1.6">
  <h3 style="margin-top:0">Mode d'emploi</h3>
  <p><b>Installer sur le téléphone ou l'ordinateur.</b> Ouvrez le lien de connexion dans Chrome (ou Edge sur ordinateur), puis menu ⋮ › « Installer l'application » (ou « Ajouter à l'écran d'accueil »).</p>
  <p><b>Échéances.</b> ${(S.P.terme || 'echu') === 'echu' ? "Le loyer d'un mois se paie après le mois occupé : le loyer de novembre est dû au plus tard le jour limite de décembre (le 5 par défaut)." : 'Le loyer se paie au début du mois, au plus tard le jour limite.'} Après le délai de grâce (${esc(S.P.delaiGrace)} jours), il passe en retard.</p>
  <p><b>Couleurs.</b> Vert : à jour. Bleu : loyer bientôt dû. Orange : loyer dû, délai de grâce en cours. Rouge : en retard. Pointillés : logement libre.</p>
  <p><b>Encaisser.</b> Un paiement règle d'abord les dettes les plus anciennes, puis les mois à venir (avance). Vous pouvez aussi l'affecter à un mois précis. Les francs congolais sont convertis au taux indiqué. Le reçu PDF numéroté s'envoie par WhatsApp.</p>
  <p><b>Changer un loyer.</b> Fiche du locataire › « Changer le loyer » : le nouveau montant s'applique à partir du mois choisi, le passé reste intact.</p>
  <p><b>Dépenses.</b> Rattachez-les à un logement ou à tout l'immeuble (REGIDESO, SNEL, réparations, gardien…).</p>
  <p><b>Autres encaissements.</b> L'argent reçu hors loyer (REGIDESO, SNEL, autre) se note à part, avec son reçu. Il n'entre jamais dans le calcul des loyers ni des arriérés.</p>
  <p><b>Supprimer.</b> Ouvrez l'opération puis « Supprimer » ; un message permet d'annuler pendant quelques secondes.</p>
  <p><b>Fin de contrat.</b> Saisissez l'état des lieux et les retenues : la caution règle d'abord ce qui est dû, l'application calcule ce qu'il faut rendre, et le décompte PDF part par WhatsApp.</p>
  <p><b>Sans internet.</b> Tout reste consultable. Les encaissements et dépenses sont gardés sur l'appareil et envoyés automatiquement au retour du réseau.</p>
  <p><b>Alertes.</b> Chaque matin, un e-mail liste les retards et les échéances proches. Le 1er du mois, un rapport PDF du mois écoulé. Chaque dimanche, une copie de sauvegarde des données.</p>
  </div>`;
}

/* ============================== Feuilles ============================== */
const pile = [];
function ouvrir(titre, corps, opts = {}) {
  const v = document.createElement('div'); v.className = 'voile';
  const f = document.createElement('section'); f.className = 'feuille'; f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true');
  f.innerHTML = `<div class="fh"><h3>${titre}</h3><button class="x" data-a="fermer" aria-label="Fermer">${ic('x')}</button></div><div class="fb">${corps}</div>`;
  $('#feuilles').append(v, f);
  const ent = { v, f, acts: opts.acts || {}, aFermeture: opts.aFermeture, rafraichir: null };
  f._ent = ent;
  pile.push(ent);
  history.pushState({ bh: pile.length }, '');
  requestAnimationFrame(() => { v.classList.add('on'); f.classList.add('on'); });
  v.onclick = () => fermer();
  if (opts.monter) opts.monter(f);
  const premier = f.querySelector('[autofocus]');
  if (premier && matchMedia('(min-width:700px)').matches) premier.focus();
  return f;
}
/** Remplace le contenu de la feuille du dessus (sans toucher à l'historique du bouton Retour). */
function remplacer(titre, corps, opts = {}) {
  const ent = pile[pile.length - 1];
  if (!ent) return ouvrir(titre, corps, opts);
  ent.acts = opts.acts || {}; ent.aFermeture = opts.aFermeture;
  ent.f.innerHTML = `<div class="fh"><h3>${titre}</h3><button class="x" data-a="fermer" aria-label="Fermer">${ic('x')}</button></div><div class="fb">${corps}</div>`;
  if (opts.monter) opts.monter(ent.f);
  return ent.f;
}
/** Ferme la feuille du dessus ; la promesse se résout quand c'est fait (évite d'ouvrir la suivante trop tôt). */
function fermer() {
  if (!pile.length) return Promise.resolve();
  return new Promise(r => { window.addEventListener('popstate', () => setTimeout(r, 0), { once: true }); history.back(); });
}
function detruire(ent) {
  ent.v.classList.remove('on'); ent.f.classList.remove('on');
  setTimeout(() => { ent.v.remove(); ent.f.remove(); }, 260);
  if (ent.aFermeture) ent.aFermeture();
}
function fermerTout() { while (pile.length) detruire(pile.pop()); }
window.addEventListener('popstate', () => { const e = pile.pop(); if (e) detruire(e); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && pile.length) fermer(); });

function confirmer(titre, texte, bouton, danger) {
  return new Promise(res => {
    let ok = false;
    ouvrir(esc(titre), `<p>${texte}</p><div class="row-btns" style="margin-top:18px"><button class="btn sec2" data-a="fermer">Retour</button><button class="btn ${danger ? 'dng' : ''}" data-a="oui">${esc(bouton)}</button></div>`,
      { acts: { oui: () => { ok = true; fermer(); } }, aFermeture: () => res(ok) });
  });
}

/* Petites aides de formulaire */
/** Un champ = libellé, puis son explication juste dessous (petite, en italique), puis la case. */
const champ = (lbl, html, hint) => `<div class="fld"><label>${lbl}${hint ? `<span class="aide">(${String(hint).replace(/\.$/, '')})</span>` : ''}</label>${html}</div>`;
const opt = (v, l, sel) => `<option value="${esc(v)}" ${String(sel) === String(v) ? 'selected' : ''}>${esc(l)}</option>`;
const inp = (name, val, a = '') => `<input name="${name}" id="f_${name}" value="${esc(val == null ? '' : val)}" ${a}>`;
const mont = (name, val, a = '', sym) => `<div class="money"><span>${esc(sym || S.P.symbole || '$')}</span><input name="${name}" id="f_${name}" type="number" inputmode="decimal" step="any" min="0" value="${esc(val == null ? '' : val)}" ${a}></div>`;
const lireForm = f => Object.fromEntries(new FormData(f));
const erreur = (f, t) => {
  let e = f.querySelector('.err'); if (!e) { e = document.createElement('p'); e.className = 'err'; f.querySelector('.actions').before(e); }
  e.textContent = t; e.scrollIntoView({ block: 'nearest' }); ressenti('err');
  f.classList.remove('secoue'); void f.offsetWidth; f.classList.add('secoue');
};
function choixImmeuble(nom, sel) { return `<select name="${nom}" id="f_${nom}" required>${immeubles().map(i => opt(i.id, i.nom, sel)).join('')}</select>`; }


/* ---------- Montant en dollars ou en francs congolais ---------- */
const DEV = { m: 'montant', d: 'devise', md: 'montantDevise', t: 'taux' };
const DEV_CAU = { m: 'cautionMontant', d: 'cautionDevise', md: 'cautionMontantDevise', t: 'cautionTaux' };
function champDevise(lbl, v, k = DEV, extra = '') {
  const dev = v[k.d] === 'CDF' ? 'CDF' : 'USD', taux = +(v[k.t] || S.P.tauxCDF || 0);
  return `<div class="fld dev" data-k="${k.m}"><label>${lbl}</label>
    <div class="choices" style="margin-bottom:8px"><button type="button" data-a="dev" data-v="USD" aria-pressed="${dev === 'USD'}">Dollars</button><button type="button" data-a="dev" data-v="CDF" aria-pressed="${dev === 'CDF'}">Francs congolais</button></div>
    <input type="hidden" name="${k.d}" value="${dev}">
    <div class="zU" ${dev === 'CDF' ? 'hidden' : ''}>${mont(k.m, v[k.m], extra)}</div>
    <div class="zC" ${dev === 'CDF' ? '' : 'hidden'}>${admin() ? `<div class="g2">${mont(k.md, v[k.md], '', 'FC')}${mont(k.t, taux, '', 'Taux')}</div>` : `${mont(k.md, v[k.md], '', 'FC')}<input type="hidden" name="${k.t}" value="${esc(taux)}">`}
      <p class="hint conv"></p></div></div>`;
}
function majConversion(z) {
  const f = z.closest('form'), m = z.dataset.k, k = m === 'cautionMontant' ? DEV_CAU : DEV;
  const md = +f[k.md].value, t = +f[k.t].value, el = z.querySelector('.conv');
  if (el) el.textContent = md && t ? '≈ ' + money(md / t) + ' au taux de ' + t.toLocaleString('fr-FR') + ' FC pour 1 $' + (admin() ? '' : ' (taux du jour)') : (t ? 'Taux du jour : 1 $ = ' + t.toLocaleString('fr-FR') + ' FC' : 'Le taux du jour n\'est pas renseigné.');
}
/** Lit un montant saisi : renvoie { montant (en $), devise, montantDevise, taux } ou une erreur. */
function lireDevise(f, k = DEV) {
  const dev = f[k.d].value;
  if (dev === 'CDF') {
    const md = +f[k.md].value, t = +f[k.t].value;
    if (!(md > 0)) return { erreur: 'Indiquez le montant en francs.' };
    if (!(t > 0)) return { erreur: 'Le taux du jour n\'est pas renseigné (Accueil › Taux du jour).' };
    return { [k.m]: r2(md / t), [k.d]: 'CDF', [k.md]: md, [k.t]: t };
  }
  const m = +f[k.m].value;
  return { [k.m]: m > 0 ? r2(m) : 0, [k.d]: 'USD', [k.md]: '', [k.t]: '' };
}
const affDevise = (o, k = DEV) => esc(money(o[k.m])) + (o[k.d] === 'CDF' ? ` <span class="mut">(${esc(fc(o[k.md]))} à ${esc(o[k.t])})</span>` : '');

/* ---------- Photo (justificatif, document) ---------- */
const champPhoto = (val, lbl = 'Photo du justificatif') => `<div class="fld"><label>${lbl}<span class="aide">(facultatif)</span></label>
  <input type="hidden" name="photo" value="${esc(val || '')}">
  <div class="ph">${val ? `<a href="${esc(val)}" target="_blank" rel="noopener" class="btn ghost sm">${ic('doc')}Voir la photo</a>` : ''}
  <label class="btn sec2 sm" style="margin:0">${ic('upload')}<span class="txt">${val ? 'Remplacer' : 'Prendre ou choisir une photo'}</span><input type="file" accept="image/*" hidden data-photo></label></div></div>`;
async function compresser(fichier) {
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(fichier); });
  const max = 1600, r = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.72).split(',')[1];
}
async function envoyerPhoto(input) {
  const f = input.files[0]; if (!f) return;
  const zone = input.closest('.fld'), cible = zone.querySelector('input[name=photo]'), txt = input.closest('label').querySelector('.txt');
  const avant = txt.textContent; txt.textContent = 'Envoi de la photo…';
  try {
    const b64 = await compresser(f);
    const j = await enDirect('photo', { nom: (f.name || 'photo').replace(/\.[^.]+$/, '') + '.jpg', type: 'image/jpeg', base64: b64 });
    if (cible) cible.value = j.fichier.url;
    if (input._apres) input._apres(j.fichier.url);
    const a = zone.querySelector('.ph a'); if (a) a.remove();
    zone.querySelector('.ph').insertAdjacentHTML('afterbegin', `<a href="${esc(j.fichier.url)}" target="_blank" rel="noopener" class="btn ghost sm">${ic('check')}Photo jointe</a>`);
    txt.textContent = 'Remplacer';
  } catch (e) { txt.textContent = avant; }
  input.value = '';
}

/* ============================== Fiche locataire ============================== */
function ficheBail(id) {
  const b = BX[id]; if (!b) return;
  const c = S.calc[b.id];
  const contenu = () => corpsFicheBail(BX[id], S.calc[id]);
  const acts = {
    paye: () => formPaiement(null, id),
    msg: () => relancer(id),
    releve: () => relevePDF(id),
    plusBail: () => menuBail(id)
  };
  const f = ouvrir(esc(b.locataire) + `<small>${esc(nomLog(b.logementId))}</small>`, contenu(), { acts });
  f._ent.rafraichir = () => { if (BX[id] && S.calc[id]) { const fb = $('.fb', f), y = fb.scrollTop; fb.innerHTML = contenu(); fb.scrollTop = y; } };
}

function corpsFicheBail(b, c) {
  const tel = intl(b.telephone);
  const pays = S.data.Paiements.filter(p => p.bailId === b.id && !p.annule).sort((a, x) => a.date < x.date ? 1 : -1);
  const echus = c.items.filter(it => it.ech <= S.auj).slice(-12).reverse();
  const jr = S.data.Journal.filter(j => j.bailId === b.id).sort((a, x) => a.quand < x.quand ? 1 : -1).slice(0, 6);
  const L = loyersDe(b.id);
  return `
  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${chip(c.etat)}${c.retardJours ? `<span class="mut small">${c.retardJours} jours de retard</span>` : ''}</div>
  <div class="contact">
    ${tel ? `<a href="tel:+${esc(tel)}">${ic('phone')}Appeler</a><a class="wa" href="https://wa.me/${esc(tel)}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a>` : '<button disabled>' + ic('phone') + 'Pas de n°</button><span></span>'}
    ${invite() ? '<span></span>' : `<button data-a="msg">${ic('chat')}Message</button>`}
  </div>
  <div class="due"><div><div class="mut small">Reste dû à ce jour</div><b style="color:${c.arrieres ? 'var(--ko)' : 'var(--ok)'}">${esc(money(c.arrieres))}</b></div>
    ${b.statut !== 'termine' && peutEcrire('Paiements') ? `<button class="btn" data-a="paye">${ic('cash')}Encaisser</button>` : ''}</div>
  <div class="box">
    <div class="kv"><span>Loyer + charges</span><b>${esc(money(c.mensuel))} / mois</b></div>
    <div class="kv"><span>Jour limite</span><b>le ${esc(b.jourLimite || 5)} ${(S.P.terme || 'echu') === 'echu' ? 'du mois suivant' : 'du mois'}</b></div>
    ${c.prochaine ? `<div class="kv"><span>Prochaine échéance</span><b>${esc(dFr(c.prochaine.ech))}</b></div><div class="kv"><span>Montant de cette échéance</span><b>${esc(money(c.prochaine.montant))}</b></div>` : ''}
    ${c.avance ? `<div class="kv"><span>Avance</span><b style="color:var(--ok)">${esc(money(c.avance))}</b></div>` : ''}

    <div class="kv"><span>Caution</span><b>${esc(money(b.cautionMontant))}</b></div>
    ${b.statut === 'termine' ? `<div class="kv"><span>Caution rendue</span><b>${esc(money(b.cautionRendue))}</b></div>` : ''}
    <div class="kv"><span>Entrée</span><b>${esc(dFr(b.debut))}</b></div>
    ${b.finPrevue ? `<div class="kv"><span>Fin prévue</span><b>${esc(dFr(b.finPrevue))}</b></div>` : ''}
    ${b.statut === 'termine' ? `<div class="kv"><span>Sortie</span><b>${esc(dFr(b.dateSortie))}</b></div>` : ''}
    ${b.telephone2 ? `<div class="kv"><span>2e téléphone</span><b>${esc(b.telephone2)}</b></div>` : ''}
    ${b.email ? `<div class="kv"><span>E-mail</span><b>${esc(b.email)}</b></div>` : ''}
  </div>
  <div class="row-btns">${invite() ? '' : `<button class="btn sec2 sm" data-a="releve">${ic('doc')}Relevé PDF</button>`}${admin() || peutEcrire('Baux') ? `<button class="btn sec2 sm" data-a="plusBail">${ic('dots')}Plus d'actions</button>` : ''}</div>
  ${b.notes ? `<h4>Notes</h4><p class="mut">${esc(b.notes)}</p>` : ''}
  ${b.etatDesLieux ? `<h4>État des lieux de sortie</h4><p class="mut">${esc(b.etatDesLieux)}</p>` : ''}
  <h4>Relevé de compte</h4>
  <div class="card"><table class="t"><thead><tr><th>Échéance</th><th class="n">Dû</th><th class="n">Reste</th></tr></thead><tbody>
  ${echus.map(it => `<tr><td>${esc(it.libelle)}<div class="mut small">${esc(dFr(it.ech))}</div></td><td class="n">${esc(money(it.montant))}</td><td class="n" style="color:${it.reste ? 'var(--ko)' : 'var(--ok)'}">${it.reste ? esc(money(it.reste)) : 'payé'}</td></tr>`).join('') || '<tr><td colspan="3" class="mut">Pas encore d\'échéance.</td></tr>'}
  </tbody></table></div>
  <h4>Paiements (${pays.length}) · ${esc(money(c.totalPaye))}</h4>
  ${pays.length ? `<div class="list">${pays.map(lignePaiement).join('')}</div>` : '<p class="mut">Aucun paiement.</p>'}
  ${(() => { const R = S.data.Recettes.filter(x => x.bailId === b.id && !x.annule).sort((a, x) => a.date < x.date ? 1 : -1);
    return R.length ? `<h4>Autres encaissements (${R.length})</h4><div class="list">${R.map(ligneRecette).join('')}</div>` : ''; })()}
  ${(() => { const F = S.data.Factures.filter(f => f.bailId === b.id && !f.annule).sort((a, x) => a.date < x.date ? 1 : -1);
    return F.length ? `<h4>Retenues et frais</h4><div class="list">${F.map(f => `<button class="item" data-a="ficheFacture" data-id="${esc(f.id)}"><div class="av ${f.type === 'avoir' ? 'ok' : 'du'}">${ic(f.type === 'avoir' ? 'minus' : 'doc')}</div><div class="tx"><b>${esc(f.type === 'avoir' ? 'Avoir' : f.nature)}${f.libelle ? ' · ' + esc(f.libelle) : ''}</b><span>${esc(dFr(f.date))}${f._attente ? ' · en attente d\'envoi' : ''}</span></div><div class="am num">${f.type === 'avoir' ? '−' : ''}${esc(money(f.montant))}</div></button>`).join('')}</div>` : ''; })()}
  ${(() => { const Ds = documentsBail(b); return Ds.length ? `<h4>Documents</h4><div class="list">${Ds.map(x => `<a class="item" href="${esc(x.url)}" target="_blank" rel="noopener"><div class="av">${ic('doc')}</div><div class="tx"><b>${esc(x.nom)}</b><span>${esc(dFr(x.date))}</span></div>${ic('right', 'faint')}</a>`).join('')}</div>` : ''; })()}
  ${L.length > 1 ? `<h4>Historique du loyer</h4><div class="list">${L.map(l => `<div class="item" style="cursor:default"><div class="tx"><b>À partir de ${esc(moisFr(l.dateEffet))}</b><span>${esc(l.motif || '')}</span></div><div class="am num">${esc(money(r2((+l.loyer || 0) + (+l.charges || 0))))}</div></div>`).join('')}</div>` : ''}
  ${jr.length ? `<h4>Derniers échanges</h4><div class="list">${jr.map(j => `<div class="item" style="cursor:default"><div class="tx"><b>${esc(j.objet)}</b><span>${esc(dFr(String(j.quand).slice(0, 10)))} · ${esc(j.canal)}</span></div></div>`).join('')}</div>` : ''}`;
}

function menuBail(id) {
  const b = BX[id], actif = b.statut !== 'termine';
  const it = (a, i, t, s) => `<button class="item" data-a="${a}">${ic(i)}<div class="tx"><b>${t}</b><span>${s}</span></div></button>`;
  ouvrir('Actions · ' + esc(b.locataire), `<div class="list">
    ${peutEcrire('Recettes') ? it('autre', 'plus', 'Autre encaissement', 'REGIDESO, SNEL ou autre, hors loyer') : ''}
    ${it('modif', 'edit', admin() ? 'Modifier le bail' : 'Modifier les coordonnées', admin() ? 'Coordonnées, jour limite, caution, notes' : 'Téléphone, e-mail, notes')}
    ${admin() ? it('doc', 'upload', 'Ajouter un document', 'Contrat, pièce d\'identité… (photo)') : ''}
    ${admin() && actif ? it('loyer', 'cash', 'Changer le loyer', 'Hausse ou baisse avec date d\'effet') : ''}
    ${admin() && actif ? it('fin', 'out', 'Fin de contrat', 'État des lieux, retenues, caution') : ''}
    ${!actif ? it('decompte', 'doc', 'Décompte de sortie (PDF)', 'À renvoyer au locataire') : ''}
  </div>`, { acts: {
    modif: () => remplacerPar(() => formBail(id)),
    loyer: () => remplacerPar(() => formLoyer(id)),
    autre: () => remplacerPar(() => formRecette(null, { bailId: id })),
    doc: () => remplacerPar(() => ajouterDocument(id)),
    fin: () => remplacerPar(() => formFin(id)),
    decompte: () => { const k = decompteDepuisBail(b); decomptePDF(id, k); }
  } });
}
/** Ferme la feuille actuelle puis en ouvre une autre (attend la fin du retour arrière). */
function remplacerPar(fn) {
  const e = pile[pile.length - 1];
  if (!e) return fn();
  window.addEventListener('popstate', () => setTimeout(fn, 10), { once: true });
  history.back();
}

/* ============================== Logement libre ============================== */
function ficheLogement(id) {
  const l = LG[id]; if (!l) return;
  const anc = S.data.Baux.filter(b => b.logementId === id && b.statut === 'termine' && !b.archive);
  ouvrir(esc(nomLog(id)), `<p class="mut">${esc(l.type || '')}${l.etage ? ' · étage ' + esc(l.etage) : ''}${l.loyerRef ? ' · loyer de référence ' + esc(money(l.loyerRef)) : ''}</p>
    <div class="box" style="display:flex;align-items:center;gap:10px">${chip('libre')}<span>Ce logement est libre.</span></div>
    ${admin() ? `<div class="row-btns"><button class="btn" data-a="nb">${ic('doc')}Nouveau bail</button><button class="btn sec2" data-a="ml">${ic('edit')}Modifier</button></div>` : ''}
    ${anc.length ? `<h4>Anciens locataires</h4><div class="list">${anc.map(ligneBail).join('')}</div>` : ''}
    ${l.notes ? `<h4>Notes</h4><p class="mut">${esc(l.notes)}</p>` : ''}`,
    { acts: { nb: () => remplacerPar(() => formBail(null, id)), ml: () => remplacerPar(() => formLogement(id)) } });
}

/* ============================== Immeubles & logements ============================== */
function menuImmeuble(id) {
  const i = IM[id];
  ouvrir(esc(i.nom), `<div class="list">
    <button class="item" data-a="e">${ic('edit')}<div class="tx"><b>Modifier l'immeuble</b><span>Nom, adresse, notes</span></div></button>
    <button class="item" data-a="l">${ic('plus')}<div class="tx"><b>Ajouter un logement</b><span>Dans cet immeuble</span></div></button>
    <button class="item" data-a="a">${ic('x')}<div class="tx"><b>Archiver l'immeuble</b><span>Seulement s'il n'a plus de logement</span></div></button></div>`,
    { acts: { e: () => remplacerPar(() => formImmeuble(id)), l: () => remplacerPar(() => formLogement(null, id)),
      a: async () => { await fermer(); if (await confirmer('Archiver ' + i.nom + ' ?', "Il n'apparaîtra plus dans l'application. Les données restent dans le classeur.", 'Archiver', true)) { try { const j = await enDirect('archiver', { table: 'Immeubles', id }); majBase('Immeubles', j.objet.objet); sauverCache(); fusionner(); rendre(); toast('Immeuble archivé'); } catch (e) { /* signalé */ } } } } });
}

function formImmeuble(id) {
  const i = id ? IM[id] : {};
  ouvrir(id ? "Modifier l'immeuble" : 'Nouvel immeuble', `<form class="f" novalidate>
    ${champ('Nom', inp('nom', i.nom, 'required autocomplete="off" placeholder="Ex. Immeuble Kalembelembe" autofocus'))}
    ${champ('Adresse', inp('adresse', i.adresse, 'placeholder="Avenue, numéro, quartier"'))}
    ${champ('Commune / ville', inp('ville', i.ville))}
    ${id ? champ('Notes', `<textarea name="notes">${esc(i.notes)}</textarea>`) : `
      <div class="g2">${champ('Nombre de logements', inp('nb', 4, 'type="number" inputmode="numeric" min="0" max="200" required'))}${champ('Loyer de référence', mont('loyer', ''))}</div>
      ${champ('Préfixe des numéros', inp('prefixe', '', 'placeholder="Ex. A → A1, A2…" maxlength="6"'), 'Facultatif. Chaque logement pourra être renommé ensuite.')}`}
    <div class="actions"><button class="btn">Enregistrer</button></div></form>`, { monter: f => {
    $('form', f).onsubmit = e => {
      e.preventDefault(); const d = lireForm(e.target);
      if (!d.nom.trim()) return erreur(e.target, "Indiquez le nom de l'immeuble.");
      if (id) { modifier([{ table: 'Immeubles', objet: Object.assign({}, nettoyer(i), { nom: d.nom.trim(), adresse: d.adresse, ville: d.ville, notes: d.notes }) }], 'Immeuble'); }
      else {
        const iid = uid(), n = Math.max(0, Math.min(200, +d.nb || 0));
        const ops = [{ table: 'Immeubles', objet: { id: iid, nom: d.nom.trim(), adresse: d.adresse, ville: d.ville } }];
        for (let k = 1; k <= n; k++) ops.push({ table: 'Logements', objet: { id: uid(), immeubleId: iid, numero: (d.prefixe || '') + k, type: 'Appartement', loyerRef: +d.loyer || 0 } });
        modifier(ops, 'Immeuble');
      }
      fermer(); succes(id ? 'Immeuble modifié' : 'Immeuble créé');
    };
  } });
}

function formLogement(id, immId) {
  const l = id ? LG[id] : { immeubleId: immId || (immeubles()[0] || {}).id, type: 'Appartement' };
  ouvrir(id ? 'Modifier le logement' : 'Nouveau logement', `<form class="f">
    ${champ('Immeuble', choixImmeuble('immeubleId', l.immeubleId))}
    <div class="g2">${champ('Numéro', inp('numero', l.numero, 'required autocomplete="off"'))}${champ('Type', `<select name="type">${TYPES.map(t => opt(t, t, l.type)).join('')}</select>`)}</div>
    <div class="g2">${champ('Étage', inp('etage', l.etage))}${champ('Loyer de référence', mont('loyerRef', l.loyerRef))}</div>
    ${champ('Notes', `<textarea name="notes" placeholder="Pièces, compteurs…">${esc(l.notes)}</textarea>`)}
    <div class="actions"><button class="btn">Enregistrer</button>${id && admin() ? '<button type="button" class="btn dng" data-a="arch">Archiver</button>' : ''}</div></form>`,
  { acts: { arch: async () => {
      if (ACT[id]) return toast('Ce logement a un bail en cours.', 'err');
      await fermer();
      if (await confirmer('Archiver ce logement ?', 'Il ne sera plus affiché. Son historique reste conservé.', 'Archiver', true)) {
        try { const j = await enDirect('archiver', { table: 'Logements', id }); majBase('Logements', j.objet.objet); sauverCache(); fusionner(); rendre(); toast('Logement archivé'); } catch (e) { /* signalé */ }
      }
    } }, monter: f => {
    $('form', f).onsubmit = e => {
      e.preventDefault(); const d = lireForm(e.target);
      if (!d.numero.trim()) return erreur(e.target, 'Indiquez le numéro du logement.');
      modifier([{ table: 'Logements', objet: Object.assign({}, id ? nettoyer(l) : { id: uid() }, d, { loyerRef: +d.loyerRef || 0, numero: d.numero.trim() }) }], 'Logement');
      fermer(); succes('Logement enregistré');
    };
  } });
}
const nettoyer = o => { const x = Object.assign({}, o); delete x._attente; return x; };

/* ============================== Bail ============================== */
function formBail(id, logId) {
  const b = id ? BX[id] : null;
  const libres = S.data.Logements.filter(l => !l.archive && (!ACT[l.id] || (b && l.id === b.logementId)));
  if (!b && !libres.length) return toast('Aucun logement libre. Ajoutez un logement ou terminez un bail.', 'err');
  const l0 = b ? LG[b.logementId] : (LG[logId] || libres[0]);
  const c = b ? S.calc[b.id] : null;
  const v = b || { logementId: l0.id, debut: S.auj, jourLimite: 5, cautionMontant: '' };
  const groupes = immeubles().map(i => { const ls = logementsDe(i.id).filter(l => libres.includes(l)); return ls.length ? `<optgroup label="${esc(i.nom)}">${ls.map(l => opt(l.id, 'n° ' + l.numero + ' · ' + l.type, v.logementId)).join('')}</optgroup>` : ''; }).join('');
  ouvrir(b ? 'Modifier le bail' : 'Nouveau bail', `<form class="f" novalidate>
    ${champ('Logement', `<select name="logementId" id="f_logementId" required ${b ? 'disabled' : ''}>${groupes}</select>`)}
    ${champ('Nom complet du locataire', inp('locataire', v.locataire, 'required autocomplete="off" autofocus'))}
    <div class="g2">${champ('Téléphone (WhatsApp)', inp('telephone', v.telephone, 'type="tel" inputmode="tel" placeholder="0812345678"'))}${champ('2e téléphone', inp('telephone2', v.telephone2, 'type="tel" inputmode="tel"'))}</div>
    ${champ('E-mail', inp('email', v.email, 'type="email" inputmode="email" placeholder="facultatif"'))}
    <div class="g2">${champ("Date d'entrée", inp('debut', v.debut, 'type="date" required'))}${champ('Fin prévue', inp('finPrevue', v.finPrevue, 'type="date"'))}</div>
    ${b ? '' : `<div class="g2">${champ('Loyer mensuel', mont('loyer', l0.loyerRef || '', 'required'))}${champ('Charges mensuelles', mont('charges', 0))}</div>`}
    ${champ('Jour limite de paiement', inp('jourLimite', v.jourLimite, 'type="number" inputmode="numeric" min="1" max="28" required'), (S.P.terme || 'echu') === 'echu' ? 'du mois suivant le mois occupé' : 'du mois en cours')}
    ${champDevise('Caution versée', v, DEV_CAU)}
    <div class="choices" style="margin-top:8px" aria-label="Caution en mois de loyer"><button type="button" data-a="cm" data-v="1">1 mois</button><button type="button" data-a="cm" data-v="2">2 mois</button><button type="button" data-a="cm" data-v="3">3 mois</button><button type="button" data-a="cm" data-v="6">6 mois</button></div>
    <h4>Situation des paiements</h4>
    ${b ? `${champ('Loyers calculés à partir du mois de', inp('suiviDepuis', v.suiviDepuis || String(v.debut || '').slice(0, 7), 'type="month" required'), 'premier mois de loyer à payer')}
      ${champ('Autres sommes dues avant ce mois', mont('arriereInitial', v.arriereInitial || 0), 'reliquats, anciens impayés')}`
    : `<div class="choices" role="radiogroup" aria-label="Situation des paiements">
        <button type="button" data-a="situ" data-v="rien" aria-pressed="true">N'a encore rien payé</button>
        <button type="button" data-a="situ" data-v="jusqua" aria-pressed="false">A payé jusqu'à un mois</button></div>
      <input type="hidden" name="situ" value="rien">
      <div id="zJusqua" hidden>${champ('Dernier mois entièrement payé', inp('dernierPaye', '', 'type="month"'))}</div>
      ${champ('Autres sommes dues', mont('autres', 0), 'facultatif : reliquats, frais impayés avant l\'utilisation de l\'application')}`}
    <div class="box" id="apercu" aria-live="polite"></div>
    ${champ('Notes', `<textarea name="notes" placeholder="Pièce d'identité, garant, conditions…">${esc(v.notes)}</textarea>`)}
    <div class="actions"><button class="btn">Enregistrer</button></div></form>`,
  { acts: { situ: (d, el) => {
      const f = el.closest('form'); f.situ.value = d.v;
      $$('[data-a=situ]', f).forEach(x => x.setAttribute('aria-pressed', x === el));
      $('#zJusqua', f).hidden = d.v !== 'jusqua'; f._apercu();
    }, cm: (d, el) => {
      const f = el.closest('form');
      const m = b ? c.mensuel : (+f.loyer.value || 0) + (+f.charges.value || 0);
      if (!m) return toast("Indiquez d'abord le loyer.", 'err');
      const z = f.querySelector('.dev[data-k=cautionMontant]');
      f.cautionDevise.value = 'USD'; $$('[data-a=dev]', z).forEach(x => x.setAttribute('aria-pressed', x.dataset.v === 'USD')); z.querySelector('.zU').hidden = false; z.querySelector('.zC').hidden = true;
      f.cautionMontant.value = r2(m * +d.v);
    } }, monter: f => {
    const form = $('form', f);
    // Aperçu en direct : ce que le locataire doit à ce jour avec les informations saisies.
    let suiviTouche = false;
    form._apercu = () => {
      const d = lireForm(form), x = situationSaisie(d, b);
      const tmp = Object.assign({ id: '_apercu', statut: 'actif', debut: d.debut, jourLimite: +d.jourLimite || 5 }, x);
      const lo = b ? loyersDe(b.id).map(l => Object.assign({}, l, { bailId: '_apercu' })) : [{ bailId: '_apercu', dateEffet: '2000-01', loyer: +d.loyer || 0, charges: +d.charges || 0 }];
      const pa = b ? S.data.Paiements.filter(p => p.bailId === b.id).map(p => Object.assign({}, p, { bailId: '_apercu' })) : [];
      const de = b ? S.data.Depenses.filter(q => q.bailId === b.id).map(q => Object.assign({}, q, { bailId: '_apercu' })) : [];
      const box = $('#apercu', f);
      if (!d.debut || !(lo[0] && (+lo[0].loyer || 0) > 0)) { box.innerHTML = '<span class="mut small">Indiquez la date d\'entrée et le loyer pour voir ce qu\'il doit.</span>'; return; }
      const c = M.calculerBail(tmp, { loyers: lo, paiements: pa, depenses: de }, S.P, S.auj);
      const impayes = c.items.filter(it => it.ech <= S.auj && it.reste > 0);
      box.innerHTML = `<div class="kv"><span>Doit à ce jour</span><b style="color:${c.arrieres ? 'var(--ko)' : 'var(--ok)'}">${esc(money(c.arrieres))}</b></div>
        ${impayes.length ? `<div class="small mut" style="margin:2px 0 4px">${impayes.map(it => esc(it.libelle) + ' (dû le ' + esc(dFr(it.ech)) + ')').join(' · ')}</div>` : ''}
        ${c.prochaine ? `<div class="kv"><span>Prochaine échéance</span><b>${esc(dFr(c.prochaine.ech))} · ${esc(money(c.prochaine.montant))}</b></div>` : ''}`;
    };
    if (form.suiviDepuis) form.suiviDepuis.addEventListener('input', () => { suiviTouche = true; });
    form.debut.addEventListener('change', () => { if (form.suiviDepuis && !suiviTouche && form.debut.value) form.suiviDepuis.value = form.debut.value.slice(0, 7); });
    form.addEventListener('input', () => form._apercu());
    majConversion($('.dev', f));
    form.addEventListener('change', () => form._apercu());
    form._apercu();
    form.onsubmit = e => {
      e.preventDefault(); const d = lireForm(form);
      if (!d.locataire.trim()) return erreur(form, 'Indiquez le nom du locataire.');
      if (!d.debut) return erreur(form, "Indiquez la date d'entrée.");
      const jour = +d.jourLimite;
      if (!(jour >= 1 && jour <= 28)) return erreur(form, 'Le jour limite doit être entre 1 et 28.');
      const cau = lireDevise(form, DEV_CAU); if (cau.erreur && +form.cautionMontantDevise.value) return erreur(form, cau.erreur);
      const base = Object.assign({ locataire: d.locataire.trim(), telephone: d.telephone.trim(), telephone2: d.telephone2.trim(), email: d.email.trim(), debut: d.debut,
        finPrevue: d.finPrevue, jourLimite: jour, notes: d.notes }, cau.erreur ? { cautionMontant: 0, cautionDevise: 'USD', cautionMontantDevise: '', cautionTaux: '' } : cau);
      if (b) {
        if (!/^\d{4}-\d{2}$/.test(d.suiviDepuis || '')) return erreur(form, 'Indiquez le mois à partir duquel les loyers sont dus.');
        modifier([{ table: 'Baux', objet: Object.assign(nettoyer(b), base, situationSaisie(d, b)) }], 'Bail');
        fermer(); succes('Bail modifié'); return;
      }
      if (!(+d.loyer > 0)) return erreur(form, 'Indiquez le loyer mensuel.');
      if (d.situ === 'jusqua' && !/^\d{4}-\d{2}$/.test(d.dernierPaye || '')) return erreur(form, 'Indiquez le dernier mois entièrement payé.');
      const bid = uid(), situ = situationSaisie(d, null);
      modifier([
        { table: 'Baux', objet: Object.assign({ id: bid, logementId: d.logementId, statut: 'actif' }, base, situ) },
        { table: 'Loyers', objet: { id: uid(), bailId: bid, dateEffet: '2000-01', loyer: +d.loyer, charges: +d.charges || 0, motif: 'Loyer initial' } }
      ], 'Nouveau bail');
      fermer(); succes('Bail créé pour ' + base.locataire);
      setTimeout(() => ficheBail(bid), 300);
    };
  } });
}

/** Situation de départ d'après le formulaire du bail.
    Nouveau bail : les loyers sont dus à partir du mois d'entrée, ou du mois qui suit le dernier mois payé.
    Bail existant : le mois de départ et les autres sommes dues sont modifiables directement. */
function situationSaisie(d, b) {
  if (b) return { suiviDepuis: String(d.suiviDepuis || '').slice(0, 7), arriereInitial: r2(+d.arriereInitial || 0), arriereDepuis: +d.arriereInitial > 0 ? (b.arriereDepuis || '') : '' };
  const depuis = d.situ === 'jusqua' && /^\d{4}-\d{2}$/.test(d.dernierPaye || '') ? U.moisSuivant(d.dernierPaye) : String(d.debut || '').slice(0, 7);
  const autres = r2(+d.autres || 0);
  return { suiviDepuis: depuis, arriereInitial: autres, arriereDepuis: '' };
}

/** Point de départ du calcul des loyers (import de la fiche Excel).
    Nouveau locataire : à partir du mois d'entrée. Locataire en place : à partir du premier mois non encore échu,
    avec ce qu'il doit déjà en « arriérés antérieurs », datés du premier mois impayé. */
function situationDepart(enPlace, debut, jour, dernierPaye, du) {
  if (!enPlace) return { suiviDepuis: String(debut).slice(0, 7), arriereInitial: 0, arriereDepuis: '' };
  const suivi = M.premierMoisNonEchu(jour, S.P, S.auj);
  let depuis = '';
  if (du > 0 && dernierPaye && /^\d{4}-\d{2}$/.test(dernierPaye)) {
    const e = M.echeanceDuMois(U.moisSuivant(dernierPaye), jour, S.P);
    depuis = e <= S.auj ? e : '';
  }
  return { suiviDepuis: suivi, arriereInitial: r2(du), arriereDepuis: depuis };
}

function formLoyer(id) {
  const b = BX[id], c = S.calc[id], L = loyersDe(id);
  const prochain = U.moisSuivant(S.auj.slice(0, 7));
  ouvrir('Changer le loyer<small>' + esc(b.locataire) + '</small>', `<form class="f">
    <div class="box"><div class="kv"><span>Loyer actuel</span><b>${esc(money(c.loyerActuel))}</b></div><div class="kv"><span>Charges actuelles</span><b>${esc(money(c.chargesActuelles))}</b></div></div>
    ${champ("À partir du mois", inp('dateEffet', prochain, 'type="month" required'), 'Les mois précédents gardent l\'ancien montant.')}
    <div class="g2">${champ('Nouveau loyer', mont('loyer', c.loyerActuel, 'required'))}${champ('Nouvelles charges', mont('charges', c.chargesActuelles))}</div>
    ${champ('Motif', inp('motif', '', 'placeholder="Ex. révision annuelle"'))}
    <div class="actions"><button class="btn">Enregistrer</button></div></form>
    ${L.length ? `<h4>Historique</h4><div class="list">${L.map(l => `<div class="item" style="cursor:default"><div class="tx"><b>${l.dateEffet === '2000-01' ? 'Loyer initial' : 'À partir de ' + esc(moisFr(l.dateEffet))}</b><span>${esc(l.motif || '')}</span></div><div class="am num">${esc(money(r2((+l.loyer || 0) + (+l.charges || 0))))}</div></div>`).join('')}</div>` : ''}`,
  { monter: f => { $('form', f).onsubmit = e => {
    e.preventDefault(); const d = lireForm(e.target);
    if (!/^\d{4}-\d{2}$/.test(d.dateEffet)) return erreur(e.target, 'Choisissez le mois.');
    if (!(+d.loyer > 0)) return erreur(e.target, 'Indiquez le nouveau loyer.');
    const exist = L.find(l => l.dateEffet === d.dateEffet);
    modifier([{ table: 'Loyers', objet: { id: exist ? exist.id : uid(), bailId: id, dateEffet: d.dateEffet, loyer: +d.loyer, charges: +d.charges || 0, motif: d.motif } }], 'Loyer');
    fermer(); succes('Nouveau loyer à partir de ' + moisFr(d.dateEffet));
  }; } });
}

/* ============================== Paiements ============================== */
function optionsBaux(sel) {
  return immeubles().map(i => {
    const bs = S.data.Baux.filter(b => !b.archive && LG[b.logementId] && LG[b.logementId].immeubleId === i.id && S.calc[b.id] &&
      (b.statut !== 'termine' || S.calc[b.id].arrieres > 0 || b.id === sel))
      .sort((a, b) => String(LG[a.logementId].numero).localeCompare(String(LG[b.logementId].numero), 'fr', { numeric: true }));
    return bs.length ? `<optgroup label="${esc(i.nom)}">${bs.map(b => opt(b.id, 'n° ' + LG[b.logementId].numero + ' · ' + b.locataire, sel)).join('')}</optgroup>` : '';
  }).join('');
}

function formPaiement(id, bailId) {
  if (!bauxActifs().length && !id) return toast("Il n'y a encore aucun bail.", 'err');
  const p = id ? PAY[id] : null;
  const bid = p ? p.bailId : bailId || '';
  const v = p || { bailId: bid, date: S.auj, mode: 'Espèces', devise: 'USD', affectation: 'auto' };
  const sugg = b => { const c = S.calc[b]; return c ? (c.arrieres || (c.prochaine ? c.prochaine.montant : c.mensuel)) : ''; };
  if (!p) v.montant = sugg(bid);
  ouvrir(p ? 'Modifier le paiement' : 'Encaisser un paiement', `<form class="f" novalidate>
    ${champ('Locataire', `<select name="bailId" id="f_bailId" required>${bid ? '' : '<option value="">Choisir…</option>'}${optionsBaux(v.bailId)}</select>`)}
    <div class="box" id="infoDu" hidden></div>
    ${champDevise('Montant reçu', v, DEV, 'autofocus')}
    ${champ('Date', inp('date', v.date, 'type="date" required'))}
    <label>Mode de paiement</label>
    <div class="choices">${MODES.map(m => `<button type="button" data-a="mode" data-v="${esc(m)}" aria-pressed="${v.mode === m}">${esc(m)}</button>`).join('')}</div>
    <input type="hidden" name="mode" value="${esc(v.mode)}">
    ${champ('Référence', inp('reference', v.reference, 'placeholder="N° de transaction, bordereau…" autocomplete="off"'), 'facultatif')}
    <details class="av" ${v.affectation && v.affectation !== 'auto' ? 'open' : ''}><summary>Options avancées</summary>
      ${champ('Ce paiement règle', '<select name="affectation" id="f_affectation"></select>', 'par défaut, les dettes les plus anciennes d\'abord')}
      ${champ('Note', inp('note', v.note))}</details>
    <div class="actions"><button class="btn">${ic('check')}Enregistrer</button>${p && admin() ? '<button type="button" class="btn dng" data-a="annul">Supprimer</button>' : ''}</div></form>`,
  { acts: {
      mode: (d, el) => { const f = el.closest('form'); f.mode.value = d.v; $$('[data-a=mode]', f).forEach(x => x.setAttribute('aria-pressed', x === el)); },
      annul: () => annulerPaiement(id)
    }, monter: f => {
    const form = $('form', f), sel = form.bailId;
    const info = () => {
      const b = BX[sel.value], c = S.calc[sel.value], box = $('#infoDu', f);
      if (!b || !c) { box.hidden = true; form.affectation.innerHTML = opt('auto', 'Automatique'); return; }
      box.hidden = false;
      box.innerHTML = `<div class="kv"><span>Reste dû aujourd'hui</span><b style="color:${c.arrieres ? 'var(--ko)' : 'var(--ok)'}">${esc(money(c.arrieres))}</b></div>${c.prochaine ? `<div class="kv"><span>Prochaine échéance</span><b>${esc(dFr(c.prochaine.ech))} · ${esc(money(c.prochaine.montant))}</b></div>` : ''}`;
      const ouverts = c.items.filter(it => (it.type === 'loyer' || it.type === 'facture') && (it.reste > 0 || (p && p.affectation === it.cle))).slice(0, 16);
      form.affectation.innerHTML = opt('auto', 'Automatique (le plus ancien d\'abord)', v.affectation) + ouverts.map(it => opt(it.cle, it.libelle + ' · reste ' + money(it.reste), v.affectation)).join('');
    };
    sel.onchange = () => { info(); if (!p) form.montant.value = sugg(sel.value); };
    info(); majConversion($('.dev', f));
    form.onsubmit = e => {
      e.preventDefault(); const d = lireForm(form);
      if (!d.bailId) return erreur(form, 'Choisissez le locataire.');
      const m = lireDevise(form); if (m.erreur) return erreur(form, m.erreur);
      if (!(m.montant > 0)) return erreur(form, 'Indiquez le montant reçu.');
      if (!d.date) return erreur(form, 'Indiquez la date.');
      const obj = Object.assign(p ? nettoyer(p) : { id: uid(), encaissePar: S.moi.id, par: S.moi.nom, parFonction: S.moi.fonction || '' },
        { bailId: d.bailId, date: d.date, mode: d.mode, reference: d.reference.trim(), affectation: d.affectation || 'auto', note: d.note || '' }, m);
      modifier([{ table: 'Paiements', objet: obj }], 'Paiement');
      if (p) { fermer(); succes('Paiement modifié'); return; }
      paiementEnregistre(obj.id);
    };
  } });
}

function paiementEnregistre(pid) {
  const p = PAY[pid], b = BX[p.bailId], c = S.calc[p.bailId];
  ressenti('ok');
  remplacer('Paiement enregistré', `
    <div style="text-align:center;padding:6px 0 4px">${coche()}
      <div class="disp num" style="font-size:32px;font-weight:800">${esc(money(p.montant))}</div>
      <div class="mut">${esc(b.locataire)} · ${esc(nomLog(b.logementId))}</div></div>
    <div class="box"><div class="kv"><span>Reste dû après ce paiement</span><b style="color:${c.arrieres ? 'var(--ko)' : 'var(--ok)'}">${esc(money(c.arrieres))}</b></div>
      ${c.avance ? `<div class="kv"><span>Avance</span><b>${esc(money(c.avance))}</b></div>` : ''}</div>
    <div class="row-btns" style="margin-top:6px"><button class="btn wa" data-a="pdf">${ic('share')}Envoyer le reçu PDF</button><button class="btn sec2" data-a="msg">${ic('chat')}Message</button></div>
    <button class="btn ghost full" style="margin-top:10px" data-a="fermer">Terminé</button>`,
  { acts: { pdf: () => recuPDF(pid), msg: () => remplacerPar(() => composer(p.bailId, 'recu', { pid })) } });
}

function fichePaiement(id) {
  const p = PAY[id]; if (!p) return;
  const b = BX[p.bailId] || {};
  ouvrir('Paiement' + `<small>${esc(p.numero || (p._attente ? 'En attente d\'envoi' : ''))}</small>`, `
    <div class="box">
      <div class="kv"><span>Locataire</span><b>${esc(b.locataire)}</b></div>
      <div class="kv"><span>Logement</span><b>${esc(nomLog(b.logementId))}</b></div>
      <div class="kv"><span>Date</span><b>${esc(dFr(p.date))}</b></div>
      <div class="kv"><span>Montant</span><b>${esc(money(p.montant))}</b></div>
      ${p.devise === 'CDF' ? `<div class="kv"><span>Reçu en francs</span><b>${esc(fc(p.montantDevise))}</b></div><div class="kv"><span>Taux appliqué</span><b>1 $ = ${esc((+p.taux).toLocaleString('fr-FR'))} FC</b></div>` : ''}
      <div class="kv"><span>Mode</span><b>${esc(p.mode)}</b></div>
      ${p.reference ? `<div class="kv"><span>Référence</span><b>${esc(p.reference)}</b></div>` : ''}
      <div class="kv"><span>Affectation</span><b>${p.affectation && p.affectation !== 'auto' ? esc(moisFr(p.affectation)) : 'Automatique'}</b></div>
      ${p.note ? `<div class="kv"><span>Note</span><b>${esc(p.note)}</b></div>` : ''}
      <div class="kv"><span>Encaissé par</span><b>${esc(nomPersonne(p.encaissePar) || p.par || '—')}${p.parFonction ? ' · ' + esc(p.parFonction) : ''}</b></div></div>
    <div class="row-btns"><button class="btn wa" data-a="pdf">${ic('share')}Reçu PDF</button>${peutEcrire('Paiements') && p.mode !== 'Caution' ? `<button class="btn sec2" data-a="mod">${ic('edit')}Modifier</button>` : ''}</div>
    ${admin() ? `<button class="btn dng full" style="margin-top:10px" data-a="annul">Supprimer ce paiement</button>` : ''}`,
  { acts: { pdf: () => recuPDF(id), mod: () => remplacerPar(() => formPaiement(id)), annul: () => annulerPaiement(id) } });
}

function annulerPaiement(id) { return supprimer('Paiements', id, 'ce paiement'); }

/* ============================== Dépenses ============================== */
function formDepense(id, pre) {
  if (!immeubles().length) return toast("Ajoutez d'abord un immeuble.", 'err');
  const x = id ? DEP[id] : null;
  const v = x || Object.assign({ date: S.auj, categorie: 'Entretien', devise: 'USD', immeubleId: S.filtreImm || immeubles()[0].id, logementId: '', payePar: gerant() ? S.moi.id : '' }, pre || {});
  if (v.logementId && LG[v.logementId]) v.immeubleId = LG[v.logementId].immeubleId;
  const payeurs = [['', 'Le propriétaire']].concat(gerants().map(g => [g.id, 'Caisse de ' + g.nom]));
  ouvrir(x ? 'Modifier la dépense' : 'Nouvelle dépense', `<form class="f" novalidate>
    <div class="g2">${champ('Immeuble', choixImmeuble('immeubleId', v.immeubleId))}${champ('Concerne', '<select name="logementId" id="f_logementId"></select>')}</div>
    ${champ('Description', inp('libelle', v.libelle, 'required placeholder="Ex. Remplacement de la serrure" autocomplete="off" autofocus'))}
    ${champ('Catégorie', `<select name="categorie">${CATS.concat(x && !CATS.includes(x.categorie) ? [x.categorie] : []).map(k => opt(k, k, v.categorie)).join('')}</select>`)}
    ${champDevise('Montant', v)}
    <div class="g2">${champ('Date', inp('date', v.date, 'type="date" required'))}${champ('Fournisseur / artisan', inp('fournisseur', v.fournisseur))}</div>
    ${gerant() ? champ('Payée avec', `<select name="payePar">${opt(S.moi.id, 'Ma caisse (argent encaissé)', v.payePar)}${opt('', 'Payée directement par le propriétaire', v.payePar)}</select>`)
      : gerants().length ? champ('Payée avec', `<select name="payePar">${payeurs.map(([k, l]) => opt(k, l, v.payePar || '')).join('')}</select>`) : ''}
    <div id="zRefac"></div>
    ${champPhoto(v.photo)}
    ${champ('Note', inp('note', v.note))}
    <div class="actions"><button class="btn">Enregistrer</button>${x && admin() ? '<button type="button" class="btn dng" data-a="annul">Supprimer</button>' : ''}</div></form>`,
  { acts: {
      annul: () => supprimer('Depenses', id, 'cette dépense')
    }, monter: f => {
    const form = $('form', f), si = form.immeubleId, sl = form.logementId;
    const refac = () => {};
    const remplir = keep => { sl.innerHTML = opt('', "Tout l'immeuble", keep) + logementsDe(si.value).map(l => opt(l.id, 'n° ' + l.numero + (ACT[l.id] ? ' · ' + ACT[l.id].locataire : ''), keep)).join(''); refac(); };
    si.onchange = () => remplir(''); sl.onchange = refac;
    remplir(v.logementId); majConversion($('.dev', f));
    form.onsubmit = e => {
      e.preventDefault(); const d = lireForm(form);
      if (!d.libelle.trim()) return erreur(form, 'Décrivez la dépense.');
      const m = lireDevise(form); if (m.erreur) return erreur(form, m.erreur);
      if (!(m.montant > 0)) return erreur(form, 'Indiquez le montant.');
      const depId = x ? x.id : uid();
      const ops = [{ table: 'Depenses', objet: Object.assign(x ? nettoyer(x) : { id: depId, charge: 'bailleur' }, { immeubleId: d.immeubleId, logementId: d.logementId,
        categorie: d.categorie, libelle: d.libelle.trim(), date: d.date, fournisseur: d.fournisseur, note: d.note, photo: d.photo || '', payePar: d.payePar || '' }, m) }];
      modifier(ops, 'Dépense');
      fermer(); succes(x ? 'Dépense modifiée' : 'Dépense enregistrée');
    };
  } });
}

function ficheFacture(id) { if (FAC[id]) formFacture(null, null, id); }
function ficheDepense(id) {
  const x = DEP[id]; if (!x) return;
  if (peutEcrire('Depenses')) return formDepense(id);
  ouvrir('Dépense', `<div class="box"><div class="kv"><span>Description</span><b>${esc(x.libelle)}</b></div><div class="kv"><span>Montant</span><b>${esc(money(x.montant))}</b></div><div class="kv"><span>Date</span><b>${esc(dFr(x.date))}</b></div><div class="kv"><span>Catégorie</span><b>${esc(x.categorie)}</b></div></div>`);
}

/* ============================== Compte du locataire : factures et avoirs ============================== */
function formFacture(bailId, type, id) {
  const x = id ? FAC[id] : null;
  const b = BX[x ? x.bailId : bailId]; if (!b) return;
  type = x ? x.type : (type || 'facture');
  const avoir = type === 'avoir';
  const v = x || { date: S.auj, nature: 'Réparation ou casse', devise: 'USD' };
  const natureAutre = v.nature && !NATURES.includes(v.nature);
  ouvrir((avoir ? 'Avoir au locataire' : 'Facturer au locataire') + '<small>' + esc(b.locataire) + ' · ' + esc(nomLog(b.logementId)) + '</small>', `<form class="f" novalidate>
    ${avoir ? `<p class="mut small" style="margin-top:0">Un avoir réduit ce que doit le locataire (remise, travaux payés par lui…). Ce n'est pas un paiement reçu.</p>` : `
    <label>Nature</label><div class="choices">${NATURES.map(n => `<button type="button" data-a="nat" data-v="${esc(n)}" aria-pressed="${(natureAutre ? 'Autre' : v.nature) === n}">${esc(n)}</button>`).join('')}</div>
    <input type="hidden" name="nature" value="${esc(natureAutre ? 'Autre' : v.nature)}">
    <div id="zAutre" ${natureAutre || v.nature === 'Autre' ? '' : 'hidden'}>${champ('Préciser la nature', inp('natureLibre', natureAutre ? v.nature : '', 'placeholder="Ex. Location de parking"'))}</div>`}
    ${champ(avoir ? 'Motif' : 'Détail', inp('libelle', v.libelle, avoir ? 'required placeholder="Ex. Travaux de peinture payés par le locataire"' : 'placeholder="Ex. Vitre de la cuisine"'))}
    ${champDevise('Montant', v)}
    ${champ(avoir ? 'Date' : 'À payer au plus tard le', inp('date', v.date, 'type="date" required'))}
    ${champPhoto(v.photo, avoir ? 'Pièce justificative' : 'Photo de la facture')}
    ${champ('Note', inp('note', v.note))}
    <div class="actions"><button class="btn">${ic('check')}Enregistrer</button>${x && admin() ? `<button type="button" class="btn dng" data-a="annul">Annuler ${avoir ? "l'avoir" : 'la facture'}</button>` : ''}</div></form>`,
  { acts: {
      nat: (d, el) => { const f = el.closest('form'); f.nature.value = d.v; $$('[data-a=nat]', f).forEach(y => y.setAttribute('aria-pressed', y === el)); $('#zAutre', f).hidden = d.v !== 'Autre'; },
      annul: async () => { await fermer(); if (!await confirmer('Annuler ?', 'Ce montant ne sera plus compté dans le compte du locataire.', 'Annuler', true)) return;
        try { const j = await enDirect('archiver', { table: 'Factures', id }); majBase('Factures', j.objet.objet); sauverCache(); fusionner(); rendre(); toast('Annulé'); } catch (e) { /* signalé */ } }
    }, monter: f => {
    const form = $('form', f); majConversion($('.dev', f));
    form.onsubmit = e => {
      e.preventDefault(); const d = lireForm(form);
      const m = lireDevise(form); if (m.erreur) return erreur(form, m.erreur);
      if (!(m.montant > 0)) return erreur(form, 'Indiquez le montant.');
      if (avoir && !d.libelle.trim()) return erreur(form, "Indiquez le motif de l'avoir.");
      const nature = avoir ? 'Avoir' : (d.nature === 'Autre' ? (d.natureLibre || '').trim() || 'Autre' : d.nature);
      modifier([{ table: 'Factures', objet: Object.assign(x ? nettoyer(x) : { id: uid(), bailId: b.id, type }, { nature, libelle: d.libelle.trim(), date: d.date, note: d.note, photo: d.photo || '' }, m) }], avoir ? 'Avoir' : 'Facture');
      fermer(); toast(avoir ? 'Avoir enregistré' : 'Facture ajoutée au compte de ' + b.locataire);
    };
  } });
}

/* ============================== Autres recettes ============================== */
function formRecette(id, pre) {
  if (!immeubles().length) return toast("Ajoutez d'abord un immeuble.", 'err');
  const x = id ? REC[id] : null;
  const v = x || Object.assign({ date: S.auj, devise: 'USD', nature: 'REGIDESO', immeubleId: S.filtreImm || immeubles()[0].id, logementId: '', bailId: '' }, pre || {});
  if (v.bailId && BX[v.bailId]) { v.logementId = BX[v.bailId].logementId; v.immeubleId = (LG[v.logementId] || {}).immeubleId || v.immeubleId; }
  const autre = v.nature && !NATURES_ENC.includes(v.nature);
  ouvrir(x ? "Modifier l'encaissement" : 'Autre encaissement', `<form class="f" novalidate>
    <p class="mut small" style="margin-top:0">Argent reçu hors loyer. Il n'entre pas dans le calcul des loyers ni des arriérés.</p>
    <label>Nature</label><div class="choices">${NATURES_ENC.map(n => `<button type="button" data-a="nat" data-v="${n}" aria-pressed="${(autre ? 'Autre' : v.nature) === n}">${n}</button>`).join('')}</div>
    <input type="hidden" name="nature" value="${esc(autre ? 'Autre' : v.nature)}">
    <div id="zAutre" ${autre || v.nature === 'Autre' ? '' : 'hidden'}>${champ('Préciser', inp('natureLibre', autre ? v.nature : '', 'placeholder="Ex. location de la salle, vente de matériel"'))}</div>
    ${champ('Locataire concerné', `<select name="bailId"><option value="">Aucun (immeuble ou logement)</option>${optionsBaux(v.bailId)}</select>`, 'facultatif')}
    <div class="g2" id="zLieu">${champ('Immeuble', choixImmeuble('immeubleId', v.immeubleId))}${champ('Logement', '<select name="logementId"></select>')}</div>
    ${champDevise('Montant reçu', v)}
    ${champ('Date', inp('date', v.date, 'type="date" required'))}
    ${champ('Détail', inp('libelle', v.libelle, 'placeholder="Ex. Facture de novembre"'), 'facultatif')}
    ${champPhoto(v.photo)}
    <div class="actions"><button class="btn">${ic('check')}Enregistrer</button>${x && admin() ? '<button type="button" class="btn dng" data-a="suppr">Supprimer</button>' : ''}</div></form>`,
  { acts: {
      nat: (d, el) => { const f = el.closest('form'); f.nature.value = d.v; $$('[data-a=nat]', f).forEach(y => y.setAttribute('aria-pressed', y === el)); $('#zAutre', f).hidden = d.v !== 'Autre'; },
      suppr: () => supprimer('Recettes', id, 'cet encaissement')
    }, monter: f => {
    const form = $('form', f), si = form.immeubleId, sl = form.logementId, sb = form.bailId;
    const remplir = keep => { sl.innerHTML = opt('', "Tout l'immeuble", keep) + logementsDe(si.value).map(l => opt(l.id, 'n° ' + l.numero, keep)).join(''); };
    const lieu = () => { const b = BX[sb.value]; $('#zLieu', f).hidden = !!b; if (b) { si.value = (LG[b.logementId] || {}).immeubleId; remplir(b.logementId); } };
    si.onchange = () => remplir(''); sb.onchange = lieu; remplir(v.logementId); lieu(); majConversion($('.dev', f));
    form.onsubmit = e => {
      e.preventDefault(); const d = lireForm(form);
      const nature = d.nature === 'Autre' ? (d.natureLibre || '').trim() : d.nature;
      if (!nature) return erreur(form, 'Précisez la nature de l\'encaissement.');
      const m = lireDevise(form); if (m.erreur) return erreur(form, m.erreur);
      if (!(m.montant > 0)) return erreur(form, 'Indiquez le montant.');
      const b = BX[d.bailId];
      const o = Object.assign(x ? nettoyer(x) : { id: uid(), encaissePar: S.moi.id }, { nature, bailId: d.bailId || '', immeubleId: b ? (LG[b.logementId] || {}).immeubleId : d.immeubleId,
        logementId: b ? b.logementId : d.logementId, libelle: (d.libelle || '').trim() || nature, date: d.date, photo: d.photo || '' }, m);
      modifier([{ table: 'Recettes', objet: o }], 'Encaissement');
      if (x) { fermer(); succes('Encaissement modifié'); return; }
      remplacer('Encaissement enregistré', `${coche()}<div style="text-align:center"><div class="disp num" style="font-size:30px;font-weight:800">${esc(money(o.montant))}</div><div class="mut">${esc(nature)}${b ? ' · ' + esc(b.locataire) : ''}</div></div>
        <div class="row-btns" style="margin-top:16px"><button class="btn wa" data-a="pdf">${ic('share')}Reçu PDF</button><button class="btn ghost" data-a="fermer">Terminé</button></div>`, { acts: { pdf: () => recuPDF(o.id, 'Recettes') } });
      ressenti('ok');
    };
  } });
}
const ligneRecette = x => `<button class="item" data-a="ficheRecette" data-id="${esc(x.id)}"><div class="av ok">${ic('plus')}</div><div class="tx"><b>${esc(x.nature || x.libelle)}</b><span>${esc(dCourt(x.date))} · ${esc(x.bailId && BX[x.bailId] ? BX[x.bailId].locataire : x.logementId ? nomLog(x.logementId) : (IM[x.immeubleId] || {}).nom || '')}${x._attente ? ' · en attente d\'envoi' : ''}</span></div><div class="am num">${esc(money(x.montant))}${x.devise === 'CDF' ? `<small>${esc(fc(x.montantDevise))}</small>` : ''}</div></button>`;
function ficheRecette(id) {
  const x = REC[id]; if (!x) return;
  const b = BX[x.bailId];
  ouvrir('Autre encaissement' + (x.numero ? `<small>${esc(x.numero)}</small>` : ''), `<div class="box">
    <div class="kv"><span>Nature</span><b>${esc(x.nature || '—')}</b></div>
    ${b ? `<div class="kv"><span>Locataire</span><b>${esc(b.locataire)}</b></div>` : ''}
    <div class="kv"><span>Lieu</span><b>${esc(x.logementId ? nomLog(x.logementId) : (IM[x.immeubleId] || {}).nom || '')}</b></div>
    <div class="kv"><span>Date</span><b>${esc(dFr(x.date))}</b></div>
    <div class="kv"><span>Montant</span><b>${affDevise(x)}</b></div>
    ${x.libelle && x.libelle !== x.nature ? `<div class="kv"><span>Détail</span><b>${esc(x.libelle)}</b></div>` : ''}
    <div class="kv"><span>Encaissé par</span><b>${esc(nomPersonne(x.encaissePar) || x.par || '—')}</b></div></div>
    <div class="row-btns">${x.photo ? `<a class="btn ghost" href="${esc(x.photo)}" target="_blank" rel="noopener">${ic('doc')}Photo</a>` : ''}<button class="btn wa" data-a="pdf">${ic('share')}Reçu PDF</button>${peutEcrire('Recettes') ? `<button class="btn sec2" data-a="mod">${ic('edit')}Modifier</button>` : ''}</div>
    ${admin() ? '<button class="btn dng full" style="margin-top:10px" data-a="suppr">Supprimer</button>' : ''}`,
  { acts: { pdf: () => recuPDF(id, 'Recettes'), mod: () => remplacerPar(() => formRecette(id)), suppr: () => supprimer('Recettes', id, 'cet encaissement') } });
}

/* ============================== Remises de fonds (caisse du gérant) ============================== */
function formRemise(id, gerantId) {
  const x = id ? REM[id] : null;
  const gid = x ? x.gerantId : gerantId || (gerant() ? S.moi.id : (gerants()[0] || {}).id);
  if (!gid) return toast("Il n'y a pas de gérant.", 'err');
  const solde = M.caisse(donneesMoteur(), gid).solde;
  const v = x || { date: S.auj, devise: 'USD', montant: solde > 0 ? solde : '', mode: 'Espèces' };
  ouvrir((x ? 'Remise' : gerant() ? 'Remise au propriétaire' : 'Remise reçue') + '<small>' + esc(nomPersonne(gid)) + ' · détient ' + esc(money(solde)) + '</small>', `<form class="f" novalidate>
    ${admin() && !x && gerants().length > 1 ? champ('Gérant', `<select name="gerantId">${gerants().map(g => opt(g.id, g.nom, gid)).join('')}</select>`) : `<input type="hidden" name="gerantId" value="${esc(gid)}">`}
    ${champDevise('Montant remis', v)}
    ${champ('Date', inp('date', v.date, 'type="date" required'))}
    <label>Moyen</label><div class="choices">${['Espèces', 'M-Pesa', 'Orange Money', 'Airtel Money', 'Banque'].map(m => `<button type="button" data-a="mode" data-v="${m}" aria-pressed="${v.mode === m}">${m}</button>`).join('')}</div>
    <input type="hidden" name="mode" value="${esc(v.mode)}">
    ${champPhoto(v.photo, 'Preuve (bordereau, capture)')}
    ${champ('Note', inp('note', v.note))}
    <div class="actions"><button class="btn">${ic('check')}Enregistrer</button>${x && admin() ? '<button type="button" class="btn dng" data-a="annul">Supprimer</button>' : ''}</div></form>`,
  { acts: { mode: (d, el) => { const f = el.closest('form'); f.mode.value = d.v; $$('[data-a=mode]', f).forEach(y => y.setAttribute('aria-pressed', y === el)); },
      annul: () => supprimer('Remises', id, 'cette remise') },
    monter: f => {
    const form = $('form', f); majConversion($('.dev', f));
    form.onsubmit = e => {
      e.preventDefault(); const d = lireForm(form);
      const m = lireDevise(form); if (m.erreur) return erreur(form, m.erreur);
      if (!(m.montant > 0)) return erreur(form, 'Indiquez le montant.');
      const o = Object.assign(x ? nettoyer(x) : { id: uid() }, { gerantId: d.gerantId, date: d.date, mode: d.mode, note: d.note, photo: d.photo || '' }, m);
      modifier([{ table: 'Remises', objet: o }], 'Remise');
      ressenti('ok');
      remplacer('Remise enregistrée', `${coche()}<div class="box"><div class="kv"><span>Montant</span><b>${affDevise(o)}</b></div><div class="kv"><span>Gérant</span><b>${esc(nomPersonne(o.gerantId))}</b></div><div class="kv"><span>Reste détenu</span><b>${esc(money(M.caisse(donneesMoteur(), o.gerantId).solde))}</b></div></div>
        <div class="row-btns"><button class="btn wa" data-a="pdf">${ic('share')}Reçu de remise (PDF)</button><button class="btn ghost" data-a="fermer">Terminé</button></div>`, { acts: { pdf: () => remisePDF(o.id) } });
    };
  } });
}
function ficheRemise(id) {
  const x = REM[id]; if (!x) return;
  ouvrir('Remise de fonds', `<div class="box"><div class="kv"><span>Gérant</span><b>${esc(nomPersonne(x.gerantId) || x.par)}</b></div><div class="kv"><span>Date</span><b>${esc(dFr(x.date))}</b></div><div class="kv"><span>Montant</span><b>${affDevise(x)}</b></div><div class="kv"><span>Moyen</span><b>${esc(x.mode)}</b></div>${x.note ? `<div class="kv"><span>Note</span><b>${esc(x.note)}</b></div>` : ''}</div>
    <div class="row-btns">${x.photo ? `<a class="btn ghost" href="${esc(x.photo)}" target="_blank" rel="noopener">${ic('doc')}Preuve</a>` : ''}<button class="btn wa" data-a="pdf">${ic('share')}Reçu PDF</button>${admin() ? '<button class="btn sec2" data-a="mod">' + ic('edit') + 'Modifier</button>' : ''}</div>`,
  { acts: { pdf: () => remisePDF(id), mod: () => remplacerPar(() => formRemise(id)) } });
}

/* ============================== Taux du jour ============================== */
function formTaux() {
  const H = S.tauxHist || [];
  ouvrir('Taux du jour', `<form class="f" novalidate>
    ${champ('1 dollar = … francs congolais', inp('taux', S.P.tauxCDF, 'type="number" inputmode="numeric" min="1" required autofocus'), 'utilisé pour toutes les opérations en francs à partir de maintenant')}
    <div class="actions"><button class="btn">${ic('check')}Enregistrer</button></div></form>
    ${H.length ? `<h4>Historique</h4><div class="list">${H.slice(0, 15).map(h => `<div class="item" style="cursor:default"><div class="tx"><b>1 $ = ${esc((+h.taux).toLocaleString('fr-FR'))} FC</b><span>${esc(dFr(String(h.quand).slice(0, 10)))} · ${esc(h.par)}</span></div></div>`).join('')}</div>` : ''}
    <p class="hint">Les opérations déjà enregistrées gardent le taux du jour où elles ont été faites.</p>`,
  { monter: f => { $('form', f).onsubmit = async e => {
    e.preventDefault(); const t = +e.target.taux.value;
    if (!(t > 0)) return erreur(e.target, 'Indiquez le taux.');
    try { const j = await enDirect('taux', { taux: t }); S.P = j.parametres; S.tauxHist = j.taux; sauverCache(); fusionner(); rendre(); fermer(); toast('Taux du jour : 1 $ = ' + t.toLocaleString('fr-FR') + ' FC'); } catch (err) { /* signalé */ }
  }; } });
}

/* ============================== Profil ============================== */
function formProfil() {
  const m = S.moi;
  ouvrir('Mon profil', `<form class="f" novalidate>
    <p class="mut small" style="margin-top:0">Ces informations signent vos messages et les reçus que vous établissez.</p>
    ${champ('Nom affiché', inp('nom', m.nom, 'required'))}
    ${champ('Fonction', inp('fonction', m.fonction, 'list="fonctions" placeholder="Ex. Propriétaire, Gérant"'), 'apparaît sous votre nom, suivie de l\'immeuble concerné')}
    <datalist id="fonctions">${FONCTIONS.map(x => `<option value="${x}">`).join('')}</datalist>
    ${champ('Téléphone', inp('telephone', m.telephone, 'type="tel" inputmode="tel"'))}
    <div class="box small"><span class="mut">Aperçu de la signature :</span><pre class="msg" id="sig" style="margin-top:6px;background:none;padding:0"></pre></div>
    <div class="actions"><button class="btn">Enregistrer</button></div></form>`,
  { monter: f => {
    const form = $('form', f);
    const ap = () => { $('#sig', f).textContent = signature({ nom: form.nom.value, fonction: form.fonction.value, telephone: form.telephone.value }, immeubles()[0]); };
    form.addEventListener('input', ap); ap();
    form.onsubmit = async e => {
      e.preventDefault(); const d = lireForm(form);
      if (!d.nom.trim()) return erreur(form, 'Indiquez votre nom.');
      try { const j = await enDirect('profil', d); S.moi = j.moi; const q = S.equipe.find(x => x.id === j.moi.id); if (q) Object.assign(q, j.moi); sauverCache(); rendre(); fermer(); succes('Profil enregistré'); } catch (err) { /* signalé */ }
    };
  } });
}
/** Signature : nom, puis fonction + immeuble, puis téléphone. */
function signature(pers, imm) {
  const p = pers || S.moi || {};
  const f = (p.fonction || '').trim();
  const ligne2 = f ? f + (imm && imm.nom ? (/^(propriétaire|gérant|gestionnaire)/i.test(f) ? " de l'immeuble " : ' · ') + imm.nom : '') : '';
  return [p.nom || S.P.bailleurNom || 'Le bailleur', ligne2, p.telephone].filter(Boolean).join('\n');
}

/* ============================== Documents du bail ============================== */
function documentsBail(b) { try { return JSON.parse(b.documents || '[]'); } catch (e) { return []; } }
function ajouterDocument(id) {
  const b = BX[id];
  ouvrir('Ajouter un document<small>' + esc(b.locataire) + '</small>', `<form class="f" novalidate>
    ${champ('Nom du document', inp('nom', '', 'list="docs" required placeholder="Ex. Contrat de bail" autofocus'))}
    <datalist id="docs"><option value="Contrat de bail"><option value="Pièce d'identité"><option value="État des lieux d'entrée"><option value="Garant"></datalist>
    ${champPhoto('', 'Photo du document')}
    <div class="actions"><button class="btn">Enregistrer</button></div></form>`,
  { monter: f => { $('form', f).onsubmit = e => {
    e.preventDefault(); const d = lireForm(e.target);
    if (!d.nom.trim()) return erreur(e.target, 'Nommez le document.');
    if (!d.photo) return erreur(e.target, 'Ajoutez la photo du document.');
    const docs = documentsBail(b).concat([{ nom: d.nom.trim(), url: d.photo, date: S.auj }]);
    modifier([{ table: 'Baux', objet: Object.assign(nettoyer(b), { documents: JSON.stringify(docs) }) }], 'Document');
    fermer(); succes('Document ajouté');
  }; } });
}

/* ============================== Code secret de l'appareil ============================== */
async function empreinteCode(c) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('bh:' + c)); return [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, '0')).join(''); }
function verrouiller(mode) {
  // mode : 'ouvrir' (demander le code), 'definir' (choisir un code), 'confirmer'
  return new Promise(res => {
    let saisie = '', premier = '', essais = 0;
    const el = document.createElement('div'); el.className = 'verrou';
    const titre = () => mode === 'ouvrir' ? 'Entrez votre code secret' : mode === 'definir' ? 'Choisissez un code à 4 chiffres' : 'Confirmez le code';
    const dessiner = msg => {
      el.innerHTML = `<div class="bx"><img src="icons/icon-192.png" alt="" width="56" height="56" style="border-radius:14px"><h2 style="margin:12px 0 0;font-size:20px">${titre()}</h2>
        <div class="pts">${[0, 1, 2, 3].map(i => `<i class="${i < saisie.length ? 'on' : ''}"></i>`).join('')}</div><div class="err2">${esc(msg || '')}</div>
        <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-n="${n}">${n}</button>`).join('')}<button data-n="x" aria-label="Effacer">⌫</button><button data-n="0">0</button>${mode === 'ouvrir' ? '<span></span>' : '<button data-n="annuler" style="font-size:14px">Annuler</button>'}</div>
        ${mode === 'ouvrir' ? '<p style="margin-top:18px"><a href="#" data-n="oubli">Code oublié ? Se déconnecter</a></p>' : ''}</div>`;
    };
    el.addEventListener('click', async e => {
      const t = e.target.closest('[data-n]'); if (!t) return; e.preventDefault();
      const n = t.dataset.n;
      if (n === 'annuler') { el.remove(); return res(false); }
      if (n === 'oubli') { el.remove(); LS.del('pin'); deconnecter('Code oublié : rouvrez votre lien de connexion.'); return res(false); }
      if (n === 'x') { saisie = saisie.slice(0, -1); return dessiner(); }
      if (saisie.length < 4) saisie += n;
      dessiner();
      if (saisie.length < 4) return;
      if (mode === 'ouvrir') {
        if (await empreinteCode(saisie) === LS.get('pin', '')) { el.remove(); return res(true); }
        essais++; saisie = ''; return dessiner(essais >= 5 ? 'Code incorrect. Après plusieurs essais, utilisez « Code oublié ».' : 'Code incorrect');
      }
      if (mode === 'definir') { premier = saisie; saisie = ''; mode = 'confirmer'; return dessiner(); }
      if (saisie === premier) { LS.set('pin', await empreinteCode(saisie)); el.remove(); return res(true); }
      saisie = ''; premier = ''; mode = 'definir'; dessiner('Les deux codes sont différents, recommencez.');
    });
    dessiner(); document.body.append(el);
  });
}
let cacheLe = 0;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') cacheLe = Date.now();
  else if (LS.get('pin', '') && S.cle && cacheLe && Date.now() - cacheLe > 3 * 60000 && !$('.verrou')) verrouiller('ouvrir');
});

/* ============================== Export annuel Excel ============================== */
async function exporterAnnee() {
  const an = S.per.slice(0, 4);
  try {
    toast('Préparation du fichier Excel…');
    await script(XLSXJS);
    const X = window.XLSX, D = donneesMoteur(), wb = X.utils.book_new();
    const synth = [['Mois', 'Loyers attendus ($)', 'Loyers recouvrés ($)', 'Encaissé ($)', 'Autres recettes ($)', 'Dépenses ($)', 'Résultat net ($)']];
    for (let m = 1; m <= 12; m++) { const k = an + '-' + U.p2(m), g = M.indicateurs(D, S.calc, k); synth.push([moisFr(k), g.attendu, g.recouvre, g.encaisse, g.recettes, g.depenses, g.net]); }
    const ga = M.indicateurs(D, S.calc, an); synth.push(['Total ' + an, ga.attendu, ga.recouvre, ga.encaisse, ga.recettes, ga.depenses, ga.net]);
    X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(synth), 'Synthèse');
    const dans = x => String(x.date || '').startsWith(an) && !x.annule;
    const pay = S.data.Paiements.filter(dans).map(p => ({ 'Date': p.date, 'Reçu n°': p.numero || '', 'Locataire': (BX[p.bailId] || {}).locataire || '', 'Logement': nomLog((BX[p.bailId] || {}).logementId), 'Montant ($)': p.montant, 'Devise': p.devise || 'USD', 'Montant en FC': p.devise === 'CDF' ? p.montantDevise : '', 'Taux': p.devise === 'CDF' ? p.taux : '', 'Mode': p.mode, 'Référence': p.reference || '', 'Encaissé par': nomPersonne(p.encaissePar) || p.par || '' }));
    X.utils.book_append_sheet(wb, X.utils.json_to_sheet(pay.length ? pay : [{ 'Date': '' }]), 'Paiements');
    const fac = S.data.Factures.filter(dans).map(f => ({ 'Date': f.date, 'Type': f.type === 'avoir' ? 'Avoir' : 'Facture', 'Locataire': (BX[f.bailId] || {}).locataire || '', 'Nature': f.nature, 'Détail': f.libelle, 'Montant ($)': f.montant }));
    X.utils.book_append_sheet(wb, X.utils.json_to_sheet(fac.length ? fac : [{ 'Date': '' }]), 'Factures et avoirs');
    const dep = S.data.Depenses.filter(dans).map(x => ({ 'Date': x.date, 'Immeuble': (IM[x.immeubleId] || {}).nom || '', 'Logement': x.logementId ? nomLog(x.logementId) : '', 'Catégorie': x.categorie, 'Description': x.libelle, 'Montant ($)': x.montant, 'Fournisseur': x.fournisseur || '', 'Refacturée': x.factureId || x.charge === 'locataire' ? 'oui' : '' }));
    X.utils.book_append_sheet(wb, X.utils.json_to_sheet(dep.length ? dep : [{ 'Date': '' }]), 'Dépenses');
    const rec = S.data.Recettes.filter(dans).map(x => ({ 'Date': x.date, 'Immeuble': (IM[x.immeubleId] || {}).nom || '', 'Description': x.libelle, 'Montant ($)': x.montant }));
    X.utils.book_append_sheet(wb, X.utils.json_to_sheet(rec.length ? rec : [{ 'Date': '' }]), 'Autres recettes');
    const loc = S.data.Baux.filter(b => S.calc[b.id]).map(b => ({ 'Locataire': b.locataire, 'Logement': nomLog(b.logementId), 'Statut': b.statut === 'termine' ? 'Sorti' : 'En cours', 'Loyer + charges ($)': S.calc[b.id].mensuel, 'Total payé ($)': S.calc[b.id].totalPaye, 'Reste dû ($)': S.calc[b.id].arrieres, 'Caution ($)': b.cautionMontant || 0 }));
    X.utils.book_append_sheet(wb, X.utils.json_to_sheet(loc.length ? loc : [{ 'Locataire': '' }]), 'Locataires');
    const buf = X.write(wb, { bookType: 'xlsx', type: 'array' });
    const nom = 'Balibuno Houses ' + an + '.xlsx';
    const fichier = new File([buf], nom, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    try { if (navigator.canShare && navigator.canShare({ files: [fichier] })) { await navigator.share({ files: [fichier], title: nom }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    const url = URL.createObjectURL(fichier); const a = document.createElement('a'); a.href = url; a.download = nom; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000); toast('Fichier téléchargé : ' + nom);
  } catch (e) { toast(e.message, 'err'); }
}

/* ============================== Fin de contrat ============================== */
function formFin(id) {
  const b = BX[id], c = S.calc[id];
  ouvrir('Fin de contrat<small>' + esc(b.locataire) + ' · ' + esc(nomLog(b.logementId)) + '</small>', `<form class="f" novalidate>
    ${champ('Date de sortie', inp('dateSortie', S.auj, 'type="date" required'))}
    ${champ('État des lieux de sortie', '<textarea name="etatDesLieux" placeholder="Pièce par pièce : murs, sols, sanitaires, clés rendues, compteurs…"></textarea>')}
    <label>Retenues sur la caution</label><p class="hint" style="margin-top:0">Casse, réparations, nettoyage, factures impayées…</p>
    <div id="rets"></div>
    <button type="button" class="btn ghost sm" data-a="ajout" style="margin-top:8px">${ic('plus')}Ajouter une retenue</button>
    <div class="box" id="calc"></div>
    <p class="hint">À la validation : le logement redevient libre et la caution règle d'abord les sommes dues.</p>
    <div class="actions"><button class="btn dng">Clôturer le bail</button></div></form>`,
  { acts: { ajout: () => ajouter() }, monter: f => {
    const form = $('form', f);
    const maj = () => {
      const s = form.dateSortie.value || S.auj, lim = s > S.auj ? s : S.auj;
      const echu = (S.P.terme || 'echu') === 'echu';
      const dus = c.items.filter(it => it.ech <= lim || (echu && it.type === 'loyer' && it.mois <= s.slice(0, 7))).reduce((t, it) => t + it.reste, 0);
      const ret = $$('#rets [data-r=m]', f).reduce((t, i) => t + (+i.value || 0), 0);
      const tot = r2(dus + ret), cau = +b.cautionMontant || 0, imp = Math.min(cau, tot);
      $('#calc', f).innerHTML = htmlDecompte({ caution: cau, loyersDus: r2(dus), retenues: r2(ret), totalDu: tot, imputation: imp, aRendre: r2(cau - imp), resteDu: r2(tot - imp) });
    };
    const ajouter = () => {
      const d = document.createElement('div'); d.className = 'ret';
      d.innerHTML = `<input data-r="l" placeholder="Ex. vitre cassée" aria-label="Motif"><input data-r="m" type="number" inputmode="decimal" min="0" step="any" placeholder="Montant" aria-label="Montant"><button type="button" aria-label="Retirer">${ic('x')}</button>`;
      d.querySelector('button').onclick = () => { d.remove(); maj(); };
      d.addEventListener('input', maj); $('#rets', f).append(d); d.querySelector('input').focus();
    };
    pile[pile.length - 1].acts.ajout = ajouter;
    form.dateSortie.onchange = maj; maj();
    form.onsubmit = async e => {
      e.preventDefault();
      const d = lireForm(form);
      const retenues = $$('#rets .ret', f).map(r => ({ libelle: r.querySelector('[data-r=l]').value.trim(), montant: +r.querySelector('[data-r=m]').value || 0 })).filter(r => r.montant > 0);
      const bt = form.querySelector('.actions .btn'); bt.disabled = true; bt.textContent = 'Clôture en cours…';
      try {
        const j = await enDirect('finBail', { bailId: id, dateSortie: d.dateSortie, etatDesLieux: d.etatDesLieux, retenues });
        j.objets.forEach(o => majBase(o.table, o.objet)); sauverCache(); fusionner(); rendre();
        remplacer('Bail clôturé<small>' + esc(b.locataire) + ' · sortie le ' + esc(dFr(d.dateSortie)) + '</small>', `<div class="box">${htmlDecompte(j.decompte)}</div>
          <div class="row-btns"><button class="btn wa" data-a="pdf">${ic('share')}Décompte PDF</button><button class="btn sec2" data-a="msg">${ic('chat')}Message</button></div>
          <button class="btn ghost full" style="margin-top:10px" data-a="fermer">Terminé</button>`,
          { acts: { pdf: () => decomptePDF(id, j.decompte), msg: () => remplacerPar(() => composer(id, 'sortie', { k: j.decompte })) } });
      } catch (err) { bt.disabled = false; bt.textContent = 'Clôturer le bail'; }
    };
  } });
}

function htmlDecompte(k) {
  return `<div class="kv"><span>Caution versée</span><b>${esc(money(k.caution))}</b></div>
    <div class="kv"><span>Loyers et frais impayés</span><b>− ${esc(money(k.loyersDus))}</b></div>
    <div class="kv"><span>Retenues (dégâts, réparations)</span><b>− ${esc(money(k.retenues))}</b></div>
    ${k.resteDu > 0 ? `<div class="kv tot"><span>Le locataire doit encore</span><b style="color:var(--ko)">${esc(money(k.resteDu))}</b></div>`
      : `<div class="kv tot"><span>Caution à restituer</span><b style="color:var(--ok)">${esc(money(k.aRendre))}</b></div>`}`;
}
function decompteDepuisBail(b) {
  let rets = []; try { rets = JSON.parse(b.retenues || '[]'); } catch (e) { /* rien */ }
  const ret = rets.reduce((t, r) => t + (+r.montant || 0), 0), cau = +b.cautionMontant || 0, rendu = +b.cautionRendue || 0;
  const imp = r2(cau - rendu), c = S.calc[b.id];
  return { caution: cau, retenues: r2(ret), loyersDus: r2(imp + c.arrieres - ret), imputation: imp, aRendre: rendu, resteDu: c.arrieres, totalDu: r2(imp + c.arrieres) };
}

/* ============================== Messages ============================== */
function intl(t) {
  let s = String(t || '').replace(/\D/g, '');
  if (!s) return '';
  if (s.startsWith('00')) s = s.slice(2);
  const ind = String(S.P.indicatif || '243');
  if (s.startsWith('0')) s = ind + s.slice(1);
  else if (s.length === 9) s = ind + s;
  return s;
}

const MODELES = {
  rappel: ['Rappel d\'échéance', c => `Bonjour ${c.nom},\n\nPetit rappel : ${c.prochLib} pour le logement ${c.logement}, soit ${c.prochMontant}, est à régler au plus tard le ${c.prochEch}.\n\nMerci et bonne journée.\n${c.sign}`],
  retard: ['Avis de retard', c => `Bonjour ${c.nom},\n\nSauf erreur de notre part, votre loyer pour le logement ${c.logement} n'a pas encore été réglé${c.jours ? ' (retard de ' + c.jours + ' jours)' : ''}. Montant dû à ce jour : ${c.du}.\n\nMerci de régulariser dès que possible ou de me contacter pour convenir d'un arrangement.\n${c.sign}`],
  recu: ['Confirmation de paiement', c => `Bonjour ${c.nom},\n\nNous confirmons la réception de ${c.pMontant} le ${c.pDate} (${c.pMode}) pour le logement ${c.logement}${c.pNum ? ', reçu n° ' + c.pNum : ''}.\n${c.resteTxt}\n\nMerci.\n${c.sign}`],
  sortie: ['Décompte de fin de bail', c => `Bonjour ${c.nom},\n\nVoici le décompte de fin de bail pour le logement ${c.logement} :\n- Caution versée : ${c.k.caution}\n- Loyers et frais impayés : ${c.k.loyersDus}\n- Retenues : ${c.k.retenues}\n${c.k.solde}\n\nMerci.\n${c.sign}`],
  libre: ['Message libre', c => `Bonjour ${c.nom},\n\n\n${c.sign}`]
};

function contexteMessage(id, x) {
  const b = BX[id], c = S.calc[id], P = S.P;
  const ctx = {
    nom: b.locataire, logement: nomLog(b.logementId),
    sign: signature(S.moi, IM[(LG[b.logementId] || {}).immeubleId]),
    prochLib: c.prochaine ? 'le loyer de ' + U.nomMois(c.prochaine.mois) : 'le loyer',
    prochMontant: money(c.prochaine ? c.prochaine.montant : c.mensuel), prochEch: c.prochaine ? dFr(c.prochaine.ech) : '',
    du: money(c.arrieres), jours: c.retardJours,
    resteTxt: c.arrieres > 0 ? 'Reste dû après ce paiement : ' + money(c.arrieres) + '.' : c.avance > 0 ? 'Votre compte est à jour, avec une avance de ' + money(c.avance) + '.' : 'Votre compte est à jour.'
  };
  const p = x && x.pid ? PAY[x.pid] : S.data.Paiements.filter(q => q.bailId === id && !q.annule).sort((a, q) => a.date < q.date ? 1 : -1)[0];
  if (p) Object.assign(ctx, { pMontant: money(p.montant) + (p.devise === 'CDF' ? ' (' + fc(p.montantDevise) + ')' : ''), pDate: dFr(p.date), pMode: p.mode, pNum: p.numero });
  const k = (x && x.k) || (b.statut === 'termine' ? decompteDepuisBail(b) : null);
  if (k) ctx.k = { caution: money(k.caution), loyersDus: money(k.loyersDus), retenues: money(k.retenues), solde: k.resteDu > 0 ? 'Reste à payer par vous : ' + money(k.resteDu) : 'Caution à vous restituer : ' + money(k.aRendre) };
  return ctx;
}

function composer(id, modele, extra) {
  const b = BX[id]; if (!b) return;
  const ctx = contexteMessage(id, extra), tel = intl(b.telephone);
  let cur = modele, form, ta;
  const mods = Object.keys(MODELES).filter(k => (k !== 'sortie' || ctx.k) && (k !== 'recu' || ctx.pMontant));
  if (!mods.includes(modele)) modele = 'libre';
  cur = modele;
  ouvrir('Message<small>' + esc(b.locataire) + (b.telephone ? ' · ' + esc(b.telephone) : '') + '</small>', `<form class="f" onsubmit="return false">
    <div class="choices">${mods.map(k => `<button type="button" data-a="mod" data-v="${k}" aria-pressed="${k === modele}">${esc(MODELES[k][0])}</button>`).join('')}</div>
    ${champ('Message', '<textarea name="texte" id="f_texte" rows="10" style="min-height:220px"></textarea>', 'Modifiable avant l\'envoi.')}
    <div class="row-btns" style="margin-top:16px">
      ${tel ? `<a class="btn wa" data-canal="WhatsApp" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a><a class="btn sec2" data-canal="SMS">${ic('sms')}SMS</a>` : ''}
      ${b.email ? `<a class="btn sec2" data-canal="E-mail">${ic('mail')}E-mail</a>` : ''}
      <button type="button" class="btn sec2" data-a="copier">${ic('copy')}Copier</button>
    </div>${tel ? '' : '<p class="hint">Ajoutez un numéro de téléphone au bail pour envoyer par WhatsApp ou SMS.</p>'}</form>`,
  { acts: {
      mod: (d, el) => { cur = d.v; $$('[data-a=mod]', el.closest('form')).forEach(x => x.setAttribute('aria-pressed', x === el)); remplir(); },
      copier: async () => { const t = ta.value; try { await navigator.clipboard.writeText(t); } catch (e) { ta.select(); document.execCommand('copy'); } noter('Copie'); toast('Message copié'); }
    }, monter: f => { form = $('form', f); ta = form.texte; remplir(); ta.oninput = liens;
      $$('[data-canal]', f).forEach(a => a.addEventListener('click', () => noter(a.dataset.canal))); } });
  function remplir() { ta.value = MODELES[cur][1](ctx); liens(); }
  function liens() {
    const e = encodeURIComponent(ta.value);
    $$('[data-canal]', form).forEach(a => {
      if (a.dataset.canal === 'WhatsApp') a.href = 'https://wa.me/' + tel + '?text=' + e;
      if (a.dataset.canal === 'SMS') a.href = 'sms:+' + tel + '?body=' + e;
      if (a.dataset.canal === 'E-mail') a.href = 'mailto:' + encodeURIComponent(b.email) + '?subject=' + encodeURIComponent(MODELES[cur][0] + ' · ' + nomLog(b.logementId)) + '&body=' + e;
    });
  }
  function noter(canal) {
    if (!peutEcrire('Journal')) return;
    S.outbox.push({ g: uid(), ops: [{ table: 'Journal', objet: { id: uid(), bailId: id, canal, objet: MODELES[cur][0], texte: ta.value.slice(0, 2000) } }], t: Date.now() });
    sauverOutbox(); fusionner(); majSync(); setTimeout(envoyer, 500);
  }
}

function relancer(id) {
  const c = S.calc[id];
  composer(id, c && (c.etat === 'retard' || c.etat === 'solde' || c.etat === 'du') ? 'retard' : 'rappel');
}

/* ============================== Documents PDF ============================== */
const chargements = {};
function script(url) {
  return chargements[url] || (chargements[url] = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = url; s.onload = res; s.onerror = () => { delete chargements[url]; rej(new Error('Téléchargement impossible : vérifiez internet.')); };
    document.head.append(s);
  }));
}
const JSPDF = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
const XLSXJS = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';

/** Montant en toutes lettres (français), pour les reçus. */
function enLettres(n) {
  const U1 = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
  const D = ['', 'dix', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];
  const moinsCent = x => {
    if (x <= 16) return U1[x];
    if (x < 20) return 'dix-' + U1[x - 10];
    if (x < 70) { const d = Math.floor(x / 10), u = x % 10; return D[d] + (u === 1 ? '-et-un' : u ? '-' + U1[u] : ''); }
    if (x < 80) return 'soixante' + (x === 71 ? '-et-onze' : '-' + moinsCent(x - 60));
    if (x === 80) return 'quatre-vingts';
    return 'quatre-vingt-' + moinsCent(x - 80);
  };
  const moinsMille = x => {
    const c = Math.floor(x / 100), r = x % 100;
    let s = c ? (c === 1 ? 'cent' : U1[c] + '-cent' + (r ? '' : 's')) : '';
    if (r) s += (s ? '-' : '') + moinsCent(r);
    return s || 'zéro';
  };
  n = Math.floor(Math.abs(n));
  if (n === 0) return 'zéro';
  const parts = [];
  const mi = Math.floor(n / 1e6), k = Math.floor((n % 1e6) / 1000), r = n % 1000;
  if (mi) parts.push(mi === 1 ? 'un million' : moinsMille(mi) + ' millions');
  if (k) parts.push(k === 1 ? 'mille' : moinsMille(k).replace(/cents$/, 'cent') + '-mille');
  if (r) parts.push(moinsMille(r));
  return parts.join(' ');
}
const montantLettres = n => { const e = Math.floor(r2(n)), c = Math.round((r2(n) - e) * 100); return enLettres(e) + ' dollar' + (e > 1 ? 's' : '') + (c ? ' et ' + enLettres(c) + ' cent' + (c > 1 ? 's' : '') : ''); };

async function nouveauPdf(format) {
  await script(JSPDF);
  const { jsPDF } = window.jspdf;
  return new jsPDF({ unit: 'mm', format: format || 'a5' });
}
function entete(doc, titre, sous) {
  const W = doc.internal.pageSize.getWidth();
  doc.setFillColor(15, 42, 95); doc.rect(0, 0, W, 30, 'F');
  doc.setFillColor(212, 175, 90); doc.rect(0, 30, W, 1.2, 'F');
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text('BALIBUNO HOUSES', 12, 13);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5);
  doc.text(S.P.bailleurNom ? 'Propriétaire : ' + [S.P.bailleurNom, S.P.bailleurTel].filter(Boolean).join('  ·  ') : 'Gestion locative', 12, 20);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text(titre, W - 12, 13, { align: 'right' });
  if (sous) { doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.text(sous, W - 12, 20, { align: 'right' }); }
  doc.setTextColor(11, 19, 36);
}
function pied(doc) {
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
  doc.setDrawColor(227, 231, 239); doc.line(12, H - 14, W - 12, H - 14);
  doc.setFontSize(8); doc.setTextColor(110, 118, 135); doc.setFont('helvetica', 'normal');
  doc.text('Établi le ' + dFr(S.auj) + (S.moi ? ' par ' + S.moi.nom + (S.moi.fonction ? ', ' + S.moi.fonction.toLowerCase() : '') : '') + ' · Balibuno Houses', 12, H - 8);
  doc.setTextColor(11, 19, 36);
}
function ligneKV(doc, y, k, v, gras) {
  const W = doc.internal.pageSize.getWidth();
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(91, 100, 120); doc.text(k, 12, y);
  doc.setFont('helvetica', gras ? 'bold' : 'normal'); doc.setTextColor(11, 19, 36); doc.text(String(v), W - 12, y, { align: 'right', maxWidth: W - 70 });
  doc.setDrawColor(238, 242, 249); doc.line(12, y + 3, W - 12, y + 3);
  return y + 9;
}
const montantPdf = n => (S.P.symbole || '$') + ' ' + r2(n).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/\u202f|\u00a0/g, ' ');

async function partagerPdf(doc, nom, texte) {
  const blob = doc.output('blob');
  const fichier = new File([blob], nom, { type: 'application/pdf' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [fichier] })) { await navigator.share({ files: [fichier], title: nom, text: texte || '' }); return; }
  } catch (e) { if (e.name === 'AbortError') return; }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = nom; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  toast('PDF téléchargé : ' + nom);
}

async function recuPDF(pid, table) {
  const autre = table === 'Recettes', T = () => autre ? REC : PAY;
  let p = T()[pid];
  if (p && p._attente) { toast('Envoi en cours…'); await envoyer(); p = T()[pid]; }
  if (!p || !p.numero) return toast('Le reçu sera disponible dès que l\'opération aura été envoyée au serveur (connexion internet).', 'err', 6000);
  try {
    const b = BX[p.bailId] || null, c = b ? S.calc[p.bailId] : null;
    const doc = await nouveauPdf('a5');
    entete(doc, autre ? 'REÇU' : 'REÇU DE PAIEMENT', 'N° ' + p.numero);
    const W = doc.internal.pageSize.getWidth();
    let y = 44;
    doc.setFontSize(10); doc.setTextColor(91, 100, 120); doc.text('Montant reçu', 12, y);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(24); doc.setTextColor(15, 42, 95); doc.text(montantPdf(p.montant), 12, y + 11);
    doc.setFont('helvetica', 'italic'); doc.setFontSize(9.5); doc.setTextColor(91, 100, 120);
    doc.text(doc.splitTextToSize('Soit ' + montantLettres(p.montant) + (p.devise === 'CDF' ? ' (reçu ' + fc(p.montantDevise).replace(/\u202f|\u00a0/g, ' ') + ' au taux de ' + p.taux + ' FC pour 1 $)' : '') + '.', W - 24), 12, y + 18);
    y += 32;
    if (autre) {
      if (b) y = ligneKV(doc, y, 'Reçu de', b.locataire, true);
      y = ligneKV(doc, y, 'Objet', p.nature + (p.libelle && p.libelle !== p.nature ? ' · ' + p.libelle : ''), !b);
      y = ligneKV(doc, y, 'Lieu', p.logementId ? nomLog(p.logementId) : (IM[p.immeubleId] || {}).nom || '');
      y = ligneKV(doc, y, 'Date', dFr(p.date));
    } else {
      y = ligneKV(doc, y, 'Reçu de', b.locataire, true);
      y = ligneKV(doc, y, 'Logement', nomLog(b.logementId));
      y = ligneKV(doc, y, 'Date du paiement', dFr(p.date));
      y = ligneKV(doc, y, 'Mode', p.mode + (p.reference ? ' · réf. ' + p.reference : ''));
      y = ligneKV(doc, y, 'Affecté à', p.affectation && p.affectation !== 'auto' ? 'Loyer ' + moisFr(p.affectation) : 'Loyers dus les plus anciens');
      y = ligneKV(doc, y, 'Reste dû à ce jour', montantPdf(c.arrieres), true);
      if (c.avance) y = ligneKV(doc, y, 'Avance', montantPdf(c.avance));
      if (p.note) y = ligneKV(doc, y, 'Note', p.note);
    }
    y += 6;
    const enc = S.equipe.find(x => x.id === p.encaissePar) || { nom: p.par, fonction: p.parFonction };
    const imm = IM[p.immeubleId || (LG[(b || {}).logementId] || {}).immeubleId] || {};
    const fct = (enc.fonction || p.parFonction || '').trim();
    let mention = 'Encaissé par ' + (enc.nom || p.par || '') + (fct ? ', ' + fct.toLowerCase() + (imm.nom ? " de l'immeuble " + imm.nom : '') : '');
    if (S.P.bailleurNom && enc.nom !== S.P.bailleurNom && !/propriétaire/i.test(fct)) mention += ', pour le compte de ' + S.P.bailleurNom + ', propriétaire';
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(11, 19, 36);
    const lignes = doc.splitTextToSize(mention + '.', W - 24); doc.text(lignes, 12, y); y += lignes.length * 5 + 6;
    doc.setTextColor(91, 100, 120);
    doc.text('Signature', W - 12, y, { align: 'right' });
    doc.setDrawColor(200, 205, 215); doc.line(W - 70, y + 16, W - 12, y + 16);
    pied(doc);
    await partagerPdf(doc, 'Recu ' + p.numero + '.pdf', (autre ? 'Reçu ' : 'Reçu de paiement ') + p.numero + (b ? ' · ' + b.locataire : ''));
  } catch (e) { toast(e.message, 'err'); }
}

async function remisePDF(id) {
  const x = REM[id];
  if (x && x._attente) { toast('Envoi de la remise…'); await envoyer(); }
  const r = REM[id]; if (!r) return;
  try {
    const doc = await nouveauPdf('a5');
    entete(doc, 'REMISE DE FONDS', dFr(r.date));
    const W = doc.internal.pageSize.getWidth();
    let y = 44;
    doc.setFontSize(10); doc.setTextColor(91, 100, 120); doc.text('Montant remis', 12, y);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(24); doc.setTextColor(15, 42, 95); doc.text(montantPdf(r.montant), 12, y + 11);
    doc.setFont('helvetica', 'italic'); doc.setFontSize(9.5); doc.setTextColor(91, 100, 120);
    doc.text(doc.splitTextToSize('Soit ' + montantLettres(r.montant) + (r.devise === 'CDF' ? ' (remis ' + fc(r.montantDevise).replace(/\u202f|\u00a0/g, ' ') + ' au taux de ' + r.taux + ' FC pour 1 $)' : '') + '.', W - 24), 12, y + 18);
    y += 32;
    y = ligneKV(doc, y, 'Remis par', nomPersonne(r.gerantId) || r.par, true);
    y = ligneKV(doc, y, 'Remis à', S.P.bailleurNom ? S.P.bailleurNom + ', propriétaire' : 'Le propriétaire');
    y = ligneKV(doc, y, 'Moyen', r.mode || '');
    y = ligneKV(doc, y, 'Reste détenu par le gérant', montantPdf(M.caisse(donneesMoteur(), r.gerantId).solde), true);
    if (r.note) y = ligneKV(doc, y, 'Note', r.note);
    y += 12; doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(91, 100, 120);
    doc.text('Signature du gérant', 12, y); doc.text('Signature du propriétaire', W - 12, y, { align: 'right' });
    pied(doc);
    await partagerPdf(doc, 'Remise ' + dFr(r.date).replace(/\//g, '-') + '.pdf', 'Remise de fonds du ' + dFr(r.date));
  } catch (e) { toast(e.message, 'err'); }
}

async function relevePDF(id) {
  try {
    const b = BX[id], c = S.calc[id];
    const doc = await nouveauPdf('a4');
    entete(doc, 'RELEVÉ DE COMPTE', 'au ' + dFr(S.auj));
    const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight();
    let y = 44;
    y = ligneKV(doc, y, 'Locataire', b.locataire, true);
    y = ligneKV(doc, y, 'Logement', nomLog(b.logementId));
    y = ligneKV(doc, y, 'Loyer + charges', montantPdf(c.mensuel) + ' / mois');
    y = ligneKV(doc, y, 'Reste dû à ce jour', montantPdf(c.arrieres), true);
    y += 6;
    const cols = [12, 46, 128, 158, W - 12];
    const tete = () => {
      doc.setFillColor(238, 242, 249); doc.rect(12, y - 5, W - 24, 8, 'F');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(91, 100, 120);
      doc.text('Échéance', cols[0] + 2, y); doc.text('Libellé', cols[1], y); doc.text('Dû', cols[2] + 20, y, { align: 'right' }); doc.text('Payé', cols[3] + 18, y, { align: 'right' }); doc.text('Reste', cols[4] - 2, y, { align: 'right' });
      y += 8; doc.setTextColor(11, 19, 36); doc.setFont('helvetica', 'normal');
    };
    tete();
    c.items.filter(it => it.ech <= S.auj).forEach(it => {
      if (y > H - 24) { pied(doc); doc.addPage(); y = 20; tete(); }
      doc.setFontSize(9.5);
      doc.text(dFr(it.ech), cols[0] + 2, y); doc.text(doc.splitTextToSize(it.libelle, 78)[0], cols[1], y);
      doc.text(montantPdf(it.montant), cols[2] + 20, y, { align: 'right' }); doc.text(montantPdf(it.paye), cols[3] + 18, y, { align: 'right' });
      if (it.reste) doc.setTextColor(194, 52, 31);
      doc.text(it.reste ? montantPdf(it.reste) : 'payé', cols[4] - 2, y, { align: 'right' }); doc.setTextColor(11, 19, 36);
      doc.setDrawColor(238, 242, 249); doc.line(12, y + 2.5, W - 12, y + 2.5); y += 7.5;
    });
    y += 6;
    const pays = S.data.Paiements.filter(p => p.bailId === id && !p.annule).sort((a, x) => a.date < x.date ? -1 : 1);
    if (pays.length) {
      if (y > H - 40) { pied(doc); doc.addPage(); y = 20; }
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text('Paiements reçus', 12, y); y += 7;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5);
      pays.forEach(p => {
        if (y > H - 24) { pied(doc); doc.addPage(); y = 20; }
        doc.text(dFr(p.date), 14, y); doc.text((p.numero || '') + ' · ' + p.mode, 46, y); doc.text(montantPdf(p.montant), W - 14, y, { align: 'right' });
        doc.setDrawColor(238, 242, 249); doc.line(12, y + 2.5, W - 12, y + 2.5); y += 7.5;
      });
    }
    pied(doc);
    await partagerPdf(doc, 'Releve ' + b.locataire.replace(/[^\p{L}\p{N} ]/gu, '') + '.pdf', 'Relevé de compte · ' + b.locataire);
  } catch (e) { toast(e.message, 'err'); }
}

async function decomptePDF(id, k) {
  try {
    const b = BX[id];
    const doc = await nouveauPdf('a5');
    entete(doc, 'DÉCOMPTE DE SORTIE', 'Sortie le ' + dFr(b.dateSortie || S.auj));
    let y = 44;
    y = ligneKV(doc, y, 'Locataire', b.locataire, true);
    y = ligneKV(doc, y, 'Logement', nomLog(b.logementId));
    y = ligneKV(doc, y, 'Entrée', dFr(b.debut));
    y += 4;
    y = ligneKV(doc, y, 'Caution versée', montantPdf(k.caution));
    y = ligneKV(doc, y, 'Loyers et frais impayés', '− ' + montantPdf(k.loyersDus));
    let rets = []; try { rets = JSON.parse(b.retenues || '[]'); } catch (e) { /* rien */ }
    rets.forEach(r => { y = ligneKV(doc, y, '   Retenue : ' + (r.libelle || ''), '− ' + montantPdf(r.montant)); });
    if (!rets.length) y = ligneKV(doc, y, 'Retenues', '− ' + montantPdf(k.retenues));
    y += 2;
    y = ligneKV(doc, y, k.resteDu > 0 ? 'Le locataire doit encore' : 'Caution à restituer', montantPdf(k.resteDu > 0 ? k.resteDu : k.aRendre), true);
    if (b.etatDesLieux) {
      y += 4; doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.text('État des lieux de sortie', 12, y); y += 6;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5);
      doc.text(doc.splitTextToSize(b.etatDesLieux, doc.internal.pageSize.getWidth() - 24).slice(0, 14), 12, y);
    }
    pied(doc);
    await partagerPdf(doc, 'Decompte sortie ' + b.locataire.replace(/[^\p{L}\p{N} ]/gu, '') + '.pdf', 'Décompte de fin de bail · ' + b.locataire);
  } catch (e) { toast(e.message, 'err'); }
}

/* ============================== Réglages ============================== */
function formReglages() {
  const P = S.P;
  ouvrir('Réglages et alertes', `<form class="f">
    <h4 style="margin-top:0">Bailleur</h4>
    ${champ('Nom (signature des messages et reçus)', inp('bailleurNom', P.bailleurNom))}
    ${champ('Téléphone', inp('bailleurTel', P.bailleurTel, 'type="tel" inputmode="tel"'))}
    <h4>Loyers</h4>
    ${champ('Paiement du loyer', `<select name="terme">${opt('echu', 'Après le mois occupé (usage en RDC)', P.terme)}${opt('avance', "D'avance, au début du mois", P.terme)}</select>`)}
    <div class="g2">${champ("Prévenir avant l'échéance", inp('joursAvant', P.joursAvant, 'type="number" inputmode="numeric" min="0" max="31"'), 'En jours.')}${champ('Délai de grâce', inp('delaiGrace', P.delaiGrace, 'type="number" inputmode="numeric" min="0" max="60"'), 'Jours avant « en retard ».')}</div>
    <div class="g2">${champ('Alerte de fin de bail', inp('joursFinBail', P.joursFinBail || 30, 'type="number" inputmode="numeric" min="0" max="180"'), 'jours avant la fin prévue')}${champ('Indicatif téléphonique', inp('indicatif', P.indicatif, 'inputmode="numeric"'), '243 = RD Congo')}</div>
    <h4>Alertes par e-mail</h4>
    ${champ('Adresse qui reçoit les alertes', inp('emailAlertes', P.emailAlertes, 'type="email" inputmode="email" placeholder="adresse du compte Google par défaut"'))}
    <div class="g2">${champ('Heure de l\'e-mail quotidien', `<select name="heureAlerte">${Array.from({ length: 24 }, (_, h) => opt(h, U.p2(h) + ' h', P.heureAlerte)).join('')}</select>`)}${champ('Fuseau horaire', `<select name="fuseau">${opt('Africa/Kinshasa', 'Kinshasa (Ouest)', P.fuseau)}${opt('Africa/Lubumbashi', 'Lubumbashi, Bukavu, Goma (Est)', P.fuseau)}${opt('Europe/Paris', 'Paris', P.fuseau)}</select>`)}</div>
    <label class="toggle"><input type="checkbox" name="alertesActives" ${P.alertesActives !== 'non' ? 'checked' : ''}><div><b>Alerte quotidienne</b><span>Retards et échéances proches, chaque matin</span></div></label>
    <label class="toggle"><input type="checkbox" name="rapportMensuel" ${P.rapportMensuel !== 'non' ? 'checked' : ''}><div><b>Rapport mensuel</b><span>Le 1er du mois, avec le PDF du mois écoulé</span></div></label>
    <div class="actions"><button class="btn">Enregistrer</button></div>
    <div class="row-btns" style="margin-top:12px"><button type="button" class="btn ghost sm" data-a="ta">${ic('mail')}E-mail d'alerte de test</button><button type="button" class="btn ghost sm" data-a="tr">${ic('doc')}Rapport de test</button></div>
  </form>`, { acts: {
    ta: async () => { try { await enDirect('testAlerte'); toast('E-mail de test envoyé'); } catch (e) { /* signalé */ } },
    tr: async () => { try { await enDirect('testRapport'); toast('Rapport de test envoyé'); } catch (e) { /* signalé */ } }
  }, monter: f => { $('form', f).onsubmit = async e => {
    e.preventDefault(); const d = lireForm(e.target);
    d.alertesActives = d.alertesActives ? 'oui' : 'non'; d.rapportMensuel = d.rapportMensuel ? 'oui' : 'non';
    const bt = e.target.querySelector('.actions .btn'); bt.disabled = true;
    try { const j = await enDirect('parametres', d); S.P = j.parametres; sauverCache(); fusionner(); rendre(); fermer(); succes('Réglages enregistrés'); }
    catch (err) { bt.disabled = false; }
  }; } });
}

/* ============================== Accès ============================== */
async function ecranAcces() {
  const f = ouvrir('Accès et équipe', '<div class="sk" style="height:180px"></div>');
  let L;
  try { L = (await enDirect('acces', { op: 'lister' })).acces; } catch (e) { fermer(); return; }
  const lib = a => [ROLES[a.role] || a.role, a.fonction, a.immeubles && a.immeubles.length ? a.immeubles.map(i => (IM[i] || {}).nom).filter(Boolean).join(', ') : (a.role === 'administrateur' ? '' : 'tous les immeubles')].filter(Boolean).join(' · ');
  const rendreL = () => {
    const act = L.filter(a => a.actif), rev = L.filter(a => !a.actif);
    $('.fb', f).innerHTML = `<p class="mut small" style="margin-top:0">Chaque personne a son propre lien, utilisable sur son téléphone et son ordinateur. <b>Administrateur</b> : tous les droits. <b>Gérant</b> : encaisse, dépenses, messages, sur ses immeubles. <b>Invité</b> : consultation seulement.</p>
      <div class="list">${act.map(a => `<button class="item" data-a="mod" data-id="${esc(a.id)}"><div class="av">${esc(initiales(a.nom))}</div><div class="tx"><b>${esc(a.nom)}${a.id === S.moi.id ? ' (vous)' : ''}</b><span>${esc(lib(a))}</span><span>${a.dernier ? 'utilisé le ' + esc(dFr(a.dernier.slice(0, 10))) : 'jamais utilisé'}</span></div>${ic('right', 'faint')}</button>`).join('')}</div>
      <button class="btn full" style="margin-top:14px" data-a="nouv">${ic('plus')}Ajouter une personne</button>
      ${rev.length ? `<h4>Liens révoqués</h4><div class="list">${rev.map(a => `<div class="item" style="cursor:default"><div class="tx"><b class="mut">${esc(a.nom)}</b><span>révoqué</span></div></div>`).join('')}</div>` : ''}`;
  };
  const formPers = a => {
    const v = a || { role: 'gerant', fonction: 'Gérant', immeubles: [] };
    ouvrir(a ? esc(a.nom) : 'Ajouter une personne', `<form class="f" novalidate>
      ${champ('Nom', inp('nom', v.nom, 'required placeholder="Ex. Jean Kabeya" maxlength="60"'))}
      ${champ('Rôle dans l\'application', `<select name="role">${Object.keys(ROLES).map(r => opt(r, ROLES[r], v.role)).join('')}</select>`)}
      ${champ('Fonction', inp('fonction', v.fonction, 'list="fonctions2" placeholder="Ex. Propriétaire, Gérant"'), 'apparaît dans les messages et sur les reçus')}
      <datalist id="fonctions2">${FONCTIONS.map(x => `<option value="${x}">`).join('')}</datalist>
      ${champ('Téléphone', inp('telephone', v.telephone, 'type="tel" inputmode="tel"'))}
      <div id="zImm"><label>Immeubles accessibles<span class="aide">(aucun coché = tous)</span></label>
        <div class="chk">${immeubles().map(i => `<label><input type="checkbox" name="imm" value="${esc(i.id)}" ${(v.immeubles || []).includes(i.id) ? 'checked' : ''}>${esc(i.nom)}</label>`).join('')}</div></div>
      <div class="actions"><button class="btn">${ic('check')}${a ? 'Enregistrer' : 'Créer le lien'}</button>${a && a.id !== S.moi.id ? '<button type="button" class="btn dng" data-a="rev">Révoquer le lien</button>' : ''}</div></form>`,
    { acts: { rev: async (d, el) => {
        if (!el.dataset.ok) { el.dataset.ok = 1; el.textContent = 'Confirmer la révocation'; return; }
        try { L = (await enDirect('acces', { op: 'revoquer', id: a.id })).acces; fermer(); rendreL(); toast('Lien de « ' + a.nom + ' » révoqué'); } catch (e) { /* signalé */ }
      } }, monter: g => {
      const form = $('form', g);
      const vis = () => { $('#zImm', g).hidden = form.role.value === 'administrateur'; }; form.role.onchange = vis; vis();
      form.onsubmit = async e => {
        e.preventDefault(); const d = lireForm(form);
        if (!d.nom.trim()) return erreur(form, 'Indiquez le nom.');
        const imm = $$('input[name=imm]:checked', g).map(x => x.value);
        const corps = { nom: d.nom.trim(), role: d.role, fonction: d.fonction.trim(), telephone: d.telephone.trim(), immeubles: d.role === 'administrateur' ? [] : imm };
        try {
          if (a) { L = (await enDirect('acces', Object.assign({ op: 'modifier', id: a.id }, corps))).acces; fermer(); rendreL(); toast('Accès modifié'); if (a.id === S.moi.id) charger(true); }
          else { const j = await enDirect('acces', Object.assign({ op: 'creer' }, corps)); L.push(j.acces); rendreL(); remplacer('Lien créé<small>' + esc(corps.nom) + '</small>', corpsLien(j.lien), { acts: actsLien(j.lien) }); }
        } catch (err) { /* signalé */ }
      };
    } });
  };
  pile[pile.length - 1].acts.mod = d => formPers(L.find(x => x.id === d.id));
  pile[pile.length - 1].acts.nouv = () => formPers(null);
  rendreL();
}

const texteLien = lien => `Bonjour, voici votre lien de connexion à Balibuno Houses. Ouvrez-le dans Chrome sur votre téléphone ou votre ordinateur, puis installez l'application (menu ⋮ › Installer l'application). Ce lien est personnel, merci de ne pas le partager :\n${lien}`;
const corpsLien = lien => `<div class="banner warn">${ic('alert')}<div class="tx">Ce lien donne accès aux données. Envoyez-le uniquement à la personne concernée. Il ne sera plus affiché ensuite.</div></div>
    <pre class="msg" style="margin-top:12px;word-break:break-all">${esc(lien)}</pre>
    <div class="row-btns" style="margin-top:12px"><a class="btn wa" href="https://wa.me/?text=${encodeURIComponent(texteLien(lien))}" target="_blank" rel="noopener">${ic('wa')}Envoyer par WhatsApp</a><button class="btn sec2" data-a="cp">${ic('copy')}Copier</button></div>`;
const actsLien = lien => ({ cp: async () => { try { await navigator.clipboard.writeText(lien); toast('Lien copié'); } catch (e) { toast('Copie impossible : sélectionnez le lien à la main.', 'err'); } } });

/* ============================== Import de la fiche Excel ============================== */
function ecranImport() {
  ouvrir('Importer la fiche Excel', `<p class="mut">Choisissez le fichier « Balibuno Houses - fiche à remplir » complété. Vous verrez un résumé avant toute importation. Les immeubles et logements déjà présents ne sont pas dupliqués.</p>
    <label class="btn full" style="margin-top:10px">${ic('upload')}Choisir le fichier<input type="file" accept=".xlsx,.xls" hidden id="fx"></label>
    <div id="apercu"></div>`, { monter: f => {
    $('#fx', f).onchange = async e => {
      const fichier = e.target.files[0]; if (!fichier) return;
      $('#apercu', f).innerHTML = '<div class="sk" style="height:160px;margin-top:14px"></div>';
      try {
        await script(XLSXJS);
        const wb = window.XLSX.read(await fichier.arrayBuffer(), { type: 'array', cellDates: true });
        const plan = analyserFiche(wb);
        afficherPlan(f, plan);
      } catch (err) { $('#apercu', f).innerHTML = `<div class="banner warn" style="margin-top:14px">${ic('alert')}<div class="tx">${esc(err.message)}</div></div>`; }
    };
  } });
}

function lignesFeuille(wb, nom, ligneEntete) {
  const ws = wb.Sheets[nom] || wb.Sheets[Object.keys(wb.Sheets).find(k => k.toLowerCase().startsWith(nom.toLowerCase().slice(0, 8)))];
  if (!ws) return null;
  const rows = window.XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' });
  const tete = (rows[ligneEntete - 1] || []).map(x => String(x).toLowerCase());
  const col = mot => tete.findIndex(h => h.includes(mot));
  return { rows: rows.slice(ligneEntete), col };
}
const txt = v => v instanceof Date ? '' : String(v == null ? '' : v).trim();
const nb = v => { if (typeof v === 'number') return v; const n = parseFloat(String(v || '').replace(/\s/g, '').replace(',', '.').replace(/[^\d.-]/g, '')); return isNaN(n) ? 0 : n; };
function dateIso(v) {
  if (v instanceof Date && !isNaN(v)) return v.getFullYear() + '-' + U.p2(v.getMonth() + 1) + '-' + U.p2(v.getDate());
  if (typeof v === 'number' && v > 20000) { const d = new Date(Math.round((v - 25569) * 864e5)); return d.toISOString().slice(0, 10); }
  const m = String(v || '').trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  return m ? m[3] + '-' + U.p2(+m[2]) + '-' + U.p2(+m[1]) : '';
}
function moisIso(v) {
  if (v instanceof Date && !isNaN(v)) return v.getFullYear() + '-' + U.p2(v.getMonth() + 1);
  const s = String(v || '').trim();
  let m = s.match(/^(\d{1,2})[/.-](\d{4})$/); if (m) return m[2] + '-' + U.p2(+m[1]);
  m = s.match(/^(\d{4})-(\d{2})/); if (m) return m[1] + '-' + m[2];
  const d = dateIso(v); return d ? d.slice(0, 7) : '';
}

function analyserFiche(wb) {
  const plan = { params: {}, immeubles: [], logements: [], baux: [], depenses: [], alertes: [], jourDefaut: 5 };
  // Bailleur
  const bl = lignesFeuille(wb, 'Bailleur', 4);
  if (bl) bl.rows.forEach(r => {
    const k = String(r[0] || '').toLowerCase(), v = r[1];
    if (v === '' || v == null) return;
    if (k.startsWith('nom')) plan.params.bailleurNom = txt(v);
    else if (k.startsWith('téléphone')) plan.params.bailleurTel = txt(v);
    else if (k.includes('alertes')) plan.params.emailAlertes = txt(v);
    else if (k.startsWith('ville')) plan.params.fuseau = /lubumbashi|est/i.test(String(v)) ? 'Africa/Lubumbashi' : 'Africa/Kinshasa';
    else if (k.startsWith('heure')) plan.params.heureAlerte = String(parseInt(v, 10) || 7);
    else if (k.startsWith('prévenir')) plan.params.joursAvant = String(nb(v));
    else if (k.startsWith('tolérance')) plan.params.delaiGrace = String(nb(v));
    else if (k.startsWith('jour limite')) plan.jourDefaut = Math.min(28, Math.max(1, nb(v) || 5));
  });
  // Immeubles
  const im = lignesFeuille(wb, 'Immeubles', 4);
  if (!im) throw new Error('Onglet « Immeubles » introuvable. Est-ce bien la fiche à remplir ?');
  const ci = { nom: im.col('nom'), adr: im.col('adresse'), ville: im.col('commune') };
  const parNom = {};
  S.data.Immeubles.filter(i => !i.archive).forEach(i => { parNom[i.nom.trim().toLowerCase()] = { id: i.id, existe: true }; });
  im.rows.forEach(r => {
    const nom = txt(r[ci.nom]); if (!nom || /^exemple/i.test(nom) || /^total/i.test(nom)) return;
    const k = nom.toLowerCase();
    if (parNom[k]) { if (parNom[k].existe) plan.alertes.push(`Immeuble « ${nom} » déjà présent : ses logements y seront ajoutés.`); return; }
    const o = { id: uid(), nom, adresse: txt(r[ci.adr]), ville: txt(r[ci.ville]) };
    parNom[k] = { id: o.id }; plan.immeubles.push(o);
  });
  // Logements et locataires
  const lg = lignesFeuille(wb, 'Logements et locataires', 4);
  if (!lg) throw new Error('Onglet « Logements et locataires » introuvable.');
  const c = { imm: lg.col('immeuble'), num: lg.col('n° du'), type: lg.col('type'), etage: lg.col('étage'), loyer: lg.col('loyer mensuel'), charges: lg.col('charges'),
    occ: lg.col('occupé'), nom: lg.col('nom complet'), tel: lg.col('téléphone'), mail: lg.col('e-mail'), entree: lg.col("date d'entrée"), fin: lg.col('fin prévue'),
    jour: lg.col('jour limite'), caution: lg.col('caution'), paye: lg.col('dernier mois'), du: lg.col('encore dû'), rem: lg.col('remarques') };
  const logExist = {};
  S.data.Logements.filter(l => !l.archive).forEach(l => { logExist[l.immeubleId + '|' + String(l.numero).toLowerCase()] = l; });
  lg.rows.forEach((r, i) => {
    const nomImm = txt(r[c.imm]); const num = txt(r[c.num]) || (typeof r[c.num] === 'number' ? String(r[c.num]) : '');
    if (!nomImm && !num) return;
    if (/^exemple/i.test(nomImm)) return;
    const ligne = 'Ligne ' + (i + 5);
    const imm = parNom[nomImm.toLowerCase()];
    if (!imm) { plan.alertes.push(`${ligne} : immeuble « ${nomImm} » absent de l'onglet Immeubles, ligne ignorée.`); return; }
    if (!num) { plan.alertes.push(`${ligne} : numéro de logement manquant, ligne ignorée.`); return; }
    const loyer = nb(r[c.loyer]), charges = nb(r[c.charges]);
    let log = logExist[imm.id + '|' + num.toLowerCase()];
    if (!log) {
      log = { id: uid(), immeubleId: imm.id, numero: num, type: txt(r[c.type]) || 'Appartement', etage: txt(r[c.etage]) || (r[c.etage] !== '' ? String(r[c.etage]) : ''), loyerRef: loyer, notes: txt(r[c.rem]) };
      plan.logements.push(log); logExist[imm.id + '|' + num.toLowerCase()] = log;
    }
    const occupe = /^o/i.test(txt(r[c.occ])) || !!txt(r[c.nom]);
    if (!occupe) return;
    const nom = txt(r[c.nom]);
    if (!nom) { plan.alertes.push(`${ligne} : logement marqué occupé sans nom de locataire, bail non créé.`); return; }
    if (ACT[log.id]) { plan.alertes.push(`${ligne} : ${nom} — ce logement a déjà un bail en cours, ignoré.`); return; }
    if (!(loyer > 0)) { plan.alertes.push(`${ligne} : ${nom} — loyer manquant, bail non créé.`); return; }
    const jour = Math.min(28, Math.max(1, nb(r[c.jour]) || plan.jourDefaut));
    const debut = dateIso(r[c.entree]) || S.auj;
    const du = nb(r[c.du]);
    const paye = moisIso(r[c.paye]);
    const enPlace = debut < S.auj;
    const P2 = Object.assign({}, S.P, plan.params.terme ? { terme: plan.params.terme } : {});
    let situ;
    if (enPlace) {
      const suivi = M.premierMoisNonEchu(jour, P2, S.auj);
      let depuis = '';
      if (du > 0 && paye) { const e = M.echeanceDuMois(U.moisSuivant(paye), jour, P2); depuis = e <= S.auj ? e : ''; }
      situ = { suiviDepuis: suivi, arriereInitial: r2(du), arriereDepuis: depuis };
    } else situ = { suiviDepuis: debut.slice(0, 7), arriereInitial: 0, arriereDepuis: '' };
    const bid = uid();
    let tel = txt(r[c.tel]); if (!tel && typeof r[c.tel] === 'number') tel = '0' + r[c.tel];
    plan.baux.push({
      bail: Object.assign({ id: bid, logementId: log.id, locataire: nom, telephone: tel, email: txt(r[c.mail]), debut, finPrevue: dateIso(r[c.fin]),
        jourLimite: jour, cautionMontant: nb(r[c.caution]), statut: 'actif', notes: [txt(r[c.rem]), paye ? 'Dernier mois payé à l\'import : ' + moisFr(paye) : ''].filter(Boolean).join(' · ') }, situ),
      loyer: { id: uid(), bailId: bid, dateEffet: '2000-01', loyer, charges, motif: 'Loyer initial' }
    });
  });
  // Dépenses (facultatif)
  const dp = lignesFeuille(wb, 'Dépenses', 4);
  if (dp) {
    const cd = { date: dp.col('date'), imm: dp.col('immeuble'), log: dp.col('logement'), cat: dp.col('catégorie'), lib: dp.col('description'), mt: dp.col('montant'), ch: dp.col('charge') };
    dp.rows.forEach(r => {
      const nomImm = txt(r[cd.imm]); if (!nomImm || /^exemple/i.test(nomImm)) return;
      const imm = parNom[nomImm.toLowerCase()]; const mt = nb(r[cd.mt]);
      if (!imm || !(mt > 0)) return;
      const numL = txt(r[cd.log]) || (typeof r[cd.log] === 'number' ? String(r[cd.log]) : '');
      const log = numL ? logExist[imm.id + '|' + numL.toLowerCase()] : null;
      plan.depenses.push({ id: uid(), date: dateIso(r[cd.date]) || S.auj, immeubleId: imm.id, logementId: log ? log.id : '', categorie: txt(r[cd.cat]) || 'Autre',
        libelle: txt(r[cd.lib]) || txt(r[cd.cat]) || 'Dépense', montant: mt, charge: 'bailleur', devise: 'USD' });
    });
  }
  return plan;
}

function afficherPlan(f, plan) {
  const totDu = plan.baux.reduce((s, x) => s + (+x.bail.arriereInitial || 0), 0);
  $('#apercu', f).innerHTML = `<div class="box" style="margin-top:14px">
    <div class="kv"><span>Nouveaux immeubles</span><b>${plan.immeubles.length}</b></div>
    <div class="kv"><span>Nouveaux logements</span><b>${plan.logements.length}</b></div>
    <div class="kv"><span>Baux (locataires)</span><b>${plan.baux.length}</b></div>
    <div class="kv"><span>Arriérés repris</span><b>${esc(money(totDu))}</b></div>
    <div class="kv"><span>Dépenses</span><b>${plan.depenses.length}</b></div>
    <div class="kv"><span>Réglages du bailleur</span><b>${Object.keys(plan.params).length ? 'oui' : 'non'}</b></div></div>
    ${plan.alertes.length ? `<h4>À vérifier (${plan.alertes.length})</h4><div class="card pad small" style="max-height:200px;overflow:auto">${plan.alertes.map(a => `<div style="padding:3px 0">• ${esc(a)}</div>`).join('')}</div>` : ''}
    <button class="btn full" style="margin-top:16px" id="goImport" ${plan.immeubles.length + plan.logements.length + plan.baux.length + plan.depenses.length ? '' : 'disabled'}>${ic('upload')}Importer</button>`;
  $('#goImport', f).onclick = async () => {
    const bt = $('#goImport', f); bt.disabled = true; bt.textContent = 'Importation…';
    try {
      if (Object.keys(plan.params).length) { const j = await enDirect('parametres', plan.params); S.P = j.parametres; }
      const groupes = [];
      if (plan.immeubles.length) groupes.push(plan.immeubles.map(o => ({ table: 'Immeubles', objet: o })));
      for (let i = 0; i < plan.logements.length; i += 25) groupes.push(plan.logements.slice(i, i + 25).map(o => ({ table: 'Logements', objet: o })));
      for (let i = 0; i < plan.baux.length; i += 10) groupes.push(plan.baux.slice(i, i + 10).flatMap(x => [{ table: 'Baux', objet: x.bail }, { table: 'Loyers', objet: x.loyer }]));
      for (let i = 0; i < plan.depenses.length; i += 25) groupes.push(plan.depenses.slice(i, i + 25).map(o => ({ table: 'Depenses', objet: o })));
      groupes.forEach(ops => S.outbox.push({ g: uid(), ops, libelle: 'Import', t: Date.now() }));
      sauverOutbox(); fusionner(); rendre();
      await envoyer();
      fermer();
      toast(S.outbox.length ? 'Import enregistré sur cet appareil, envoi dès le retour d\'internet.' : 'Import terminé : ' + plan.baux.length + ' locataires.', S.outbox.length ? 'err' : '', 6000);
      changerOnglet('logements');
    } catch (e) { bt.disabled = false; bt.textContent = 'Importer'; }
  };
}

/* ============================== Apparence ============================== */
function ecranTheme() {
  const t = LS.get('theme', 'auto');
  ouvrir('Apparence', `<div class="list">${[['auto', 'Automatique', 'Suit le réglage de l\'appareil'], ['light', 'Clair', 'Fond blanc'], ['dark', 'Sombre', 'Fond noir, reposant le soir']].map(([k, l, s]) =>
    `<button class="item" data-a="t" data-v="${k}"><div class="tx"><b>${l}</b><span>${s}</span></div>${t === k ? ic('check') : ''}</button>`).join('')}</div>`,
  { acts: { t: d => { LS.set('theme', d.v); if (d.v === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = d.v; fermer(); rendre(); } } });
}

/* ============================== Notifications ============================== */
function toast(t, type, duree, action) {
  const el = document.createElement('div'); el.className = 'toast' + (type === 'err' ? ' err' : type === 'ok' ? ' ok' : '');
  if (type === 'err') ressenti('err');
  el.innerHTML = `${type === 'err' ? ic('alert') : type === 'ok' ? ic('check') : ''}<span>${esc(t)}</span>${action ? `<button>${esc(action.libelle)}</button>` : ''}`;
  if (action) el.querySelector('button').onclick = () => { action.fn(); el.remove(); };
  $('#toasts').append(el);
  setTimeout(() => el.remove(), duree || 3600);
}


/* ============================== Vie : retours visuels, vibrations, sons ============================== */
const pref = { vib: () => LS.get('vibrations', true), son: () => LS.get('sons', false), anim: () => !matchMedia('(prefers-reduced-motion: reduce)').matches };
let audio = null;
function bip(type) {
  if (!pref.son()) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const notes = type === 'err' ? [[220, 0, .16]] : type === 'ok' ? [[880, 0, .09], [1320, .09, .14]] : [[660, 0, .05]];
    notes.forEach(([f, t, d]) => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(audio.destination);
      const t0 = audio.currentTime + t;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.start(t0); o.stop(t0 + d + 0.02);
    });
  } catch (e) { /* son indisponible */ }
}
/** Retour sensoriel : 'tap' (appui), 'ok' (réussite), 'err' (erreur). */
function ressenti(type) {
  if (pref.vib() && navigator.vibrate) { try { navigator.vibrate(type === 'err' ? [60, 50, 60] : type === 'ok' ? [18, 40, 18] : 8); } catch (e) { /* rien */ } }
  bip(type);
}
const coche = () => `<div class="coche"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></div>`;
/** Réussite : coche animée au centre de l'écran, vibration, son, message. */
function succes(msg) {
  ressenti('ok');
  if (pref.anim()) {
    const el = document.createElement('div'); el.className = 'succes'; el.innerHTML = coche();
    document.body.append(el); setTimeout(() => el.classList.add('fin'), 650); setTimeout(() => el.remove(), 950);
  }
  toast(msg, 'ok');
}
/** Suppression avec possibilité d'annuler pendant quelques secondes. */
async function supprimer(table, id, quoi) {
  const L = { Paiements: PAY, Depenses: DEP, Recettes: REC, Remises: REM, Factures: FAC }[table] || {};
  const o = L[id]; if (!o) return;
  if (pile.length) await fermer();
  if (!await confirmer('Supprimer ' + quoi + ' ?', 'Il ne sera plus compté. Vous pourrez annuler juste après.', 'Supprimer', true)) return;
  if (o._attente) {
    S.outbox = S.outbox.map(g => ({ ...g, ops: g.ops.filter(op => op.objet.id !== id) })).filter(g => g.ops.length);
    sauverOutbox(); fusionner(); rendre(); ressenti('ok'); toast('Supprimé', 'ok'); return;
  }
  try {
    const j = await enDirect('archiver', { table, id }); majBase(table, j.objet.objet); sauverCache(); fusionner(); rendre(); ressenti('ok');
    toast('Supprimé', 'ok', 7000, { libelle: 'Annuler', fn: async () => {
      try { const k = await enDirect('archiver', { table, id, annuler: false }); majBase(table, k.objet.objet); sauverCache(); fusionner(); rendre(); succes('Restauré'); } catch (e) { /* signalé */ }
    } });
  } catch (e) { /* signalé */ }
}
/** Chiffres qui défilent jusqu'à leur valeur (seulement quand on change d'écran). */
function animerChiffres() {
  if (!pref.anim()) return;
  $$('#vue [data-n]').forEach(el => {
    const v = +el.dataset.n; if (!isFinite(v) || !v) return;
    const fmt = el.dataset.f === 'pct' ? x => Math.round(x) + ' %' : x => money(x);
    const t0 = performance.now(), d = 650;
    const pas = t => { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(v * e); if (k < 1) requestAnimationFrame(pas); else el.textContent = fmt(v); };
    requestAnimationFrame(pas);
  });
  $$('#vue .prog i, #vue .occ i, #vue .bars .b i').forEach(i => { const w = i.style.width; i.style.transition = 'none'; i.style.width = '0'; requestAnimationFrame(() => requestAnimationFrame(() => { i.style.transition = ''; i.style.width = w; })); });
  const v = $('#vue'); v.classList.add('anim'); setTimeout(() => v.classList.remove('anim'), 700);
}
function ecranSensations() {
  ouvrir('Sons et vibrations', `<div class="f">
    <label class="toggle"><input type="checkbox" id="pv" ${pref.vib() ? 'checked' : ''}><div><b>Vibrations</b><span>Courte vibration à la validation ou en cas d'erreur</span></div></label>
    <label class="toggle"><input type="checkbox" id="ps" ${pref.son() ? 'checked' : ''}><div><b>Sons</b><span>Petit son à l'encaissement et en cas d'erreur</span></div></label></div>`,
  { monter: f => { $('#pv', f).onchange = e => { LS.set('vibrations', e.target.checked); ressenti('ok'); }; $('#ps', f).onchange = e => { LS.set('sons', e.target.checked); if (e.target.checked) bip('ok'); }; } });
}

/* ============================== Événements ============================== */
const A = {
  actualiser: () => { HISTO = null; charger(); },
  paiement: d => formPaiement(null, d.bail || ''),
  depense: () => formDepense(),
  bail: () => formBail(),
  immeuble: () => formImmeuble(),
  menuImmeuble: d => menuImmeuble(d.id),
  ficheBail: d => ficheBail(d.id),
  ficheLogement: d => ficheLogement(d.id),
  fichePaiement: d => fichePaiement(d.id),
  ficheDepense: d => ficheDepense(d.id),
  relancer: d => relancer(d.id),
  fermer: () => fermer(),
  reglages: () => formReglages(),
  taux: () => formTaux(),
  profil: () => formProfil(),
  recette: () => formRecette(),
  ficheRecette: d => ficheRecette(d.id),
  ficheFacture: d => ficheFacture(d.id),
  remise: () => formRemise(),
  ficheRemise: d => ficheRemise(d.id),
  ficheCaisse: d => ficheCaisse(d.id),
  export: () => exporterAnnee(),
  sens: () => ecranSensations(),
  pin: async () => {
    if (LS.get('pin', '')) { if (await confirmer('Désactiver le code secret ?', 'L\'application s\'ouvrira sans code sur cet appareil.', 'Désactiver', true)) { LS.del('pin'); rendre(); toast('Code secret désactivé'); } return; }
    if (await verrouiller('definir')) { rendre(); toast('Code secret activé sur cet appareil'); }
  },
  dev: (d, el) => {
    const z = el.closest('.dev'), f = el.closest('form'), k = z.dataset.k === 'cautionMontant' ? DEV_CAU : DEV;
    f[k.d].value = d.v; $$('[data-a=dev]', z).forEach(x => x.setAttribute('aria-pressed', x === el));
    z.querySelector('.zU').hidden = d.v === 'CDF'; z.querySelector('.zC').hidden = d.v !== 'CDF'; majConversion(z);
  },
  acces: () => ecranAcces(),
  import: () => ecranImport(),
  theme: () => ecranTheme(),
  sous: d => { S.sous = d.v || ''; S.recherche = ''; if (d.v === 'historique') HISTO = null; rendre(); window.scrollTo(0, 0); },
  mode: d => { S.mode = d.v; rendre(); },
  periode: d => { S.per = S.mode === 'mois' ? U.decalerMois(S.per, +d.v) : U.decalerMois(S.per, 12 * d.v); rendre(); },
  filtreImm: d => { S.filtreImm = d.v; rendre(); },
  installer: async () => { if (!S.defer) return; S.defer.prompt(); const r = await S.defer.userChoice; S.defer = null; if (r.outcome === 'accepted') toast('Application installée'); rendre(); },
  maj: async () => {
    if (!('serviceWorker' in navigator)) return location.reload();
    toast('Recherche d\'une mise à jour…');
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) { await reg.update(); if (reg.waiting) { reg.waiting.postMessage('activer'); return; } }
    } catch (e) { /* hors connexion */ }
    setTimeout(() => location.reload(), 1200);
  },
  refusInstall: () => { LS.set('installRefus', true); rendre(); },
  deconnexion: async () => { if (await confirmer('Se déconnecter ?', 'Cet appareil devra rouvrir un lien de connexion pour accéder aux données.' + (S.outbox.length ? ' Attention : ' + S.outbox.length + ' modification(s) pas encore envoyée(s) seront perdues.' : ''), 'Se déconnecter', true)) deconnecter(); }
};

document.addEventListener('click', e => {
  const onglet = e.target.closest('[data-onglet]');
  if (onglet && !e.target.closest('[data-a]')) { changerOnglet(onglet.dataset.onglet); return; }
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const nom = el.dataset.a;
  const feuille = el.closest('.feuille');
  const ent = feuille && feuille._ent;
  const fn = (ent && ent.acts[nom]) || A[nom];
  if (!fn) return;
  if (el.tagName === 'A') return;
  e.preventDefault(); e.stopPropagation();
  fn(el.dataset, el, e);
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-a]')) { e.preventDefault(); e.target.click(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'recherche') { S.recherche = e.target.value; rendre(); }
  const z = e.target.closest && e.target.closest('.dev'); if (z) majConversion(z);
});
document.addEventListener('change', e => { if (e.target.matches && e.target.matches('input[data-photo]')) envoyerPhoto(e.target); });

function apresRendu() { dessinerGraphique(); }
let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(dessinerGraphique, 150); });

/* Tirer vers le bas pour actualiser */
let y0 = null;
window.addEventListener('touchstart', e => { y0 = window.scrollY === 0 && !pile.length ? e.touches[0].clientY : null; }, { passive: true });
window.addEventListener('touchmove', e => {
  if (y0 == null) return; const dy = e.touches[0].clientY - y0; const p = $('#ptr'); if (!p) return;
  p.style.height = Math.max(0, Math.min(60, dy / 2)) + 'px'; p.textContent = dy > 120 ? 'Relâchez pour actualiser' : 'Tirez pour actualiser';
}, { passive: true });
window.addEventListener('touchend', e => {
  const p = $('#ptr'); if (y0 == null || !p) return;
  const h = parseFloat(p.style.height) || 0; p.style.height = '0';
  if (h >= 59) charger();
  y0 = null;
});

window.addEventListener('online', () => { S.enLigne = true; majSync(); envoyer(); if (Date.now() - S.derniereSync > 60000) charger(true); });
window.addEventListener('offline', () => { S.enLigne = false; majSync(); rendre(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.cle && Date.now() - S.derniereSync > 60000) charger(true); });
setInterval(() => { if (S.outbox.length && navigator.onLine) envoyer(); }, 30000);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.defer = e; if (S.data) rendre(); });

/* Mises à jour de l'application */
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => {
    if (reg.waiting && navigator.serviceWorker.controller) toast('Nouvelle version disponible', '', 20000, { libelle: 'Mettre à jour', fn: () => reg.waiting.postMessage('activer') });
    reg.addEventListener('updatefound', () => {
      const nv = reg.installing;
      nv.addEventListener('statechange', () => {
        if (nv.state === 'installed' && navigator.serviceWorker.controller) toast('Nouvelle version disponible', '', 20000, { libelle: 'Mettre à jour', fn: () => nv.postMessage('activer') });
      });
    });
  }).catch(() => { /* sans service worker, l'application fonctionne en ligne */ });
  let recharge = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!recharge) { recharge = true; location.reload(); } });
}

/* ============================== Démarrage ============================== */
function demarrer() {
  const l = lireLienConnexion(location.hash);
  if (l) { seConnecter(l); history.replaceState(null, '', location.pathname + location.search); }
  S.cle = LS.get('cle', '');
  S.serveur = (window.BH_CONFIG && window.BH_CONFIG.serveur) || LS.get('serveur', '');
  if (!S.cle) return ecranConnexion();
  if (LS.get('pin', '') && !demarrer.deverrouille) { verrouiller('ouvrir').then(ok => { if (ok) { demarrer.deverrouille = true; demarrer(); } }); return; }
  S.outbox = LS.get('outbox', []);
  const cache = LS.get('cache', null);
  coquille();
  if (cache && cache.base) {
    S.moi = cache.moi; S.P = cache.P || {}; S.base = cache.base; S.sheetUrl = cache.sheetUrl || ''; S.derniereSync = cache.t || 0;
    S.equipe = cache.equipe || []; S.tauxHist = cache.tauxHist || [];
    TABLES.forEach(t => { if (!S.base[t]) S.base[t] = []; });
    S.per = auj().slice(0, 7);
    fusionner(); rendre();
  } else {
    $('#vue').innerHTML = '<div class="sk" style="height:150px"></div><div class="kpis"><div class="sk" style="height:70px"></div><div class="sk" style="height:70px"></div><div class="sk" style="height:70px"></div></div><div class="sk" style="height:220px;margin-top:22px"></div>';
  }
  majSync();
  charger(!!cache).then(() => { if (!S.per && S.data) { S.per = S.auj.slice(0, 7); rendre(); } if (!S.data && !S.cle) return; });
}

demarrer();
})();
