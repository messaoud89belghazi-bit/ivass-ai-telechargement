/*
 * 🔏 Savoir Ivass : signature et contrôle — un seul fichier pour le PC, Android et l'iPhone (copies identiques).
 *
 * Le savoir est publié sur une page publique. Avant de s'en servir, l'application vérifie :
 *   1. que l'index est signé par le fondateur (ECDSA P-256 / SHA-256, comme les licences) ;
 *   2. qu'il n'est pas plus ancien que le dernier reçu (numéro de série) ;
 *   3. que chaque morceau a exactement l'empreinte SHA-256 et la taille signées.
 * Un seul écart → tout est refusé, et le savoir déjà reçu est gardé. Sans clé publique, rien n'est accepté.
 *
 * La signature porte sur le TEXTE du champ « signe », lu seulement après vérification. Les autres champs de l'index
 * (format, hash, parts) ne servent qu'aux anciennes versions et ne sont jamais crus ici.
 * Développé par Messaoud BELGHAZI.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.IvassSavoir = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PREFIXE = 'ivass-savoir/1\n'; // cette signature ne peut pas servir à autre chose (licence, mise à jour…)
  const ALGO = { name: 'ECDSA', namedCurve: 'P-256' }, SIGN = { name: 'ECDSA', hash: 'SHA-256' };
  const MAX_PARTS = 200, MAX_OCTETS = 4 * 1024 * 1024;
  const NOM = /^savoir-\d{1,4}\.json$/;
  const subtle = () => { const s = globalThis.crypto && globalThis.crypto.subtle; if (!s) throw new Error('Savoir Ivass : contrôle de signature impossible sur cet appareil.'); return s; };
  const octets = (t) => new TextEncoder().encode(t);
  const b64 = { to: (buf) => { let s = ''; for (const x of new Uint8Array(buf)) s += String.fromCharCode(x); return btoa(s); }, from: (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)) };
  const empreinte = async (texte) => [...new Uint8Array(await subtle().digest('SHA-256', octets(texte)))].map((b) => b.toString(16).padStart(2, '0')).join('');
  /** Refus de sécurité : à distinguer d'une panne de réseau. */
  const refus = (m) => Object.assign(new Error('Savoir Ivass refusé : ' + m), { refus: true });

  /** Signe la description du savoir → { signe, sig }. */
  async function signer(contenu, clePriveePkcs8B64) {
    const key = await subtle().importKey('pkcs8', b64.from(clePriveePkcs8B64), ALGO, false, ['sign']);
    const signe = JSON.stringify(contenu);
    return { signe, sig: b64.to(await subtle().sign(SIGN, key, octets(PREFIXE + signe))) };
  }

  /** Vérifie l'index → description signée, ou erreur « refusé ». */
  async function ouvrir(index, clesPubliques, serieMin) {
    const cles = (Array.isArray(clesPubliques) ? clesPubliques : [clesPubliques]).filter(Boolean);
    if (!cles.length) throw refus('aucune clé publique dans cette version.');
    if (typeof index.signe !== 'string' || typeof index.sig !== 'string') throw refus('il n’est pas signé.');
    let ok = false;
    for (const c of cles) {
      try {
        const key = await subtle().importKey('spki', b64.from(c), ALGO, false, ['verify']);
        if (await subtle().verify(SIGN, key, b64.from(index.sig), octets(PREFIXE + index.signe))) { ok = true; break; }
      } catch (_) { /* clé ou signature illisible : essayer la suivante */ }
    }
    if (!ok) throw refus('signature fausse.');
    let d; try { d = JSON.parse(index.signe); } catch (_) { throw refus('description illisible.'); }
    if (!d || d.v !== 1 || !Number.isSafeInteger(d.serie) || d.serie < 1 || !Array.isArray(d.parts) || d.parts.length > MAX_PARTS) throw refus('description invalide.');
    const noms = new Set();
    for (const p of d.parts) {
      if (!p || !NOM.test(p.file) || !/^[0-9a-f]{64}$/.test(p.sha256) || !Number.isSafeInteger(p.octets) || p.octets < 1 || p.octets > MAX_OCTETS || noms.has(p.file)) throw refus('liste de fichiers invalide.');
      noms.add(p.file);
    }
    if (d.serie < (Number(serieMin) || 0)) throw refus('version plus ancienne que celle déjà reçue.');
    return d;
  }

  /**
   * Reçoit le savoir publié. o = { base, texte(url) → texte ou null (404), cles, connu (empreinte), serie (dernière reçue) }
   * → null (rien de publié) | { inchange, serie } | { hash, at, serie, entries } (fiches brutes des morceaux vérifiés)
   */
  async function recevoir(o) {
    const base = String(o.base).replace(/\/+$/, '') + '/';
    const brut = await o.texte(base + 'index.json?t=' + Date.now());
    if (brut === null || brut === undefined) return null;
    let index; try { index = JSON.parse(brut); } catch (_) { throw refus('index illisible.'); }
    if (!index || index.format !== 'ivass-savoir') throw refus('index illisible.');
    const d = await ouvrir(index, o.cles, o.serie);
    if (o.connu && o.connu === d.hash) return { inchange: true, serie: d.serie };
    const entries = [];
    for (const p of d.parts) {
      const t = await o.texte(base + p.file + '?h=' + p.sha256.slice(0, 32));
      // un morceau pas encore visible (page en cours de mise à jour) : réessayer plus tard, sans rien changer
      if (t === null || t === undefined) throw new Error('Savoir Ivass : ' + p.file + ' absent, nouvel essai plus tard.');
      if (octets(t).length !== p.octets || await empreinte(t) !== p.sha256) throw refus(p.file + ' ne correspond pas à l’empreinte signée.');
      let part; try { part = JSON.parse(t); } catch (_) { throw refus(p.file + ' illisible.'); }
      for (const e of (part && Array.isArray(part.entries) && part.entries) || []) if (e && /^sv-[0-9a-f]{16}$/.test(e.id || '')) entries.push(e);
    }
    return { hash: String(d.hash || ''), at: String(d.at || ''), serie: d.serie, entries };
  }

  return { signer, ouvrir, recevoir, empreinte, PREFIXE };
});
