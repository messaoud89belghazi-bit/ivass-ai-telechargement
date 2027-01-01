/* Ivass AI Mobile — compte Ivass et images calculées par le serveur Ivass (4.3.27).
   Le serveur décide de tout. Les fonctions ouvertes sont signées par le fondateur, et vérifiées ici. Jeton gardé chiffré par le téléphone.
   Développé par Messaoud BELGHAZI. */
(function (racine, usine) { if (typeof module === 'object' && module.exports) module.exports = usine(); else racine.IvassCompte = usine(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const un64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), E = (m, code) => Object.assign(new Error(m), { code });
  const adresse = (u) => { const x = String(u || '').replace(/\/+$/, ''); return /^https:\/\/[a-z0-9.-]+$/i.test(x) || /^http:\/\/127\.0\.0\.1:\d{2,5}$/.test(x) ? x : ''; };
  /** Fonctions ouvertes : signature, dates et décision claire. Au moindre doute, tout reste fermé. */
  function lireFonctions(env, cles, nacl, maintenant = Date.now(), revisionMin = 0) {
    try {
      if (!env || env.format !== 1 || typeof env.charge !== 'string' || env.charge.length > 400000) return null; const k = (cles || []).find((c) => c && c.id === env.cle); if (!k) return null; const der = un64(k.publique); if (der.length !== 44) return null;
      if (!nacl.sign.detached.verify(new TextEncoder().encode('ivass-drapeaux:1\n' + env.charge), un64(env.signature), der.subarray(12))) return null; const c = JSON.parse(new TextDecoder().decode(un64(env.charge)));
      if (c.schema !== 1 || !Number.isSafeInteger(c.revision) || c.revision < Math.max(1, revisionMin) || !(c.expireLe > maintenant) || !Array.isArray(c.drapeaux)) return null; const vide = (x) => x === undefined || x === null;
      return { revision: c.revision, ouvertes: c.drapeaux.filter((d) => d && d.enabled === true && d.killSwitch !== true && vide(d.minClientVersion) && (vide(d.audience) || d.audience === 'tous') && (vide(d.rollout) || d.rollout >= 100) && vide(d.requires)).map((d) => d.key) };
    } catch (_) { return null; }
  }
  /** o = { serveur, cles, nacl, http, lire(), garder(obj|null), appareil } */
  class Client {
    constructor(o) { this.o = o; this.e = o.lire() || {}; if (!/^[0-9a-f]{32}$/.test(this.e.id || '')) { this.e.id = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join(''); this.sauver(); } }
    sauver() { this.o.garder(this.e); }
    get connecte() { return !!this.e.jeton; }
    async appel(methode, chemin, corps, { binaire = false, delai = 30000 } = {}) {
      const base = adresse(this.o.serveur); if (!base) throw E('Serveur Ivass non réglé.', 'RESEAU'); let r; try { r = await this.o.http({ url: base + chemin, method: methode, headers: { ...(corps ? { 'content-type': 'application/json' } : {}), ...(this.e.jeton ? { authorization: 'Bearer ' + this.e.jeton } : {}) }, body: corps ? JSON.stringify(corps) : undefined, binary: binaire, timeout: delai }); } catch (_) { throw E('Le serveur Ivass ne répond pas. Vérifiez votre connexion, ou réessayez plus tard.', 'RESEAU'); }
      if (binaire && r.ok) return r.body; let d = {}; try { d = JSON.parse(r.body || '{}'); } catch (_) { throw E('Le serveur Ivass ne répond pas correctement pour le moment.', 'RESEAU'); } if (r.status === 401 && this.e.jeton) { this.e = { id: this.e.id }; this.sauver(); throw E('Votre session est terminée : reconnectez-vous.', 'SESSION'); } if (!r.ok) throw E(d.erreur || 'Erreur du serveur (' + r.status + ').', d.code || 'SERVEUR'); return d;
    }
    sante() { return this.appel('GET', '/api/v1/sante', null, { delai: 8000 }); }
    declare() { return { appareil: this.o.appareil, type: 'telephone', idAppareil: this.e.id, client: 'Ivass AI sur téléphone' }; }
    session(d) { if (!d || !/^[\x21-\x7e]{20,400}$/.test(d.jeton || '')) throw E('Réponse du serveur incomplète.'); this.e = { id: this.e.id, jeton: d.jeton, email: String((d.compte || {}).email || '').slice(0, 254), revision: this.e.revision || 0 }; this.sauver(); return { ok: true }; }
    inscrire(email, motDePasse, invitation) { return this.appel('POST', '/api/v1/inscription', { email, motDePasse, ...(invitation ? { invitation } : {}) }); }
    async verifier(email, code) { return this.session(await this.appel('POST', '/api/v1/verifier-email', { email, code, ...this.declare() })); }
    renvoyer(email) { return this.appel('POST', '/api/v1/renvoyer-code', { email }); }
    /** → { ok } ou l'étape demandée par le serveur : deuxFacteurs, remplacer, suspendu, verification */
    async connecter(email, motDePasse, plus = {}) { const d = await this.appel('POST', '/api/v1/connexion', { email, motDePasse, ...plus, ...this.declare() }); return d.jeton ? this.session(d) : d; }
    async deconnecter() { try { await this.appel('POST', '/api/v1/deconnexion', {}); } catch (_) { /* hors ligne : oublié quand même */ } this.e = { id: this.e.id }; this.sauver(); }
    async fonctions() { const env = await this.appel('GET', '/plateforme/v1/fonctions').catch((e) => { if (e.code === 'RESEAU') throw e; return null; }), f = lireFonctions(env, this.o.cles, this.o.nacl, Date.now(), this.e.revision || 0); if (f && f.revision !== this.e.revision) { this.e.revision = f.revision; this.sauver(); } return f ? f.ouvertes : []; }
    demander(consigne, cle) { return this.appel('POST', '/plateforme/v1/travaux', { espace: 'image', consigne, cle }); }
    async travaux() { return ((await this.appel('GET', '/plateforme/v1/travaux')).travaux || []).filter((x) => x.espace === 'image').slice(0, 20); }
    annuler(id) { return this.appel('DELETE', '/plateforme/v1/travaux/' + encodeURIComponent(id)); }
    resultat(id, n) { return this.appel('GET', `/plateforme/v1/travaux/${encodeURIComponent(id)}/resultats/${Number(n)}`, null, { binaire: true, delai: 120000 }); }
  }
  const uuid = () => { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128; const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join(''); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; };
  const attente = (p) => (!p ? '' : !p.ouvert ? 'L’Atelier est fermé pour le moment. Votre demande est gardée.' : (p.rang === 1 ? 'Vous êtes le prochain' : `${p.rang}e dans la file`) + (p.secondes ? ` · prêt dans ${Math.max(1, Math.ceil(p.secondes / 60))} min environ` : ''));
  return { Client, lireFonctions, adresse, attente, uuid };
});
