/* ➕ Ivass AI mobile 1.10.54 — interface : encyclopédies libres jusqu'à 100 000 fiches, journal des refus, profil du téléphone, sonothèque.
   Le cœur testable est plus-core.js. Les fiches d'encyclopédie restent sur le téléphone (IndexedDB) et ne sont pas synchronisées. */
(function () {
  'use strict';
  const P = window.IvassPlus;
  if (!P) return;
  let H = null; // hôte fourni par app.js : { N, openPanel, encGet, T }
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmt = (n) => Number(n || 0).toLocaleString('fr-FR');

  // ---------- stockage IndexedDB (clé → valeur) ----------
  let dbp = null;
  function db() {
    if (!dbp) dbp = new Promise((res, rej) => { const q = indexedDB.open('ivass-savoir', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
    return dbp;
  }
  const tx = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction('kv', mode); const q = fn(t.objectStore('kv')); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error('Stockage plein ?')); }); };
  const KV = { get: (k) => tx('readonly', (s) => s.get(k)), set: (k, v) => tx('readwrite', (s) => s.put(v, k)), del: (k) => tx('readwrite', (s) => s.delete(k)) };
  const MAG = typeof indexedDB !== 'undefined' ? P.magasin(KV) : null;

  // ---------- profil du téléphone ----------
  let PROFIL = null;
  function profil() {
    if (PROFIL) return PROFIL;
    const c = navigator.connection || {};
    PROFIL = P.profil({ memoire: navigator.deviceMemory, coeurs: navigator.hardwareConcurrency, reseau: c.effectiveType || c.type || '', economie: c.saveData, largeur: screen.width });
    return PROFIL;
  }
  const journal = () => P.journalRefus(H.N);

  // ---------- 🌍 encyclopédies libres ----------
  let course = null; // { ctrl }
  function openEncyclo() {
    const E = window.IvassEncyclo, pf = profil();
    const tailles = [0, 1000, 10000, 50000, 100000].filter((t) => t <= pf.encycloMax);
    const nombres = [100, 500, 1000, 5000, 10000, 50000, 100000].filter((t) => t <= pf.encycloMax);
    H.openPanel('🌍 Encyclopédies libres', `
      <div class="card"><p class="help" id="pxStats">Lecture…</p>
        <p class="help">📱 ${esc(pf.nom)} : ${pf.memoire} Go de mémoire vue, ${pf.coeurs} cœurs → jusqu’à <b>${fmt(pf.encycloMax)}</b> fiches, ${pf.parallele} téléchargements simultanés.${pf.conseils.length ? '<br>' + pf.conseils.map(esc).join('<br>') : ''}</p></div>
      <div class="card"><h3>📚 Savoir de base</h3><p class="help">Les notions essentielles de chaque domaine (résumés Wikipédia, licence CC BY-SA). Aucun coché = tous les domaines.</p>
        <div class="px-chips" id="pxDom">${E.domainsList().map((d) => `<label class="px-chip"><input type="checkbox" value="${esc(d.id)}"> ${esc(d.icon)} ${esc(d.label)}</label>`).join('')}</div>
        <div class="row" style="gap:8px;margin-top:8px"><select class="field" id="pxTaille">${tailles.map((t) => `<option value="${t}">${t ? 'Grand savoir : ' + fmt(t) + ' fiches' : 'Notions essentielles (≈ 350 fiches)'}</option>`).join('')}</select>
        <button class="btn primary" id="pxBase">⬇ Télécharger</button></div></div>
      <div class="card"><h3>🔎 Approfondir un sujet</h3><p class="help">Tous les articles Wikipédia d’un sujet, du plus pertinent au moins pertinent.</p>
        <input class="field" id="pxSujet" placeholder="Ex. : histoire de la Kabylie, médecine du sport, énergie solaire…">
        <div class="row" style="gap:8px;margin-top:8px"><select class="field" id="pxN">${nombres.map((t) => `<option value="${t}" ${t === 1000 ? 'selected' : ''}>${fmt(t)} articles</option>`).join('')}</select>
        <button class="btn primary" id="pxApp">🔎 Approfondir</button></div></div>
      <div class="card hidden" id="pxSuivi"><div class="lb-barre"><i id="pxBarre" style="width:2%"></i></div><p class="help" id="pxTxt"></p><button class="btn sm" id="pxStop">■ Arrêter (garder ce qui est appris)</button></div>
      <div class="card"><button class="btn sm" id="pxVider">🗑 Effacer les encyclopédies de ce téléphone</button></div>`, (r) => {
      const stats = async () => { if (!MAG) return; const s = await MAG.stats(); $('#pxStats', r).innerHTML = `📖 <b>${fmt(s.total)}</b> fiche(s) d’encyclopédie sur ce téléphone (hors synchronisation). Ivass s’en sert pour répondre, même sans IA.`; };
      stats().catch((e) => { $('#pxStats', r).textContent = 'Stockage indisponible : ' + e.message; });
      const lancer = async (titre, total, fn) => {
        if (course) return H.N.toast('Un téléchargement est déjà en cours.');
        if (!MAG) return H.N.toast('Stockage indisponible sur cet appareil.');
        if (total >= 10000 && !confirm(`${fmt(total)} fiches : environ ${Math.ceil(total * pf.resume / 1e6 * 1.3)} Mo sur le téléphone et ${Math.ceil(total / 2000)} min de téléchargement (Wi-Fi conseillé). Continuer ?`)) return;
        const ctrl = new AbortController(); course = { ctrl };
        $('#pxSuivi', r).classList.remove('hidden');
        let ajoutes = 0;
        const onBatch = async (fiches) => { ajoutes += await MAG.ajouter(fiches, { resume: pf.resume, max: pf.encycloMax }); };
        let chaine = Promise.resolve();
        const batch = (f) => { chaine = chaine.then(() => onBatch(f)).catch(() => {}); }; // écritures IndexedDB une par une
        const prog = (fait, tot) => { $('#pxBarre', r).style.width = Math.max(2, Math.round(100 * fait / Math.max(1, tot))) + '%'; $('#pxTxt', r).textContent = `${titre} : ${fmt(ajoutes)} fiche(s) apprise(s)…`; };
        try { await fn({ onBatch: batch, onProgress: prog, signal: ctrl.signal, parallele: pf.parallele }); } catch (e) { if (!ctrl.signal.aborted) H.N.toast('Interrompu : ' + e.message); }
        await chaine;
        course = null;
        $('#pxBarre', r).style.width = '100%';
        $('#pxTxt', r).textContent = `✓ ${titre} : ${fmt(ajoutes)} nouvelle(s) fiche(s)${ctrl.signal.aborted ? ' (arrêté, le reste est gardé)' : ''}.`;
        stats();
      };
      $('#pxStop', r).onclick = () => { if (course) course.ctrl.abort(); };
      $('#pxBase', r).onclick = () => {
        const doms = [...r.querySelectorAll('#pxDom input:checked')].map((x) => x.value);
        const taille = Number($('#pxTaille', r).value) || 0;
        const ids = doms.length ? doms : E.domainsList().map((d) => d.id);
        lancer('Savoir de base', taille || 350, (o) => E.starterPack({ get: H.encGet, domains: doms, parDomaine: taille ? Math.ceil(taille / ids.length) : 0, ...o }));
      };
      $('#pxApp', r).onclick = () => {
        const sujet = $('#pxSujet', r).value.trim();
        if (sujet.length < 2) return H.N.toast('Indiquez un sujet.');
        const n = Number($('#pxN', r).value) || 1000;
        lancer('Approfondir « ' + sujet + ' »', n, (o) => E.deepen(sujet, { get: H.encGet, n, tags: ['encyclopedie', 'wikipedia', 'approfondi'], source: 'Wikipédia (approfondissement)', ...o }));
      };
      $('#pxVider', r).onclick = async () => { if (!MAG || !confirm('Effacer toutes les fiches d’encyclopédie de ce téléphone ? (Votre bibliothèque personnelle n’est pas touchée.)')) return; await MAG.vider(); stats(); H.N.toast('Encyclopédies effacées'); };
    });
  }

  /** Fiches d'encyclopédie utiles à une question, au format de la bibliothèque (pour IvassLib.contextForMany). */
  async function fichesPour(q) {
    if (!MAG) return [];
    try { return (await MAG.chercher(q, { limite: 4, budgetMs: profil().niveau === 'modeste' ? 800 : 1500 })).map((f, i) => ({ id: 'enc-' + i, title: f.title, text: f.text + (f.url ? '\n\nSource : ' + f.url : ''), kind: 'knowledge', tags: f.tags || ['encyclopedie'] })); } catch (_) { return []; }
  }

  // ---------- 🚦 journal des refus ----------
  function openRefus() {
    const draw = (r) => {
      const j = journal().lister();
      $('#rfRes', r).innerHTML = `<p class="help">${j.total} refus noté(s)${Object.keys(j.parSource).length ? ' · ' + Object.entries(j.parSource).map(([s, n]) => esc(s) + ' : ' + n).join(' · ') : ''}</p>` +
        (j.refus.map((x) => `<div class="lib-item"><b>${esc(x.source)}${x.modele ? ' · ' + esc(x.modele) : ''}</b><span class="tag">${esc(new Date(x.at).toLocaleString('fr-FR'))}</span>${x.repli ? `<span class="tag">↪ ${esc(x.repli)}</span>` : ''}<p>❓ ${esc(x.question)}</p><p class="help">${esc(x.message)}</p></div>`).join('') || '<p class="help">Aucun refus pour l’instant.</p>');
    };
    H.openPanel('🚦 Refus des IA', `<div class="card"><p class="help">Quand une IA refuse de répondre, Ivass le note ici, essaie une autre de vos IA, puis répond lui-même avec votre bibliothèque et les encyclopédies. Les règles des IA externes ne peuvent pas être changées par Ivass ; la protection des mineurs reste toujours active.</p>
      <button class="btn sm" id="rfEff">🗑 Effacer le journal</button></div><div class="card" id="rfRes"></div>`, (r) => {
      $('#rfEff', r).onclick = () => { journal().effacer(); draw(r); };
      draw(r);
    });
  }

  // ---------- 🎧 sonothèque (Labo › musique & voix) ----------
  function sonotheque(r) {
    const get = H.encGet;
    $('#snCols', r).innerHTML = Object.entries(P.COLLECTIONS).map(([id, c]) => `<button class="btn sm" data-sn="${esc(id)}">${esc(c.icone)} ${esc(c.nom)}</button>`).join('');
    const montrer = (sons, titre) => {
      $('#snRes', r).innerHTML = `<p class="help">${esc(titre)} : ${sons.length} son(s) libre(s). Chaque son garde sa licence et son auteur : citez-les si vous les publiez.</p>` + sons.map((s, i) => `<div class="lib-item"><b>${esc(s.titre)}</b><span class="tag">${esc(s.licence)}</span>${s.auteur ? `<span class="tag">${esc(s.auteur.slice(0, 60))}</span>` : ''}<span class="tag">${(s.taille / 1e6).toFixed(1)} Mo</span>
        <div class="row" style="gap:6px;margin-top:6px"><button class="btn sm" data-ecouter="${i}">▶ Écouter</button><button class="btn sm" data-garder="${i}">💾 Enregistrer</button></div><div data-lecteur="${i}"></div></div>`).join('');
      $('#snRes', r).onclick = async (e) => {
        const b = e.target.closest('[data-ecouter],[data-garder]'); if (!b) return;
        const s = sons[Number(b.dataset.ecouter ?? b.dataset.garder)]; if (!s || !P.sonSur(s)) return;
        b.disabled = true; const avant = b.textContent; b.textContent = '⏳';
        try {
          if (b.dataset.garder != null) { const f = await H.N.files.download(s.url, {}, s.source === 'openverse' ? (s.titre.replace(/[^\w.-]+/g, '_').slice(0, 60) || 'son') + s.ext : s.url.split('/').pop(), s.mime); H.N.toast(`Enregistré : ${f.name} (${H.N.files.where()})`); }
          else {
            const x = await H.N.http({ url: s.url, binary: true, timeout: 300000, headers: { 'Api-User-Agent': 'IvassAI-Mobile' } });
            if (!x.ok) throw new Error('HTTP ' + x.status);
            const bin = atob(x.body); const u8 = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k);
            const url = URL.createObjectURL(new Blob([u8], { type: s.mime || 'audio/ogg' }));
            const z = r.querySelector(`[data-lecteur="${b.dataset.ecouter}"]`); z.innerHTML = `<audio controls autoplay src="${url}" style="width:100%;margin-top:6px"></audio>`;
          }
        } catch (err) { H.N.toast('Son indisponible : ' + err.message); }
        b.disabled = false; b.textContent = avant;
      };
    };
    const attente = () => { $('#snRes', r).innerHTML = '<p class="help">Recherche de sons libres (Wikimedia Commons, sinon Openverse)…</p>'; };
    $('#snCols', r).onclick = async (e) => {
      const b = e.target.closest('[data-sn]'); if (!b) return;
      attente();
      try { montrer(await P.sonsCollection(b.dataset.sn, { get, nombre: 30 }), P.COLLECTIONS[b.dataset.sn].nom); } catch (err) { $('#snRes', r).innerHTML = `<p class="help">${esc(err.message)}</p>`; }
    };
    $('#snGo', r).onclick = async () => {
      const q = $('#snQ', r).value.trim(); if (q.length < 2) return;
      attente();
      try { const rr = await P.chercherPartout(q, { get, limite: 40 }); montrer(rr.sons, '« ' + q + ' »' + (rr.source === 'openverse' ? ' (source : Openverse)' : '')); } catch (err) { $('#snRes', r).innerHTML = `<p class="help">${esc(err.message)}</p>`; }
    };
  }

  window.IvassPlusUI = {
    init(host) { H = host; },
    profil, openEncyclo, openRefus, fichesPour, sonotheque,
    noterRefus: (e) => { try { journal().noter(e); } catch (_) { /* jamais bloquant */ } },
  };
})();
