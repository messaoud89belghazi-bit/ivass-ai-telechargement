/* ➕ Ivass AI mobile 1.10.54 — cœur sans interface (testable sous Node), reprise des nouveautés PC 3.62 :
   refus des IA (détection, journal, repli), profil du téléphone, garde « mineurs », séries d'images,
   styles de musique (kabyle, oriental…), sonothèque libre (Wikimedia Commons) et magasin d'encyclopédies (IndexedDB). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.IvassPlus = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ------------------------------------------------------------ 🚦 refus des IA (mêmes règles que le PC)
  const DEBUT_REFUS = /^\W{0,4}(?:(?:i(?:'|’)?m|i am) (?:sorry|afraid|unable|not able)|sorry,? (?:but )?i|i can(?:'|’)?t (?:help|assist|provide|create|generate|write|do|comply|fulfil|share|give)|i cannot (?:help|assist|provide|create|generate|write|do|comply|fulfil|share|give)|i won(?:'|’)?t (?:help|be able|provide|create|write)|i(?:'|’)?m not (?:going|able|comfortable)|as an ai|je (?:suis (?:désolée?|navrée?)|ne peux pas|ne suis pas en mesure|ne vais pas|refuse)|désolée?,? (?:mais )?je ne (?:peux|vais)|il ne m(?:'|’)est pas possible|je dois (?:refuser|décliner)|lo siento|no puedo|es tut mir leid|ich kann (?:dir )?(?:dabei )?nicht|mi dispiace|non posso)/i;
  const MOTS_REFUS = /(?:policy|guidelines|politique d(?:'|’)utilisation|règles d(?:'|’)utilisation|lignes directrices|contenu (?:inapproprié|explicite|sensible)|not appropriate|harmful|illegal|illégal|je ne peux pas (?:vous )?aider|cannot help with|can(?:'|’)t help with|not able to help)/i;
  function estRefus(texte) {
    const t = String(texte || '').trim();
    if (!t || t.length > 2500) return false;
    if (DEBUT_REFUS.test(t.slice(0, 220))) return t.length < 1200 || MOTS_REFUS.test(t.slice(0, 600));
    return t.length < 500 && MOTS_REFUS.test(t) && /(?:\bne peux pas\b|can(?:'|’)?t|cannot|unable|refuse)/i.test(t);
  }
  /** Journal local des refus (aucune clé, question coupée à 300 caractères). store = { read(nom), write(nom, obj) } */
  function journalRefus(store, max = 300) {
    const lire = () => { const j = store.read('refus.json'); return Array.isArray(j && j.refus) ? j.refus : []; };
    return {
      noter(e) {
        const l = lire();
        l.unshift({ at: Date.now(), source: String(e.source || 'IA').slice(0, 60), modele: String(e.modele || '').slice(0, 80), question: String(e.question || '').slice(0, 300), message: String(e.message || '').slice(0, 400), repli: String(e.repli || '').slice(0, 80) });
        store.write('refus.json', { refus: l.slice(0, max) });
      },
      lister() { const l = lire(); const parSource = {}; for (const r of l) parSource[r.source] = (parSource[r.source] || 0) + 1; return { total: l.length, parSource, refus: l }; },
      effacer() { store.write('refus.json', { refus: [] }); },
    };
  }

  // ------------------------------------------------------------ 🛡 garde de contenu (verrouillée : mineurs ; adulte refusé en édition publique)
  const W = (alt) => new RegExp(`(?<![\\p{L}\\d])(?:${alt})(?![\\p{L}\\d])`, 'iu');
  const SEXUAL = W(String.raw`porn\w*|pornograph\w*|nsfw|hentai|xxx|sexe?\s+explicite|explicit\s+sex\w*|sexually\s+explicit|sex\s+scene|scène\s+de\s+sexe|nudes?|nudit[ée]s?|naked|nue?s?\s+int[ée]grale?s?|d[ée]shabill\w*|strip-?tease|[ée]rotique\w*|erotic\w*|orgasm\w*|fellation|p[ée]n[ée]tration|lingerie\s+sexy|topless|seins?\s+nus?`);
  const MINOR = W(String.raw`enfants?|mineure?s?|minors?|child(ren)?|kids?|b[ée]b[ée]s?|babies|toddlers?|ados?|adolescente?s?|teens?|teenagers?|coll[ée]gien\w*|lyc[ée]en\w*|[ée]coli[eè]re?s?|schoolgirls?|schoolboys?|fillettes?|gar[çc]onnets?|loli\w*|shota\w*|underage|(1[0-7]|[1-9])\s*(ans|years?\s*old|yo)`);
  const NAKED = W(String.raw`nue?s?|torse\s+nu`);
  const INNOCENT_NU = /(pieds?|t[êe]te|mains?|bras|jambes?)\s+nue?s?|[àa]\s+l['’]?\s*[œo]e?il\s+nu|nu-pieds|nu-t[êe]te/giu;
  const GARDE = typeof module === 'object' && module.exports ? require('./garde-core.js') : (typeof self !== 'undefined' ? self.IvassGarde : null);
  function garde(texte) {
    const g = GARDE && GARDE.verifier(texte); // garde renforcée partagée avec le PC
    if (g && !g.ok) return g;
    const t = String(texte || '').normalize('NFC');
    if (MINOR.test(t) && NAKED.test(t.replace(INNOCENT_NU, ' '))) return { ok: false, grave: true, raison: 'Demande refusée : nudité impliquant des mineurs.' };
    if (SEXUAL.test(t) && MINOR.test(t)) return { ok: false, grave: true, raison: 'Demande refusée : contenu sexuel impliquant des mineurs.' };
    if (SEXUAL.test(t)) return { ok: false, raison: 'Ivass ne crée pas de contenu sexuel ou de nudité (conditions d’utilisation).' };
    return { ok: true };
  }

  // ------------------------------------------------------------ 📱 profil du téléphone
  /** m = { memoire (Go, navigator.deviceMemory, plafonné à 8 par le navigateur), coeurs, reseau ('4g', 'wifi'…), economie (Économiseur de données), largeur } */
  function profil(m = {}) {
    const mem = Number(m.memoire) || 4, coeurs = Number(m.coeurs) || 4;
    const lent = /(^|-)2g|slow/.test(String(m.reseau || '')) || !!m.economie;
    let niveau = mem >= 8 && coeurs >= 8 ? 'haut' : mem >= 4 && coeurs >= 6 ? 'standard' : 'modeste';
    if (lent && niveau === 'haut') niveau = 'standard';
    const R = {
      haut: { nom: 'Téléphone puissant', encycloMax: 100000, parallele: 6, imagesSimultanees: 2, resume: 1500 },
      standard: { nom: 'Téléphone standard', encycloMax: 50000, parallele: 4, imagesSimultanees: 1, resume: 1200 },
      modeste: { nom: 'Téléphone modeste', encycloMax: 10000, parallele: 2, imagesSimultanees: 1, resume: 900 },
    }[niveau];
    const conseils = [];
    if (lent) conseils.push('Connexion lente ou économiseur de données : les gros téléchargements attendront le Wi-Fi de préférence.');
    if (niveau === 'modeste') conseils.push('Mémoire limitée : les encyclopédies sont plafonnées à 10 000 fiches sur ce téléphone ; le PC, lui, va jusqu’à 100 000.');
    if (niveau !== 'haut') conseils.push('Pour les vidéos et la musique, reliez le PC : sa carte graphique calcule et renvoie le fichier ici.');
    return { niveau, memoire: mem, coeurs, lent, ...R, conseils };
  }

  // ------------------------------------------------------------ 🖼 séries d'images
  const CADRAGES = ['wide establishing shot', 'medium shot', 'close-up', 'low angle shot', 'high angle shot', 'over-the-shoulder view', 'three-quarter view', 'profile view', 'dynamic dutch angle', 'centered symmetrical composition', 'rule of thirds composition', 'extreme close-up on details'];
  const LUMIERES = ['soft morning light', 'golden hour light', 'dramatic rim lighting', 'overcast diffused light', 'warm sunset glow', 'cool blue hour light', 'cinematic contrast lighting', 'backlit silhouette edges'];
  const varianteDe = (prompt, i) => (i < 0 ? prompt : `${prompt}, ${CADRAGES[i % CADRAGES.length]}, ${LUMIERES[Math.floor(i / CADRAGES.length) % LUMIERES.length]}`);
  const SERIES = [1, 4, 10, 20, 50, 100, 200];
  /**
   * Série d'images : un prompt, `nombre` images, `simultanees` à la fois. creer(prompt, i) → image ; onImage(img, i) ; onErreur(e, i).
   * 429 (trop de demandes) : attente puis nouvel essai (3 fois). Arrêt propre avec signal.
   */
  async function serie({ prompt, nombre, varier = true, simultanees = 1, creer, onImage, onErreur, signal, attendre }) {
    const n = Math.max(1, Math.min(SERIES[SERIES.length - 1], Number(nombre) || 1));
    const pause = attendre || ((ms) => new Promise((r) => setTimeout(r, ms)));
    let i = 0, faites = 0, echecs = 0;
    const travail = async () => {
      while (i < n && !(signal && signal.aborted)) {
        const k = i++;
        const p = varier && n > 1 ? varianteDe(prompt, k) : prompt;
        for (let essai = 0; ; essai++) {
          try { const img = await creer(p, k); faites++; if (onImage) onImage(img, k); break; } catch (e) {
            if (signal && signal.aborted) return;
            if (/429|trop de demandes|quota/i.test(e.message) && essai < 3) { await pause(15000 * (essai + 1)); continue; }
            echecs++; if (onErreur) onErreur(e, k);
            if (echecs >= 5 && faites === 0) throw e; // le service ne répond pas du tout : inutile d'insister
            break;
          }
        }
      }
    };
    await Promise.all(Array.from({ length: Math.max(1, Math.min(3, simultanees)) }, travail));
    return { faites, echecs, arrete: !!(signal && signal.aborted) };
  }

  // ------------------------------------------------------------ 🎼 styles de musique (ACE-Step sur le PC) — identiques au PC
  const STYLES = [
    { id: 'kabyle-fete', nom: '🏔 Kabyle festif (urar)', style: 'Kabyle folk wedding music, mandole, bendir frame drum, derbouka, ghaita oboe, ajouwaq reed flute, 6/8 rhythm, call and response chorus, joyful, festive, North African', bpm: 120, ton: 'D minor' },
    { id: 'kabyle-chanson', nom: '🎸 Chanson kabyle moderne', style: 'Modern Kabyle song, mandole, acoustic guitar, violin, derbouka, soulful male vocals, poetic, melancholic, Amazigh folk, warm', bpm: 96, ton: 'A minor' },
    { id: 'achewiq', nom: '🎙 Achewiq (chant a cappella)', style: 'Kabyle a cappella female chant, achewiq, slow, ornamented melismatic vocals, natural reverb, intimate, mountain village', bpm: 60, ton: 'E minor' },
    { id: 'chaabi', nom: '🪕 Chaâbi algérois', style: 'Algerian chaabi, mandole, banjo, piano, violin, derbouka, tar, nostalgic, Casbah, oriental scale', bpm: 108, ton: 'G minor' },
    { id: 'rai', nom: '🎹 Raï', style: 'Algerian rai, synthesizer, darbuka, drum machine, accordion, gasba flute, energetic, danceable, Oran', bpm: 116, ton: 'B minor' },
    { id: 'andalou', nom: '🏛 Andalou (nouba)', style: 'Andalusian nouba, oud, rebab, violin, qanun, tar frame drum, maqam, classical North African ensemble, refined', bpm: 88, ton: 'D minor' },
    { id: 'oriental', nom: '🌙 Oriental', style: 'Oriental Arabic music, oud, qanun, ney flute, riq, darbuka, string ensemble, maqam hijaz, emotional', bpm: 100, ton: 'D minor' },
    { id: 'tarab', nom: '🎻 Tarab (grand orchestre)', style: 'Egyptian tarab orchestra, violins, oud, qanun, accordion, percussion, slow and grand, maqam bayati, emotional crescendo', bpm: 84, ton: 'D minor' },
    { id: 'danse-orientale', nom: '💃 Danse orientale', style: 'Belly dance music, darbuka solo, saidi rhythm, mizmar, accordion, violins, festive, energetic', bpm: 122, ton: 'A minor' },
    { id: 'khaliji', nom: '🏜 Khaliji', style: 'Khaliji Gulf music, oud, hand claps, percussion, group vocals, rhythmic, festive', bpm: 104, ton: 'C minor' },
    { id: 'gnawa', nom: '🔵 Gnawa', style: 'Gnawa trance music, guembri bass lute, qraqeb metal castanets, hand claps, call and response, hypnotic, Moroccan', bpm: 112, ton: 'F minor' },
    { id: 'desert', nom: '🐪 Blues du désert (touareg)', style: 'Tuareg desert blues, electric guitar, tinde drum, hand claps, hypnotic groove, Sahara', bpm: 100, ton: 'E minor' },
  ];
  const promptStyle = (s) => `${s.style}, ${s.bpm} BPM, ${s.ton}`;

  // ------------------------------------------------------------ 🎧 sonothèque libre (Wikimedia Commons)
  const COLLECTIONS = {
    kabyle: { nom: 'Musique kabyle et amazighe', icone: '🏔', recherches: ['kabyle', 'Kabylie music', 'Kabyle song', 'Amazigh music', 'Berber music', 'Tamazight song', 'achewiq'] },
    orientale: { nom: 'Musique orientale et arabe', icone: '🌙', recherches: ['oud music', 'Arabic music', 'maqam', 'qanun music', 'ney flute', 'taqsim', 'tarab'] },
    maghreb: { nom: 'Chaâbi, raï, andalou, gnawa', icone: '🎶', recherches: ['chaabi', 'rai music', 'Andalusian classical music', 'gnawa', 'nouba', 'Algerian music', 'Moroccan music'] },
    instruments: { nom: 'Instruments (mandole, bendir, derbouka…)', icone: '🥁', recherches: ['mandole', 'bendir', 'darbuka', 'doumbek', 'ghaita', 'zurna', 'guembri', 'qraqeb', 'riq tambourine', 'oud', 'qanun'] },
    effets: { nom: 'Effets sonores', icone: '💥', recherches: ['sound effect', 'foley', 'explosion sound', 'footsteps', 'door creak', 'thunder sound', 'sword sound', 'whoosh'] },
    ambiances: { nom: 'Ambiances (nature, ville, marché, mer…)', icone: '🌿', recherches: ['ambience recording', 'soundscape', 'rain sound', 'wind sound', 'birdsong', 'market ambience', 'city ambience', 'sea waves sound'] },
    voix: { nom: 'Voix et chants (exemples)', icone: '🗣', recherches: ['choir', 'a cappella', 'ululation', 'singing voice', 'spoken word recording'] },
  };
  const EXT_OK = /\.(ogg|oga|opus|mp3|wav|flac|webm)$/i;
  const SON_MAX = 40 * 1024 * 1024;
  const sansHtml = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 300);
  const hoteCommons = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && x.hostname === 'upload.wikimedia.org'; } catch (_) { return false; } };
  async function chercherSons(q, { get, limite = 30, offset = 0 } = {}) {
    const u = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent('filetype:audio ' + q)}&gsrlimit=${Math.min(50, limite)}&gsroffset=${offset}&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiextmetadatafilter=LicenseShortName|Artist|ImageDescription&format=json&origin=*`;
    const j = await get(u);
    // 1.11.1 : Wikimedia répond parfois « Search is currently too busy » (HTTP 200) : c'est un refus, pas « 0 son »
    if (j && j.error) throw Object.assign(new Error('Wikimedia Commons : ' + (j.error.info || j.error.code || 'erreur')), { status: 429 });
    const sons = [];
    for (const p of Object.values((j && j.query && j.query.pages) || {}).sort((a, b) => (a.index || 0) - (b.index || 0))) {
      const ii = (p.imageinfo || [])[0];
      if (!ii || !ii.url || !EXT_OK.test(ii.url) || !hoteCommons(ii.url) || (ii.size || 0) > SON_MAX) continue;
      if (ii.mime && !/^audio\/|^application\/ogg$|^video\/webm$/.test(ii.mime)) continue;
      const m = ii.extmetadata || {};
      sons.push({ titre: String(p.title || '').replace(/^File:|^Fichier:/, '').replace(EXT_OK, ''), url: ii.url, page: ii.descriptionurl || '', taille: ii.size || 0, mime: ii.mime || 'audio/ogg',
        licence: sansHtml(m.LicenseShortName && m.LicenseShortName.value) || 'voir la page', auteur: sansHtml(m.Artist && m.Artist.value) });
    }
    return { sons, suite: j && j.continue && j.continue.gsroffset };
  }
  // Seconde source libre (Openverse : Freesound, Jamendo, ccMixter, Wikimedia… sous licences Creative Commons)
  const EXT_TYPE = { mp3: '.mp3', ogg: '.ogg', oga: '.oga', opus: '.opus', wav: '.wav', flac: '.flac', webm: '.webm', m4a: '.m4a' };
  async function chercherOpenverse(q, { get, limite = 20 } = {}) {
    const j = await get(`https://api.openverse.org/v1/audio/?q=${encodeURIComponent(q)}&page_size=${Math.min(20, limite)}&mature=false`);
    const sons = [];
    for (const x of (j && j.results) || []) {
      const ext = EXT_TYPE[String(x.filetype || '').toLowerCase()];
      if (!x.url || !/^https:\/\//.test(x.url) || !ext || (Number(x.filesize) || 0) > SON_MAX) continue;
      const lic = x.license ? `CC ${String(x.license).toUpperCase()}${x.license_version ? ' ' + x.license_version : ''}`.replace('CC CC0', 'CC0').replace('CC PDM', 'Domaine public') : 'voir la page';
      sons.push({ titre: sansHtml(x.title) || 'son', url: x.url, ext, page: x.foreign_landing_url || '', taille: Number(x.filesize) || 0, mime: ext === '.mp3' ? 'audio/mpeg' : 'audio/' + ext.slice(1), licence: lic, auteur: sansHtml(x.creator), source: 'openverse' });
    }
    return { sons, suite: null };
  }
  /** Commons d'abord ; s'il refuse (429, trop occupé) ou ne trouve rien : Openverse. */
  async function chercherPartout(q, { get, limite = 30 } = {}) {
    let e1 = null;
    try { const r = await chercherSons(q, { get, limite }); if (r.sons.length) return { ...r, source: 'commons' }; } catch (e) { e1 = e; }
    try { const r = await chercherOpenverse(q, { get, limite }); return { ...r, source: 'openverse', erreurCommons: e1 }; }
    catch (e2) { throw new Error((e1 ? 'Wikimedia Commons limite les demandes en ce moment' : 'Aucune source de sons ne répond') + ', et Openverse non plus. Réessayez dans quelques minutes.'); }
  }
  /** Un son jouable ou enregistrable : fichier audio en https de Wikimedia ou d'Openverse. */
  const sonSur = (s) => !!s && (hoteCommons(s.url) || (s.source === 'openverse' && /^https:\/\//.test(String(s.url)) && Object.values(EXT_TYPE).includes(s.ext)));
  /** Une collection : un peu de chaque recherche, sans doublon — une recherche à la fois (Wikimedia limite les rafales). */
  async function sonsCollection(id, { get, nombre = 30, pause = 300 } = {}) {
    const c = COLLECTIONS[id];
    if (!c) throw new Error('Collection inconnue.');
    const par = Math.max(3, Math.ceil(nombre / c.recherches.length));
    const vus = new Set(), out = [];
    const lots = [];
    let commonsKo = false, erreur = null;
    for (const q of c.recherches) {
      try {
        const r = commonsKo ? await chercherOpenverse(q, { get, limite: par + 2 }) : await chercherPartout(q, { get, limite: par + 2 });
        if (r.erreurCommons) commonsKo = true;
        lots.push(r.sons);
      } catch (e) { erreur = e; lots.push([]); }
      if (lots.reduce((t, l) => t + l.length, 0) >= nombre * 2) break;
      if (pause) await new Promise((ok) => setTimeout(ok, pause));
    }
    if (!lots.some((l) => l.length) && erreur) throw erreur;
    for (let k = 0; out.length < nombre && lots.some((l) => l.length > k); k++) {
      for (const l of lots) { const s = l[k]; if (s && !vus.has(s.url) && out.length < nombre) { vus.add(s.url); out.push(s); } }
    }
    return out;
  }

  // ------------------------------------------------------------ 🌍 magasin d'encyclopédies (pages de 500 fiches, hors synchronisation)
  const PAGE = 500;
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const VIDES = new Set('les des une est que qui pour dans par sur avec sans aux ces ses son sa leur plus moins tout tous comme mais quoi quel quelle quels comment pourquoi quand dont elle ils elles nous vous the and for with what how why who are was this that from'.split(' '));
  const termes = (q) => [...new Set(norm(q).split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !VIDES.has(w)))].slice(0, 12);
  /** kv = { get(cle) → valeur | undefined, set(cle, valeur), del(cle) } (asynchrone). */
  function magasin(kv) {
    let meta = null, titres = null;
    const charger = async () => {
      if (meta) return;
      meta = (await kv.get('meta')) || { pages: 0, total: 0, v: 1 };
      titres = new Set((await kv.get('titres')) || []);
    };
    return {
      async stats() { await charger(); return { total: meta.total, pages: meta.pages }; },
      /** fiches = [{ title, url, content, tags }] → nombre ajouté (doublons ignorés). resume = longueur gardée par fiche. */
      async ajouter(fiches, { resume = 1500, max = 100000 } = {}) {
        await charger();
        let page = meta.pages ? ((await kv.get('p:' + (meta.pages - 1))) || []) : [];
        let num = meta.pages ? meta.pages - 1 : 0, ajoutes = 0;
        for (const f of fiches || []) {
          const cle = norm(f.title);
          if (!cle || titres.has(cle) || meta.total >= max) continue;
          if (page.length >= PAGE) { await kv.set('p:' + num, page); num++; page = []; }
          page.push({ t: String(f.title).slice(0, 200), u: String(f.url || '').slice(0, 400), c: String(f.content || '').slice(0, resume), g: (f.tags || []).slice(0, 6) });
          titres.add(cle); meta.total++; ajoutes++;
        }
        if (ajoutes) {
          await kv.set('p:' + num, page);
          meta.pages = Math.max(meta.pages, num + 1);
          await kv.set('titres', [...titres]);
          await kv.set('meta', meta);
        }
        return ajoutes;
      },
      /** Les fiches les plus proches d'une question (titre ×3, texte ×1), en parcourant les pages dans un temps borné. */
      async chercher(q, { limite = 4, budgetMs = 1500, maintenant = () => Date.now() } = {}) {
        await charger();
        const ts = termes(q);
        if (!ts.length || !meta.total) return [];
        const t0 = maintenant(), top = [];
        for (let p = meta.pages - 1; p >= 0; p--) {
          const page = (await kv.get('p:' + p)) || [];
          for (const f of page) {
            const tt = norm(f.t); let s = 0, vus = 0;
            for (const w of ts) { const a = tt.includes(w), b = !a && norm(f.c.slice(0, 600)).includes(w); if (a) { s += 3; vus++; } else if (b) { s += 1; vus++; } }
            if (!s || vus < Math.min(2, ts.length)) continue;
            if (top.length < limite || s > top[top.length - 1].s) { top.push({ s, f }); top.sort((x, y) => y.s - x.s); if (top.length > limite) top.pop(); }
          }
          if (maintenant() - t0 > budgetMs) break;
        }
        return top.map(({ f }) => ({ title: f.t, url: f.u, text: f.c, tags: f.g }));
      },
      async vider() { await charger(); for (let p = 0; p < meta.pages; p++) await kv.del('p:' + p); await kv.del('titres'); await kv.del('meta'); meta = null; titres = null; },
    };
  }

  return { estRefus, journalRefus, garde, profil, varianteDe, SERIES, serie, STYLES, promptStyle, COLLECTIONS, chercherSons, chercherOpenverse, chercherPartout, sonsCollection, hoteCommons, sonSur, magasin, termes, PAGE };
});
