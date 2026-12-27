/* 🎬🎼 3.64 : Directeur artistique ComfyUI et Directeur musical d'Ivass AI — sans IA, instantané, sur ce PC.
   - comprendre(texte)            : personnages, objets, lieux, actions, émotions, mouvements de caméra, lumière, style (français, quelques mots kabyles).
   - promptComfy(texte, o)        : prompt positif + négatif + réglages techniques adaptés au modèle (LTX-2.3, Wan 2.2, Z-Image, FLUX, SDXL),
                                    découpage en plans avec mouvements de caméra et transitions, fiche de cohérence des personnages répétée à chaque plan.
   - musique(texte, o)            : genre, instruments, tempo, tonalité, énergie, structure (intro, couplets, refrains, pont, fin), squelette de paroles,
                                    tags négatifs, 3 directions artistiques, cible de diffusion (Spotify, YouTube, TikTok, cinéma…) — format ACE-Step.
   - versTifinagh / depuisTifinagh : kabyle latin ↔ Tifinagh (alphabet IRCAM / néo-tifinagh).
   Module UMD (global IvassDirecteurCrea ; require() sous Node pour les tests). Développé par Messaoud BELGHAZI. */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) module.exports = fabrique();
  else racine.IvassDirecteurCrea = fabrique();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const trouve = (t, table) => { const out = []; for (const [re, en] of table) if (re.test(t) && !out.includes(en)) out.push(en); return out; };

  // ---------- lexiques (texte normalisé, sans accents) ----------
  const PERSONNAGES = [
    [/\b(homme|monsieur|garcon)s?\b/, 'a man'], [/\b(femme|dame|fille)s?\b/, 'a woman'], [/\b(vieil(le)?|vieux|grand-?(pere|mere)|ancien)\b/, 'an elderly person'],
    [/\b(guerrier|soldat|chevalier)s?\b/, 'a warrior'], [/\b(roi|reine|prince|princesse)s?\b/, 'a royal figure'], [/\b(berger|paysan)s?\b/, 'a shepherd'],
    [/\b(robot|androide|cyborg)s?\b/, 'a robot'], [/\b(dragon)s?\b/, 'a dragon'], [/\b(chien)s?\b/, 'a dog'], [/\b(chat)s?\b/, 'a cat'], [/\b(cheval|chevaux)\b/, 'a horse'],
    [/\b(lion)s?\b/, 'a lion'], [/\b(aigle)s?\b/, 'an eagle'], [/\b(foule|gens|public)\b/, 'a crowd'], [/\b(danseu(r|se)s?)\b/, 'dancers'], [/\b(musicien)s?\b/, 'musicians'],
    [/\b(argaz)\b/, 'a man'], [/\b(tameṭṭut|tamettut)\b/, 'a woman'], [/\b(aqcic)\b/, 'a boy'], [/\b(taqcict)\b/, 'a girl'],
  ];
  const LIEUX = [
    [/\b(foret|bois)\b/, 'a forest'], [/\b(montagne|djurdjura|sommet)s?\b/, 'mountains'], [/\b(village|taddart)\b/, 'a mountain village'], [/\b(ville|rue|avenue)\b/, 'a city street'],
    [/\b(plage|mer|ocean|cote)\b/, 'the seaside'], [/\b(desert|dune)s?\b/, 'a desert'], [/\b(chateau|palais)\b/, 'a castle'], [/\b(espace|galaxie|planete)\b/, 'outer space'],
    [/\b(maison|salon|cuisine|chambre)\b/, 'a cozy interior'], [/\b(marche|souk)\b/, 'a busy market'], [/\b(stade)\b/, 'a stadium'], [/\b(scene|concert)\b/, 'a concert stage'],
    [/\b(cyberpunk|futuriste)\b/, 'a futuristic neon city'], [/\b(riviere|cascade|lac)\b/, 'a river'], [/\b(champ|prairie|oliveraie|olivier)s?\b/, 'olive groves'],
  ];
  const ACTIONS = [
    [/\b(marche|marcher|avance)\b/, 'walking'], [/\b(court|courir|cour(en)?t)\b/, 'running'], [/\b(danse|danser)\b/, 'dancing'], [/\b(chante|chanter)\b/, 'singing'],
    [/\b(parle|parler|discute)\b/, 'talking'], [/\b(combat|se bat|lutte|bataille)\b/, 'fighting'], [/\b(vole|voler|s envole)\b/, 'flying'], [/\b(regarde|contemple|observe)\b/, 'looking into the distance'],
    [/\b(sourit|sourire|rit|rire)\b/, 'smiling'], [/\b(pleure|pleurer)\b/, 'crying'], [/\b(joue|jouer)\b/, 'playing'], [/\b(conduit|conduire)\b/, 'driving'], [/\b(nage|nager)\b/, 'swimming'],
  ];
  const EMOTIONS = [
    [/\b(joie|joyeu|heureu|fete|festi)/, 'joyful'], [/\b(triste|melancol|nostalg)/, 'melancholic'], [/\b(peur|effray|angoiss|horreur)/, 'fearful, tense'], [/\b(colere|furieu|rage)/, 'angry, intense'],
    [/\b(calme|serein|paisible|doux|douce)/, 'calm, serene'], [/\b(epique|heroique|grandiose)/, 'epic, heroic'], [/\b(romanti|amour|tendre)/, 'romantic, tender'], [/\b(myster)/, 'mysterious'],
  ];
  const CAMERA = [
    [/\b(travelling avant|zoom avant|s approche|approche)\b/, 'slow dolly-in'], [/\b(travelling arriere|zoom arriere|recule|s eloigne)\b/, 'slow dolly-out'], [/\b(panoramique|pano)\b/, 'smooth horizontal pan'],
    [/\b(drone|vue aerienne|vue du ciel|survol)\b/, 'aerial drone shot'], [/\b(suit|suivre|suivi)\b/, 'tracking shot following the subject'], [/\b(tourne autour|orbite|360)\b/, 'slow orbit around the subject'],
    [/\b(gros plan|visage)\b/, 'close-up'], [/\b(plan large|paysage|vue d ensemble)\b/, 'wide establishing shot'], [/\b(camera a l epaule|documentaire)\b/, 'handheld camera'], [/\b(ralenti)\b/, 'slow motion'],
  ];
  const LUMIERE = [
    [/\b(coucher|crepuscule|heure doree)\b/, 'golden hour sunset light'], [/\b(lever du soleil|aube)\b/, 'soft dawn light'], [/\b(nuit|nocturne)\b/, 'night, moonlight'], [/\b(neon)\b/, 'neon lighting'],
    [/\b(orage|tempete|pluie)\b/, 'stormy overcast light, rain'], [/\b(brume|brouillard)\b/, 'misty atmosphere'], [/\b(studio)\b/, 'studio lighting'],
  ];
  const STYLES = [
    [/\b(realiste|photo|photoreal)/, 'photorealistic, cinematic'], [/\b(anime|manga)\b/, 'anime style'], [/\b(dessin anime|cartoon|pixar|3d)\b/, '3D animated film style'], [/\b(aquarelle)\b/, 'watercolor painting'],
    [/\b(noir et blanc)\b/, 'black and white film'], [/\b(vintage|retro|annees)\b/, 'vintage film look'], [/\b(cinema|film|cinematographi|hollywood)/, 'cinematic film still, anamorphic lens'],
  ];
  const TRANSITIONS = ['cut', 'smooth cross-dissolve', 'match cut on movement', 'whip pan transition', 'fade through black'];

  /** Analyse d'une demande en langage naturel. */
  function comprendre(texte) {
    const t = norm(texte);
    return {
      personnages: trouve(t, PERSONNAGES), lieux: trouve(t, LIEUX), actions: trouve(t, ACTIONS), emotions: trouve(t, EMOTIONS),
      camera: trouve(t, CAMERA), lumiere: trouve(t, LUMIERE), style: trouve(t, STYLES),
      duree: (() => { const m = /(\d+)\s*(s|sec|secondes?|min|minutes?)\b/.exec(t); return m ? (+m[1]) * (/^m/.test(m[2]) ? 60 : 1) : null; })(),
      vertical: /\b(vertical|tiktok|reel|short|9 ?[:/x] ?16|story)\b/.test(t),
      kabyle: /\b(argaz|tameṭṭut|tamettut|aqcic|taqcict|taddart|aman|tafat|ul|azul|tanemmirt|tamurt)\b/.test(t),
    };
  }

  // ---------- réglages techniques par modèle (valeurs de départ éprouvées) ----------
  const MODELES = {
    'ltx-2.3': { nom: 'LTX-2.3 (vidéo + son)', type: 'video', largeur: 1280, hauteur: 720, ips: 25, etapes: 30, cfg: 3, images: (s) => Math.max(9, Math.round(s * 25 / 8) * 8 + 1), conseil: 'Décrire l’action dans l’ordre chronologique, en une seule phrase longue ; le son peut être décrit (ambiance, dialogue).' },
    'wan-2.2-5b': { nom: 'Wan 2.2 5B', type: 'video', largeur: 1280, hauteur: 704, ips: 24, etapes: 30, cfg: 5, images: (s) => Math.min(121, Math.max(17, Math.round(s * 24 / 4) * 4 + 1)), conseil: '5 s maximum par plan (121 images) ; enchaîner les plans pour plus long.' },
    'wan-2.2-14b': { nom: 'Wan 2.2 14B', type: 'video', largeur: 1280, hauteur: 720, ips: 16, etapes: 20, cfg: 3.5, images: (s) => Math.min(81, Math.max(17, Math.round(s * 16 / 4) * 4 + 1)), conseil: 'Qualité maximale ; 24 Go de mémoire vidéo conseillés.' },
    'z-image-turbo': { nom: 'Z-Image Turbo', type: 'image', largeur: 1280, hauteur: 720, etapes: 8, cfg: 1, conseil: 'Pas de prompt négatif utile (cfg 1) : tout décrire dans le positif.' },
    'flux-dev': { nom: 'FLUX.1 dev', type: 'image', largeur: 1344, hauteur: 768, etapes: 28, cfg: 3.5, conseil: 'Phrases naturelles ; le négatif est ignoré par FLUX (guidance distillée).' },
    sdxl: { nom: 'SDXL', type: 'image', largeur: 1344, hauteur: 768, etapes: 30, cfg: 6, conseil: 'Mots-clés séparés par des virgules ; le négatif compte beaucoup.' },
  };
  const NEG = {
    video: 'flickering, morphing, warped faces, distorted anatomy, extra limbs, jittery motion, sudden cuts, low resolution, blurry, watermark, text, subtitles, logo',
    image: 'blurry, low resolution, jpeg artifacts, deformed hands, extra fingers, distorted face, oversaturated, watermark, signature, text',
  };

  /** Prompt ComfyUI complet : plans, positif, négatif, réglages. o = { modele, plans, duree, ratio } */
  function promptComfy(texte, o = {}) {
    const a = comprendre(texte);
    const modele = MODELES[o.modele] ? o.modele : 'ltx-2.3';
    const M = MODELES[modele];
    const vertical = o.ratio ? o.ratio === '9:16' : a.vertical;
    const [L, H] = vertical ? [M.hauteur, M.largeur] : [M.largeur, M.hauteur];
    const sujet = a.personnages.length ? a.personnages.join(' and ') : 'the main subject';
    // fiche de cohérence : mêmes mots à chaque plan → mêmes visages, vêtements, décor
    const coherence = `consistent character design: ${sujet}${o.tenue ? ', wearing ' + o.tenue : ''}, same face, same outfit and colors in every shot; same setting: ${a.lieux[0] || 'the same location'}`;
    const style = [...a.style, ...a.lumiere, ...a.emotions].join(', ') || 'cinematic, natural light';
    const totale = o.duree || a.duree || (M.type === 'video' ? 5 : 0);
    const nbPlans = M.type === 'image' ? 1 : Math.max(1, Math.min(60, o.plans || Math.ceil(totale / (modele === 'ltx-2.3' ? 8 : 5))));
    const mouvements = a.camera.length ? a.camera : ['wide establishing shot', 'slow dolly-in', 'tracking shot following the subject', 'close-up', 'slow orbit around the subject', 'aerial drone shot'];
    const idee = String(texte || '').trim().replace(/\s+/g, ' ');
    const plans = [];
    for (let i = 0; i < nbPlans; i++) {
      const cam = mouvements[i % mouvements.length];
      const action = a.actions[i % Math.max(1, a.actions.length)] || 'moving naturally';
      const positif = [
        M.type === 'video' ? `${cam}. ${sujet} ${action} in ${a.lieux[i % Math.max(1, a.lieux.length)] || 'the scene'}` : `${sujet} in ${a.lieux[0] || 'the scene'}, ${action}`,
        style, coherence, M.type === 'video' ? 'fluid realistic motion, stable subject, high detail, 4K quality' : 'highly detailed, sharp focus, professional composition',
        `(original idea, French: ${idee.slice(0, 220)})`,
      ].join('. ');
      plans.push({
        numero: i + 1, camera: cam, transition: i ? TRANSITIONS[i % TRANSITIONS.length] : null, positif,
        negatif: modele === 'z-image-turbo' || modele === 'flux-dev' ? '' : NEG[M.type],
        reglages: { modele: M.nom, largeur: L, hauteur: H, etapes: M.etapes, cfg: M.cfg, ...(M.type === 'video' ? { ips: M.ips, images: M.images(Math.min(totale / nbPlans || 5, modele === 'ltx-2.3' ? 10 : 5)), duree_s: +(Math.min(totale / nbPlans || 5, modele === 'ltx-2.3' ? 10 : 5)).toFixed(1) } : {}), graine: 'fixe pour garder la cohérence (ex. 12345)' },
      });
    }
    const manque = [];
    if (!a.personnages.length) manque.push('qui (personnage, animal, objet principal)');
    if (!a.lieux.length) manque.push('où (décor)');
    if (!a.actions.length && M.type === 'video') manque.push('ce qui se passe (action)');
    return { analyse: a, modele, conseil: M.conseil, coherence, plans, suggestions: manque.length ? `Pour un résultat plus fidèle, précisez : ${manque.join(', ')}.` : '' };
  }

  // ---------- directeur musical ----------
  const GENRES = [
    [/\bkabyle|taqbaylit|amazigh|berbere/, { tags: 'Kabyle folk, mandole, bendir frame drum, derbouka, ajouwaq flute, Amazigh vocals', bpm: 104, ton: 'A minor' }],
    [/\bachewiq|acewwiq/, { tags: 'Kabyle a cappella achewiq chant, ornamented female vocals, natural reverb', bpm: 60, ton: 'E minor' }],
    [/\brai\b/, { tags: 'Algerian rai, synthesizer, darbuka, accordion, gasba flute', bpm: 116, ton: 'B minor' }],
    [/\bchaabi/, { tags: 'Algerian chaabi, mandole, banjo, violin, derbouka, nostalgic', bpm: 108, ton: 'G minor' }],
    [/\boriental|arabe|tarab/, { tags: 'Oriental Arabic music, oud, qanun, ney, riq, string ensemble, maqam', bpm: 100, ton: 'D minor' }],
    [/\bepique|orchestr|bande originale|film|cinema/, { tags: 'Epic cinematic orchestral score, strings, brass, choir, taiko drums', bpm: 90, ton: 'D minor' }],
    [/\brock\b/, { tags: 'Rock, electric guitars, bass, live drums, energetic', bpm: 128, ton: 'E minor' }],
    [/\bpop\b/, { tags: 'Modern pop, catchy hooks, synth pads, punchy drums, polished vocals', bpm: 112, ton: 'C major' }],
    [/\brap|hip ?hop/, { tags: 'Hip hop, boom bap drums, deep bass, sampled keys, rap vocals', bpm: 90, ton: 'F minor' }],
    [/\btrap\b/, { tags: 'Trap, 808 bass, rolling hi-hats, dark synths', bpm: 140, ton: 'C minor' }],
    [/\blo-?fi/, { tags: 'Lo-fi hip hop, dusty drums, mellow Rhodes piano, vinyl crackle', bpm: 80, ton: 'A minor' }],
    [/\bjazz/, { tags: 'Jazz trio, upright bass, brushed drums, piano, swing', bpm: 120, ton: 'F major' }],
    [/\btechno/, { tags: 'Techno, driving kick, hypnotic synths, warehouse', bpm: 130, ton: 'A minor' }],
    [/\bhouse/, { tags: 'Deep house, warm bass, crisp hi-hats, groovy', bpm: 122, ton: 'G minor' }],
    [/\bambient|relax|meditation|calme/, { tags: 'Ambient, soft pads, gentle piano, evolving textures', bpm: 70, ton: 'C major' }],
    [/\banime|manga/, { tags: 'Anime opening, energetic J-rock, bright guitars, soaring vocals', bpm: 150, ton: 'E major' }],
    [/\bjeu video|chiptune|8 ?bits/, { tags: 'Video game soundtrack, adventurous, synth leads', bpm: 120, ton: 'C major' }],
  ];
  GENRES.splice(6, 0, // 3.111
    [/\bresist|\bmaquis|\brevolt/, { tags: 'Mountain resistance song, large tbel war drums, bendir, ghaita oboe, male choir, proud and defiant', bpm: 96, ton: 'D minor' }], [/\baction\b|\bpoursuite|\bcombat/, { tags: 'Action film score, driving string ostinato, taiko drums, brass stabs, relentless', bpm: 145, ton: 'D minor' }],
    [/\bdram(e|atique)|\btragi/, { tags: 'Drama film score, felt piano, solo cello, warm strings, restrained and moving', bpm: 64, ton: 'A minor' }], [/\bamour|\bromant/, { tags: 'Romantic love theme, nylon guitar, piano, soft strings, tender', bpm: 76, ton: 'C major' }]);
  const INSTRUMENTS = [[/\bguitare/, 'guitar'], [/\bpiano/, 'piano'], [/\bviolon/, 'violin'], [/\bmandole/, 'mandole'], [/\bluth|oud/, 'oud'], [/\bderbouka|darbuka/, 'darbuka'], [/\bbendir/, 'bendir'], [/\bflute|ajouwaq|gasba/, 'flute'], [/\bbatterie/, 'drums'], [/\bsynth/, 'synthesizer'], [/\bchoeur|chorale/, 'choir'], [/\bcordes/, 'strings'], [/\bcuivres|trompette/, 'brass']];
  const VOIX = [[/\bvoix (d )?homme|masculine|chanteur\b/, 'male vocals'], [/\bvoix (de )?femme|feminine|chanteuse/, 'female vocals'], [/\benfant/, 'children choir'], [/\binstrumental|sans voix|sans paroles/, 'instrumental']];
  const CIBLES = { spotify: 'Spotify (-14 LUFS)', youtube: 'YouTube (-14 LUFS)', tiktok: 'TikTok / Reels (-14 LUFS, accroche dès 2 s)', cinema: 'cinéma (-24 LUFS, grande dynamique)', podcast: 'podcast (-16 LUFS)', jeu: 'jeu vidéo (boucle sans coupure)' };

  function musique(texte, o = {}) {
    const t = norm(texte);
    const g = GENRES.filter(([re]) => re.test(t)).map(([, v]) => v);
    const base = g[0] || { tags: 'Cinematic modern soundtrack, warm, emotional', bpm: 100, ton: 'A minor' };
    const instruments = trouve(t, INSTRUMENTS), voix = trouve(t, VOIX), emotions = trouve(t, EMOTIONS);
    const instrumental = voix.includes('instrumental');
    const duree = (() => { const m = /(\d+)\s*(s|sec|secondes?|min|minutes?)\b/.exec(t); return m ? Math.min(600, (+m[1]) * (/^m/.test(m[2]) ? 60 : 1)) : (o.duree || 120); })();
    const bpmDit = /(\d{2,3})\s*bpm/.exec(t);
    const bpm = bpmDit ? +bpmDit[1] : Math.round(base.bpm * (/\b(rapide|energique|dansant)/.test(t) ? 1.12 : /\b(lent|doux|calme)/.test(t) ? 0.85 : 1));
    const tags = [g.map((x) => x.tags).join(', ') || base.tags, instruments.join(', '), voix.join(', '), emotions.join(', '), `${bpm} BPM`, 'professional mix, wide stereo, high fidelity'].filter(Boolean).join(', ');
    const sections = duree <= 30 ? ['Intro', 'Chorus', 'Outro'] : duree <= 90 ? ['Intro', 'Verse', 'Chorus', 'Verse', 'Chorus', 'Outro'] : ['Intro', 'Verse', 'Pre-Chorus', 'Chorus', 'Verse', 'Pre-Chorus', 'Chorus', 'Bridge', 'Chorus', 'Outro'];
    const langue = /\bkabyle|taqbaylit/.test(t) ? 'kabyle' : /\banglais|english/.test(t) ? 'anglais' : /\barabe/.test(t) ? 'arabe' : 'français';
    const paroles = instrumental ? '' : sections.map((s) => `[${s}]\n${/Intro|Outro/.test(s) ? '(instrumental)' : `(${langue} — écrivez ici ${/Chorus/.test(s) ? 'le refrain, phrase courte et répétée' : 'le couplet, 4 lignes qui racontent'})`}`).join('\n\n');
    const variantes = [
      { nom: '🎯 Fidèle', tags },
      { nom: '🎻 Plus cinématographique', tags: tags + ', orchestral layers, big dynamic build, cinematic risers' },
      { nom: '⚡ Plus moderne', tags: tags.replace(/\d+ BPM/, `${Math.round(bpm * 1.1)} BPM`) + ', modern production, punchy drums, sidechain' },
    ];
    const cible = Object.keys(CIBLES).find((k) => new RegExp('\\b' + k).test(t)) || o.cible || 'spotify';
    return {
      tags, negatif: 'low quality, distorted, clipping, muddy mix, off-key vocals, noise, mumbling, abrupt ending', bpm, tonalite: base.ton, duree, instrumental, langue, structure: sections, paroles, variantes,
      cible, cibleTexte: CIBLES[cible], conseils: [
        instruments.length ? '' : 'Ajoutez 2 ou 3 instruments clés pour un résultat plus précis.',
        g.length ? '' : 'Précisez un genre (kabyle, raï, chaâbi, pop, rap, orchestral…).',
        langue === 'kabyle' ? 'Paroles en kabyle : écrivez-les en kabyle latin ; ACE-Step chante mieux avec une orthographe phonétique simple.' : '',
      ].filter(Boolean),
    };
  }

  // ---------- Tifinagh (néo-tifinagh, alphabet IRCAM / usage kabyle) ----------
  const LAT_TIF = [['ḍ', 'ⴹ'], ['ḥ', 'ⵃ'], ['ɣ', 'ⵖ'], ['ṛ', 'ⵕ'], ['ṣ', 'ⵚ'], ['ṭ', 'ⵟ'], ['ẓ', 'ⵥ'], ['ɛ', 'ⵄ'], ['č', 'ⵞ'], ['ǧ', 'ⴵ'], ['gw', 'ⴳⵯ'], ['kw', 'ⴽⵯ'], ['c', 'ⵛ'], ['j', 'ⵊ'],
    ['a', 'ⴰ'], ['b', 'ⴱ'], ['d', 'ⴷ'], ['e', 'ⴻ'], ['f', 'ⴼ'], ['g', 'ⴳ'], ['h', 'ⵀ'], ['i', 'ⵉ'], ['k', 'ⴽ'], ['l', 'ⵍ'], ['m', 'ⵎ'], ['n', 'ⵏ'], ['q', 'ⵇ'], ['r', 'ⵔ'], ['s', 'ⵙ'], ['t', 'ⵜ'], ['u', 'ⵓ'], ['w', 'ⵡ'], ['x', 'ⵅ'], ['y', 'ⵢ'], ['z', 'ⵣ'], ['o', 'ⵓ'], ['v', 'ⴱ'], ['p', 'ⴱ']];
  function versTifinagh(texte) {
    let s = String(texte || '').toLowerCase().replace(/ğ/g, 'ǧ').replace(/ε/g, 'ɛ').replace(/γ/g, 'ɣ');
    let out = '';
    for (let i = 0; i < s.length;) {
      const p = LAT_TIF.find(([l]) => s.startsWith(l, i));
      if (p) { out += p[1]; i += p[0].length; } else { out += s[i]; i++; }
    }
    return out;
  }
  function depuisTifinagh(texte) {
    const inv = new Map(); for (const [l, t] of LAT_TIF) if (!inv.has(t) && !['o', 'v', 'p'].includes(l)) inv.set(t, l);
    let out = '';
    const s = String(texte || '');
    for (let i = 0; i < s.length;) {
      const deux = s.slice(i, i + 2);
      if (inv.has(deux)) { out += inv.get(deux); i += 2; } else if (inv.has(s[i])) { out += inv.get(s[i]); i++; } else { out += s[i]; i++; }
    }
    return out;
  }

  return { comprendre, promptComfy, musique, versTifinagh, depuisTifinagh, MODELES, CIBLES };
});
