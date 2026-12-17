/**
 * BALIBUNO HOUSES — moteur de calcul des loyers
 * Ce fichier est identique côté serveur (Moteur.gs) et côté application (moteur.js).
 *
 * Règles :
 * - Terme échu (usage RDC, par défaut) : le loyer du mois M est dû le jour J du mois M+1.
 *   Terme à échoir : le loyer du mois M est dû le jour J du mois M.
 * - Le loyer d'un mois est celui en vigueur ce mois-là (historique des loyers, date d'effet).
 * - Un paiement affecté à un mois règle d'abord ce mois ; tout le reste règle les dettes
 *   les plus anciennes d'abord (régularisation automatique des arriérés), puis les mois futurs (avance).
 * - Les frais mis à la charge du locataire s'ajoutent à sa dette à leur date.
 * - À la sortie, le dernier mois occupé devient exigible le jour du départ.
 */
var Moteur = (function () {
  'use strict';

  var NOMS_MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre',
    'octobre', 'novembre', 'décembre'];

  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function r2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
  function moisSuivant(m) {
    var y = +m.slice(0, 4), x = +m.slice(5, 7) + 1;
    if (x > 12) { x = 1; y++; }
    return y + '-' + p2(x);
  }
  function decalerMois(m, n) {
    var y = +m.slice(0, 4), x = +m.slice(5, 7) + n;
    while (x > 12) { x -= 12; y++; }
    while (x < 1) { x += 12; y--; }
    return y + '-' + p2(x);
  }
  function ajouterJours(s, n) {
    var d = new Date(s + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function ecartJours(a, b) {
    return Math.round((Date.parse(a + 'T12:00:00Z') - Date.parse(b + 'T12:00:00Z')) / 864e5);
  }
  function nomMois(m) { return NOMS_MOIS[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4); }
  function dateFr(s) { return s ? String(s).slice(0, 10).split('-').reverse().join('/') : ''; }
  function actif(x) { return x && !x.annule && !x.archive; }

  /** Loyer + charges en vigueur pour le mois m (historique trié par date d'effet). */
  function tarifDuMois(historique, m) {
    var t = null;
    for (var i = 0; i < historique.length; i++) {
      if (historique[i].dateEffet <= m) t = historique[i]; else break;
    }
    return t || historique[0] || { loyer: 0, charges: 0 };
  }

  /**
   * Calcule la situation d'un bail.
   * d = { loyers: [...], paiements: [...], depenses: [...] } (toutes les lignes, filtrées ici)
   * P = paramètres { terme, joursAvant, delaiGrace }
   * auj = 'aaaa-mm-jj'
   */
  function calculerBail(b, d, P, auj) {
    var echu = (P.terme || 'echu') === 'echu';
    var jour = Math.min(28, Math.max(1, Number(b.jourLimite) || 5));
    var fin = b.statut === 'termine' && b.dateSortie ? b.dateSortie : '';
    var horizon = ajouterJours(auj, 62);

    var hist = (d.loyers || []).filter(function (l) { return l.bailId === b.id && actif(l); })
      .map(function (l) { return { dateEffet: String(l.dateEffet).slice(0, 7), loyer: Number(l.loyer) || 0, charges: Number(l.charges) || 0 }; })
      .sort(function (a, c) { return a.dateEffet < c.dateEffet ? -1 : a.dateEffet > c.dateEffet ? 1 : 0; });

    var items = [];
    var depart = b.suiviDepuis ? String(b.suiviDepuis).slice(0, 7) : (b.debut ? String(b.debut).slice(0, 7) : '');

    if (depart && Number(b.arriereInitial) > 0) {
      var dIni = b.arriereDepuis && /^\d{4}-\d{2}-\d{2}$/.test(b.arriereDepuis) ? b.arriereDepuis : depart + '-01';
      items.push({ cle: 'initial', type: 'initial', mois: dIni.slice(0, 7), ech: dIni,
        libelle: 'Arriérés antérieurs', montant: r2(b.arriereInitial) });
    }

    if (depart && hist.length) {
      var m = depart;
      for (var i = 0; i < 1200; i++) {
        if (fin && m > fin.slice(0, 7)) break;
        var ech;
        if (echu) {
          ech = moisSuivant(m) + '-' + p2(jour);
          if (fin && ech > fin) ech = fin;
        } else {
          ech = m + '-' + p2(jour);
          if (b.debut && m === String(b.debut).slice(0, 7) && b.debut > ech) ech = b.debut;
          if (fin && ech > fin) break;
        }
        if (ech > horizon) break;
        var t = tarifDuMois(hist, m);
        var montant = r2(t.loyer + t.charges);
        if (montant > 0) {
          items.push({ cle: m, type: 'loyer', mois: m, ech: ech, libelle: 'Loyer ' + nomMois(m), montant: montant,
            loyer: t.loyer, charges: t.charges });
        }
        m = moisSuivant(m);
      }
    }

    // Factures au locataire (eau, électricité, réparation, autre…). Les avoirs sont des crédits, traités plus bas.
    (d.factures || []).forEach(function (f) {
      if (f.bailId !== b.id || !actif(f) || f.type === 'avoir' || !(Number(f.montant) > 0) || !f.date) return;
      var lib = f.nature ? f.nature + (f.libelle ? ' · ' + f.libelle : '') : (f.libelle || 'Facture');
      items.push({ cle: 'facture:' + f.id, type: 'facture', mois: String(f.date).slice(0, 7), ech: String(f.date).slice(0, 10),
        libelle: lib, montant: r2(f.montant), factureId: f.id });
    });
    // Ancien format : dépenses mises à la charge du locataire.
    (d.depenses || []).forEach(function (x) {
      if (x.bailId === b.id && x.charge === 'locataire' && actif(x) && Number(x.montant) > 0 && x.date) {
        items.push({ cle: 'frais:' + x.id, type: 'frais', mois: String(x.date).slice(0, 7), ech: String(x.date).slice(0, 10),
          libelle: x.libelle || x.categorie || 'Frais', montant: r2(x.montant), depenseId: x.id });
      }
    });

    items.sort(function (a, c) {
      if (a.ech !== c.ech) return a.ech < c.ech ? -1 : 1;
      if (a.type === 'initial') return -1;
      if (c.type === 'initial') return 1;
      return 0;
    });
    items.forEach(function (it) { it.paye = 0; it.reste = it.montant; });

    var pays = (d.paiements || []).filter(function (p) { return p.bailId === b.id && actif(p); })
      .sort(function (a, c) { return a.date < c.date ? -1 : a.date > c.date ? 1 : 0; });
    var totalPaye = 0, pot = 0;
    var parCle = {};
    items.forEach(function (it) { parCle[it.cle] = it; });

    // 1) paiements affectés à un mois précis
    pays.forEach(function (p) {
      var mt = r2(p.montant);
      totalPaye = r2(totalPaye + mt);
      var aff = String(p.affectation || 'auto');
      var cible = aff !== 'auto' ? parCle[aff.indexOf('facture:') === 0 ? aff : aff.slice(0, 7)] : null;
      if (cible) {
        var a = Math.min(mt, cible.reste);
        cible.paye = r2(cible.paye + a); cible.reste = r2(cible.reste - a);
        mt = r2(mt - a);
      }
      pot = r2(pot + mt);
    });
    // Les avoirs réduisent la dette comme un paiement, sans être de l'argent encaissé.
    var totalAvoirs = 0;
    (d.factures || []).forEach(function (f) {
      if (f.bailId === b.id && actif(f) && f.type === 'avoir' && Number(f.montant) > 0) { totalAvoirs = r2(totalAvoirs + Number(f.montant)); }
    });
    pot = r2(pot + totalAvoirs);
    // 2) le reste règle les dettes les plus anciennes
    items.forEach(function (it) {
      if (pot <= 0) return;
      var a = Math.min(pot, it.reste);
      it.paye = r2(it.paye + a); it.reste = r2(it.reste - a); pot = r2(pot - a);
    });

    var echus = items.filter(function (it) { return it.ech <= auj; });
    var totalDu = r2(echus.reduce(function (s, it) { return s + it.montant; }, 0));
    var arrieres = r2(echus.reduce(function (s, it) { return s + it.reste; }, 0));
    var grace = Number(P.delaiGrace) || 0, avant = Number(P.joursAvant) || 0;
    var impayes = echus.filter(function (it) { return it.reste > 0; });
    var enRetard = impayes.filter(function (it) { return ecartJours(auj, it.ech) > grace; });
    var retardJours = enRetard.length ? ecartJours(auj, enRetard[0].ech) : 0;
    var anciennete = { a30: 0, a60: 0, plus: 0 };
    impayes.forEach(function (it) {
      var j = ecartJours(auj, it.ech);
      if (j <= 30) anciennete.a30 = r2(anciennete.a30 + it.reste);
      else if (j <= 60) anciennete.a60 = r2(anciennete.a60 + it.reste);
      else anciennete.plus = r2(anciennete.plus + it.reste);
    });
    var futur = null;
    if (!fin) {
      for (var k = 0; k < items.length; k++) {
        if (items[k].ech > auj && items[k].reste > 0) { futur = items[k]; break; }
      }
    }
    var prochaine = futur ? { ech: futur.ech, montant: futur.reste, jours: ecartJours(futur.ech, auj),
      libelle: futur.libelle, mois: futur.mois } : null;
    var avance = r2(Math.max(0, totalPaye + totalAvoirs - totalDu));
    var tarif = hist.length ? tarifDuMois(hist, auj.slice(0, 7)) : { loyer: 0, charges: 0 };

    var etat;
    if (b.statut === 'termine') etat = arrieres > 0 ? 'solde' : 'clos';
    else if (retardJours > 0) etat = 'retard';
    else if (arrieres > 0) etat = 'du';
    else if (prochaine && prochaine.jours <= avant) etat = 'bientot';
    else etat = 'ajour';

    return { items: items, totalDu: totalDu, totalPaye: totalPaye, totalAvoirs: totalAvoirs, arrieres: arrieres, retardJours: retardJours,
      prochaine: prochaine, avance: avance, etat: etat, anciennete: anciennete,
      loyerActuel: tarif.loyer, chargesActuelles: tarif.charges, mensuel: r2(tarif.loyer + tarif.charges) };
  }

  /** Date d'échéance du loyer du mois m. */
  function echeanceDuMois(m, jour, P) {
    jour = Math.min(28, Math.max(1, Number(jour) || 5));
    return ((P.terme || 'echu') === 'echu' ? moisSuivant(m) : m) + '-' + p2(jour);
  }

  /**
   * Pour un locataire déjà en place : premier mois dont le loyer n'est pas encore échu à la date auj.
   * Les sommes dues avant ce mois sont saisies en « arriérés antérieurs ».
   */
  function premierMoisNonEchu(jour, P, auj) {
    var m = decalerMois(auj.slice(0, 7), -2);
    for (var i = 0; i < 6; i++) { if (echeanceDuMois(m, jour, P) > auj) return m; m = moisSuivant(m); }
    return auj.slice(0, 7);
  }

  /**
   * Caisse d'une personne (gérant) : ce qu'elle a encaissé, payé en dépenses, remis au propriétaire, et ce qu'elle détient.
   * Les paiements par banque et l'imputation de caution ne passent pas par sa caisse.
   */
  function caisse(data, personneId) {
    var c = { encaisse: 0, depenses: 0, remis: 0, solde: 0, mouvements: [] };
    (data.paiements || []).forEach(function (p) {
      if (!actif(p) || p.encaissePar !== personneId || p.mode === 'Banque' || p.mode === 'Caution') return;
      c.encaisse = r2(c.encaisse + (Number(p.montant) || 0)); c.mouvements.push({ type: 'paiement', date: p.date, montant: Number(p.montant) || 0, ref: p });
    });
    (data.recettes || []).forEach(function (x) {
      if (!actif(x) || x.encaissePar !== personneId) return;
      c.encaisse = r2(c.encaisse + (Number(x.montant) || 0)); c.mouvements.push({ type: 'recette', date: x.date, montant: Number(x.montant) || 0, ref: x });
    });
    (data.depenses || []).forEach(function (x) {
      if (!actif(x) || x.payePar !== personneId) return;
      c.depenses = r2(c.depenses + (Number(x.montant) || 0)); c.mouvements.push({ type: 'depense', date: x.date, montant: -(Number(x.montant) || 0), ref: x });
    });
    (data.remises || []).forEach(function (x) {
      if (!actif(x) || x.gerantId !== personneId) return;
      c.remis = r2(c.remis + (Number(x.montant) || 0)); c.mouvements.push({ type: 'remise', date: x.date, montant: -(Number(x.montant) || 0), ref: x });
    });
    c.solde = r2(c.encaisse - c.depenses - c.remis);
    c.mouvements.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    return c;
  }

  /** Calcule tous les baux. Renvoie { bailId: calcul }. */
  function calculerTout(data, P, auj) {
    var res = {};
    (data.baux || []).forEach(function (b) { if (!b.archive) res[b.id] = calculerBail(b, data, P, auj); });
    return res;
  }

  /**
   * Indicateurs d'une période ('aaaa-mm' ou 'aaaa'), éventuellement pour un immeuble.
   * attendu/recouvre : loyers dont l'échéance tombe dans la période.
   * encaisse : paiements reçus dans la période (hors imputation de caution).
   * depenses : dépenses à la charge du bailleur dans la période.
   */
  function indicateurs(data, calc, periode, immeubleId) {
    var logImm = {};
    (data.logements || []).forEach(function (l) { logImm[l.id] = l.immeubleId; });
    var bailImm = {};
    (data.baux || []).forEach(function (b) { bailImm[b.id] = logImm[b.logementId]; });
    var ok = function (bid) { return !immeubleId || bailImm[bid] === immeubleId; };
    var dans = function (s) { return String(s || '').indexOf(periode) === 0; };
    var r = { attendu: 0, recouvre: 0, encaisse: 0, depenses: 0, refacture: 0, recettes: 0, factures: 0, arrieres: 0, cautions: 0,
      logements: 0, occupes: 0, a30: 0, a60: 0, plus: 0 };
    (data.baux || []).forEach(function (b) {
      var c = calc[b.id];
      if (!c || !ok(b.id)) return;
      c.items.forEach(function (it) {
        if (it.type === 'loyer' && dans(it.ech)) { r.attendu += it.montant; r.recouvre += it.paye; }
        if (it.type === 'facture' && dans(it.ech)) r.factures += it.montant;
      });
      r.arrieres += c.arrieres;
      r.a30 += c.anciennete.a30; r.a60 += c.anciennete.a60; r.plus += c.anciennete.plus;
      if (b.statut !== 'termine') r.cautions += Number(b.cautionMontant) || 0;
    });
    (data.paiements || []).forEach(function (p) {
      if (actif(p) && ok(p.bailId) && p.mode !== 'Caution' && dans(p.date)) r.encaisse += Number(p.montant) || 0;
    });
    (data.depenses || []).forEach(function (x) {
      if (!actif(x) || !dans(x.date)) return;
      if (immeubleId && x.immeubleId !== immeubleId) return;
      if (x.charge === 'locataire') r.refacture += Number(x.montant) || 0;
      else r.depenses += Number(x.montant) || 0;
    });
    (data.recettes || []).forEach(function (x) {
      if (!actif(x) || !dans(x.date)) return;
      if (immeubleId && x.immeubleId !== immeubleId) return;
      r.recettes += Number(x.montant) || 0;
    });
    var occ = {};
    (data.baux || []).forEach(function (b) { if (!b.archive && b.statut !== 'termine') occ[b.logementId] = true; });
    (data.logements || []).forEach(function (l) {
      if (l.archive || (immeubleId && l.immeubleId !== immeubleId)) return;
      r.logements++;
      if (occ[l.id]) r.occupes++;
    });
    Object.keys(r).forEach(function (k) { r[k] = r2(r[k]); });
    r.net = r2(r.encaisse + r.recettes - r.depenses);
    r.taux = r.attendu ? r.recouvre / r.attendu : null;
    return r;
  }

  return { calculerBail: calculerBail, calculerTout: calculerTout, indicateurs: indicateurs,
    echeanceDuMois: echeanceDuMois, premierMoisNonEchu: premierMoisNonEchu, caisse: caisse,
    utils: { p2: p2, r2: r2, moisSuivant: moisSuivant, decalerMois: decalerMois, ajouterJours: ajouterJours,
      ecartJours: ecartJours, nomMois: nomMois, dateFr: dateFr, NOMS_MOIS: NOMS_MOIS } };
})();

if (typeof module !== 'undefined') module.exports = Moteur;
