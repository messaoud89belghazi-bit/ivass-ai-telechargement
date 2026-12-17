/* 🎨 Labo créatif mobile — cœur sans interface (testable sous Node).
   Catalogue des ateliers avec leurs tables des matières, client des créations confiées au PC
   (boîte aux lettres chiffrée : q:cr- demande, r:cr- état, r:cm- morceaux, q:cx- annulation) et images créées sur le téléphone. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LaboCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* Chaque outil : id, nom, icône, texte (ce qu'il fait), où (tel = sur le téléphone, pc = calculé par le PC),
     action : imageTel | imagePC | videoPC | recette:<id> | fusion | galerie */
  const ATELIERS = [
    { id: 'projet', icone: '🚀', nom: 'Créer mon projet', resume: 'Une phrase : film, clip, dessin animé, chanson… le PC fait tout', sections: [
      { titre: '1. Créer', outils: [
        { id: 'projet-pc', icone: '🚀', nom: 'Créer mon projet', texte: 'Le PC détecte le type, la durée, la langue et le style, écrit le scénario, crée les plans, les voix, la musique, monte et vérifie.', ou: 'pc', action: 'projetPC' },
      ] },
    ] },
    { id: 'hub', icone: '📚', nom: 'Hub de connaissances', resume: 'Envoyez un site, un PDF, une vidéo ou une note au hub du PC', sections: [
      { titre: '1. Ajouter', outils: [
        { id: 'hub-pc', icone: '📚', nom: 'Ajouter au hub du PC', texte: 'Le PC lit la source, la classe tout seul (IA, musique, vidéo, kabyle…), la surveille et s’en sert pour répondre.', ou: 'pc', action: 'hubPC' },
      ] },
    ] },
    { id: 'image', icone: '🖼', nom: 'Atelier image', resume: 'Créer, varier et préparer des images', sections: [
      { titre: '1. Créer', outils: [
        { id: 'img-tel', icone: '📱', nom: 'Image créée sur le téléphone', texte: 'Avec votre IA du téléphone (OpenAI, Gemini) ou le service gratuit Pollinations.', ou: 'tel', action: 'imageTel' },
        { id: 'img-pc', icone: '🖥', nom: 'Image créée par mon PC', texte: 'Votre PC calcule (ComfyUI, Hugging Face, FLUX…) et renvoie l’image ici.', ou: 'pc', action: 'imagePC' },
      ] },
      { titre: '2. Écrire le bon prompt', outils: [
        { id: 'img-prompt', icone: '✍', nom: 'Améliorer un prompt d’image', texte: 'Sujet, lumière, cadrage, objectif, style : votre IA réécrit votre idée.', ou: 'tel', action: 'recette:promptImage' },
        { id: 'img-styles', icone: '🎨', nom: 'Dix styles pour une idée', texte: 'Photo, aquarelle, 3D, manga, affiche… pour choisir avant de créer.', ou: 'tel', action: 'recette:styles' },
      ] },
      { titre: '3. Usages', outils: [
        { id: 'img-logo', icone: '🔷', nom: 'Logo et identité', texte: 'Pistes de logo, couleurs et typographies décrites pour le générateur.', ou: 'tel', action: 'recette:logo' },
        { id: 'img-affiche', icone: '📰', nom: 'Affiche et réseaux sociaux', texte: 'Formats 1:1, 9:16, 16:9 ; accroche et composition.', ou: 'tel', action: 'recette:affiche' },
      ] },
    ] },
    { id: 'video', icone: '🎬', nom: 'Atelier vidéo', resume: 'Clips, vidéos longues (30 s, 1 min) et scénarios', sections: [
      { titre: '1. Créer avec mon PC', outils: [
        { id: 'vid-clip', icone: '🎞', nom: 'Clip vidéo (5 à 15 s)', texte: 'Le PC choisit son moteur prêt : ComfyUI (gratuit, votre carte graphique) d’abord.', ou: 'pc', action: 'videoPC' },
        { id: 'vid-longue', icone: '⏱', nom: 'Vidéo longue (30 s, 1 min)', texte: 'Plans de 5 s en 1080p : image clé Z-Image, vidéo LTX 720p, RelayVSR ×2, musique, montage (méthode testée sur le PC).', ou: 'pc', action: 'videoPC:30' },
      ] },
      { titre: '2. Préparer', outils: [
        { id: 'vid-prompt', icone: '🎥', nom: 'Prompt vidéo cinéma', texte: 'Plan, mouvement de caméra, lumière, ambiance sonore : un prompt prêt à créer.', ou: 'tel', action: 'recette:promptVideo' },
        { id: 'vid-scenario', icone: '🗂', nom: 'Découpage en plans', texte: 'Votre idée découpée en plans de 5 s cohérents (mêmes personnages, même style).', ou: 'tel', action: 'recette:decoupage' },
        { id: 'vid-pub', icone: '📣', nom: 'Publicité de 30 s', texte: 'Accroche, bénéfice, preuve, appel à l’action : script et plans.', ou: 'tel', action: 'recette:pub' },
      ] },
    ] },
    { id: 'audio', icone: '🎵', nom: 'Atelier musique & voix', resume: 'Paroles, ambiances, voix off', sections: [
      { titre: '1. Écrire', outils: [
        { id: 'au-paroles', icone: '🎤', nom: 'Paroles de chanson', texte: 'Couplets, refrain, pont, avec le style et le tempo.', ou: 'tel', action: 'recette:paroles' },
        { id: 'au-prompt', icone: '🎼', nom: 'Prompt musical', texte: 'Genre, instruments, BPM, ambiance : pour Suno, Udio ou le Studio du PC.', ou: 'tel', action: 'recette:musique' },
        { id: 'au-voixoff', icone: '🗣', nom: 'Texte de voix off', texte: 'Un texte rythmé, minuté pour une vidéo de 30 s ou 1 min.', ou: 'tel', action: 'recette:voixoff' },
      ] },
      { titre: '2. Créer avec mon PC (ComfyUI)', outils: [
        { id: 'au-musique-pc', icone: '🎼', nom: 'Musique ou chanson créée par mon PC', texte: 'ACE-Step 1.5 sur votre carte graphique : style, paroles (ou instrumental), 15 s à 3 min.', ou: 'pc', action: 'musiquePC' },
        { id: 'au-bruitage-pc', icone: '🔊', nom: 'Bruitage ou ambiance créé par mon PC', texte: 'Stable Audio 3 : vagues, pluie, ville, porte qui grince… en quelques secondes.', ou: 'pc', action: 'bruitagePC' },
      ] },
      { titre: '3. Sons libres', outils: [
        { id: 'au-sono', icone: '🎧', nom: 'Sonothèque libre', texte: 'Musique kabyle et orientale, chaâbi, raï, gnawa, instruments, effets sonores, ambiances (Wikimedia Commons, licences libres).', ou: 'tel', action: 'sonotheque' },
      ] },
      { titre: '4. Produire', outils: [
        { id: 'au-pc', icone: '🖥', nom: 'Musique et voix sur le PC', texte: 'Studio du PC › Atelier audio (ElevenLabs, voix, bruitages) : préparez ici, produisez là-bas.', ou: 'pc', action: 'recette:audioPC' },
      ] },
    ] },
    { id: 'retouche', icone: '🪄', nom: 'Atelier retouche', resume: 'Détourage, fusion, montage photo', sections: [
      { titre: 'Sur le téléphone', outils: [
        { id: 're-fusion', icone: '🪄', nom: 'Fusion photo', texte: 'Détourer un sujet et le placer dans un autre lieu, calques, flou, export.', ou: 'tel', action: 'fusion' },
        { id: 're-conseil', icone: '🔎', nom: 'Conseils de retouche', texte: 'Décrivez votre photo : lumière, recadrage, couleurs, à corriger dans l’ordre.', ou: 'tel', action: 'recette:retouche' },
      ] },
    ] },
    { id: 'ecriture', icone: '📝', nom: 'Atelier histoires', resume: 'Scénarios, personnages, univers', sections: [
      { titre: 'Imaginer', outils: [
        { id: 'ec-histoire', icone: '📖', nom: 'Histoire courte', texte: 'Une histoire en trois actes, prête à devenir une vidéo.', ou: 'tel', action: 'recette:histoire' },
        { id: 'ec-perso', icone: '🧑‍🎨', nom: 'Fiche personnage', texte: 'Apparence précise et constante pour garder le même personnage d’un plan à l’autre.', ou: 'tel', action: 'recette:personnage' },
        { id: 'ec-univers', icone: '🌍', nom: 'Univers visuel', texte: 'Palette, lieux, époque, matières : la « bible » graphique d’un projet.', ou: 'tel', action: 'recette:univers' },
      ] },
    ] },
    { id: 'creations', icone: '🗃', nom: 'Mes créations', resume: 'Images et vidéos reçues, à ouvrir ou partager', sections: [
      { titre: 'Galerie', outils: [
        { id: 'galerie', icone: '🗃', nom: 'Ouvrir la galerie', texte: 'Tout ce que le Labo a créé, rangé du plus récent au plus ancien.', ou: 'tel', action: 'galerie' },
      ] },
    ] },
  ];

  /* Recettes : un modèle de demande déposé dans la discussion ({idee} = ce que vous tapez). */
  const RECETTES = {
    promptImage: 'Réécris cette idée en un prompt d’image détaillé en anglais (sujet, action, décor, lumière, cadrage, objectif photo, style, ambiance), puis donne 3 variantes courtes. Idée : {idee}',
    styles: 'Propose 10 styles visuels très différents pour cette idée (une ligne de prompt anglais par style, prête à coller dans un générateur d’images). Idée : {idee}',
    logo: 'Propose 5 pistes de logo pour : {idee}. Pour chacune : concept, symbole, couleurs (hex), typographie, puis un prompt anglais pour un générateur d’images (fond uni, vectoriel).',
    affiche: 'Conçois une affiche pour : {idee}. Donne l’accroche, la composition (haut, centre, bas), les couleurs, et un prompt anglais par format 1:1, 9:16 et 16:9.',
    promptVideo: 'Écris un prompt vidéo cinéma en anglais pour : {idee}. Précise le plan (large, moyen, gros plan), le mouvement de caméra, la lumière, le rythme, l’ambiance sonore. Moins de 80 mots, puis 2 variantes.',
    decoupage: 'Découpe cette idée en plans de 5 secondes pour une vidéo de 30 secondes (6 plans). Pour chaque plan : ce qu’on voit, la caméra, et un prompt anglais. Garde les mêmes personnages et le même style partout. Idée : {idee}',
    pub: 'Écris le script d’une publicité vidéo de 30 secondes pour : {idee}. Accroche (3 s), problème, solution, preuve, appel à l’action ; puis le découpage en 6 plans avec un prompt anglais par plan.',
    paroles: 'Écris les paroles d’une chanson sur : {idee}. Indique le style, le tempo (BPM), puis couplet 1, refrain, couplet 2, refrain, pont, refrain final.',
    musique: 'Écris 3 prompts musicaux en anglais (genre, instruments, BPM, tonalité, ambiance, structure) pour : {idee}. Moins de 200 caractères chacun.',
    voixoff: 'Écris un texte de voix off de 30 secondes (environ 75 mots) puis une version de 1 minute (environ 150 mots) pour : {idee}. Phrases courtes, rythme parlé.',
    audioPC: 'Prépare la production audio de : {idee}. Donne la voix (genre, âge, ton), le texte à dire, la musique (prompt anglais) et les bruitages, à reproduire dans le Studio du PC (atelier audio).',
    retouche: 'Voici ma photo et ce que je veux obtenir : {idee}. Donne les étapes de retouche dans l’ordre (recadrage, exposition, couleurs, netteté, détails), avec des valeurs indicatives.',
    histoire: 'Écris une histoire courte en trois actes sur : {idee}. Puis résume-la en 6 scènes visuelles (une phrase par scène) prêtes à devenir des plans vidéo.',
    personnage: 'Crée une fiche personnage pour : {idee}. Apparence très précise (visage, cheveux, tenue, couleurs), personnalité, et une phrase anglaise à réutiliser dans chaque prompt pour le garder identique.',
    univers: 'Crée la bible visuelle d’un univers pour : {idee}. Époque, lieux, palette (hex), matières, lumière, références, et une ligne de style anglaise à ajouter à tous les prompts.',
  };
  function recette(id, idee) {
    const t = RECETTES[id];
    if (!t) return '';
    return t.replace('{idee}', String(idee || '').trim() || '(décrivez votre idée ici)');
  }

  const sansAccent = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function tousOutils() {
    const out = [];
    for (const a of ATELIERS) for (const s of a.sections) for (const o of s.outils) out.push({ ...o, atelier: a.id, atelierNom: a.nom, section: s.titre });
    return out;
  }
  /** Recherche dans toutes les tables des matières (nom, texte, atelier), sans tenir compte des accents. */
  function chercher(q) {
    const mots = sansAccent(q).split(/\s+/).filter((m) => m.length > 1);
    if (!mots.length) return [];
    return tousOutils().filter((o) => { const t = sansAccent(o.nom + ' ' + o.texte + ' ' + o.atelierNom + ' ' + o.section); return mots.every((m) => t.includes(m)); });
  }

  // ---------- créations confiées au PC ----------
  const DUREES = [5, 10, 15, 30, 60];
  const FORMATS = ['16:9', '9:16', '1:1'];
  const DUREES_MUSIQUE = [15, 30, 60, 120, 180];
  const DUREES_SON = [3, 5, 10, 20, 30];
  const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10).replace(/[^a-z0-9]/g, '0');
  /** Vérifie et normalise une demande avant de l'envoyer (seules des DONNÉES partent : type, texte, durée, format, moteur). */
  function demandeValide(d) {
    if (d && d.type === 'refaire') { // 🎞 1.14 : refaire les plans signalés d'un projet du PC
      if (!/^[a-z0-9-]{6,60}$/.test(String(d.projet || ''))) throw new Error('Projet introuvable.');
      return { type: 'refaire', projet: d.projet, prompt: 'refaire' };
    }
    if (d && d.type === 'hub') { // 📚 1.16 : lien ou note pour le Hub de connaissances du PC
      let adresse = '';
      if (d.adresse) { try { const u = new URL(String(d.adresse).trim()); if (!/^https?:$/.test(u.protocol)) throw new Error(); adresse = u.href; } catch (_) { throw new Error('Adresse invalide : elle doit commencer par https://'); } }
      const note = String(d.note || '').trim().slice(0, 1000);
      const texte = String(d.prompt || '').trim();
      if (!adresse && texte.length < 3) throw new Error('Collez une adresse ou écrivez une note.');
      if (texte.length > 4000) throw new Error('Note trop longue (4000 caractères au plus).');
      const out = { type: 'hub', prompt: adresse || texte };
      if (adresse) { out.adresse = adresse; if (note) out.note = note; }
      if (d.titre && !adresse) out.titre = String(d.titre).trim().slice(0, 200);
      if (/^[a-z0-9-]{2,30}$/.test(d.cat || '') && /^[a-z0-9-]{2,30}$/.test(d.sous || '')) { out.cat = d.cat; out.sous = d.sous; }
      return out;
    }
    const type = d && ['video', 'image', 'musique', 'bruitage', 'projet'].includes(d.type) ? d.type : '';
    if (!type) throw new Error('Choisissez image, vidéo, musique ou bruitage.');
    const prompt = String(d.prompt || '').trim();
    if (prompt.length < 3) throw new Error('Décrivez ce que vous voulez créer.');
    if (prompt.length > 4000) throw new Error('Description trop longue (4000 caractères au plus).');
    const out = { type, prompt, ratio: FORMATS.includes(d.ratio) ? d.ratio : (type === 'image' ? '1:1' : '16:9') };
    if (type === 'video') out.duree = DUREES.includes(Number(d.duree)) ? Number(d.duree) : 5;
    if (type === 'video' && d.suite === true) out.suite = true; // 🎞 1.10.72 : continuer le dernier film du PC (même histoire, dernière image)
    if (type === 'musique') { // 🎵 1.15 : tempo, tonalité, style et voix du Centre musique
      if (Number(d.bpm) >= 40 && Number(d.bpm) <= 220) out.bpm = Math.round(Number(d.bpm));
      if (/^[A-G](#| flat)? (major|minor)$/.test(d.tonalite || '')) out.tonalite = d.tonalite;
      if (/^[a-z0-9-]{2,30}$/.test(d.sous || '')) out.sous = d.sous;
      if (/^[a-z0-9-]{2,30}$/.test(d.voix || '')) out.voix = d.voix;
    }
    if (type === 'musique') { out.duree = DUREES_MUSIQUE.includes(Number(d.duree)) ? Number(d.duree) : 30; out.paroles = String(d.paroles || '').slice(0, 4000); if (/^(fr|en|ar|es)$/.test(d.langue || '')) out.langue = d.langue; delete out.ratio; }
    if (type === 'projet') { // 🚀 1.12 : durée en secondes (0 = détectée dans la phrase), 6 h au plus
      const s = Math.round(Number(d.duree) || 0); if (s > 0) out.duree = Math.max(5, Math.min(21600, s));
      if (/^(fr|kab|ar|en|es)$/.test(d.langue || '')) out.langue = d.langue;
      if (d.qualite === 'rapide') out.qualite = 'rapide';
      const ps = (Array.isArray(d.personnages) ? d.personnages : []).filter((x) => /^p[a-f0-9]{12}$/.test(String(x))).slice(0, 6);
      if (ps.length) out.personnages = ps; // 🧑 1.13 : personnages de la bibliothèque du PC
    }
    if (type === 'bruitage') { out.duree = DUREES_SON.includes(Number(d.duree)) ? Number(d.duree) : 10; delete out.ratio; }
    if (d.moteur && /^[a-z0-9_-]{2,30}$/.test(d.moteur)) out.moteur = d.moteur;
    return out;
  }
  /** Client des créations : mb = boîte aux lettres chiffrée (IvassSync.mailbox). */
  function client(mb) {
    return {
      async demander(d) {
        const v = demandeValide(d);
        const id = nouvelId();
        try { const J = typeof self !== 'undefined' && self.IvassJournalMobile; if (J) J.noter({ cat: 'generation', libelle: 'Demande au PC · ' + v.type }); } catch (_) { /* journal facultatif */ }
        try { await mb.write('q:cr-' + id, { ...v, at: Date.now() }); }
        catch (e) { if (/HTTP 507/.test(e.message)) throw new Error('Espace de synchronisation plein. Ouvrez Ivass AI sur le PC (version 3.59 ou plus) et lancez « Synchroniser » : il libère tout seul la place des anciens éléments (ils restent sur vos appareils). Puis réessayez.'); throw e; }
        return id;
      },
      async etat(id) { const r = await mb.read('r:cr-' + id); return r && r.value; },
      async annuler(id) { await mb.write('q:cx-' + id, { at: Date.now() }); },
      /** Récupère les morceaux m:<id>:<n>, les rassemble (base64), puis les efface du serveur. */
      async recuperer(id, parts, onPct) {
        let b64 = '';
        for (let i = 0; i < parts; i++) {
          const it = await mb.read(`r:cm-${id}-${i}`);
          if (!it || typeof it.value !== 'string') throw new Error(`Morceau ${i + 1}/${parts} introuvable : relancez la création.`);
          b64 += it.value;
          onPct && onPct(Math.round(((i + 1) / parts) * 100));
        }
        for (let i = 0; i < parts; i++) await mb.remove(`r:cm-${id}-${i}`).catch(() => {});
        await mb.remove('r:cr-' + id).catch(() => {});
        return b64;
      },
      /**
       * Suit une création jusqu'au bout : onEtat(état) à chaque changement ; rend { etat:'fini', b64?, ... } ou lève l'erreur.
       * attendre(ms) est injectable pour les tests ; signal arrête le suivi (la création continue sur le PC).
       */
      async suivre(id, { onEtat, attendre, signal, delai = 6000, maxMs = 3 * 3600e3, debut = Date.now() } = {}) {
        const pause = attendre || ((ms) => new Promise((r) => setTimeout(r, ms)));
        let vu = '';
        for (;;) {
          if (signal && signal.aborted) throw new Error('Suivi arrêté (la création continue sur le PC).');
          let e = null;
          try { e = await this.etat(id); } catch (_) { e = null; }
          if (e) {
            const cle = e.etat + '|' + e.texte + '|' + e.pct;
            if (cle !== vu) { vu = cle; onEtat && onEtat(e); }
            if (e.etat === 'erreur') { await mb.remove('r:cr-' + id).catch(() => {}); throw new Error(e.erreur || 'La création a échoué sur le PC.'); }
            if (e.etat === 'fini') {
              if (!e.parts) { await mb.remove('r:cr-' + id).catch(() => {}); return { ...e }; }
              onEtat && onEtat({ etat: 'reception', texte: 'Réception sur le téléphone…', pct: 0 });
              const b64 = await this.recuperer(id, e.parts, (p) => onEtat && onEtat({ etat: 'reception', texte: `Réception sur le téléphone… ${p} %`, pct: p }));
              return { ...e, b64 };
            }
          } else if (Date.now() - debut > 5 * 60000) throw new Error('Le PC n’a pas pris la demande : Ivass AI (3.58 ou plus récent) est-il ouvert sur le PC, avec « Répondre au téléphone » activé ?');
          if (Date.now() - debut > maxMs) throw new Error('Création trop longue : regardez sur le PC (Studio › Vidéo IA).');
          await pause(delai);
        }
      },
    };
  }

  // ---------- images créées sur le téléphone ----------
  const TAILLES_OPENAI = { '1:1': '1024x1024', '16:9': '1536x1024', '9:16': '1024x1536' };
  const TAILLES_PX = { '1:1': [1024, 1024], '16:9': [1344, 768], '9:16': [768, 1344] };
  /** Générateurs utilisables avec les IA du téléphone (+ Pollinations, gratuit sans clé, en dernier). */
  function generateurs(providers, getKey) {
    const out = [];
    for (const p of providers || []) {
      if (p.enabled === false) continue;
      const key = getKey(p.id);
      if (!key) continue;
      if (p.type === 'openai' && /^https:\/\/api\.openai\.com\//.test(p.baseUrl || '')) out.push({ id: 'openai', nom: 'OpenAI (gpt-image-1)', key, baseUrl: p.baseUrl });
      if (p.type === 'gemini') out.push({ id: 'gemini', nom: 'Google Gemini (image)', key, baseUrl: /^https:\/\//.test(p.baseUrl || '') ? p.baseUrl : '' });
    }
    const vus = new Set();
    const uniques = out.filter((g) => !vus.has(g.id) && vus.add(g.id));
    uniques.push({ id: 'pollinations', nom: 'Pollinations (gratuit, sans clé)' });
    return uniques;
  }
  /** Crée une image : http = N.http ({url, method, headers, body, binary}) ; rend { b64, mime, modele }. */
  async function imageTelephone({ http, gen, prompt, ratio, signal }) {
    const p = String(prompt || '').trim();
    if (p.length < 3) throw new Error('Décrivez l’image à créer.');
    const r0 = FORMATS.includes(ratio) ? ratio : '1:1';
    if (gen.id === 'openai') {
      const base = String(gen.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
      const r = await http({ url: base + '/images/generations', method: 'POST', signal, timeout: 300000, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + gen.key }, body: JSON.stringify({ model: 'gpt-image-1', prompt: p, n: 1, size: TAILLES_OPENAI[r0] }) });
      if (!r.ok) throw new Error('OpenAI : ' + erreurHttp(r));
      const d = (JSON.parse(r.body).data || [])[0];
      if (!d || !d.b64_json) throw new Error('OpenAI n’a renvoyé aucune image.');
      return { b64: d.b64_json, mime: 'image/png', modele: 'OpenAI gpt-image-1' };
    }
    if (gen.id === 'gemini') {
      const base = String(gen.baseUrl || 'https://generativelanguage.googleapis.com').replace(/\/v1(beta)?(\/.*)?$/, '').replace(/\/+$/, '');
      const r = await http({ url: base + '/v1beta/models/gemini-2.5-flash-image:generateContent', method: 'POST', signal, timeout: 300000, headers: { 'Content-Type': 'application/json', 'x-goog-api-key': gen.key }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: `${p}\n\nFormat d'image : ${r0}.` }] }], generationConfig: { responseModalities: ['TEXT', 'IMAGE'] } }) });
      if (!r.ok) throw new Error('Gemini : ' + erreurHttp(r));
      const parts = ((((JSON.parse(r.body).candidates || [])[0] || {}).content || {}).parts) || [];
      for (const x of parts) { const d = x.inlineData || x.inline_data; if (d && d.data) return { b64: d.data, mime: d.mimeType || d.mime_type || 'image/png', modele: 'Gemini 2.5 Flash Image' }; }
      throw new Error('Gemini n’a renvoyé aucune image (offre gratuite sans images, ou demande refusée).');
    }
    if (gen.id === 'pollinations') {
      const [w, h] = TAILLES_PX[r0];
      const seed = Math.floor(Math.random() * 2 ** 31);
      const q = `width=${w}&height=${h}&model=flux&seed=${seed}&nologo=true&enhance=false&safe=true&referrer=ivass-ai`;
      const r = await http({ url: `https://image.pollinations.ai/prompt/${encodeURIComponent(p.slice(0, 1800))}?${q}`, method: 'GET', signal, binary: true, timeout: 180000, headers: { accept: 'image/*' } });
      const type = String((r.headers || {})['content-type'] || '');
      if (!r.ok) throw new Error('Pollinations : ' + (r.status === 429 ? 'trop de demandes, attendez 15 secondes' : 'HTTP ' + r.status));
      if (type && !/^image\//.test(type)) throw new Error('Pollinations : réponse sans image.');
      if (!r.body || r.body.length < 2000) throw new Error('Pollinations : image vide.');
      return { b64: r.body, mime: type.split(';')[0] || 'image/jpeg', modele: 'Pollinations FLUX' };
    }
    throw new Error('Générateur inconnu.');
  }
  function erreurHttp(r) {
    let m = '';
    try { const j = JSON.parse(r.body || '{}'); m = (j.error && (j.error.message || j.error)) || j.message || ''; } catch (_) { m = String(r.body || '').slice(0, 160); }
    if (r.status === 401 || r.status === 403) return 'clé refusée (' + r.status + ')';
    if (r.status === 402 || r.status === 429) return 'quota ou crédits épuisés (' + r.status + ')' + (m ? ' : ' + String(m).slice(0, 160) : '');
    return 'HTTP ' + r.status + (m ? ' : ' + String(m).slice(0, 200) : '');
  }
  const extension = (mime) => (/flac/.test(mime) ? 'flac' : /mpeg|mp3/.test(mime) ? 'mp3' : /wav/.test(mime) ? 'wav' : /png/.test(mime) ? 'png' : /webp/.test(mime) ? 'webp' : /jpe?g/.test(mime) ? 'jpg' : /mp4/.test(mime) ? 'mp4' : /webm/.test(mime) ? 'webm' : 'bin');
  function nomFichier(type, titre, mime, quand = new Date()) {
    const slug = sansAccent(titre).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || type;
    return `labo-${quand.toISOString().slice(0, 16).replace(/[:T]/g, '-')}-${slug}.${extension(mime)}`;
  }

  return { ATELIERS, RECETTES, DUREES, DUREES_MUSIQUE, DUREES_SON, FORMATS, recette, tousOutils, chercher, demandeValide, client, generateurs, imageTelephone, nomFichier, extension };
});
