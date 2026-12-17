/* ⵣ Centre kabyle mobile (1.11) — traduction, écriture, correction, tifinagh, glossaire, voix et dictée kabyles
   sur le téléphone. Le cœur est partagé avec le PC (kabyle-core.js, voix-kab-core.js). La voix et la dictée
   tournent sur l'appareil (onnxruntime-web, vendor/ort) : aucun son n'est envoyé sur Internet. */
(function () {
  'use strict';
  const K = window.IvassKabyle, VK = window.IvassVoixKab;
  let H = null; // hôte : { N, openPanel, chat({system,messages,maxTokens}) }
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const DEF = { mode: 'auto', niveau: 'courant', glossaire: [], dicteeKab: true, voixKab: true };
  const reglages = () => Object.assign({}, DEF, (H && H.N.read('kabyle.json')) || {});
  const garder = (r) => H.N.write('kabyle.json', r);
  const installes = { voix: false, dictee: false };
  const suivis = {}; // id → { ctrl, recu, total }

  // ---------- moteur (chargé à la demande) ----------
  let ortP = null, moteur = null;
  function chargerOrt() {
    if (window.ort) return Promise.resolve(window.ort);
    return ortP || (ortP = new Promise((ok, ko) => {
      const s = document.createElement('script'); s.src = 'vendor/ort/ort.wasm.min.js';
      s.onload = () => {
        const o = window.ort; if (!o) return ko(new Error('Moteur indisponible.'));
        o.env.wasm.wasmPaths = new URL('vendor/ort/', location.href).href;
        o.env.wasm.numThreads = self.crossOriginIsolated ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)) : 1;
        ok(o);
      };
      s.onerror = () => { ortP = null; ko(new Error('Moteur indisponible.')); };
      document.head.appendChild(s);
    }));
  }
  async function leMoteur() {
    if (moteur) return moteur;
    const ort = await chargerOrt();
    moteur = VK.Moteur({ ort, octets: (id) => window.Native.modeles.octets(VK.MODELES[id].fichier) });
    return moteur;
  }
  async function verifierInstalles() {
    const M = window.Native && window.Native.modeles; if (!M) return installes;
    for (const id of Object.keys(VK.MODELES)) installes[id] = (await M.taille(VK.MODELES[id].fichier).catch(() => 0)) === VK.MODELES[id].taille;
    return installes;
  }

  // ---------- 🔊 voix ----------
  let audio = null, arretVoix = false;
  function arreter() { arretVoix = true; if (audio) { try { audio.pause(); } catch (_) { /* rien */ } URL.revokeObjectURL(audio.src); audio = null; } }
  /** Lit un texte kabyle avec la voix kabyle (phrase par phrase) ; sans modèle → voix du système. */
  async function parler(texte, vitesse) {
    arreter(); arretVoix = false;
    if (!installes.voix) return window.Native.parler ? window.Native.parler(texte, 'fr') : undefined;
    const m = await leMoteur();
    const phrases = VK.decouper(texte, 250);
    let suivant = phrases.length ? m.parler(phrases[0], { vitesse }) : null;
    for (let i = 0; i < phrases.length && !arretVoix; i++) {
      const a = await suivant;
      suivant = i + 1 < phrases.length ? m.parler(phrases[i + 1], { vitesse }) : null; // la phrase suivante se prépare pendant la lecture
      if (arretVoix || !a.length) continue;
      audio = new Audio(URL.createObjectURL(new Blob([VK.encoderWav(a)], { type: 'audio/wav' })));
      await new Promise((ok) => { audio.onended = audio.onerror = ok; audio.play().catch(ok); });
      if (audio) { URL.revokeObjectURL(audio.src); audio = null; }
    }
  }

  // ---------- 🎙 dictée ----------
  let enr = null;
  /** Enregistre jusqu'à l'appel de fin(), puis transcrit. → { fin: () => Promise<texte>, annuler } */
  async function enregistrer() {
    if (!installes.dictee) throw new Error('Téléchargez d’abord la dictée kabyle (ⵣ Centre kabyle).');
    if (!navigator.mediaDevices || !self.MediaRecorder) throw new Error('Micro indisponible sur cet appareil.');
    enr = VK.Enregistreur();
    await enr.demarrer();
    const e = enr;
    return {
      async fin(progression) { const a = await e.arreter(); enr = null; if (a.length < VK.SR * 0.3) return ''; return (await leMoteur()).transcrire(a, { progression }); },
      annuler() { e.annuler(); enr = null; },
    };
  }

  // ---------- intégration à la discussion ----------
  function consignePour(texte) {
    if (!K) return '';
    const r = reglages();
    if (r.mode === 'jamais') return '';
    if (r.mode !== 'toujours' && !K.detecter(texte).kabyle) return '';
    return K.consigne({ niveau: r.niveau, glossaire: r.glossaire, texte });
  }
  const dicteeActive = () => { const r = reglages(); return !!(r.dicteeKab && installes.dictee && r.mode === 'toujours'); };
  const voixPour = (texte) => { const r = reglages(); return !!(r.voixKab && installes.voix && K && (r.mode === 'toujours' || K.detecter(texte).kabyle)); };

  // ---------- panneau ----------
  const LANG_OPT = (sel) => Object.keys(K.NOMS).map((k) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(K.NOMS[k])}</option>`).join('');
  const mo = (n) => Math.round(n / 1e6) + ' Mo';
  function htmlModeles() {
    return Object.values(VK.MODELES).map((m) => {
      const s = suivis[m.id];
      const barre = s ? `<div class="kb-barre"><i style="width:${s.total ? Math.round(s.recu / s.total * 100) : 0}%"></i></div><p class="help">${mo(s.recu)} / ${mo(s.total || m.taille)}</p><button class="btn sm" data-annuler="${m.id}">Annuler</button>` : '';
      const act = s ? '' : installes[m.id] ? `<span class="tag">✓ installé</span> <button class="btn sm" data-suppr="${m.id}">🗑</button>` : `<button class="btn sm primary" data-telecharger="${m.id}">⬇ Télécharger (${mo(m.taille)})</button>`;
      return `<div class="kb-modele"><b>${esc(m.nom)}</b> ${act}<p class="help">Licence : ${esc(m.licence)} · source ${esc(m.source)}</p>${barre}</div>`;
    }).join('');
  }
  function ouvrir(hote) {
    H = hote;
    if (!K || !VK) return H.N.toast('Centre kabyle indisponible.');
    verifierInstalles().then(dessiner, dessiner);
  }
  function dessiner() {
    const r = reglages();
    H.openPanel('ⵣ Centre kabyle', `
      <div class="card"><h3>Langue des réponses</h3>
        <select class="field" id="kmMode"><option value="auto" ${r.mode === 'auto' ? 'selected' : ''}>Automatique : en kabyle si j’écris en kabyle</option><option value="toujours" ${r.mode === 'toujours' ? 'selected' : ''}>Toujours en kabyle</option><option value="jamais" ${r.mode === 'jamais' ? 'selected' : ''}>Jamais</option></select>
        <select class="field" id="kmNiv" style="margin-top:8px">${Object.keys(K.NIVEAUX).map((k) => `<option value="${k}" ${k === r.niveau ? 'selected' : ''}>${esc(k)} — ${esc(K.NIVEAUX[k])}</option>`).join('')}</select>
        <label class="row" style="margin-top:8px"><input type="checkbox" id="kmDic" ${r.dicteeKab ? 'checked' : ''}> 🎙 Micro en kabyle (mode « Toujours »)</label>
        <label class="row"><input type="checkbox" id="kmVx" ${r.voixKab ? 'checked' : ''}> 🔊 Lire les réponses kabyles avec la voix kabyle</label></div>
      <div class="card"><h3>🗣 Voix et dictée sur le téléphone</h3><p class="help">Sans Internet une fois téléchargées. Rien n’est envoyé : le son reste sur l’appareil. Préférez le Wi-Fi.</p><div id="kmModeles">${htmlModeles()}</div></div>
      <div class="card"><h3>🔊 Écouter</h3><textarea class="field" id="kmLire" rows="3" placeholder="Azul fell-awen…"></textarea>
        <div class="row" style="margin-top:8px;gap:8px"><button class="btn primary" id="kmEcouter">🔊 Écouter</button><button class="btn" id="kmStop">■</button><button class="btn" id="kmMicLire">🎙 Dicter</button></div><p class="help" id="kmVxMsg"></p></div>
      <div class="card kc" id="kmCours"></div>
      <div class="card"><h3>🌍 Traduire</h3>
        <div class="row" style="gap:8px"><select class="field" id="kmDe">${LANG_OPT('fr')}</select><select class="field" id="kmVers">${LANG_OPT('kab')}</select></div>
        <textarea class="field" id="kmTxt" rows="3" style="margin-top:8px"></textarea>
        <div class="row" style="margin-top:8px;gap:8px"><button class="btn primary" id="kmTrad">Traduire</button><button class="btn" id="kmCorr">✓ Corriger le kabyle</button><button class="btn" id="kmMicTxt">🎙</button></div>
        <div id="kmRes"></div></div>
      <div class="card"><h3>✍️ Écrire en kabyle</h3><select class="field" id="kmGenre">${Object.keys(K.GENRES).map((k) => `<option value="${k}">${esc(k)}</option>`).join('')}</select>
        <input class="field" id="kmSujet" placeholder="Sujet (kabyle ou français)" style="margin-top:8px"><button class="btn primary" id="kmEcrire" style="margin-top:8px">Écrire</button><div id="kmEcr"></div></div>
      <div class="card"><h3>📖 Glossaire</h3><div class="row" style="gap:8px"><input class="field" id="kmGk" placeholder="kabyle"><input class="field" id="kmGf" placeholder="français"><button class="btn" id="kmGadd">＋</button></div>
        <p class="help">${r.glossaire.length} mot(s) : l’IA les respecte.</p><div>${r.glossaire.slice(-30).reverse().map((g) => `<span class="tag">${esc(g.kab)} = ${esc(g.fr)}</span> `).join('')}</div>
        <details style="margin-top:8px"><summary>Lexique de base</summary><p>${K.LEXIQUE.map(([k, f]) => `<b>${esc(k)}</b> ${esc(f)}`).join(' · ')}</p></details></div>`, monter);
  }
  function monter(z) {
    const maj = (f) => { const r = reglages(); f(r); garder(r); };
    $('#kmMode', z).onchange = (e) => maj((r) => { r.mode = e.target.value; });
    $('#kmNiv', z).onchange = (e) => maj((r) => { r.niveau = e.target.value; });
    $('#kmDic', z).onchange = (e) => maj((r) => { r.dicteeKab = e.target.checked; });
    $('#kmVx', z).onchange = (e) => maj((r) => { r.voixKab = e.target.checked; });
    const zm = $('#kmModeles', z);
    // 🎓 1.12 : Mode Enseignement (même cœur et même interface que le PC)
    const zc = $('#kmCours', z);
    if (zc && window.IvassKabyleCoursUI && window.IvassKabyleCours) {
      let sess = null;
      window.IvassKabyleCoursUI.monter(zc, {
        lire: (x) => parler(x),
        micro: { dispo: () => !!installes.dictee, demarrer: async () => { sess = await enregistrer(); }, arreter: async () => { const s = sess; sess = null; return s ? s.fin() : ''; } },
        charger: () => H.N.read('kabyle-cours.json') || {},
        sauver: (d) => H.N.write('kabyle-cours.json', d),
        genererLecon: (th, niv) => { const g = window.IvassGarde ? window.IvassGarde.verifier(th) : { ok: true }; if (g && g.ok === false) throw new Error(g.raison || 'Thème refusé par les règles de contenu.'); const C = window.IvassKabyleCours; const m = C.messagesLecon(th, niv); return H.chat({ messages: m, maxTokens: 2000 }); },
        toast: (m) => H.N.toast(m),
        cls: { btn: 'btn', petit: 'sm', primaire: 'primary', champ: 'field' },
      });
    }
    const redessiner = () => { if (document.body.contains(zm)) zm.innerHTML = htmlModeles(); };
    zm.onclick = async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.telecharger) {
        const m = VK.MODELES[b.dataset.telecharger];
        const s = suivis[m.id] = { ctrl: new AbortController(), recu: 0, total: m.taille }; redessiner();
        let der = 0;
        try {
          await window.Native.modeles.telecharger(m, (recu, total) => { s.recu = recu; s.total = total || m.taille; if (Date.now() - der > 400) { der = Date.now(); redessiner(); } }, s.ctrl.signal);
          installes[m.id] = true; H.N.toast('✓ ' + m.nom + ' installée');
        } catch (er) { if (!s.ctrl.signal.aborted) H.N.toast(er.message); }
        delete suivis[m.id]; redessiner();
      } else if (b.dataset.annuler) { const s = suivis[b.dataset.annuler]; if (s) s.ctrl.abort(); }
      else if (b.dataset.suppr) { const m = VK.MODELES[b.dataset.suppr]; await window.Native.modeles.supprimer(m.fichier); installes[m.id] = false; moteur = null; redessiner(); }
    };
    const msg = $('#kmVxMsg', z);
    $('#kmEcouter', z).onclick = async () => {
      const t = $('#kmLire', z).value.trim(); if (!t) return;
      msg.textContent = installes.voix ? '⏳ Préparation de la voix…' : 'Voix kabyle non installée : voix du téléphone.';
      try { await parler(t); msg.textContent = ''; } catch (er) { msg.textContent = er.message; }
    };
    $('#kmStop', z).onclick = arreter;
    const micVers = (btn, champ) => {
      let session = null;
      btn.onclick = async () => {
        if (session) { const s = session; session = null; btn.textContent = '⏳'; try { const t = await s.fin((p) => { champ.value = p; }); if (t) champ.value = (champ.dataset.avant || '') + t; } catch (er) { H.N.toast(er.message); } btn.textContent = '🎙'; btn.classList.remove('kb-rec'); return; }
        try { champ.dataset.avant = champ.value.trim() ? champ.value.trimEnd() + ' ' : ''; session = await enregistrer(); btn.textContent = '■ Fin'; btn.classList.add('kb-rec'); } catch (er) { H.N.toast(er.message); }
      };
    };
    micVers($('#kmMicLire', z), $('#kmLire', z));
    micVers($('#kmMicTxt', z), $('#kmTxt', z));
    const resultat = (el, texte) => {
      el.innerHTML = `<div class="card bubble" style="margin-top:8px;white-space:pre-wrap">${esc(texte)}</div><div class="row" style="gap:8px"><button class="btn sm" data-copier>📋 Copier</button><button class="btn sm" data-ecouter>🔊 Écouter</button></div>`;
      $('[data-copier]', el).onclick = () => { H.N.copy(texte); H.N.toast('Copié'); };
      $('[data-ecouter]', el).onclick = () => parler(texte).catch((er) => H.N.toast(er.message));
    };
    const occupe = async (el, f) => { el.innerHTML = '<p class="help">⏳…</p>'; try { resultat(el, await f()); } catch (er) { el.innerHTML = `<p class="help">${esc(er.message)}</p>`; } };
    $('#kmTrad', z).onclick = () => occupe($('#kmRes', z), async () => {
      const t = $('#kmTxt', z).value.trim(); if (!t) throw new Error('Écrivez un texte.');
      const p = K.traduirePlan($('#kmDe', z).value, $('#kmVers', z).value);
      let x = p.avant ? K[p.avant](t) : t;
      if (!p.direct) { const m = K.messagesTraduction(x, p.de, p.vers, reglages().glossaire); x = await H.chat({ system: m.system, messages: m.messages, maxTokens: 3000 }); }
      return p.apres ? K[p.apres](x) : x;
    });
    $('#kmCorr', z).onclick = () => occupe($('#kmRes', z), async () => {
      const t = $('#kmTxt', z).value.trim(); if (!t) throw new Error('Écrivez un texte.');
      const m = K.messagesCorrection(t, reglages().glossaire); return H.chat({ system: m.system, messages: m.messages, maxTokens: 3000 });
    });
    $('#kmEcrire', z).onclick = () => occupe($('#kmEcr', z), async () => {
      const r = reglages(); const m = K.messagesEcriture({ genre: $('#kmGenre', z).value, sujet: $('#kmSujet', z).value, niveau: r.niveau, glossaire: r.glossaire });
      return H.chat({ system: m.system, messages: m.messages, maxTokens: 4000 });
    });
    $('#kmGadd', z).onclick = () => { try { maj((r) => { r.glossaire = K.ajouterGlossaire(r.glossaire, $('#kmGk', z).value, $('#kmGf', z).value); }); dessiner(); } catch (er) { H.N.toast(er.message); } };
  }

  /** Initialisation au démarrage : savoir quels modèles sont installés (pour le micro et la voix de la discussion). */
  function init(hote) { H = hote; if (VK && window.Native && window.Native.modeles) verifierInstalles().catch(() => {}); }

  window.IvassKabyleMobile = { init, ouvrir, consignePour, dicteeActive, voixPour, parler, arreter, enregistrer, installes };
})();
