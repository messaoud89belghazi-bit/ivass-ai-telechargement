/* 🎨 Labo créatif mobile — interface. Le cœur (catalogue, créations via le PC, images) est dans labo-core.js. */
(function () {
  'use strict';
  const L = window.LaboCore;
  const PL = window.IvassPlus || null; // séries, garde, styles (plus-core.js, 1.10.54)
  const MU = window.IvassMusique || null; // 🎵 Centre musique (musique-core.js, 1.15)
  let H = null; // hôte fourni par app.js
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const etat = () => Object.assign({ galerie: [], encours: [] }, H.N.read('labo.json') || {});
  const garder = (e) => H.N.write('labo.json', { galerie: e.galerie.slice(0, 300), encours: e.encours.slice(0, 20) });
  const SUIVIS = new Map(); // id → { etat, abort }
  let presence = null, presenceAt = 0;

  async function lirePresence(force) {
    if (!force && presence && Date.now() - presenceAt < 60000) return presence;
    presence = await H.pcPresence().catch(() => null);
    presenceAt = Date.now();
    return presence;
  }
  const pcEnLigne = (p) => !!(p && Date.now() - p.at < 3 * 60000);

  function ouvrir(hote) {
    H = hote;
    reprendre();
    accueil();
  }

  // ---------- accueil : recherche + ateliers + créations en cours ----------
  function accueil() {
    const tuiles = L.ATELIERS.map((a) => `<button class="cp-tuile" data-at="${a.id}"><span class="cp-tuile-i">${a.icone}</span><b>${esc(a.nom)}</b><span>${esc(a.resume)}</span></button>`).join('');
    H.openPanel('🎨 Labo créatif', `
      <input class="field search" id="lbQ" type="search" placeholder="Chercher un outil : vidéo, logo, paroles…">
      <div id="lbRes"></div>
      <div class="card lb-pc" id="lbPc"><p class="help">🖥 Recherche de votre PC…</p></div>
      <div id="lbEncours"></div>
      <div class="cp-decouvrir" id="lbAteliers">${tuiles}</div>
      <p class="help">📱 = sur le téléphone · 🖥 = calculé par votre PC (relié par ☰ → 📱 Synchronisation PC), qui renvoie le fichier ici, chiffré.</p>`, (r) => {
      r.querySelectorAll('[data-at]').forEach((b) => { b.onclick = () => atelier(b.dataset.at); });
      const q = $('#lbQ', r), res = $('#lbRes', r);
      q.oninput = () => {
        const l = L.chercher(q.value);
        res.innerHTML = q.value.trim() ? (l.length ? `<div class="card">${l.map(ligneOutil).join('')}</div>` : '<p class="help">Aucun outil ne correspond.</p>') : '';
        brancherOutils(res);
      };
      dessinerEncours($('#lbEncours', r));
      lirePresence(true).then((p) => { const z = $('#lbPc', r); if (z) z.innerHTML = textePc(p); });
    });
  }
  function textePc(p) {
    if (!H.pcRelie()) return '<p class="help">🖥 PC non relié : les outils 📱 marchent déjà. Pour les vidéos et les images calculées par votre carte graphique, reliez le PC (☰ → 📱 Synchronisation PC).</p>';
    if (!pcEnLigne(p)) return '<p class="help">🖥 PC relié mais Ivass AI n’y est pas ouvert (ou « Répondre au téléphone » est désactivé). Vos demandes l’attendront.</p>';
    const c = p.creations || {};
    const v = (c.video || []).map((m) => esc(m.nom.split(' (')[0]) + (m.gratuit ? ' (gratuit)' : '')).join(', ');
    return `<p class="help">🖥 <b>${esc(p.name || 'PC')}</b> est prêt.${v ? ' Vidéo : ' + v + '.' : ' Aucun moteur vidéo prêt (lancez ComfyUI sur le PC).'}${c.longues ? ' Vidéos longues : oui.' : c.video && c.video.length ? ' Vidéos longues : FFmpeg à installer sur le PC.' : ''}</p>`;
  }
  const ligneOutil = (o) => `<button class="lb-outil" data-outil="${o.id}"><span class="lb-i">${o.icone}</span><span class="lb-t"><b>${esc(o.nom)}</b> <span class="tag">${o.ou === 'pc' ? '🖥 PC' : '📱'}</span><br><small>${esc(o.texte)}</small></span></button>`;
  function brancherOutils(r) { r.querySelectorAll('[data-outil]').forEach((b) => { b.onclick = () => outil(L.tousOutils().find((o) => o.id === b.dataset.outil)); }); }

  // ---------- un atelier : table des matières + outils ----------
  function atelier(id) {
    const a = L.ATELIERS.find((x) => x.id === id);
    if (!a) return;
    const toc = a.sections.map((s, i) => `<li><a href="#" data-sec="${i}">${esc(s.titre.replace(/^\d+\.\s*/, ""))}</a> <small class="muted">(${s.outils.map((o) => esc(o.nom)).join(' · ')})</small></li>`).join('');
    H.openPanel(a.icone + ' ' + a.nom, `
      <button class="btn sm" id="lbRetour">← Tous les ateliers</button>
      <div class="card"><h3>📑 Table des matières</h3><ol class="lb-toc">${toc}</ol></div>
      ${a.sections.map((s, i) => `<div class="card" id="lbSec${i}"><h3>${esc(s.titre)}</h3>${s.outils.map(ligneOutil).join('')}</div>`).join('')}`, (r) => {
      $('#lbRetour', r).onclick = accueil;
      r.querySelectorAll('[data-sec]').forEach((x) => { x.onclick = (e) => { e.preventDefault(); const t = $('#lbSec' + x.dataset.sec, r); t && t.scrollIntoView({ behavior: 'smooth' }); }; });
      brancherOutils(r);
    });
  }

  function outil(o) {
    if (!o) return;
    const [act, arg] = o.action.split(':');
    if (act === 'fusion') return H.openFusion();
    if (act === 'galerie') return galerie();
    if (act === 'recette') return formRecette(o, arg);
    if (act === 'imageTel') return formImageTel(o);
    if (act === 'imagePC') return formPC(o, 'image');
    if (act === 'videoPC') return formPC(o, 'video', Number(arg) || 5);
    if (act === 'musiquePC') return formAudio(o, 'musique');
    if (act === 'bruitagePC') return formAudio(o, 'bruitage');
    if (act === 'sonotheque') return formSono(o);
    if (act === 'projetPC') return formProjet(o);
    if (act === 'hubPC') return formHub(o);
  }
  // ---------- 🎧 sonothèque libre (1.10.54) ----------
  function formSono(o) {
    if (!window.IvassPlusUI) return H.N.toast('Sonothèque indisponible.');
    H.openPanel(o.icone + ' ' + o.nom, `${retourAtelier(o)}<div class="card"><p class="help">Choisissez une collection ou cherchez un son. ▶ écoute sur le téléphone, 💾 enregistre dans ${esc(H.N.files.where())}.</p>
      <div class="px-chips" id="snCols"></div>
      <div class="row" style="gap:8px;margin-top:8px"><input class="field" id="snQ" placeholder="Ex. : bendir, derbouka, pluie, mandole…"><button class="btn primary" id="snGo" aria-label="Chercher">🔎</button></div></div><div class="card" id="snRes"></div>`, (r) => {
      brancherRetour(r);
      window.IvassPlusUI.sonotheque(r);
    });
  }
  const retourAtelier = (o) => `<button class="btn sm" data-retour="${o.atelier}">← ${esc(o.atelierNom)}</button>`;
  const brancherRetour = (r) => { const b = r.querySelector('[data-retour]'); if (b) b.onclick = () => atelier(b.dataset.retour); };
  const formats = (sel) => L.FORMATS.map((f) => `<option ${f === sel ? 'selected' : ''}>${f}</option>`).join('');

  // ---------- recette : la demande part dans une discussion ----------
  function formRecette(o, id) {
    H.openPanel(o.icone + ' ' + o.nom, `${retourAtelier(o)}<div class="card"><p class="help">${esc(o.texte)}</p>
      <textarea class="field" id="lbIdee" rows="4" placeholder="Votre idée…"></textarea>
      <button class="btn primary big" id="lbGo" style="margin-top:10px">✨ Préparer avec mon IA</button></div>`, (r) => {
      brancherRetour(r);
      $('#lbGo', r).onclick = () => { const t = $('#lbIdee', r).value.trim(); if (t.length < 3) return H.N.toast('Décrivez votre idée.'); H.discuter(L.recette(id, t)); };
    });
  }

  // ---------- image sur le téléphone ----------
  function formImageTel(o) {
    const gens = L.generateurs(H.providers(), H.getKey);
    H.openPanel(o.icone + ' ' + o.nom, `${retourAtelier(o)}<div class="card">
      <textarea class="field" id="lbP" rows="4" placeholder="Décrivez l’image (le français marche, l’anglais est souvent plus précis)…"></textarea>
      <div class="row" style="margin-top:8px;gap:8px"><select class="field" id="lbF">${formats('1:1')}</select>
      <select class="field" id="lbG">${gens.map((g) => `<option value="${g.id}">${esc(g.nom)}</option>`).join('')}</select></div>
      ${PL ? `<div class="row" style="margin-top:8px;gap:8px"><select class="field" id="lbNb">${PL.SERIES.map((n) => `<option value="${n}">${n === 1 ? '1 image' : 'Série de ' + n + ' images'}</option>`).join('')}</select>
      <label class="check"><input type="checkbox" id="lbVar" checked><span>Varier cadrages et lumières</span></label></div>` : ''}
      <p class="help">${gens.length > 1 ? 'Avec la clé de votre IA du téléphone (son coût éventuel est facturé par ce service).' : 'Ajoutez une IA OpenAI ou Gemini dans ⚙ Réglages pour plus de qualité ; Pollinations est gratuit.'} Pollinations reçoit votre texte.</p>
      <button class="btn primary big" id="lbGo">🖼 Créer l’image</button></div><div id="lbOut"></div>`, (r) => {
      brancherRetour(r);
      const go = $('#lbGo', r);
      let serieCtrl = null;
      go.onclick = async () => {
        if (serieCtrl) { serieCtrl.abort(); return; }
        const prompt = $('#lbP', r).value.trim();
        if (prompt.length < 3) return H.N.toast('Décrivez l’image.');
        const gen = gens.find((g) => g.id === $('#lbG', r).value);
        if (PL) { const g = PL.garde(prompt); if (!g.ok) return H.N.toast(g.raison); }
        const nb = PL ? Number(($('#lbNb', r) || {}).value) || 1 : 1;
        if (nb > 1) {
          if (gen.id !== 'pollinations' && !confirm(`${nb} images avec ${gen.nom} : chaque image est facturée par ce service. Continuer ?`)) return;
          serieCtrl = new AbortController();
          const pf = window.IvassPlusUI ? window.IvassPlusUI.profil() : { imagesSimultanees: 1 };
          go.textContent = '■ Arrêter la série';
          $('#lbOut', r).innerHTML = `<div class="card"><div class="lb-barre"><i id="lbSb" style="width:2%"></i></div><p class="help" id="lbSt">Série : 0 / ${nb}…</p></div><div class="lb-grille" id="lbGr"></div>`;
          let ok = 0, ko = 0;
          const maj = () => { $('#lbSb', r).style.width = Math.max(2, Math.round(100 * (ok + ko) / nb)) + '%'; $('#lbSt', r).textContent = `Série : ${ok} / ${nb} image(s)${ko ? ' · ' + ko + ' échec(s)' : ''}…`; };
          try {
            await PL.serie({ prompt, nombre: nb, varier: $('#lbVar', r).checked, simultanees: gen.id === 'pollinations' ? 1 : pf.imagesSimultanees, signal: serieCtrl.signal,
              creer: async (p) => { const im = await L.imageTelephone({ http: H.N.http, gen, prompt: p, ratio: $('#lbF', r).value, signal: serieCtrl.signal }); const it = await ranger({ type: 'image', titre: p, modele: im.modele, mime: im.mime, b64: im.b64, ou: 'tel' }); return { it, im }; },
              onImage: ({ im }) => { ok++; maj(); const d = document.createElement('img'); d.className = 'lb-img'; d.alt = 'Image ' + ok + ' de la série'; d.src = `data:${im.mime};base64,${im.b64}`; $('#lbGr', r).appendChild(d); },
              onErreur: () => { ko++; maj(); } });
          } catch (e) { H.N.toast(e.message); }
          $('#lbSt', r).textContent = `✓ Série terminée : ${ok} image(s) dans 🗃 Mes créations${ko ? ', ' + ko + ' échec(s)' : ''}${serieCtrl.signal.aborted ? ' (arrêtée)' : ''}.`;
          serieCtrl = null; go.textContent = '🖼 Créer une autre série';
          return;
        }
        go.disabled = true; go.textContent = '⏳ Création…';
        $('#lbOut', r).innerHTML = '<div class="card"><div class="lb-barre"><i style="width:35%"></i></div><p class="help">Création en cours (10 à 60 s)…</p></div>';
        try {
          const im = await L.imageTelephone({ http: H.N.http, gen, prompt, ratio: $('#lbF', r).value });
          const it = await ranger({ type: 'image', titre: prompt, modele: im.modele, mime: im.mime, b64: im.b64, ou: 'tel' });
          $('#lbOut', r).innerHTML = carteCreation(it, im.b64);
          brancherCreation($('#lbOut', r));
        } catch (e) { $('#lbOut', r).innerHTML = `<div class="card"><p class="help" style="color:var(--danger)">${esc(e.message)}</p></div>`; }
        go.disabled = false; go.textContent = '🖼 Créer une autre image';
      };
    });
  }

  // ---------- image ou vidéo créée par le PC ----------
  function formPC(o, type, duree) {
    H.openPanel(o.icone + ' ' + o.nom, `${retourAtelier(o)}<div class="card">
      <textarea class="field" id="lbP" rows="4" placeholder="${type === 'video' ? 'Décrivez la scène : qui, où, quelle action, quelle caméra…' : 'Décrivez l’image…'}"></textarea>
      <div class="row" style="margin-top:8px;gap:8px">
        <select class="field" id="lbF">${formats(type === 'video' ? '16:9' : '1:1')}</select>
        ${type === 'video' ? `<select class="field" id="lbD">${L.DUREES.map((d) => `<option value="${d}" ${d === duree ? 'selected' : ''}>${d < 60 ? d + ' s' : '1 min'}</option>`).join('')}</select>` : ''}
      </div>
      ${type === 'video' ? '<label class="help" style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="lbSuite"> ➡ Continuer mon dernier film (la suite repart de sa dernière image, mêmes personnages)</label>' : ''}
      <select class="field" id="lbM" style="margin-top:8px"><option value="">Moteur : le meilleur prêt sur le PC</option></select>
      <p class="help" id="lbInfo">🖥 Lecture de l’état du PC…</p>
      <button class="btn primary big" id="lbGo">${type === 'video' ? '🎬 Envoyer au PC' : '🖼 Envoyer au PC'}</button></div><div id="lbOut"></div>`, async (r) => {
      brancherRetour(r);
      const p = H.pcRelie() ? await lirePresence(true) : null;
      const c = (p && p.creations) || {};
      const liste = type === 'video' ? (c.video || []) : (c.image || []);
      $('#lbM', r).innerHTML += liste.map((m) => `<option value="${esc(m.id)}">${esc(m.nom)}${m.cloud ? ' · crédits du service' : m.gratuit ? ' · gratuit' : ''}</option>`).join('');
      $('#lbInfo', r).innerHTML = textePc(p).replace(/^<p class="help">|<\/p>$/g, '') + (type === 'video' ? ' Une vidéo de 30 s ou 1 min enchaîne plusieurs clips : comptez plusieurs minutes (ou plus) selon la carte graphique. Vous pouvez fermer ce panneau : le Labo continue de suivre.' : '');
      $('#lbGo', r).onclick = async () => {
        const d = { type, prompt: $('#lbP', r).value, ratio: $('#lbF', r).value, duree: type === 'video' ? Number($('#lbD', r).value) : undefined, moteur: $('#lbM', r).value || undefined };
        if (type === 'video' && $('#lbSuite', r) && $('#lbSuite', r).checked) d.suite = true;
        const m = liste.find((x) => x.id === d.moteur);
        if (m && m.cloud && !window.confirm(`${m.nom} est un service payant : la création consommera vos crédits chez ce service. Continuer ?`)) return;
        try {
          const id = await L.client(H.mailbox()).demander(d);
          const e = etat(); e.encours.unshift({ id, type, titre: L.demandeValide(d).prompt.slice(0, 120), at: Date.now() }); garder(e);
          suivre(id);
          H.N.toast('Demande envoyée au PC ✓');
          dessinerEncours($('#lbOut', r));
        } catch (err) { H.N.toast(err.message); }
      };
    });
  }

  // ---------- musique ou bruitage créé par le PC (ACE-Step, Stable Audio 3) ----------
  function formAudio(o, type) {
    const mu = type === 'musique';
    const durees = mu ? L.DUREES_MUSIQUE : L.DUREES_SON;
    H.openPanel(o.icone + ' ' + o.nom, `${retourAtelier(o)}<div class="card">
      <textarea class="field" id="lbP" rows="3" placeholder="${mu ? 'Style en anglais : genre, instruments, ambiance, tempo (ex. cinematic orchestral, warm strings, emotional)' : 'Le son en anglais (ex. waves crashing on rocks, seagulls, light wind)'}"></textarea>
      ${mu && PL ? `<p class="help" style="margin-top:8px">Styles prêts :</p><div class="px-chips" id="lbStyles">${PL.STYLES.map((s) => `<button class="btn sm" data-style="${esc(s.id)}">${esc(s.nom)}</button>`).join('')}</div>` : ''}
      ${mu && MU ? `<p class="help" style="margin-top:8px">🎵 Centre musique : catégorie, style, voix, ambiance</p>
        <div class="row" style="gap:8px"><select class="field" id="lbCat">${MU.CATEGORIES.map((c) => `<option value="${esc(c.id)}">${c.icone} ${esc(c.nom)}</option>`).join('')}</select><select class="field" id="lbSous"></select></div>
        <div class="row" style="gap:8px;margin-top:8px"><select class="field" id="lbVoix">${MU.VOIX.map((v) => `<option value="${esc(v.id)}" ${v.id === 'homme-doux' ? 'selected' : ''}>${esc(v.nom)}</option>`).join('')}</select><select class="field" id="lbAmb"><option value="">Ambiance du style</option>${MU.AMBIANCES.map((a) => `<option value="${esc(a.id)}">${esc(a.nom)}</option>`).join('')}</select></div>
        <p class="help" id="lbTempo"></p>` : ''}
      ${mu ? '<textarea class="field" id="lbParoles" rows="4" style="margin-top:8px" placeholder="Paroles (vide = instrumental) : [Verse] … [Chorus] …"></textarea>' : ''}
      ${mu && MU ? '<div class="row" style="gap:8px;margin-top:6px"><button class="btn sm" id="lbStruct">🧩 Structurer</button><button class="btn sm" id="lbAnP">🔍 Analyser les paroles</button></div><div class="help" id="lbAnParoles"></div>' : ''}
      <div class="row" style="margin-top:8px;gap:8px"><select class="field" id="lbD">${durees.map((d) => `<option value="${d}" ${d === (mu ? 30 : 10) ? 'selected' : ''}>${d < 60 ? d + ' s' : d / 60 + ' min'}</option>`).join('')}</select>
      ${mu ? '<select class="field" id="lbL"><option value="fr">français</option><option value="en">anglais</option><option value="ar">arabe</option><option value="es">espagnol</option></select>' : ''}</div>
      <p class="help" id="lbInfo">🖥 Lecture de l’état du PC…</p>
      <button class="btn primary big" id="lbGo">${mu ? '🎼 Envoyer au PC' : '🔊 Envoyer au PC'}</button></div><div id="lbOut"></div>`, async (r) => {
      brancherRetour(r);
      let choix = null; // 🎵 1.15 : style composé par le Centre musique (tempo, tonalité)
      if (mu && MU) {
        const sousDe = () => { const c = MU.CATEGORIES.find((x) => x.id === $('#lbCat', r).value) || MU.CATEGORIES[0]; $('#lbSous', r).innerHTML = c.sous.map((x) => `<option value="${esc(x.id)}">${esc(x.nom)}</option>`).join(''); };
        const maj = () => { choix = MU.composer({ sous: $('#lbSous', r).value, voix: $('#lbVoix', r).value, ambiance: $('#lbAmb', r).value, paroles: $('#lbParoles', r).value }); $('#lbP', r).value = choix.style; $('#lbTempo', r).textContent = `🥁 ${choix.bpm} BPM · 🎹 ${choix.tonalite}${choix.instrumental ? ' · instrumental' : ''}${(MU.sousCategorie(choix.sous) || {}).note ? ' — ' + MU.sousCategorie(choix.sous).note : ''}`; };
        const anP = () => { const a = MU.analyserParoles($('#lbParoles', r).value); $('#lbAnParoles', r).innerHTML = a.vers ? `${a.vers} vers · ${a.sections.map((x) => esc(x.nom)).join(' → ')} · ${a.syllabesMoy} syllabes/vers · ≈ ${a.dureeChantee} s chantées${a.conseils.map((c) => `<br>💡 ${esc(c)}`).join('')}` : 'Pas de paroles : instrumental.'; };
        $('#lbCat', r).onchange = () => { sousDe(); maj(); };
        for (const id of ['#lbSous', '#lbVoix', '#lbAmb', '#lbParoles']) $(id, r).onchange = maj;
        $('#lbStruct', r).onclick = () => { $('#lbParoles', r).value = MU.structurer($('#lbParoles', r).value); anP(); maj(); };
        $('#lbAnP', r).onclick = anP;
        $('#lbP', r).oninput = () => { choix = null; $('#lbTempo', r).textContent = ''; };
        sousDe(); $('#lbSous', r).value = 'kabyle-chanson'; maj();
      }
      const st = $('#lbStyles', r);
      if (st) st.onclick = (e) => { const b = e.target.closest('[data-style]'); const s = b && PL.STYLES.find((x) => x.id === b.dataset.style); if (!s) return; $('#lbP', r).value = PL.promptStyle(s); choix = null; if ($('#lbTempo', r)) $('#lbTempo', r).textContent = ''; H.N.toast(s.nom + (/kabyle|achewiq/.test(s.id) ? ' — ACE-Step ne connaît pas le kabyle : des paroles kabyles seront chantées approximativement.' : '')); };
      const p = H.pcRelie() ? await lirePresence(true) : null;
      const pret = ((p && p.creations && p.creations.audio) || []).includes(type);
      $('#lbInfo', r).innerHTML = textePc(p).replace(/^<p class="help">|<\/p>$/g, '') + (p && pcEnLigne(p) ? (pret ? ` ${mu ? 'ACE-Step' : 'Stable Audio 3'} est prêt sur le PC (≈ ${mu ? '30' : '15'} s de calcul).` : ` ${mu ? 'ACE-Step' : 'Stable Audio 3'} n’est pas vu dans ComfyUI : ouvrez Comfy Desktop sur le PC.`) : '');
      $('#lbGo', r).onclick = async () => {
        const d = { type, prompt: $('#lbP', r).value, duree: Number($('#lbD', r).value), paroles: mu ? $('#lbParoles', r).value : undefined, langue: mu ? $('#lbL', r).value : undefined, ...(mu && choix ? { bpm: choix.bpm, tonalite: choix.tonalite, sous: choix.sous, voix: $('#lbVoix', r).value } : {}) };
        try {
          const id = await L.client(H.mailbox()).demander(d);
          const e = etat(); e.encours.unshift({ id, type, titre: L.demandeValide(d).prompt.slice(0, 120), at: Date.now() }); garder(e);
          suivre(id);
          H.N.toast('Demande envoyée au PC ✓');
          dessinerEncours($('#lbOut', r));
        } catch (err) { H.N.toast(err.message); }
      };
    });
  }

  // ---------- 🚀 Créer mon projet (1.12) : le PC orchestre tout ----------
  function formProjet(o) {
    const DUREES_PJ = [[0, 'Durée : auto'], [30, '30 s'], [60, '1 min'], [180, '3 min'], [300, '5 min'], [600, '10 min'], [1800, '30 min'], [3600, '1 h'], [7200, '2 h']];
    H.openPanel(o.icone + ' ' + o.nom, `${retourAtelier(o)}<div class="card">
      <p class="help">Une phrase suffit, même pour plusieurs livrables. Ex. : « Crée un dessin animé kabyle de 5 minutes sur un petit berger et son chien, avec musique, une affiche et un dossier de presse en PDF. »</p>
      <textarea class="field" id="lbP" rows="4" placeholder="Décrivez votre projet…"></textarea>
      <div id="lbPlan" class="help"></div>
      <div class="row" style="margin-top:8px;gap:8px">
        <select class="field" id="lbD">${DUREES_PJ.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select>
        <select class="field" id="lbL"><option value="">Langue : auto</option><option value="fr">français</option><option value="kab">kabyle</option><option value="ar">arabe</option><option value="en">anglais</option><option value="es">espagnol</option></select></div>
      <div class="row" style="margin-top:8px;gap:8px"><select class="field" id="lbF">${formats('16:9')}</select>
        <select class="field" id="lbQ"><option value="hd">Qualité HD</option><option value="rapide">Rapide (720p)</option></select></div>
      <div id="lbPers" style="margin-top:8px"></div>
      <p class="help" id="lbInfo">🖥 Lecture de l’état du PC…</p>
      <button class="btn primary big" id="lbGo">🚀 Créer mon projet sur le PC</button></div><div id="lbProjets"></div><div id="lbOut"></div>`, async (r) => {
      brancherRetour(r);
      const p = H.pcRelie() ? await lirePresence(true) : null;
      const projets = (p && p.creations && p.creations.projets) || [];
      const ETATS = { nouveau: 'nouveau', 'en-cours': '⏳ en cours', arrete: '⏸ arrêté', fini: '✅ terminé', echec: '⚠ échec', pret: '📋 à relire sur le PC', erreur: '⚠ erreur' };
      $('#lbProjets', r).innerHTML = projets.length ? `<div class="card"><h3>📁 Mes projets sur le PC</h3>${projets.map((x) => `<div class="lb-job"><b>🚀 ${esc(x.titre)}</b> <small class="muted">${esc(ETATS[x.etat] || x.etat)}${x.attendu ? ` · ${+x.faits || 0}/${+x.attendu || 0} plans · ${+x.pourcent || 0} %` : ''}</small>
        <small class="muted">🔍 ${+x.refaits || 0} plan(s) refait(s) automatiquement · ${x.signales ? `<b>${+x.signales || 0} signalé(s)</b>` : 'aucun défaut restant'}</small>
        ${x.signales && x.etat !== 'en-cours' ? `<button class="btn sm" data-refaire="${esc(x.id)}">🔁 Refaire les plans signalés</button>` : ''}</div>`).join('')}</div>` : '';
      // 🧠 1.10.68 : projets orchestrés par le cerveau du PC (plusieurs livrables)
      const orch = (p && p.creations && p.creations.orchestrations) || [];
      const EO = { pret: 'prêt', 'en-cours': '⏳ en cours', arrete: '⏸ arrêté', termine: '✅ livré', partiel: '⚠ livré en partie', erreur: '⚠ erreur' };
      const EL = { 'a-faire': 'à faire', 'en-cours': '⏳', fait: '✅', corrige: '🔧✅', echec: '⚠', ignore: '⏭' };
      if (orch.length) $('#lbProjets', r).insertAdjacentHTML('afterbegin', `<div class="card"><h3>🧠 Projets orchestrés sur le PC</h3>${orch.map((x) => `<div class="lb-job"><b>🧠 ${esc(x.titre)}</b> <small class="muted">${esc(EO[x.etat] || x.etat)} · ${+(x.avancement || {}).faites || 0}/${+(x.avancement || {}).total || 0} tâches · ${+(x.avancement || {}).pct || 0} %</small>
        <small class="muted">${(x.livrables || []).map((l) => `${esc(l.icone)} ${esc(l.titre)} ${esc(EL[l.etat] || '')}`).join(' · ')}</small></div>`).join('')}</div>`);
      // aperçu local de ce que le cerveau va faire (le PC refait le plan avec ses vrais moteurs)
      const CV = window.IvassCerveau;
      const apercu = () => {
        const z = $('#lbPlan', r), v = $('#lbP', r).value.trim(); if (!z) return;
        if (!CV || v.length < 5) { z.innerHTML = ''; return; }
        const c = CV.comprendre(v), n = CV.decomposer(c).length;
        z.innerHTML = `🧠 Le PC va produire : ${c.livrables.map((l) => `${esc(CV.LIVRABLES[l.type].icone)} ${esc(CV.LIVRABLES[l.type].nom)}${l.nombre > 1 ? ' ×' + l.nombre : ''}`).join(' · ')} <small class="muted">(${n} tâches vérifiées et corrigées automatiquement)</small>`;
      };
      $('#lbP', r).addEventListener('input', apercu);
      r.querySelectorAll('[data-refaire]').forEach((b) => { b.onclick = async () => {
        try { const id = await L.client(H.mailbox()).demander({ type: 'refaire', projet: b.dataset.refaire }); const e = etat(); e.encours.unshift({ id, type: 'projet', titre: '🔁 Refaire les plans signalés', at: Date.now() }); garder(e); suivre(id); H.N.toast('Demande envoyée au PC ✓'); dessinerEncours($('#lbOut', r)); } catch (err) { H.N.toast(err.message); }
      }; });
      const persos = (p && p.creations && p.creations.personnages) || [];
      $('#lbPers', r).innerHTML = persos.length ? `<p class="help">🧑 Mes personnages (même visage dans tous les plans, 6 au plus) :</p>${persos.map((x) => `<label class="help" style="display:inline-block;margin-right:10px"><input type="checkbox" value="${esc(x.id)}"> ${esc(x.nom)}</label>`).join('')}` : '';
      $('#lbInfo', r).innerHTML = textePc(p).replace(/^<p class="help">|<\/p>$/g, '') + ' Le projet tourne sur le PC (plusieurs heures pour un long film) et reprend tout seul où il en était ; le résultat reste sur le PC.';
      $('#lbGo', r).onclick = async () => {
        const d = { type: 'projet', prompt: $('#lbP', r).value, duree: Number($('#lbD', r).value), langue: $('#lbL', r).value || undefined, ratio: $('#lbF', r).value, qualite: $('#lbQ', r).value, personnages: [...r.querySelectorAll('#lbPers input:checked')].map((x) => x.value) };
        try {
          const id = await L.client(H.mailbox()).demander(d);
          const e = etat(); e.encours.unshift({ id, type: 'projet', titre: L.demandeValide(d).prompt.slice(0, 120), at: Date.now() }); garder(e);
          suivre(id);
          H.N.toast('Projet envoyé au PC ✓');
          dessinerEncours($('#lbOut', r));
        } catch (err) { H.N.toast(err.message); }
      };
    });
  }

  // ---------- 📚 Hub de connaissances (1.16) : le PC lit, classe et surveille ----------
  function formHub(o) {
    const HC = window.IvassHub;
    const cats = HC ? HC.CATEGORIES.map((c) => `<optgroup label="${esc(c.icone + ' ' + c.nom)}">${c.sous.map((x) => `<option value="${esc(c.id + '/' + x.id)}">${esc(c.nom + ' › ' + x.nom)}</option>`).join('')}</optgroup>`).join('') : '';
    H.openPanel(o.icone + ' ' + o.nom, `${retourAtelier(o)}<div class="card">
      <p class="help">Collez l’adresse d’un site, d’une documentation, d’un PDF en ligne ou d’une vidéo (YouTube, Vimeo…). Le PC la lit, la classe et la surveille. Sans adresse : votre note est ajoutée telle quelle.</p>
      <input class="field" id="lbHu" type="url" placeholder="https://…" autocomplete="off">
      <p class="help" id="lbHt"></p>
      <textarea class="field" id="lbHn" rows="3" placeholder="Note (facultatif) — ou votre texte si vous n’avez pas d’adresse" style="margin-top:8px"></textarea>
      <select class="field" id="lbHc" style="margin-top:8px"><option value="">🧠 Classement automatique</option>${cats}</select>
      <p class="help" id="lbInfo">🖥 Lecture de l’état du PC…</p>
      <button class="btn primary big" id="lbGo">📚 Ajouter au hub du PC</button></div><div id="lbHub"></div><div id="lbOut"></div>`, async (r) => {
      brancherRetour(r);
      const u = $('#lbHu', r), ty = $('#lbHt', r);
      u.oninput = () => { const t = HC && u.value.trim() ? HC.TYPES[HC.typeDe(u.value.trim())] : null; ty.textContent = t ? `${t.icone} Détecté : ${t.nom}` : ''; };
      const p = H.pcRelie() ? await lirePresence(true) : null;
      const hb = p && p.creations && p.creations.hub;
      const ETATS = (HC && HC.ETATS) || {};
      $('#lbHub', r).innerHTML = hb ? `<div class="card"><h3>📚 Hub du PC</h3><p class="help">${+hb.total || 0} source(s)${hb.alertes ? ` · 🔔 <b>${+hb.alertes || 0} alerte(s)</b> (changements, nouvelles versions, pages supprimées)` : ''}</p>
        <p>${(hb.categories || []).map((c) => `<span class="tag">${esc(c.icone)} ${esc(c.nom)} ${+c.n || 0}</span>`).join(' ')}</p>
        ${(hb.recents || []).map((x) => `<div class="lb-job"><b>${esc(((HC && HC.TYPES[x.type]) || {}).icone || '📄')} ${esc(x.titre)}</b> <small class="muted">${esc(x.chemin)} · ${esc(ETATS[x.etat] || x.etat)}</small></div>`).join('')}</div>` : '';
      $('#lbInfo', r).innerHTML = H.pcRelie() ? 'Le PC lira la source et vous dira où il l’a classée.' : '⚠ Reliez d’abord le PC (menu Synchronisation) : le hub est sur le PC.';
      $('#lbGo', r).onclick = async () => {
        const [cat, sous] = ($('#lbHc', r).value || '/').split('/');
        const adr = u.value.trim(), note = $('#lbHn', r).value;
        const d = { type: 'hub', adresse: adr || undefined, note: adr ? note : undefined, prompt: adr ? '' : note, cat: cat || undefined, sous: sous || undefined };
        try {
          const v = L.demandeValide(d);
          const id = await L.client(H.mailbox()).demander(d);
          const e = etat(); e.encours.unshift({ id, type: 'hub', titre: (v.adresse || v.prompt).slice(0, 120), at: Date.now() }); garder(e);
          suivre(id); u.value = ''; $('#lbHn', r).value = ''; ty.textContent = '';
          H.N.toast('Envoyé au hub du PC ✓');
          dessinerEncours($('#lbOut', r));
        } catch (err) { H.N.toast(err.message); }
      };
    });
  }

  // ---------- suivi des créations confiées au PC (continue panneau fermé) ----------
  function reprendre() { for (const j of etat().encours) if (!SUIVIS.has(j.id)) suivre(j.id); }
  function suivre(id) {
    if (SUIVIS.has(id) || !H.pcRelie()) return;
    const ctrl = new AbortController();
    const s = { etat: { etat: 'attente', texte: 'Envoyé, en attente du PC…', pct: 0 }, ctrl };
    SUIVIS.set(id, s);
    const j = etat().encours.find((x) => x.id === id) || { id, type: 'video', titre: '' };
    L.client(H.mailbox()).suivre(id, { signal: ctrl.signal, debut: j.at || Date.now(), onEtat: (e) => { s.etat = e; rafraichir(); } })
      .then(async (fin) => {
        if (fin.b64) {
          const it = await ranger({ type: j.type, titre: fin.titre || j.titre, modele: fin.modele, mime: fin.mime, b64: fin.b64, secondes: fin.secondes, ou: 'pc' });
          H.N.toast(`${({ video: '🎬 Vidéo', image: '🖼 Image', musique: '🎼 Musique', bruitage: '🔊 Son' })[j.type] || 'Création'} reçue du PC ✓ (${it.nom})`);
        } else if (fin.surPC) H.N.toast(fin.texte || 'Fichier resté sur le PC.');
        s.etat = { etat: 'fini', texte: fin.surPC ? fin.texte : '✓ Reçu dans Mes créations', pct: 100 };
      })
      .catch((e) => { s.etat = { etat: 'erreur', texte: e.message, pct: null }; try { if (window.IvassJournalMobile && !ctrl.signal.aborted) window.IvassJournalMobile.noter({ cat: 'generation', libelle: 'Réponse du PC', resultat: /⛔/.test(e.message) ? 'refuse' : 'erreur', detail: e.message }); } catch (_) { /* rien */ } if (!ctrl.signal.aborted) H.N.toast('Labo : ' + e.message); })
      .finally(() => { const e = etat(); e.encours = e.encours.filter((x) => x.id !== id); garder(e); setTimeout(() => { SUIVIS.delete(id); rafraichir(); }, 15000); rafraichir(); });
  }
  function rafraichir() { const z = document.getElementById('lbEncours') || (document.getElementById('lbOut') && document.getElementById('lbOut').querySelector('.lb-encours') ? document.getElementById('lbOut') : null); if (z) dessinerEncours(z); }
  function dessinerEncours(z) {
    if (!z) return;
    const e = etat();
    const items = [...SUIVIS.entries()].map(([id, s]) => ({ id, s, j: e.encours.find((x) => x.id === id) || {} }));
    z.innerHTML = items.length ? `<div class="card lb-encours"><h3>⏳ Créations en cours</h3>${items.map(({ id, s, j }) => `
      <div class="lb-job"><b>${({ image: '🖼', video: '🎬', musique: '🎼', bruitage: '🔊', projet: '🚀', hub: '📚' })[j.type] || '🎬'} ${esc((j.titre || '').slice(0, 60))}</b>
      <div class="lb-barre"><i style="width:${s.etat.pct == null ? 8 : Math.max(3, s.etat.pct)}%"></i></div>
      <small class="${s.etat.etat === 'erreur' ? 'lb-err' : 'muted'}">${esc(s.etat.texte || s.etat.etat)}</small>
      ${['fini', 'erreur'].includes(s.etat.etat) ? '' : `<button class="btn sm" data-annul="${esc(id)}">Annuler</button>`}</div>`).join('')}</div>` : '';
    z.querySelectorAll('[data-annul]').forEach((b) => { b.onclick = async () => { try { await L.client(H.mailbox()).annuler(b.dataset.annul); H.N.toast('Annulation demandée au PC.'); } catch (err) { H.N.toast(err.message); } }; });
  }

  // ---------- galerie ----------
  async function ranger({ type, titre, modele, mime, b64, secondes, ou }) {
    const bin = atob(b64); const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const f = await H.N.files.save(L.nomFichier(type, titre, mime), u8, mime);
    const it = { nom: f.name, type, mime, titre: String(titre || '').slice(0, 200), modele: modele || '', secondes: secondes || null, ou, at: Date.now(), taille: u8.length };
    const e = etat(); e.galerie.unshift(it); garder(e);
    return it;
  }
  function carteCreation(it, b64) {
    const media = it.type === 'image' && b64 ? `<img class="lb-img" src="data:${esc(it.mime)};base64,${b64}" alt="">` : `<div class="lb-vid">${({ video: '🎬', image: '🖼', musique: '🎼', bruitage: '🔊' })[it.type] || '📄'}</div>`;
    return `<div class="card lb-crea">${media}<b>${esc(it.titre.slice(0, 90))}</b><small class="muted">${esc(it.modele)}${it.secondes ? ' · ' + Math.round(it.secondes) + ' s' : ''} · ${it.ou === 'pc' ? '🖥 PC' : '📱'} · ${new Date(it.at).toLocaleString(window.ivassLocale || 'fr-FR')}</small>
      <div class="row" style="gap:6px;margin-top:6px"><button class="btn sm" data-ouvrir="${esc(it.nom)}" data-mime="${esc(it.mime)}">▶ Ouvrir</button><button class="btn sm" data-partager="${esc(it.nom)}" data-mime="${esc(it.mime)}">📤 Partager</button><button class="btn sm" data-retirer="${esc(it.nom)}">Retirer</button></div></div>`;
  }
  function brancherCreation(r, apres) {
    r.querySelectorAll('[data-ouvrir]').forEach((b) => { b.onclick = () => H.N.files.open(b.dataset.ouvrir, b.dataset.mime).then((ok) => { if (!ok) H.N.toast('Fichier introuvable.'); }); });
    r.querySelectorAll('[data-partager]').forEach((b) => { b.onclick = () => H.N.files.share(b.dataset.partager, b.dataset.mime); });
    r.querySelectorAll('[data-retirer]').forEach((b) => { b.onclick = () => { const e = etat(); e.galerie = e.galerie.filter((x) => x.nom !== b.dataset.retirer); garder(e); H.N.toast(`Retiré de la galerie (le fichier reste dans ${H.N.files.where()}).`); apres ? apres() : b.closest('.lb-crea').remove(); }; });
  }
  function galerie() {
    const e = etat();
    H.openPanel('🗃 Mes créations', `<button class="btn sm" id="lbRetour">← Labo</button><p class="help">${e.galerie.length} création${e.galerie.length > 1 ? 's' : ''} · fichiers dans ${esc(H.N.files.where())}</p><div id="lbGal">${e.galerie.map((it) => carteCreation(it, '')).join('') || '<p class="muted">Rien encore : créez une image ou une vidéo.</p>'}</div>`, (r) => {
      $('#lbRetour', r).onclick = accueil;
      brancherCreation(r, galerie);
      // aperçus des images (chargés après coup, les plus récentes d'abord)
      (async () => {
        const cartes = r.querySelectorAll('.lb-crea');
        for (let i = 0; i < Math.min(cartes.length, 24); i++) {
          const it = e.galerie[i];
          if (!it || it.type !== 'image') continue;
          try { const f = await H.N.files.get(it.nom, it.mime); const v = cartes[i].querySelector('.lb-vid'); if (f && v) v.outerHTML = `<img class="lb-img" src="data:${esc(f.mime || it.mime)};base64,${f.b64}" alt="">`; } catch (_) { /* aperçu facultatif */ }
        }
      })();
    });
  }

  window.LaboUI = { ouvrir, _etat: () => ({ suivis: SUIVIS.size }) };
})();
