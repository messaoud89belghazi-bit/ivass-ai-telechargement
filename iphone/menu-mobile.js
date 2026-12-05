/**
 * Ivass AI Mobile — 🖱 menu du clic droit / de l'appui long, propre à chaque élément, en français
 * (ou dans la langue choisie), et toucher sur les images et vidéos = visionneuse.
 *  - image : ouvrir en grand, zoom + / −, copier, télécharger, enregistrer, utiliser, décrire, lire le texte ;
 *  - vidéo / son : lire / pause, couper le son, boucle, vitesse, plein écran, télécharger, utiliser, transcrire ;
 *  - champ de saisie : correction IA (orthographe, grammaire, vocabulaire, réécriture, traduction) dans la
 *    langue choisie, couper / copier / coller / tout sélectionner, joindre un fichier ;
 *  - texte sélectionné dans la discussion : copier, citer, expliquer, traduire, rechercher.
 * Aucun script en ligne (CSP). Développé par Messaoud BELGHAZI.
 */
(function (root) {
  'use strict';
  const V = root.IvassVisionneuse;
  const M = () => root.IvassMobile || {};
  const T = (s) => (typeof root.ivassT === 'function' ? root.ivassT(s) : s);
  const dire = (t) => { const m = M(); if (m.toast) m.toast(t); };
  const saisie = () => document.getElementById('input');
  const MEDIAS = '#messages .thumbs img, #messages .files video, #messages .files audio, #messages .lvr-img img, #messages .lvr-video, #messages .bubble img, #attachBar img, #attachBar video, #attachBar [data-audio]';

  // ------------------------------------------------------------------ correction IA dans la langue choisie
  const CORRECTEUR = `Tu es un correcteur professionnel. Corrige le texte DANS SA PROPRE LANGUE (par défaut : {LANGUE}, la langue choisie par l'utilisateur) ; ne le traduis jamais.
Corrige l'orthographe, la grammaire, les accords, la conjugaison, la ponctuation, les majuscules et les fautes de vocabulaire (mot impropre, anglicisme, barbarisme).
Garde EXACTEMENT le sens, le ton, la longueur et la mise en forme (retours à la ligne, listes, code, liens, noms propres, termes techniques).
Ne reformule pas inutilement et n'ajoute rien. Si une partie est du code, laisse-la intacte.
Réponds UNIQUEMENT avec le texte corrigé, sans guillemets, sans commentaire.`;
  const MODES = {
    fix: null,
    pro: 'Améliore légèrement le style pour un ton professionnel, clair et poli, sans changer le sens ni ajouter d\'information.',
    vocab: 'Enrichis le vocabulaire : remplace les mots vagues, familiers ou répétés par des mots plus justes, précis et soutenus, sans changer le sens ni la longueur.',
    simple: 'Simplifie le texte : phrases courtes, mots courants, compréhensible par tous, sans perdre d\'information.',
    court: 'Raccourcis le texte d\'environ un tiers en gardant toutes les idées importantes.',
  };
  async function corriger(mode) {
    const z = saisie(); const m = M();
    if (!z || !z.value.trim()) return dire(T('Écrivez d’abord un texte.'));
    if (!m.demander || !m.peutDemander || !m.peutDemander()) return dire(T('Ajoutez d’abord une IA dans 🔑 Réglages pour corriger le texte.'));
    const a = z.selectionStart, b = z.selectionEnd, partiel = b > a;
    const texte = partiel ? z.value.slice(a, b) : z.value;
    const L = m.langue();
    let sys = CORRECTEUR.replace('{LANGUE}', L.nom);
    if (MODES[mode]) sys = sys.replace('Ne reformule pas inutilement et n\'ajoute rien.', MODES[mode] + ' Corrige aussi toutes les fautes.');
    if (mode === 'traduire') sys = `Tu es un traducteur professionnel. Traduis le texte en ${L.nom} naturel et correct, en gardant le sens, le ton et la mise en forme (retours à la ligne, listes, code, liens, noms propres). Si une partie est du code, laisse-la intacte.\nRéponds UNIQUEMENT avec la traduction, sans guillemets, sans commentaire.`;
    z.classList.add('iv-correction'); dire(T('✨ Correction en cours…'));
    try {
      let t = await m.demander(`Texte à corriger (entre les balises) :\n<texte>\n${texte.slice(0, 12000)}\n</texte>`, sys, Math.min(8000, Math.ceil(texte.length / 2) + 400));
      t = String(t || '').trim().replace(/^<texte>\s*|\s*<\/texte>$/g, '').replace(/^```[\w-]*\n([\s\S]*?)\n```$/, '$1').trim();
      if (!t) throw new Error(T('Réponse vide.'));
      const lead = texte.match(/^\s*/)[0], trail = texte.match(/\s*$/)[0];
      const avant = z.value;
      z.value = partiel ? avant.slice(0, a) + lead + t + trail + avant.slice(b) : lead + t + trail;
      z.dispatchEvent(new Event('input', { bubbles: true }));
      if (m.grow) m.grow();
      precedent = avant;
      dire(avant === z.value ? T('✓ Aucune faute trouvée') : T('✓ Texte corrigé — « Annuler la correction » pour revenir'));
    } catch (e) { dire('⚠ ' + (e && e.message || e)); }
    z.classList.remove('iv-correction');
  }
  let precedent = null;

  // ------------------------------------------------------------------ menu (feuille en bas sur téléphone, menu flottant à la souris)
  let ouvert = null;
  function fermer() { if (ouvert) { ouvert.remove(); ouvert = null; } }
  function montrer(titre, items, x, y, souris) {
    fermer();
    const fond = document.createElement('div'); fond.className = 'ivm-fond' + (souris ? ' ivm-souris' : '');
    const box = document.createElement('div'); box.className = 'ivm'; box.setAttribute('role', 'menu');
    const tracer = (liste, sous) => {
      box.innerHTML = (titre ? `<div class="ivm-titre">${sous ? '<button class="ivm-retour" data-r="1">‹</button>' : ''}${esc(T(sous || titre))}</div>` : '') +
        liste.map((it, i) => (it === '-' ? '<div class="ivm-sep"></div>' : `<button class="ivm-it" role="menuitem" data-i="${i}"${it.off ? ' disabled' : ''}>${esc(T(it.t))}${it.sous ? '<span class="ivm-fl">›</span>' : ''}</button>`)).join('');
      box.onclick = (e) => {
        if (e.target.closest('[data-r]')) return tracer(items, null);
        const b = e.target.closest('[data-i]'); if (!b) return;
        const it = liste[+b.dataset.i];
        if (it.sous) return tracer(it.sous, it.t);
        fermer(); Promise.resolve().then(it.f).catch((er) => dire('⚠ ' + (er && er.message || er)));
      };
    };
    tracer(items, null);
    fond.appendChild(box); document.body.appendChild(fond); ouvert = fond;
    fond.addEventListener('pointerdown', (e) => { if (e.target === fond) { e.preventDefault(); fermer(); } });
    fond.addEventListener('contextmenu', (e) => { e.preventDefault(); fermer(); });
    if (souris) {
      const r = box.getBoundingClientRect();
      box.style.left = Math.max(6, Math.min(x, innerWidth - r.width - 6)) + 'px';
      box.style.top = Math.max(6, Math.min(y, innerHeight - r.height - 6)) + 'px';
    }
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ouvert) fermer(); });

  // ------------------------------------------------------------------ actions sur les médias
  const srcDe = (m) => m.dataset.audio || m.currentSrc || m.src || '';
  const typeDe = (m) => (m.dataset.audio || m.tagName === 'AUDIO' ? 'audio' : m.tagName === 'VIDEO' ? 'video' : 'image');
  const nomDe = (m) => V.nomDe(srcDe(m), m.dataset.nom || m.getAttribute('alt') || '', typeDe(m));
  function voisins(m) {
    const bloc = m.closest('#attachBar') || m.closest('.msg') || document;
    const tous = [...bloc.querySelectorAll('.thumbs img, .files video, .files audio, .lvr-img img, .lvr-video, .bubble img, #attachBar img, #attachBar video, #attachBar [data-audio]')];
    return { liste: tous.map((x) => ({ src: srcDe(x), nom: x.dataset.nom || '', type: typeDe(x) })).filter((x) => x.src), index: Math.max(0, tous.indexOf(m)) };
  }
  function ouvrir(m) { const v = voisins(m); V.ouvrir({ src: srcDe(m), nom: m.dataset.nom || '', type: typeDe(m), liste: v.liste, index: v.index }); }
  async function enregistrer(src, nom) {
    const b = await V.blobDe(src);
    const r = M().enregistrer ? await M().enregistrer(nom, new Uint8Array(await b.arrayBuffer()), b.type) : null;
    if (r) { dire('💾 ' + T('Enregistré :') + ' ' + (r.where ? r.where + ' › ' : '') + (r.name || nom)); return; }
    const u = URL.createObjectURL(b); const a = document.createElement('a'); a.href = u; a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
  }
  async function utiliser(src, nom, type) {
    const b = await V.blobDe(src);
    const f = new File([b], V.nomDe(src, nom, type), { type: b.type || (type === 'image' ? 'image/png' : type === 'video' ? 'video/mp4' : 'audio/mpeg') });
    if (M().joindre) await M().joindre([f]);
  }
  const dansPieces = (m) => !!m.closest('#attachBar');
  const indexPiece = (m) => { const c = m.closest('.chip'); return c ? [...c.parentNode.children].indexOf(c) : -1; };
  async function demander(m, q) {
    if (!dansPieces(m)) await utiliser(srcDe(m), m.dataset.nom || '', typeDe(m));
    setTimeout(() => M().envoyer && M().envoyer(T(q)), 150);
  }
  function itemsImage(m) {
    const src = srcDe(m), nom = nomDe(m);
    const zoom = (v) => () => { if (!V.estOuverte()) ouvrir(m); setTimeout(() => V.agir(v), 60); };
    return [
      { t: '🔍 Ouvrir en grand', f: () => ouvrir(m) },
      { t: '🔎 Zoom', sous: [{ t: '➕ Agrandir (+)', f: zoom('plus') }, { t: '➖ Réduire (−)', f: zoom('moins') }, { t: '100 % (taille réelle)', f: zoom('cent') }, { t: '⤢ Ajuster à l’écran', f: zoom('ajuster') }] },
      '-',
      { t: '📋 Copier l’image', f: async () => { await V.hooks.copier(src); dire(T('Image copiée')); } },
      { t: '⤓ Télécharger', f: () => enregistrer(src, nom) },
      { t: '💾 Enregistrer l’image', f: () => enregistrer(src, nom) },
      { t: '↗ Partager', off: !navigator.share, f: async () => { const b = await V.blobDe(src); const fi = new File([b], nom, { type: b.type }); if (navigator.canShare && navigator.canShare({ files: [fi] })) await navigator.share({ files: [fi] }); else await navigator.share({ title: nom }); } },
      '-',
      ...(dansPieces(m) ? [] : [{ t: '↪ Utiliser dans la discussion', f: async () => { await utiliser(src, nom, 'image'); dire(T('Ajouté au message')); } }]),
      { t: '🧠 Décrire l’image', f: () => demander(m, 'Décris cette image en détail : ce qu’elle montre, le contexte, les éléments importants.') },
      { t: '🔤 Extraire le texte de l’image', f: () => demander(m, 'Transcris fidèlement tout le texte visible sur cette image, en gardant la mise en forme.') },
      ...(dansPieces(m) ? ['-', { t: '✕ Retirer du message', f: () => M().retirer(indexPiece(m)) }] : []),
    ];
  }
  function itemsMedia(m) {
    const src = srcDe(m), nom = nomDe(m), video = typeDe(m) === 'video';
    const el = m.tagName === 'VIDEO' || m.tagName === 'AUDIO' ? m : null;
    const vit = (v) => () => { if (el) el.playbackRate = v; };
    return [
      ...(el ? [
        { t: el.paused ? '▶ Lire' : '⏸ Pause', f: () => (el.paused ? el.play() : el.pause()) },
        { t: el.muted ? '🔊 Remettre le son' : '🔇 Couper le son', f: () => { el.muted = !el.muted; } },
        { t: el.loop ? '✓ Lecture en boucle' : '🔁 Lecture en boucle', f: () => { el.loop = !el.loop; } },
        { t: '⏩ Vitesse', sous: [0.5, 0.75, 1, 1.25, 1.5, 2].map((v) => ({ t: (el.playbackRate === v ? '✓ ' : '') + String(v).replace('.', ',') + '×', f: vit(v) })) },
        '-'] : []),
      { t: video ? '⛶ Ouvrir en grand' : '🎧 Ouvrir le lecteur', f: () => ouvrir(m) },
      ...(video && el && el.requestFullscreen ? [{ t: '⛶ Plein écran', f: () => el.requestFullscreen() }] : []),
      ...(video && el && document.pictureInPictureEnabled ? [{ t: '⧉ Image dans l’image', f: () => el.requestPictureInPicture() }] : []),
      '-',
      { t: '⤓ Télécharger', f: () => enregistrer(src, nom) },
      { t: '💾 Enregistrer sous « Ivass AI »', f: () => enregistrer(src, nom) },
      ...(dansPieces(m) ? [] : [{ t: '↪ Utiliser dans la discussion', f: async () => { await utiliser(src, nom, typeDe(m)); dire(T('Ajouté au message')); } }]),
      { t: '📝 Transcrire et résumer', f: () => demander(m, video ? 'Que se passe-t-il dans cette vidéo ? Transcris ce qui y est dit, puis résume.' : 'Transcris ce fichier audio, puis résume ce qui y est dit.') },
      ...(dansPieces(m) ? ['-', { t: '✕ Retirer du message', f: () => M().retirer(indexPiece(m)) }] : []),
    ];
  }
  function itemsSaisie(z) {
    const sel = z.selectionEnd > z.selectionStart;
    const L = M().langue ? M().langue() : { nom: 'français' };
    const presse = async (quoi) => {
      z.focus();
      if (quoi === 'tout') return z.select();
      const a = z.selectionStart, b = z.selectionEnd, morceau = z.value.slice(a, b);
      if (quoi === 'copier' || quoi === 'couper') { if (root.Native && root.Native.copy) root.Native.copy(morceau); else await navigator.clipboard.writeText(morceau); }
      if (quoi === 'couper') { z.setRangeText('', a, b, 'start'); z.dispatchEvent(new Event('input', { bubbles: true })); }
      if (quoi === 'coller') {
        let t = ''; try { t = await navigator.clipboard.readText(); } catch (_) { return dire(T('Collage : maintenez le doigt dans le champ puis « Coller ».')); }
        z.setRangeText(t, a, b, 'end'); z.dispatchEvent(new Event('input', { bubbles: true }));
      }
    };
    const n = M().pieces ? M().pieces() : 0;
    return [
      { t: sel ? '✨ Corriger la sélection (orthographe, grammaire)' : '✨ Corriger l’orthographe et la grammaire', off: !z.value.trim(), f: () => corriger('fix') },
      { t: '📚 Améliorer le vocabulaire', off: !z.value.trim(), f: () => corriger('vocab') },
      { t: '✍ Réécrire', off: !z.value.trim(), sous: [{ t: '👔 Ton professionnel', f: () => corriger('pro') }, { t: '🧒 Plus simple', f: () => corriger('simple') }, { t: '✂ Plus court', f: () => corriger('court') }] },
      { t: '🌐 Traduire en ' + L.nom, off: !z.value.trim(), f: () => corriger('traduire') },
      ...(precedent != null ? [{ t: '↶ Annuler la correction', f: () => { z.value = precedent; precedent = null; z.dispatchEvent(new Event('input', { bubbles: true })); } }] : []),
      '-',
      { t: '✂ Couper', off: !sel, f: () => presse('couper') },
      { t: '📋 Copier', off: !sel, f: () => presse('copier') },
      { t: '📥 Coller', f: () => presse('coller') },
      { t: '▣ Tout sélectionner', off: !z.value, f: () => presse('tout') },
      '-',
      { t: '📎 Joindre un fichier (Word, Excel, PDF, ZIP, MP3, MP4…)', f: () => document.getElementById('fileInput').click() },
      ...(n ? [{ t: `🗑 Retirer les pièces jointes (${n})`, f: () => M().vider() }] : []),
    ];
  }
  function itemsSelection(texte) {
    const L = M().langue ? M().langue() : { nom: 'français' };
    const z = saisie();
    return [
      { t: '📋 Copier', f: () => (root.Native && root.Native.copy ? root.Native.copy(texte) : navigator.clipboard.writeText(texte)) },
      { t: '💬 Citer dans ma réponse', f: () => { if (!z) return; z.value = texte.split('\n').map((l) => '> ' + l).join('\n') + '\n\n' + z.value; z.dispatchEvent(new Event('input', { bubbles: true })); z.focus(); } },
      { t: '❓ Expliquer', f: () => M().envoyer(T('Explique-moi ce passage clairement :') + '\n\n> ' + texte.split('\n').join('\n> ')) },
      { t: '🌐 Traduire en ' + L.nom, f: () => M().envoyer(T('Traduis ce texte en') + ' ' + L.nom + ' :\n\n' + texte) },
      { t: '🔎 Rechercher sur le web', f: () => { const u = 'https://duckduckgo.com/?q=' + encodeURIComponent(texte.slice(0, 200)); if (root.Native && root.Native.openUrl) root.Native.openUrl(u); else window.open(u, '_blank', 'noopener'); } },
    ];
  }

  /** Menu adapté à l'élément visé. Renvoie true si un menu a été montré. */
  function menuPour(cible, x, y, souris) {
    if (!V || cible.closest('.ivm, .iv-vis')) return false;
    const m = cible.closest('img, video, audio, [data-audio]');
    if (m && m.matches(MEDIAS)) {
      montrer(typeDe(m) === 'image' ? '🖼 Image' : typeDe(m) === 'video' ? '🎬 Vidéo' : '🎵 Son', typeDe(m) === 'image' ? itemsImage(m) : itemsMedia(m), x, y, souris);
      return true;
    }
    if (cible.closest('#input')) { montrer('✍ Texte', itemsSaisie(saisie()), x, y, souris); return true; }
    const t = String(root.getSelection ? root.getSelection() : '').trim();
    if (t && cible.closest('#messages')) { montrer('“' + (t.length > 30 ? t.slice(0, 30) + '…' : t) + '”', itemsSelection(t), x, y, souris); return true; }
    return false;
  }

  // clic droit (souris, version web, Android)
  document.addEventListener('contextmenu', (e) => {
    const souris = !e.pointerType || e.pointerType === 'mouse' || matchMedia('(pointer: fine)').matches;
    // au doigt, le champ de saisie garde le menu du système (sélection, collage, correcteur du clavier)
    if (!souris && e.target.closest && e.target.closest('#input')) return;
    if (menuPour(e.target, e.clientX, e.clientY, souris)) e.preventDefault();
  });
  // appui long au doigt sur une image ou une vidéo (iPhone : pas d'événement contextmenu)
  let appui = null;
  document.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) { appui = null; return; }
    const c = e.target.closest && e.target.closest('img, video, [data-audio]');
    if (!c || !(c.closest('#messages') || c.closest('#attachBar'))) return;
    const t = e.touches[0];
    appui = { x: t.clientX, y: t.clientY, c, minuteur: setTimeout(() => { if (appui && menuPour(appui.c, appui.x, appui.y, false)) appui.fait = true; }, 520) };
  }, { passive: true });
  const annuler = () => { if (appui) clearTimeout(appui.minuteur); };
  document.addEventListener('touchmove', (e) => { if (!appui) return; const t = e.touches[0]; if (Math.hypot(t.clientX - appui.x, t.clientY - appui.y) > 10) { annuler(); appui = null; } }, { passive: true });
  document.addEventListener('touchend', (e) => { if (!appui) return; annuler(); if (appui.fait) e.preventDefault(); setTimeout(() => { appui = null; }, 0); });

  // toucher / clic sur un média = visionneuse
  document.addEventListener('click', (e) => {
    if (!V || (appui && appui.fait)) return;
    const m = e.target.closest && e.target.closest(MEDIAS);
    if (!m || e.target.closest('button')) return;
    if (m.tagName === 'AUDIO') return;
    if (m.tagName === 'VIDEO' && m.closest('#messages')) { const r = m.getBoundingClientRect(); if (e.clientY > r.bottom - 56) return; } // barre de lecture : laissée à la vidéo
    e.preventDefault(); e.stopPropagation();
    ouvrir(m);
  }, true);

  if (V) {
    V.hooks.message = dire;
    V.hooks.enregistrer = (src, nom) => enregistrer(src, nom);
    V.hooks.utiliser = (src, nom, type) => utiliser(src, nom, type).then(() => dire(T('Ajouté au message')));
  }

  // champ de saisie : correcteur du système dans la langue choisie
  function langueSaisie() {
    const z = saisie(); if (!z) return;
    const l = M().langue ? M().langue().code : (document.documentElement.lang || 'fr');
    z.setAttribute('lang', l); z.setAttribute('spellcheck', 'true'); z.setAttribute('autocorrect', 'on'); z.setAttribute('autocapitalize', 'sentences');
  }
  document.addEventListener('focusin', (e) => { if (e.target && e.target.id === 'input') langueSaisie(); });
  langueSaisie();

  // ✨ bouton de correction dans la barre de saisie (au doigt, l'appui long garde le menu du système)
  const corr = document.getElementById('corrBtn');
  if (corr) {
    const maj = () => { const z = saisie(); corr.classList.toggle('hidden', !z || z.value.trim().length < 3); };
    document.addEventListener('input', (e) => { if (e.target && e.target.id === 'input') maj(); });
    setInterval(maj, 900);
    corr.addEventListener('pointerdown', (e) => e.preventDefault()); // garde la sélection du champ
    corr.addEventListener('click', () => { const r = corr.getBoundingClientRect(); const souris = matchMedia('(pointer: fine)').matches; menuPour(saisie(), r.left, r.top - 8, souris); });
  }

  root.IvassMenuMobile = { montrer, fermer, corriger, menuPour };
})(typeof window !== 'undefined' ? window : this);
