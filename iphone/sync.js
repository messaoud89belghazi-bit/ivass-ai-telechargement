/**
 * Synchronisation chiffrée Ivass AI (même fichier sur le téléphone et dans Ivass AI desktop)
 * ----------------------------------------------------------------------------------------
 * - Un « code de synchronisation » (choisi ou généré, 16 caractères minimum) relie vos appareils.
 * - Clé de chiffrement : PBKDF2-SHA256 (150 000 tours) à partir du code → AES-256-GCM.
 * - Le serveur ne reçoit que : l'empreinte de l'espace, une preuve d'accès, des noms d'éléments, des dates
 *   et des données chiffrées illisibles. Les clés API ne sont synchronisées que si l'utilisateur active
 *   « Partager les clés du PC » (élément k:cles, chiffré avec le code ; désactivé par défaut).
 * - Chaque discussion (c:…) et chaque fiche (l:…) est un élément séparé ; le plus récent gagne ;
 *   une suppression laisse une « pierre tombale » pour être appliquée sur les autres appareils.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.IvassSync = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const enc = new TextEncoder();
  const dec = new TextDecoder();
  const subtle = () => (globalThis.crypto && globalThis.crypto.subtle) || require('crypto').webcrypto.subtle;
  const getRandom = (n) => { const a = new Uint8Array(n); (globalThis.crypto || require('crypto').webcrypto).getRandomValues(a); return a; };
  const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const b64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const sha = async (s) => hex(await subtle().digest('SHA-256', enc.encode(s)));

  /** Code lisible à recopier sur l'autre appareil, ex. « K7QM-2XRP-9TDA-HV4C-WN8B ». */
  function newCode() {
    const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    const r = getRandom(20);
    return [...r].map((x) => A[x % A.length]).join('').match(/.{5}/g).join('-');
  }
  const normCode = (c) => String(c || '').trim().toUpperCase().replace(/\s+/g, '');

  /** Prépare l'espace : identifiant, preuve d'accès, clé AES. */
  async function open(code) {
    code = normCode(code);
    if (code.replace(/-/g, '').length < 16) throw new Error('Code de synchronisation trop court (16 caractères minimum).');
    const space = (await sha('ivass-space:' + code)).slice(0, 40);
    const proof = await sha('ivass-write:' + code);
    const base = await subtle().importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveKey']);
    const key = await subtle().deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('ivass-sync-v1:' + space), iterations: 150000 }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    return { space, proof, key };
  }
  async function seal(sp, obj) {
    const iv = getRandom(12);
    const ct = new Uint8Array(await subtle().encrypt({ name: 'AES-GCM', iv }, sp.key, enc.encode(JSON.stringify(obj))));
    const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
    return b64(out);
  }
  async function unseal(sp, data) {
    const raw = unb64(data);
    const pt = await subtle().decrypt({ name: 'AES-GCM', iv: raw.subarray(0, 12) }, sp.key, raw.subarray(12));
    return JSON.parse(dec.decode(pt));
  }

  /**
   * Synchronise. opts = {
   *   server, code, http(o) → {status, ok, body},
   *   local: { items: Map(name → { updated, value }) , deleted: { name: ts } },
   *   apply(name, value|null, updated)  ← écrit localement (null = supprimé),
   *   onStep(text)
   * } → { pulled, pushed, removed }
   */
  /** Taille approximative d'une valeur une fois en JSON (sans la chiffrer). */
  function estimer(v) { try { return new TextEncoder().encode(JSON.stringify(v)).length; } catch (_) { return 0; } }
  async function run(opts) {
    // 4.3.5 : un type que l'utilisateur ne synchronise pas n'est ni envoyé, ni reçu, ni effacé du serveur
    const veut = opts.veut || (() => true); if (opts.veut) opts = { ...opts, local: { items: new Map([...opts.local.items].filter(([n]) => veut(n))), deleted: Object.fromEntries(Object.entries(opts.local.deleted || {}).filter(([n]) => veut(n))) } };
    const sp = await open(opts.code);
    const base = String(opts.server || '').replace(/\/+$/, '');
    if (!/^https:\/\//.test(base) && !/^http:\/\/127\.0\.0\.1/.test(base)) throw new Error('Adresse du serveur de synchronisation invalide.');
    const H = { 'content-type': 'application/json', 'x-ivass-proof': sp.proof };
    const call = async (path, method = 'GET', body) => {
      const r = await opts.http({ url: base + '/v1/espace/' + sp.space + path, method, headers: H, body: body == null ? undefined : JSON.stringify(body) });
      if (r.status === 403) throw new Error('Code de synchronisation incorrect pour cet espace.');
      if (!r.ok) throw new Error('Serveur de synchronisation : HTTP ' + r.status);
      return JSON.parse(r.body || '{}');
    };
    const step = opts.onStep || (() => {});
    step('Comparaison avec le serveur…');
    const remote = new Map(((await call('')).items || []).filter((x) => /^[cl]:/.test(x.name) && veut(x.name)).map((x) => [x.name, x.updated]));
    const local = new Map();
    for (const [name, it] of opts.local.items) local.set(name, it.updated || 0);
    for (const [name, ts] of Object.entries(opts.local.deleted || {})) if ((local.get(name) || 0) < ts) local.set(name, ts);

    // Budget de place (3.59) : l'espace du serveur est limité (150 Mo, 20 000 éléments) et doit garder de la place pour la
    // boîte aux lettres (questions, créations). On garde les éléments les plus récents dans le budget ; les plus anciens
    // restent sur chaque appareil mais ne passent plus par le serveur (et y sont effacés s'ils y étaient).
    const B = Object.assign({ octets: 100 * 1024 * 1024, elements: 12000, tombesJours: 60 }, opts.budget || {});
    const horsBudget = new Set();
    let octets = 0, nb = 0;
    for (const [name, it] of [...opts.local.items].sort((a, b) => (b[1].updated || 0) - (a[1].updated || 0))) {
      const taille = Math.ceil((estimer(it.value) + 28) * 4 / 3);
      if (taille > 900 * 1024 || octets + taille > B.octets || nb + 1 > B.elements) { horsBudget.add(name); continue; }
      octets += taille; nb++;
    }
    let recent = 0; for (const u of local.values()) if (u > recent) recent = u; // date la plus récente connue (pas l'horloge : robuste aux appareils mal réglés)
    const vieilleTombe = recent - B.tombesJours * 86400e3;
    for (const [name, ts] of Object.entries(opts.local.deleted || {})) {
      if (opts.local.items.has(name)) continue;
      if (ts < vieilleTombe || nb + 1 > B.elements) horsBudget.add(name); else nb++;
    }
    const toPull = [...remote].filter(([n, u]) => u > (local.get(n) || 0) && !horsBudget.has(n)).map(([n]) => n);
    const toPush = [...local].filter(([n, u]) => u > (remote.get(n) || 0) && !horsBudget.has(n)).sort((a, b) => b[1] - a[1]).map(([n]) => n);
    const toFree = [...remote.keys()].filter((n) => horsBudget.has(n));
    let pulled = 0, pushed = 0, removed = 0, liberes = 0, plein = false;
    for (const n of toFree) { try { await call('/element/' + encodeURIComponent(n), 'DELETE'); liberes++; } catch (_) { /* on réessaiera */ } }
    for (let i = 0; i < toPull.length; i += 50) {
      step(`Réception ${Math.min(i + 50, toPull.length)}/${toPull.length}…`);
      for (const it of (await call('/lire', 'POST', { names: toPull.slice(i, i + 50) })).items || []) {
        let v;
        try { v = await unseal(sp, it.data); } catch (_) { continue; } // illisible : autre code ou donnée abîmée
        if (v && v.deleted) { opts.apply(it.name, null, it.updated); removed++; } else { opts.apply(it.name, v, it.updated); pulled++; }
      }
    }
    for (let i = 0; i < toPush.length; i++) {
      const n = toPush[i];
      if (i % 10 === 0) step(`Envoi ${i + 1}/${toPush.length}…`);
      const it = opts.local.items.get(n);
      const value = it ? it.value : { deleted: true };
      const updated = it ? it.updated : opts.local.deleted[n];
      const data = await seal(sp, value);
      if (data.length > 900 * 1024) continue; // trop gros pour être synchronisé (très longue discussion)
      try { await call('/element/' + encodeURIComponent(n), 'PUT', { updated, data }); }
      catch (e) { if (/HTTP 507/.test(e.message)) { plein = true; break; } throw e; } // espace plein : on garde ce qui est passé
      pushed++;
    }
    step('');
    const r = { pulled, pushed, removed };
    if (liberes) r.liberes = liberes;
    if (plein) r.plein = true;
    return r;
  }
  /**
   * Boîte aux lettres chiffrée entre le téléphone et le PC (questions q:, réponses r:, clés k:).
   * Ne transporte que des DONNÉES : jamais de commande à exécuter.
   */
  function mailbox({ server, code, http }) {
    const base = String(server || '').replace(/\/+$/, '');
    if (!/^https:\/\//.test(base) && !/^http:\/\/127\.0\.0\.1/.test(base)) throw new Error('Adresse du serveur de synchronisation invalide.');
    let spP = null;
    const sp = () => (spP = spP || open(code));
    const call = async (path, method = 'GET', body) => {
      const s = await sp();
      const r = await http({ url: base + '/v1/espace/' + s.space + path, method, headers: { 'content-type': 'application/json', 'x-ivass-proof': s.proof }, body: body == null ? undefined : JSON.stringify(body), timeout: 30000 });
      if (r.status === 403) throw new Error('Code de synchronisation incorrect pour cet espace.');
      if (!r.ok) throw new Error('Serveur de synchronisation : HTTP ' + r.status + (r.status === 507 ? ' (espace plein : Ivass AI 3.59 sur le PC libère la place à sa prochaine synchronisation)' : ''));
      return JSON.parse(r.body || '{}');
    };
    let horloge = 0;
    return {
      async list(prefix) { return ((await call('?prefixe=' + encodeURIComponent(prefix))).items || []).filter((x) => x.name.startsWith(prefix)); },
      async read(name) {
        const it = ((await call('/lire', 'POST', { names: [name] })).items || [])[0];
        if (!it) return null;
        try { return { updated: it.updated, value: await unseal(await sp(), it.data) }; } catch (_) { return null; }
      },
      // horodatage strictement croissant : deux écritures dans la même milliseconde ne s'écrasent pas
      async write(name, value) { horloge = Math.max(Date.now(), horloge + 1); await call('/element/' + encodeURIComponent(name), 'PUT', { updated: horloge, data: await seal(await sp(), value) }); },
      async remove(name) { await call('/element/' + encodeURIComponent(name), 'DELETE'); },
    };
  }
  /** Efface toutes les données de cet espace sur le serveur. */
  async function wipe({ server, code, http }) {
    const sp = await open(code);
    const r = await http({ url: String(server).replace(/\/+$/, '') + '/v1/espace/' + sp.space, method: 'DELETE', headers: { 'x-ivass-proof': sp.proof } });
    if (!r.ok) throw new Error('Effacement impossible : HTTP ' + r.status);
    return true;
  }
  return { newCode, open, seal, unseal, run, wipe, normCode, mailbox };
});
