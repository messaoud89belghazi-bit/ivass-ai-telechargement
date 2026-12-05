/**
 * Ivass AI — 🖼 Visionneuse d'images, de vidéos et de sons (même fichier sur PC et sur mobile).
 *  - un clic (ou un toucher) sur une image ou une vidéo de la discussion ou du champ de saisie l'ouvre en grand ;
 *  - images : zoom (+ / −, molette, pincement, double-clic), déplacement, rotation, ajuster, 100 %,
 *    copier, télécharger, utiliser dans la discussion, image précédente / suivante (← →) ;
 *  - vidéos et sons : lecture, vitesse, boucle, image dans l'image, plein écran, télécharger, utiliser ;
 *  - l'application fournit ses actions natives par IvassVisionneuse.hooks (enregistrer, copier, utiliser, menu).
 * Aucun script en ligne : compatible avec la politique de sécurité des pages (CSP).
 * Développé par Messaoud BELGHAZI.
 */
(function (root) {
  'use strict';
  const T = (s) => { try { return typeof root.ivassT === 'function' ? root.ivassT(s) : typeof root.T === 'function' ? root.T(s) : (typeof LANG === 'object' && LANG.t ? LANG.t(s) : s); } catch (_) { return s; } };
  const el = (tag, cls, attrs) => { const e = document.createElement(tag); if (cls) e.className = cls; if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const ZMIN = 0.1, ZMAX = 12;

  /** Type d'un média d'après sa source, son type MIME ou son nom. */
  function typeDe(src, nom, mime) {
    const s = String(mime || '') + ' ' + String(nom || '') + ' ' + String(src || '').slice(0, 40);
    if (/^data:video|video\/|\.(mp4|webm|mov|m4v|mkv|3gp|ogv)\b/i.test(s)) return 'video';
    if (/^data:audio|audio\/|\.(mp3|wav|ogg|oga|m4a|aac|flac|opus|weba)\b/i.test(s)) return 'audio';
    return 'image';
  }
  /** Nom de fichier proposé pour l'enregistrement. */
  function nomDe(src, nom, type) {
    let n = String(nom || '').replace(/[\\/:*?"<>|\x00-\x1f]+/g, '_').trim();
    if (!n) { try { n = decodeURIComponent(new URL(src).pathname.split('/').pop() || ''); } catch (_) { n = ''; } }
    const ext = (String(src).match(/^data:[a-z]+\/([a-z0-9.+-]+)/i) || [])[1];
    if (!n) n = 'ivass-' + new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-');
    if (!/\.[a-z0-9]{2,5}$/i.test(n)) n += '.' + (ext ? ext.replace('jpeg', 'jpg').replace('svg+xml', 'svg').replace('quicktime', 'mov').replace('mpeg', type === 'audio' ? 'mp3' : 'mpg') : type === 'video' ? 'mp4' : type === 'audio' ? 'mp3' : 'png');
    return n.slice(0, 120);
  }
  /** Contenu d'un média. La politique de sécurité (CSP) interdit fetch() sur data: et blob: : on décode
      les data: nous-mêmes, et les blob: viennent du registre IvassBlobs tenu par l'application. */
  const registre = root.IvassBlobs || (root.IvassBlobs = new Map());
  async function blobDe(src) {
    src = String(src || '');
    const d = src.match(/^data:([^;,]*)(;base64)?,(.*)$/s);
    if (d) {
      const bin = d[2] ? atob(d[3]) : decodeURIComponent(d[3]);
      const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      return new Blob([u], { type: d[1] || 'application/octet-stream' });
    }
    if (/^blob:/.test(src)) {
      if (registre.has(src)) return registre.get(src);
      const img = await chargerImage(src).catch(() => null); // image : recopiée par un canevas
      if (img) { const c = el('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); const b = await new Promise((r) => c.toBlob(r, 'image/png')); if (b) return b; }
      throw new Error(T('Ce média n’est plus disponible : joignez-le à nouveau.'));
    }
    const r = await fetch(src); if (!r.ok && r.status) throw new Error('HTTP ' + r.status); return r.blob();
  }

  // ------------------------------------------------------------------ actions par défaut (l'application peut les remplacer)
  const hooks = {
    /** Télécharge / enregistre le média. */
    async enregistrer(src, nom) {
      const b = await blobDe(src);
      const u = URL.createObjectURL(b);
      const a = el('a', '', { href: u, download: nom }); document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 60000);
      return true;
    },
    /** Copie l'image dans le presse-papiers (PNG). */
    async copier(src) {
      const img = await chargerImage(src);
      const c = el('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      const png = await new Promise((r) => c.toBlob(r, 'image/png'));
      if (!png || !navigator.clipboard || !root.ClipboardItem) throw new Error(T('Copie d’image impossible ici : téléchargez-la plutôt.'));
      await navigator.clipboard.write([new root.ClipboardItem({ 'image/png': png })]);
      return true;
    },
    utiliser: null, // (src, nom, type) → joint le média au message en cours
    message: (t) => { if (typeof root.toast === 'function') root.toast(t); },
  };
  const chargerImage = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(T('Image illisible.'))); i.src = src; });
  const dire = (t) => { try { hooks.message && hooks.message(t); } catch (_) { /* rien */ } };
  const action = (f, ok) => async () => { try { await f(); if (ok) dire(ok); } catch (e) { dire('⚠ ' + (e && e.message || e)); } };

  // ------------------------------------------------------------------ fenêtre
  let ui = null, cur = null, etat = null, aBouge = false;
  function construire() {
    if (ui) return ui;
    const boite = el('div', 'iv-vis hidden', { role: 'dialog', 'aria-modal': 'true', 'aria-label': T('Visionneuse') });
    boite.innerHTML = `
      <div class="iv-vis-barre">
        <span class="iv-vis-nom"></span>
        <span class="iv-vis-outils iv-vis-img-seul">
          <button type="button" data-v="moins" title="${T('Zoom arrière')} (−)">−</button>
          <button type="button" data-v="cent" class="iv-vis-zoom" title="${T('Taille réelle')} (1)">100 %</button>
          <button type="button" data-v="plus" title="${T('Zoom avant')} (+)">+</button>
          <button type="button" data-v="ajuster" title="${T('Ajuster à l’écran')} (0)">⤢</button>
          <button type="button" data-v="tourner" title="${T('Pivoter')} (R)">⟳</button>
        </span>
        <span class="iv-vis-outils iv-vis-media-seul">
          <select data-v="vitesse" title="${T('Vitesse de lecture')}"><option value="0.5">×0,5</option><option value="0.75">×0,75</option><option value="1" selected>×1</option><option value="1.25">×1,25</option><option value="1.5">×1,5</option><option value="2">×2</option></select>
          <button type="button" data-v="boucle" title="${T('Lire en boucle')}">🔁</button>
          <button type="button" data-v="pip" class="iv-vis-video-seul" title="${T('Image dans l’image')}">⧉</button>
          <button type="button" data-v="plein" class="iv-vis-video-seul" title="${T('Plein écran')}">⛶</button>
        </span>
        <span class="iv-vis-outils">
          <button type="button" data-v="copier" class="iv-vis-img-seul" title="${T('Copier l’image')}">📋</button>
          <button type="button" data-v="enregistrer" title="${T('Télécharger')}">⤓</button>
          <button type="button" data-v="utiliser" title="${T('Utiliser dans la discussion')}">↪</button>
          <button type="button" data-v="fermer" class="iv-vis-fermer" title="${T('Fermer')} (Échap)">✕</button>
        </span>
      </div>
      <div class="iv-vis-scene"></div>
      <button type="button" class="iv-vis-nav iv-vis-prec" data-v="prec" title="${T('Précédent')} (←)">‹</button>
      <button type="button" class="iv-vis-nav iv-vis-suiv" data-v="suiv" title="${T('Suivant')} (→)">›</button>`;
    document.body.appendChild(boite);
    const scene = boite.querySelector('.iv-vis-scene');
    ui = { boite, scene, nom: boite.querySelector('.iv-vis-nom'), zoom: boite.querySelector('.iv-vis-zoom'), vitesse: boite.querySelector('[data-v="vitesse"]'), boucle: boite.querySelector('[data-v="boucle"]') };

    boite.addEventListener('click', (e) => {
      const b = e.target.closest('[data-v]');
      if (b && b.tagName !== 'SELECT') { e.stopPropagation(); agir(b.dataset.v); return; }
      if (aBouge) { aBouge = false; return; } // fin d'un déplacement : pas un clic
      if (e.target === scene || e.target === boite) fermer(); // clic sur le fond : fermer
    });
    ui.vitesse.addEventListener('change', () => { const m = media(); if (m) m.playbackRate = +ui.vitesse.value || 1; });
    boite.addEventListener('contextmenu', (e) => { if (hooks.menu && cur) { e.preventDefault(); hooks.menu(cur, e); } });

    // zoom à la molette (centré sur la souris), déplacement à la souris ou au doigt, pincement à deux doigts
    scene.addEventListener('wheel', (e) => { if (!cur || cur.type !== 'image') return; e.preventDefault(); zoomer(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });
    const doigts = new Map();
    let glisse = null, pince = null, dernierTap = 0;
    scene.addEventListener('pointerdown', (e) => {
      if (!cur || cur.type !== 'image' || e.target.tagName !== 'IMG') return;
      scene.setPointerCapture(e.pointerId); aBouge = false;
      doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (doigts.size === 2) { const [a, b] = [...doigts.values()]; pince = { d: Math.hypot(a.x - b.x, a.y - b.y), z: etat.z }; glisse = null; } else glisse = { x: e.clientX - etat.x, y: e.clientY - etat.y };
      const t = Date.now(); if (t - dernierTap < 300 && doigts.size === 1) { etat.z > ajusteZ() * 1.05 ? ajuster() : zoomer(2.5 / etat.z * ajusteZ(), e.clientX, e.clientY); } dernierTap = t;
    });
    scene.addEventListener('pointermove', (e) => {
      if (!doigts.has(e.pointerId)) return;
      doigts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pince && doigts.size === 2) { const [a, b] = [...doigts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); zoomer((pince.z * d / pince.d) / etat.z, (a.x + b.x) / 2, (a.y + b.y) / 2); }
      else if (glisse) { etat.x = e.clientX - glisse.x; etat.y = e.clientY - glisse.y; aBouge = true; appliquer(); }
      if (pince) aBouge = true;
    });
    const fin = (e) => { doigts.delete(e.pointerId); if (doigts.size < 2) pince = null; if (!doigts.size) glisse = null; };
    scene.addEventListener('pointerup', fin); scene.addEventListener('pointercancel', fin);

    document.addEventListener('keydown', (e) => {
      if (!cur || boite.classList.contains('hidden')) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return;
      const k = { Escape: 'fermer', ArrowLeft: 'prec', ArrowRight: 'suiv', '+': 'plus', '=': 'plus', '-': 'moins', '0': 'ajuster', '1': 'cent', r: 'tourner', R: 'tourner' }[e.key];
      if (k) { e.preventDefault(); e.stopPropagation(); agir(k); }
    }, true);
    root.addEventListener('resize', () => { if (cur && cur.type === 'image' && etat && etat.ajuste) ajuster(); });
    return ui;
  }

  const media = () => ui && ui.scene.querySelector('video, audio');
  const image = () => ui && ui.scene.querySelector('img');
  function ajusteZ() {
    const i = image(); if (!i || !i.naturalWidth) return 1;
    const tourne = etat.r % 180 !== 0;
    const w = tourne ? i.naturalHeight : i.naturalWidth, h = tourne ? i.naturalWidth : i.naturalHeight;
    const r = ui.scene.getBoundingClientRect();
    return Math.min(1, (r.width - 32) / w, (r.height - 32) / h);
  }
  function appliquer() {
    const i = image(); if (!i) return;
    i.style.transform = `translate(-50%, -50%) translate(${etat.x}px, ${etat.y}px) rotate(${etat.r}deg) scale(${etat.z})`;
    ui.zoom.textContent = Math.round(etat.z * 100) + ' %';
  }
  function ajuster() { etat.z = ajusteZ(); etat.x = 0; etat.y = 0; etat.ajuste = true; appliquer(); }
  function zoomer(f, cx, cy) {
    const z = Math.max(ZMIN, Math.min(ZMAX, etat.z * f));
    const r = ui.scene.getBoundingClientRect();
    const ox = (cx == null ? r.left + r.width / 2 : cx) - (r.left + r.width / 2), oy = (cy == null ? r.top + r.height / 2 : cy) - (r.top + r.height / 2);
    const k = z / etat.z;
    etat.x = ox - (ox - etat.x) * k; etat.y = oy - (oy - etat.y) * k; etat.z = z; etat.ajuste = false;
    appliquer();
  }

  function agir(v) {
    if (!cur) return;
    const m = media();
    switch (v) {
      case 'fermer': return fermer();
      case 'plus': return zoomer(1.25);
      case 'moins': return zoomer(0.8);
      case 'cent': etat.x = 0; etat.y = 0; etat.z = 1; etat.ajuste = false; return appliquer();
      case 'ajuster': return ajuster();
      case 'tourner': etat.r = (etat.r + 90) % 360; return ajuster();
      case 'prec': case 'suiv': {
        if (!cur.liste || cur.liste.length < 2) return;
        const n = cur.liste.length, i = (cur.index + (v === 'suiv' ? 1 : -1) + n) % n;
        return ouvrir({ ...cur.liste[i], liste: cur.liste, index: i });
      }
      case 'boucle': if (m) { m.loop = !m.loop; ui.boucle.classList.toggle('on', m.loop); } return;
      case 'pip': if (m && document.pictureInPictureEnabled && m.requestPictureInPicture) m.requestPictureInPicture().catch(() => dire(T('Image dans l’image indisponible.'))); return;
      case 'plein': if (m && m.requestFullscreen) m.requestFullscreen().catch(() => {}); return;
      case 'copier': return action(() => hooks.copier(cur.src, cur.nom, cur.type), T('Image copiée'))();
      case 'enregistrer': return action(() => hooks.enregistrer(cur.src, cur.nom, cur.type))();
      case 'utiliser':
        if (!hooks.utiliser) return dire(T('Indisponible ici.'));
        return action(async () => { await hooks.utiliser(cur.src, cur.nom, cur.type); fermer(); }, T('Ajouté au message'))();
    }
  }

  /** o = { src, nom?, type?, mime?, liste?: [{src, nom, type}], index? } */
  function ouvrir(o) {
    if (!o || !o.src) return;
    construire();
    const type = o.type || typeDe(o.src, o.nom, o.mime);
    cur = { src: o.src, type, nom: nomDe(o.src, o.nom, type), liste: o.liste, index: o.index || 0 };
    etat = { z: 1, x: 0, y: 0, r: 0, ajuste: true };
    const { boite, scene } = ui;
    const vieux = media(); if (vieux) { try { vieux.pause(); } catch (_) { /* rien */ } }
    scene.textContent = '';
    boite.dataset.type = type;
    ui.nom.textContent = cur.nom + (cur.liste && cur.liste.length > 1 ? `  ·  ${cur.index + 1} / ${cur.liste.length}` : '');
    boite.classList.toggle('iv-vis-multi', !!(cur.liste && cur.liste.length > 1));
    boite.querySelector('[data-v="utiliser"]').classList.toggle('hidden', !hooks.utiliser);
    if (type === 'image') {
      const i = el('img', 'iv-vis-image', { alt: cur.nom, draggable: 'false' });
      i.onload = () => ajuster();
      i.onerror = () => { scene.textContent = T('Image illisible.'); };
      i.src = cur.src;
      scene.appendChild(i);
    } else {
      const m = el(type === 'video' ? 'video' : 'audio', 'iv-vis-' + type, { controls: '', autoplay: '', playsinline: '' });
      m.src = cur.src;
      m.playbackRate = 1; ui.vitesse.value = '1'; ui.boucle.classList.remove('on');
      if (type === 'audio') { const c = el('div', 'iv-vis-son'); c.innerHTML = '<div class="iv-vis-son-ico">🎵</div>'; c.appendChild(m); scene.appendChild(c); } else scene.appendChild(m);
    }
    boite.classList.remove('hidden');
    document.documentElement.classList.add('iv-vis-ouverte');
    const f = boite.querySelector('.iv-vis-fermer'); if (f) f.focus({ preventScroll: true });
  }
  function fermer() {
    if (!ui) return;
    const m = media(); if (m) { try { m.pause(); } catch (_) { /* rien */ } }
    ui.boite.classList.add('hidden');
    ui.scene.textContent = '';
    document.documentElement.classList.remove('iv-vis-ouverte');
    cur = null;
  }

  /** Liste des médias voisins (même conteneur) pour naviguer avec ← →. */
  function voisins(cible, conteneur, selecteur) {
    const tous = [...(conteneur || document).querySelectorAll(selecteur)].filter((x) => x.currentSrc || x.src);
    const liste = tous.map((x) => ({ src: x.currentSrc || x.src, nom: x.dataset.nom || x.getAttribute('alt') || '', type: x.tagName === 'VIDEO' ? 'video' : x.tagName === 'AUDIO' ? 'audio' : 'image' }));
    return { liste, index: Math.max(0, tous.indexOf(cible)) };
  }

  /**
   * Branche l'ouverture au clic sur les médias d'une zone.
   * zones : [{ racine: Element | sélecteur, medias: 'img, video', conteneur?: sélecteur du bloc de navigation, ignorer?: sélecteur }]
   */
  function brancher(zones) {
    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button > 0) return;
      for (const z of zones) {
        const racine = typeof z.racine === 'string' ? document.querySelector(z.racine) : z.racine;
        if (!racine || !racine.contains(e.target)) continue;
        const m = e.target.closest(z.medias);
        if (!m || !racine.contains(m) || (z.ignorer && e.target.closest(z.ignorer))) continue;
        if (m.tagName === 'VIDEO' && e.target === m && m.controls) { // clic sur les commandes de la vidéo : on laisse faire, sauf au centre
          const r = m.getBoundingClientRect(); if (e.clientY > r.bottom - 48) return;
        }
        const src = m.currentSrc || m.src || m.dataset.src; if (!src) return;
        e.preventDefault(); e.stopPropagation();
        const bloc = z.conteneur ? m.closest(z.conteneur) || racine : racine;
        const v = voisins(m, bloc, z.medias);
        ouvrir({ src, nom: m.dataset.nom || m.getAttribute('alt') || '', type: m.tagName === 'VIDEO' ? 'video' : m.tagName === 'AUDIO' ? 'audio' : 'image', liste: v.liste, index: v.index });
        return;
      }
    }, true);
  }

  root.IvassVisionneuse = { ouvrir, fermer, brancher, agir, hooks, typeDe, nomDe, blobDe, estOuverte: () => !!cur };
})(typeof window !== 'undefined' ? window : this);
