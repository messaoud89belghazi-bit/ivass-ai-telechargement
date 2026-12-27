/**
 * 🗂 « Mes travaux » (3.77) : cœur commun PC + téléphone, sans dépendance.
 * Un seul format pour tout ce qui tourne longtemps (films, projets orchestrés, vidéos, musiques, voix, recherches,
 * Centre IA, compilations, demandes du téléphone) : même libellé d'état, même barre, même tri, même résumé.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.IvassTravaux = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /** Les familles de travaux : icône, nom, vue où les retrouver en détail. */
  const SOURCES = {
    cerveau: { icone: '🧠', nom: 'Projet orchestré', vue: 'projet' },
    projet: { icone: '🎬', nom: 'Film', vue: 'projet' },
    video: { icone: '🎥', nom: 'Vidéo IA', vue: 'studio' },
    crea: { icone: '🎨', nom: 'Création audio', vue: 'studio' },
    musique: { icone: '🎵', nom: 'Musique', vue: 'musique' },
    audio: { icone: '🔊', nom: 'Voix et livre audio', vue: 'studio' },
    recherche: { icone: '🔎', nom: 'Recherche autonome', vue: 'research' },
    centre: { icone: '🧭', nom: 'Centre IA', vue: 'centre' },
    compilation: { icone: '🧰', nom: 'Compilation', vue: 'dev' },
    telephone: { icone: '📱', nom: 'Demande du téléphone', vue: null },
  };
  /** Un seul vocabulaire d'état partout (écran, téléphone, rapports). */
  const ETATS = {
    attente: { nom: 'En attente', icone: '🕓', actif: true },
    'en-cours': { nom: 'En cours', icone: '⏳', actif: true },
    arrete: { nom: 'Arrêté', icone: '⏸', actif: false },
    termine: { nom: 'Terminé', icone: '✅', actif: false },
    partiel: { nom: 'Terminé en partie', icone: '⚠', actif: false },
    erreur: { nom: 'Erreur', icone: '⚠', actif: false },
  };
  /** Les états propres à chaque module, ramenés au vocabulaire commun. */
  const ALIAS = { nouveau: 'attente', pret: 'attente', 'a-faire': 'attente', queued: 'attente', running: 'en-cours', encours: 'en-cours', fini: 'termine', fait: 'termine', done: 'termine', livre: 'termine', ok: 'termine', echec: 'erreur', error: 'erreur', annule: 'arrete', stoppe: 'arrete', aborted: 'arrete' };
  const etatCommun = (e) => { const x = String(e || '').toLowerCase(); return ETATS[x] ? x : ALIAS[x] || 'en-cours'; };
  const MAX_HISTORIQUE = 60;

  const propre = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  const borne = (p) => (p == null || p === '' || !Number.isFinite(Number(p)) ? null : Math.max(0, Math.min(100, Math.round(Number(p)))));

  /** Un travail au format commun (tout ce qui vient d'un module est nettoyé ici). */
  function normaliser(t = {}) {
    const source = SOURCES[t.source] ? t.source : 'centre';
    const etat = etatCommun(t.etat);
    return {
      cle: `${source}:${propre(t.id, 120)}`, source, id: propre(t.id, 120),
      titre: propre(t.titre, 140) || SOURCES[source].nom,
      etat, actif: ETATS[etat].actif, pct: etat === 'termine' ? 100 : borne(t.pct),
      detail: propre(t.detail, 220), debut: Number(t.debut) || Date.now(), maj: Number(t.maj) || Number(t.debut) || Date.now(),
      vue: t.vue === undefined ? SOURCES[source].vue : t.vue, peutArreter: !!t.peutArreter && ETATS[etat].actif,
      peutReprendre: !!t.peutReprendre && !ETATS[etat].actif && etat !== 'termine', dossier: !!t.dossier,
    };
  }
  /** En cours d'abord (les plus récents), puis le reste du plus récent au plus ancien. */
  function trier(liste) {
    return liste.slice().sort((a, b) => (b.actif - a.actif) || (b.maj - a.maj));
  }
  /** Fusionne plusieurs listes : une seule ligne par travail (la plus récente gagne). */
  function fusionner(...listes) {
    const m = new Map();
    for (const l of listes) for (const x of l || []) { const t = x.cle ? x : normaliser(x); const d = m.get(t.cle); if (!d || t.maj >= d.maj) m.set(t.cle, t); }
    return trier([...m.values()]);
  }
  function resume(liste) {
    const r = { total: liste.length, actifs: 0, erreurs: 0, termines: 0, parSource: {} };
    for (const t of liste) {
      if (t.actif) r.actifs++; if (t.etat === 'erreur') r.erreurs++; if (t.etat === 'termine') r.termines++;
      r.parSource[t.source] = (r.parSource[t.source] || 0) + 1;
    }
    return r;
  }
  function filtrer(liste, f = {}) {
    const q = propre(f.texte, 80).toLowerCase();
    return liste.filter((t) => (!f.source || t.source === f.source) && (!f.etat || (f.etat === 'actifs' ? t.actif : f.etat === 'finis' ? !t.actif : t.etat === f.etat)) && (!q || (t.titre + ' ' + t.detail).toLowerCase().includes(q)));
  }
  /** « il y a 3 min », « 1 h 05 » : mêmes durées partout. */
  function duree(ms) {
    const s = Math.max(0, Math.round(Number(ms) / 1000) || 0);
    if (s < 60) return `${s} s`;
    if (s < 3600) return `${Math.round(s / 60)} min`;
    return `${Math.floor(s / 3600)} h ${String(Math.round((s % 3600) / 60)).padStart(2, '0')}`;
  }
  const libelleEtat = (e) => { const x = ETATS[etatCommun(e)]; return `${x.icone} ${x.nom}`; };

  /**
   * Registre des travaux d'un processus (le PC) : debut / progres / fin, historique borné.
   * horloge injectable pour les tests ; rien n'est écrit sur le disque ici (le PC sauve `historique()`).
   */
  class Registre {
    constructor(o = {}) { this.actifs = new Map(); this.hist = (o.historique || []).map(normaliser).slice(0, MAX_HISTORIQUE); this.now = o.now || (() => Date.now()); this.surChange = o.surChange || (() => {}); }
    debut(source, id, o = {}) {
      const t = { source, id: String(id), titre: o.titre, etat: 'en-cours', debut: this.now(), maj: this.now(), peutArreter: !!o.arreter, vue: o.vue, pct: null, detail: o.detail || '' };
      this.actifs.set(`${source}:${t.id}`, { t, arreter: o.arreter || null });
      this.surChange();
      return { progres: (detail, pct) => this.progres(source, id, detail, pct), fin: (err, etat) => this.fin(source, id, err, etat) };
    }
    progres(source, id, detail, pct) {
      const a = this.actifs.get(`${source}:${id}`); if (!a) return false;
      if (detail != null && String(detail).trim()) { a.t.detail = detail; a.t.etat = /^(🕓|⏸) File de la carte graphique/u.test(detail) ? 'attente' : 'en-cours'; } // 3.94
      if (pct != null && Number.isFinite(Number(pct))) a.t.pct = Number(pct);
      a.t.maj = this.now();
      return true;
    }
    fin(source, id, err, etat) {
      const k = `${source}:${id}`, a = this.actifs.get(k); if (!a) return null;
      this.actifs.delete(k);
      const arret = err && (err.code === 'ABORT' || /arr[êe]t|abort/i.test(String(err.message || err)));
      const t = normaliser({ ...a.t, etat: etat || (err ? (arret ? 'arrete' : 'erreur') : 'termine'), detail: err && !arret ? '⚠ ' + String(err.message || err) : a.t.detail, maj: this.now(), peutArreter: false });
      this.hist = [t, ...this.hist.filter((x) => x.cle !== t.cle)].slice(0, MAX_HISTORIQUE);
      this.surChange();
      return t;
    }
    arreter(source, id) { const a = this.actifs.get(`${source}:${id}`); if (!a || !a.arreter) return false; a.arreter(); return true; }
    liste() { return [...this.actifs.values()].map((a) => normaliser(a.t)); }
    historique() { return this.hist.slice(); }
    oublier() { this.hist = []; this.surChange(); }
  }

  return { SOURCES, ETATS, ALIAS, MAX_HISTORIQUE, etatCommun, normaliser, trier, fusionner, resume, filtrer, duree, libelleEtat, Registre };
});
