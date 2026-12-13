/* Enveloppe du pont Android (IvassNative) en promesses. Sans Android (version iPhone / web), repli sur fetch + localStorage. */
(function () {
  'use strict';
  const A = window.IvassNative; // application Android
  /* Application iPhone (Swift + WKWebView) : window.__iosBoot (clés du Trousseau, données, version) est posé par l'app
     avant le chargement ; les appels natifs passent par webkit.messageHandlers.ivass (réponse en promesse). */
  const IOSH = !A && window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.ivass;
  const BOOT = IOSH && window.__iosBoot;
  const I = BOOT ? { call: (method, args) => IOSH.postMessage({ method, args: args || {} }) } : null;
  const fire = (method, args) => { try { const p = I.call(method, args); if (p && p.catch) p.catch(() => {}); } catch (_) { /* rien */ } };
  // Même interface synchrone que le pont Android, pour tout le reste de l'application
  const IOS = I && {
    http: (id, spec) => I.call('http', { id, spec }).catch((e) => window.__nat.fail(id, String(e && e.message || e))),
    abort: (id) => fire('abort', { id }),
    secretGet: (name) => (BOOT.secrets || {})[name] || '',
    secretSet: (name, value) => { BOOT.secrets = BOOT.secrets || {}; BOOT.secrets[name] = String(value || ''); fire('secretSet', { name, value: String(value || '') }); return true; },
    fileRead: (name) => (BOOT.files || {})[name] || '',
    fileWrite: (name, text) => { BOOT.files = BOOT.files || {}; BOOT.files[name] = text; fire('fileWrite', { name, text }); return true; },
    share: (text) => fire('share', { text }),
    copy: (text) => fire('copy', { text }),
    openUrl: (url) => fire('openUrl', { url }),
    toast: (m) => toastWeb(m),
    appVersion: () => BOOT.version || '?',
    setBars: (color, light) => fire('setBars', { color, light: !!light }),
  };
  const N = A || IOS;
  const pending = new Map();
  let seq = 0;
  window.__nat = {
    chunk(id, t) { const p = pending.get(id); if (p && p.onChunk) p.onChunk(t); },
    done(id, status, headers, body) { const p = pending.get(id); if (!p) return; pending.delete(id); p.resolve({ status, ok: status >= 200 && status < 300, headers: headers || {}, body: body || '' }); },
    fail(id, msg) { const p = pending.get(id); if (!p) return; pending.delete(id); p.reject(new Error(p.aborted ? 'Arrêté.' : 'Réseau : ' + msg)); },
  };

  /** o = { url, method, headers, body, stream, timeout, onChunk, signal } → { status, ok, headers, body } */
  function http(o) {
    if (!N) return httpFetch(o);
    const id = 'r' + (++seq) + '_' + Date.now();
    return new Promise((resolve, reject) => {
      const entry = { resolve, reject, onChunk: o.onChunk };
      pending.set(id, entry);
      if (o.signal) o.signal.addEventListener('abort', () => { entry.aborted = true; N.abort(id); window.__nat.fail(id, 'abort'); }, { once: true });
      const spec = { url: o.url, method: o.method || 'GET', headers: o.headers || {}, stream: !!o.stream, binary: !!o.binary, timeout: o.timeout || 180000 };
      if (o.body instanceof Uint8Array) { let b = ''; for (let i = 0; i < o.body.length; i += 0x8000) b += String.fromCharCode(...o.body.subarray(i, i + 0x8000)); spec.bodyB64 = btoa(b); }
      else if (o.body != null) spec.body = o.body;
      N.http(id, JSON.stringify(spec));
    });
  }
  async function httpFetch(o) {
    const reqHeaders = Object.assign({}, o.headers || {});
    // Version web (iPhone) : Claude n'accepte l'appel direct depuis une page qu'avec cet en-tête.
    if (/^https:\/\/api\.anthropic\.com\//.test(o.url)) reqHeaders['anthropic-dangerous-direct-browser-access'] = 'true';
    let r;
    try { r = await fetch(o.url, { method: o.method || 'GET', headers: reqHeaders, body: o.body, signal: o.signal, cache: 'no-store' }); }
    catch (e) {
      if (o.signal && o.signal.aborted) throw new Error('Arrêté.');
      if (!navigator.onLine) throw new Error('Réseau : pas de connexion');
      throw new Error(new URL(o.url).host + ' n’accepte pas les appels depuis la version iPhone (ou ne répond pas). Essayez Claude, Gemini, Groq, OpenRouter ou le mode 🖥️ Mon PC.');
    }
    const headers = {}; r.headers.forEach((v, k) => { headers[k] = v; });
    if (o.binary && r.ok) return { status: r.status, ok: true, headers, body: b64of(new Uint8Array(await r.arrayBuffer())) };
    if (o.stream && r.ok && r.body) {
      const rd = r.body.getReader(); const d = new TextDecoder();
      for (;;) { const { done, value } = await rd.read(); if (done) break; o.onChunk && o.onChunk(d.decode(value, { stream: true })); }
      return { status: r.status, ok: true, headers, body: '' };
    }
    return { status: r.status, ok: r.ok, headers, body: await r.text() };
  }
  function b64of(u8) { let b = ''; for (let i = 0; i < u8.length; i += 0x8000) b += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(b); }
  function bytesOf(b64) { const s = atob(b64); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }

  /* ---------- 📦 Fichiers créés par Ivass ----------
     Android : copie privée + Téléchargements › Ivass AI, ouverture et partage par les applications du téléphone.
     iPhone / web : fichiers gardés dans le navigateur (IndexedDB), « Enregistrer » passe par le menu de partage (→ Fichiers). */
  const mem = new Map(); // nom → Blob (pour partager tout de suite, dans le geste de l'utilisateur)
  let dbp = null;
  function db() {
    if (!dbp) dbp = new Promise((res, rej) => { const r = indexedDB.open('ivass-livrables', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
    return dbp;
  }
  async function idb(mode, fn) { const d = await db(); return new Promise((res, rej) => { const tx = d.transaction('f', mode); const q = fn(tx.objectStore('f')); tx.oncomplete = () => res(q && q.result); tx.onerror = () => rej(tx.error); }); }
  async function webGet(name) {
    if (mem.has(name)) return mem.get(name);
    try { const b = await idb('readonly', (st) => st.get(name)); if (b) mem.set(name, b); return b || null; } catch (_) { return null; }
  }
  async function webUnique(name) {
    const dot = name.lastIndexOf('.'); const base = name.slice(0, dot), ext = name.slice(dot);
    let n = name;
    for (let i = 2; i < 999; i++) { let ex = mem.has(n); if (!ex) { try { ex = !!(await idb('readonly', (st) => st.getKey(n))); } catch (_) { ex = false; } } if (!ex) return n; n = `${base} (${i})${ext}`; }
    return n;
  }
  function webDownload(blob, name) {
    const u = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = u; a.download = name; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
  }
  const files = {
    /** bytes : Uint8Array → { name, where, size } */
    async save(name, bytes, mime) {
      if (I) { const r = await I.call('fileSave', { name, b64: b64of(bytes), mime: mime || 'application/octet-stream' }); if (r.error) throw new Error(r.error); return r; }
      if (N && N.fileSave) { const r = JSON.parse(N.fileSave(name, b64of(bytes), mime || 'application/octet-stream')); if (r.error) throw new Error(r.error); return r; }
      const n = await webUnique(name); const blob = new Blob([bytes], { type: mime || 'application/octet-stream' });
      mem.set(n, blob);
      try { await idb('readwrite', (st) => st.put(blob, n)); } catch (_) { /* gardé en mémoire pour cette session */ }
      return { name: n, where: 'Ivass AI', size: bytes.length };
    },
    /** Télécharge une adresse https directement en fichier (vidéos). */
    download(url, headers, name, mime) {
      if (I) {
        const id = 'd' + (++seq) + '_' + Date.now();
        return new Promise((resolve, reject) => { pending.set(id, { resolve: (r) => resolve(JSON.parse(r.body)), reject }); I.call('fileDownload', { id, spec: JSON.stringify({ url, headers: headers || {} }), name, mime: mime || 'application/octet-stream' }).catch((e) => window.__nat.fail(id, String(e && e.message || e))); });
      }
      if (N && N.fileDownload) {
        const id = 'd' + (++seq) + '_' + Date.now();
        return new Promise((resolve, reject) => { pending.set(id, { resolve: (r) => resolve(JSON.parse(r.body)), reject }); N.fileDownload(id, JSON.stringify({ url, headers: headers || {} }), name, mime || 'application/octet-stream'); });
      }
      return httpFetch({ url, headers, binary: true, timeout: 600000 }).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return files.save(name, bytesOf(r.body), mime); });
    },
    /** { mime, b64 } ou null (pour réafficher une image). */
    async get(name, mime) {
      if (I) { const b = await I.call('fileReadB64', { name }); return b ? { mime, b64: b } : null; }
      if (N && N.fileReadB64) { const b = N.fileReadB64(name); return b ? { mime, b64: b } : null; }
      const blob = await webGet(name); if (!blob) return null;
      return { mime: blob.type || mime, b64: b64of(new Uint8Array(await blob.arrayBuffer())) };
    },
    async exists(name) { if (I) return !!(await I.call('fileExists', { name })); if (N && N.fileExists) return N.fileExists(name); return !!(await webGet(name)); },
    /** Charge à l'avance (iPhone) pour que « Enregistrer » ouvre le menu de partage tout de suite. */
    warm(name) { if (!N) webGet(name); },
    /** Où se trouvent les fichiers créés (texte affiché). */
    where: () => (A ? 'Téléchargements › Ivass AI' : I ? 'Fichiers › Sur mon iPhone › Ivass AI' : 'Ivass AI'),
    async open(name, mime) {
      if (I) return !!(await I.call('fileOpen', { name, mime }));
      if (N && N.fileOpen) return N.fileOpen(name, mime);
      const blob = await webGet(name); if (!blob) return false;
      // 🔒 HTML, SVG ou XML ouverts dans l'onglet s'exécuteraient dans l'origine de l'application : téléchargés à la place.
      if (/\.(x?html?|svg|xml|xht)$/i.test(name) || /html|svg|xml/i.test(blob.type || mime || '')) { webDownload(blob, name); return true; }
      const u = URL.createObjectURL(blob);
      if (!window.open(u, '_blank')) webDownload(blob, name);
      setTimeout(() => URL.revokeObjectURL(u), 120000);
      return true;
    },
    async share(name, mime) {
      if (I) return !!(await I.call('fileShare', { name, mime }));
      if (N && N.fileShare) return N.fileShare(name, mime);
      const blob = mem.get(name) || await webGet(name); if (!blob) return false;
      const f = new File([blob], name, { type: blob.type || mime });
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        try { await navigator.share({ files: [f], title: name }); return true; } catch (e) { if (e && e.name === 'AbortError') return true; }
      }
      webDownload(blob, name);
      return true;
    },
  };
  let fullWarned = 0;
  const LS = {
    get: (k) => { try { return localStorage.getItem(k) || ''; } catch (_) { return ''; } },
    set: (k, v) => {
      try { localStorage.setItem(k, v); return true; } catch (_) {
        if (Date.now() - fullWarned > 60000) { fullWarned = Date.now(); toastWeb('Stockage du téléphone plein pour Ivass AI : supprimez de vieilles discussions.'); }
        return false;
      }
    },
  };

  /* Petits messages en bas de l'écran (version web ; Android a les siens). */
  let toastT = null;
  function toastWeb(m) {
    let el = document.getElementById('webToast');
    if (!el) { el = document.createElement('div'); el.id = 'webToast'; el.className = 'web-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = String(m || ''); el.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3200);
  }
  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const standalone = !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;

  // 🎙 3.48 : dictée et voix. Android : reconnaissance vocale du téléphone (écran Google) et synthèse vocale du téléphone ;
  // iPhone / web : API du navigateur quand elle existe. Le son n'est ni gardé ni envoyé par Ivass.
  function dicter(langue) {
    if (A && A.dicter) return new Promise((ok, ko) => { window.ivassDictee = (texte, erreur) => { window.ivassDictee = null; if (erreur) ko(new Error(erreur)); else ok(String(texte || '').trim()); }; A.dicter(String(langue || 'fr-FR')); });
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) return Promise.reject(new Error('La dictée n’est pas disponible dans ce navigateur : utilisez le micro du clavier du téléphone.'));
    return new Promise((ok, ko) => {
      const r = new R(); r.lang = String(langue || 'fr-FR'); r.interimResults = false; r.maxAlternatives = 1;
      let fait = false;
      r.onresult = (e) => { fait = true; ok(String((e.results[0] && e.results[0][0] && e.results[0][0].transcript) || '').trim()); };
      r.onerror = (e) => { if (!fait) { fait = true; e.error === 'no-speech' || e.error === 'aborted' ? ok('') : ko(new Error(e.error === 'not-allowed' ? 'Micro refusé : autorisez-le dans les réglages du navigateur.' : 'Dictée : ' + e.error)); } };
      r.onend = () => { if (!fait) ok(''); };
      r.start();
    });
  }
  function parler(texte, langue) {
    if (!texte) return Promise.resolve();
    if (A && A.parler) return new Promise((ok) => { window.ivassParoleFin = () => { window.ivassParoleFin = null; ok(); }; A.parler(String(texte), String(langue || 'fr')); });
    if (!window.speechSynthesis) return Promise.resolve();
    return new Promise((ok) => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(texte)); u.lang = String(langue || 'fr').length === 2 ? langue + '-' + String(langue).toUpperCase() : langue; u.onend = ok; u.onerror = ok; speechSynthesis.speak(u); });
  }
  function arreterParole() {
    if (A && A.arreterParole) A.arreterParole(); else if (window.speechSynthesis) speechSynthesis.cancel();
    if (window.ivassParoleFin) window.ivassParoleFin();
  }
  // ---------- 🗣 1.11 : modèles d'IA sur l'appareil (voix et dictée kabyles) ----------
  // Android / iPhone : téléchargés par l'application (taille + SHA-256 vérifiées), puis lus par la page à /modeles/….
  // Version web : Cache du navigateur (seulement les sources qui l'autorisent, comme Hugging Face).
  const suivisModeles = new Map();
  window.__modele = {
    progres(id, recu, total) { const s = suivisModeles.get(id); if (s && s.progres) s.progres(recu, total); },
    fin(id, ok, msg) { const s = suivisModeles.get(id); if (!s) return; suivisModeles.delete(id); ok ? s.ok() : s.ko(new Error(msg || 'échec')); },
  };
  const CACHE_MODELES = 'ivass-modeles-1';
  const cleWeb = (nom) => new URL('modeles/' + nom, location.href).href;
  const modeles = {
    natif: !!((A && A.modeleTelecharger) || I),
    async taille(nom) {
      if (A && A.modeleTaille) return Number(A.modeleTaille(String(nom))) || 0;
      if (I) { try { return Number(await I.call('modeleTaille', { nom: String(nom) })) || 0; } catch (_) { return 0; } }
      if (!self.caches) return 0;
      const r = await (await caches.open(CACHE_MODELES)).match(cleWeb(nom)); if (!r) return 0;
      return Number(r.headers.get('x-taille')) || 0;
    },
    /** m = { id, url, fichier, taille, sha256 } ; progres(recu, total) */
    telecharger(m, progres, signal) {
      const id = 'mdl_' + m.id + '_' + Date.now();
      if ((A && A.modeleTelecharger) || I) {
        return new Promise((ok, ko) => {
          suivisModeles.set(id, { ok, ko, progres });
          if (signal) signal.addEventListener('abort', () => { if (A) A.abort(id); else fire('abort', { id }); }, { once: true });
          if (A) A.modeleTelecharger(id, m.url, m.fichier, m.taille, m.sha256);
          else I.call('modeleTelecharger', { id, url: m.url, nom: m.fichier, taille: m.taille, sha: m.sha256 }).catch((e) => window.__modele.fin(id, false, String(e && e.message || e)));
        });
      }
      return (async () => {
        if (!self.caches) throw new Error('Ce navigateur ne peut pas garder de gros fichiers.');
        let r;
        try { r = await fetch(m.url, { signal }); } catch (_) { throw new Error('Téléchargement impossible depuis la version web : utilisez l’application Android ou iPhone.'); }
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const lect = r.body.getReader(), parts = []; let recu = 0;
        for (;;) { const { done, value } = await lect.read(); if (done) break; parts.push(value); recu += value.length; if (progres) progres(recu, m.taille); }
        const b = new Blob(parts);
        if (b.size !== m.taille) throw new Error('Fichier incomplet : réessayez.');
        const V = window.IvassVoixKab;
        if (V && !(await V.verifier(await b.arrayBuffer(), m.id))) throw new Error('Fichier abîmé (empreinte différente) : réessayez.');
        await (await caches.open(CACHE_MODELES)).put(cleWeb(m.fichier), new Response(b, { headers: { 'content-type': 'application/octet-stream', 'x-taille': String(b.size) } }));
      })();
    },
    async supprimer(nom) {
      if (A && A.modeleSupprimer) return A.modeleSupprimer(String(nom));
      if (I) return I.call('modeleSupprimer', { nom: String(nom) }).catch(() => false);
      return self.caches ? (await caches.open(CACHE_MODELES)).delete(cleWeb(nom)) : false;
    },
    async octets(nom) {
      if ((A && A.modeleTelecharger) || I) { const r = await fetch('/modeles/' + encodeURIComponent(nom)); if (!r.ok) throw new Error('Modèle absent : téléchargez-le.'); return new Uint8Array(await r.arrayBuffer()); }
      const r = self.caches && await (await caches.open(CACHE_MODELES)).match(cleWeb(nom));
      if (!r) throw new Error('Modèle absent : téléchargez-le.');
      return new Uint8Array(await r.arrayBuffer());
    },
  };

  window.Native = {
    isAndroid: !!A,
    isIOSApp: !!I,
    isWeb: !N,
    isIOS: !N && isIOS,
    hasFiles: !!N, // fichiers enregistrés sur l'appareil (Android : Téléchargements, iPhone : app Fichiers)
    standalone,
    platform: A ? 'Android' : I ? 'iPhone (app)' : isIOS ? 'iPhone' : 'Web',
    http,
    secretGet: (name) => (N ? N.secretGet(name) : LS.get('secret:' + name)),
    secretSet: (name, value) => (N ? N.secretSet(name, value) : LS.set('secret:' + name, value)),
    read(name) { const t = N ? N.fileRead(name) : LS.get('file:' + name); try { return t ? JSON.parse(t) : null; } catch (_) { return null; } },
    write(name, obj) { const t = JSON.stringify(obj); return N ? N.fileWrite(name, t) : LS.set('file:' + name, t); },
    share: (t) => (N ? N.share(t) : navigator.share ? navigator.share({ text: t }).catch(() => {}) : navigator.clipboard.writeText(t)),
    copy: (t) => (N ? N.copy(t) : navigator.clipboard && navigator.clipboard.writeText(t)),
    openUrl: (u) => { if (!/^https:\/\//.test(u)) return; N ? N.openUrl(u) : window.open(u, '_blank', 'noopener'); },
    toast: (m) => { if (typeof window.ivassT === 'function') m = window.ivassT(String(m)); return N ? N.toast(m) : toastWeb(m); }, // 🌐 traduit avant l’affichage natif
    version: () => (N ? N.appVersion() : (window.IVASS_WEB_VERSION || 'aperçu')),
    setBars: (color, light) => {
      if (N && N.setBars) { N.setBars(String(color), !!light); return; }
      const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', String(color));
    },
    sendTo: (target, text, subject) => (N && N.sendTo ? N.sendTo(target, text, subject || '') : false),
    files,
    b64of, bytesOf,
    installUpdate: (url) => { if (N && N.installUpdate) N.installUpdate(url); else window.open(url, '_blank', 'noopener'); },
    /** Lien otpauth:// (2FA) : ouvre l'application d'authentification installée (Google Authenticator, Microsoft, 2FAS…). */
    openOtp: (u) => { if (!/^otpauth:\/\/totp\//.test(u)) return; if (A && A.openOtp) A.openOtp(u); else if (I) I.call('openUrl', { url: u }).catch(() => {}); else window.location.href = u; },
    biometrieDispo, biometrie,
    dicter, parler, arreterParole, modeles,
  };

  // ---------- 👆 Biométrie (empreinte, visage, Face ID / Touch ID) : vérification locale, rien n'est envoyé ----------
  async function biometrieDispo() {
    if (A) { if (!A.biometrieDispo) return { ok: false, raison: 'mettez à jour l’application' }; try { return JSON.parse(A.biometrieDispo()); } catch (_) { return { ok: false, raison: 'indisponible' }; } }
    if (I) { try { return await I.call('biometrieDispo', {}); } catch (_) { return { ok: false, raison: 'mettez à jour l’application' }; } }
    // navigateur (version iPhone web) : authentificateur de l'appareil par WebAuthn (Face ID, Touch ID, Windows Hello…)
    if (window.isSecureContext && window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) {
      const ok = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(() => false);
      return ok ? { ok: true, methode: isIOS ? 'Face ID / Touch ID' : 'Biométrie de l’appareil', web: true } : { ok: false, raison: 'non pris en charge par ce navigateur' };
    }
    return { ok: false, raison: 'non pris en charge sur cet appareil' };
  }
  /** true si l'utilisateur est vérifié. Web : la 1re fois (enregistrer = true), une clé locale est créée sur l'appareil. */
  async function biometrie(raison = 'Ivass AI', enregistrer = false) {
    if (A && A.biometrie) {
      const id = 'b' + (++seq) + '_' + Date.now();
      return new Promise((resolve) => { pending.set(id, { resolve: (r) => resolve(r.status === 200), reject: () => resolve(false) }); A.biometrie(id, String(raison).slice(0, 120)); });
    }
    if (I) { const r = await I.call('biometrie', { raison: String(raison).slice(0, 120) }).catch(() => null); return !!(r && r.ok); }
    if (!window.PublicKeyCredential) return false;
    const alea = (n) => crypto.getRandomValues(new Uint8Array(n));
    try {
      let idCle = LS.get('bio-cle');
      if (!idCle || enregistrer) {
        const c = await navigator.credentials.create({ publicKey: { challenge: alea(32), rp: { name: 'Ivass AI' }, user: { id: alea(16), name: 'ivass', displayName: 'Ivass AI' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000 } });
        idCle = b64of(new Uint8Array(c.rawId)); LS.set('bio-cle', idCle);
        return true;
      }
      const a = await navigator.credentials.get({ publicKey: { challenge: alea(32), allowCredentials: [{ type: 'public-key', id: bytesOf(idCle) }], userVerification: 'required', timeout: 60000 } });
      const flags = new Uint8Array(a.response.authenticatorData)[32];
      return !!(flags & 0x04); // bit « utilisateur vérifié »
    } catch (_) { return false; }
  }
})();
