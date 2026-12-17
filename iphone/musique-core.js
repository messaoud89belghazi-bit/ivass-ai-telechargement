/* 🎵 3.71 : Centre musique — cœur partagé PC et téléphone (même fichier des deux côtés).
   Catégories et sous-catégories, profils de voix, ambiances, prompt ACE-Step, analyse et structure des paroles. Aucun réseau. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.IvassMusique = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const s = (id, nom, style, bpm, ton) => ({ id, nom, style, bpm, ton });
  const CATEGORIES = [
    { id: 'kabyle', icone: '🏔', nom: 'Kabyle et amazigh', sous: [
      s('kabyle-fete', 'Kabyle festif (urar)', 'Kabyle folk wedding music, mandole, bendir frame drum, derbouka, ghaita oboe, ajouwaq reed flute, joyful handclaps, group vocals, zgharit', 118, 'D minor'),
      s('kabyle-chanson', 'Chanson kabyle moderne', 'Modern Kabyle song, mandole, acoustic guitar, violin, derbouka, soulful vocals, warm and melodic', 96, 'A minor'),
      s('achewiq', 'Achewiq (chant a cappella)', 'Kabyle a cappella chant, achewiq, slow, ornamented melismatic vocals, natural reverb, no instruments', 60, 'E minor'),
      s('kabyle-engage', 'Chanson engagée (style années 70-80)', 'Kabyle protest folk song, acoustic guitar, mandole, flute, poetic storytelling vocals, steady rhythm', 100, 'G minor'),
      s('chaoui', 'Chaoui (Aurès)', 'Chaoui Berber music from Aures, gasba reed flute, bendir, powerful vocals, trance-like rhythm', 110, 'D minor'),
      s('desert', 'Blues du désert (touareg)', 'Tuareg desert blues, electric guitar, tinde drum, hand claps, hypnotic groove, call and response vocals', 104, 'E minor'),
    ] },
    { id: 'maghreb', icone: '🪕', nom: 'Maghreb', sous: [
      s('chaabi', 'Chaâbi algérois', 'Algerian chaabi, mandole, banjo, piano, violin, derbouka, tar, nostalgic soulful vocals', 92, 'G minor'),
      s('rai', 'Raï', 'Algerian rai, synthesizer, darbuka, drum machine, accordion, gasba flute, energetic emotional vocals', 108, 'A minor'),
      s('andalou', 'Andalou (nouba)', 'Andalusian nouba, oud, rebab, violin, qanun, tar frame drum, mandole, refined classical vocals', 80, 'D minor'),
      s('gnawa', 'Gnawa', 'Gnawa trance music, guembri bass lute, qraqeb metal castanets, hand claps, call and response chants', 112, 'F minor'),
      s('malouf', 'Malouf', 'Tunisian malouf, oud, violin, ney, darbuka, tar, ensemble vocals, elegant', 88, 'C minor'),
    ] },
    { id: 'orient', icone: '🌙', nom: 'Orient', sous: [
      s('oriental', 'Oriental', 'Oriental Arabic music, oud, qanun, ney flute, riq, darbuka, string ensemble, maqam melody', 90, 'D minor'),
      s('tarab', 'Tarab (grand orchestre)', 'Egyptian tarab orchestra, violins, oud, qanun, accordion, riq, emotional long vocal phrases', 76, 'C minor'),
      s('danse-orientale', 'Danse orientale', 'Belly dance music, darbuka solo, saidi rhythm, mizmar, accordion, festive', 120, 'D minor'),
      s('khaliji', 'Khaliji', 'Khaliji Gulf music, oud, hand claps, percussion, group vocals, rhythmic', 100, 'A minor'),
      s('turc', 'Turc et anatolien', 'Turkish Anatolian music, baglama saz, kanun, ney, darbuka, kemence, modal melody', 96, 'E minor'),
    ] },
    { id: 'urbain', icone: '🎤', nom: 'Pop et urbain', sous: [
      s('pop', 'Pop', 'Modern pop song, catchy hook, synths, punchy drums, bass, polished production', 116, 'C major'),
      s('rnb', 'R&B', 'Contemporary R&B, smooth keys, warm bass, laid-back drums, silky vocals', 88, 'F minor'),
      s('rap', 'Rap / hip-hop', 'Hip-hop beat, boom bap drums, deep bass, sampled piano, rap vocals with clear flow', 90, 'A minor'),
      s('trap', 'Trap', 'Trap beat, 808 bass, fast hi-hats, dark synths, modern rap vocals', 140, 'C minor'),
      s('electro', 'Électro / house', 'Deep house, four on the floor kick, warm bass, chords, vocal chops, club mix', 124, 'A minor'),
      s('lofi', 'Lo-fi', 'Lo-fi hip-hop, vinyl crackle, mellow jazzy piano, soft drums, relaxing', 75, 'D major'),
    ] },
    { id: 'monde', icone: '🌍', nom: 'Musiques du monde', sous: [
      s('afrobeat', 'Afrobeat', 'Afrobeat, highlife guitar, horns, talking drum, groovy bass, joyful vocals', 108, 'G major'),
      s('flamenco', 'Flamenco', 'Flamenco, nylon guitar rasgueado, palmas hand claps, cajon, passionate vocals', 110, 'E minor'),
      s('reggae', 'Reggae', 'Reggae, offbeat guitar skank, deep bass, one drop drums, organ, relaxed vocals', 76, 'G major'),
      s('bossa', 'Bossa nova', 'Bossa nova, nylon guitar, soft brushes, upright bass, gentle vocals', 128, 'D major'),
    ] },
    { id: 'rock-jazz', icone: '🎸', nom: 'Rock, folk et jazz', sous: [
      s('rock', 'Rock', 'Rock song, electric guitars, driving drums, bass, energetic vocals', 128, 'E major'),
      s('folk', 'Folk acoustique', 'Acoustic folk, fingerpicked guitar, harmonica, soft percussion, warm storytelling vocals', 96, 'G major'),
      s('jazz', 'Jazz', 'Jazz quartet, piano, upright bass, brushed drums, saxophone, swing feel', 120, 'B flat major'),
      s('blues', 'Blues', 'Blues, electric guitar licks, shuffle rhythm, harmonica, soulful vocals', 84, 'E major'),
    ] },
    { id: 'film', icone: '🎬', nom: 'Film, ambiance et classique', sous: [
      s('epique', 'Épique (bande-annonce)', 'Epic cinematic orchestral, huge drums, brass, choir, rising tension, heroic', 100, 'D minor'),
      s('emotion', 'Émotion (film)', 'Emotional cinematic score, soft piano, strings, slow build, touching', 70, 'C major'),
      s('suspense', 'Suspense', 'Suspense film score, low strings, pulses, dark atmosphere, ticking percussion', 90, 'F minor'),
      s('piano', 'Piano solo', 'Solo piano, intimate, expressive, natural room', 72, 'A minor'),
      s('ambient', 'Ambient', 'Ambient soundscape, evolving pads, soft textures, calm, spacious reverb', 60, 'D major'),
      s('classique', 'Classique (orchestre)', 'Classical orchestra, strings, woodwinds, French horns, timpani, elegant', 96, 'G major'),
    ] },
    { id: 'pratique', icone: '🧸', nom: 'Enfants, pub et événements', sous: [
      s('comptine', 'Comptine', 'Children song, ukulele, glockenspiel, claps, cheerful simple melody', 110, 'C major'),
      s('berceuse', 'Berceuse', 'Lullaby, music box, soft harp, gentle and slow, soothing', 60, 'F major'),
      s('jingle', 'Jingle publicitaire', 'Upbeat commercial jingle, bright synths, claps, catchy short hook, positive', 120, 'C major'),
      s('corporate', 'Entreprise (présentation)', 'Corporate background music, light piano, plucks, soft drums, inspiring', 105, 'G major'),
      s('mariage', 'Mariage et fête', 'Festive wedding music, percussion, joyful melody, celebratory group vocals', 120, 'D major'),
    ] },
  ];
  const VOIX = [
    { id: 'instrumental', nom: 'Instrumental (sans voix)', tags: '' },
    { id: 'homme-doux', nom: 'Homme, voix douce', tags: 'soft male vocals, warm tone' },
    { id: 'homme-puissant', nom: 'Homme, voix puissante', tags: 'powerful male vocals, strong belting' },
    { id: 'homme-grave', nom: 'Homme, voix grave', tags: 'deep baritone male vocals' },
    { id: 'homme-rauque', nom: 'Homme, voix rauque', tags: 'raspy male vocals, gritty texture' },
    { id: 'femme-douce', nom: 'Femme, voix douce', tags: 'soft female vocals, gentle and breathy' },
    { id: 'femme-puissante', nom: 'Femme, voix puissante', tags: 'powerful female vocals, soaring high notes' },
    { id: 'femme-aerienne', nom: 'Femme, voix aérienne', tags: 'airy ethereal female vocals, light falsetto' },
    { id: 'enfant', nom: 'Voix d’enfant', tags: 'child vocals, innocent and clear' },
    { id: 'duo', nom: 'Duo homme et femme', tags: 'male and female duet vocals, harmonies' },
    { id: 'choeur', nom: 'Chœur', tags: 'choir, group vocals, rich harmonies' },
    { id: 'rap-homme', nom: 'Rap (homme)', tags: 'male rap vocals, rhythmic flow' },
    { id: 'rap-femme', nom: 'Rap (femme)', tags: 'female rap vocals, rhythmic flow' },
  ];
  const AMBIANCES = [
    { id: 'joyeux', nom: '😊 Joyeux', tags: 'happy, uplifting' }, { id: 'triste', nom: '😢 Triste', tags: 'sad, melancholic' },
    { id: 'nostalgique', nom: '🕰 Nostalgique', tags: 'nostalgic, bittersweet' }, { id: 'romantique', nom: '❤ Romantique', tags: 'romantic, tender' },
    { id: 'epique', nom: '⚔ Épique', tags: 'epic, powerful, heroic' }, { id: 'calme', nom: '🌿 Calme', tags: 'calm, peaceful, relaxing' },
    { id: 'energique', nom: '⚡ Énergique', tags: 'energetic, dynamic, driving' }, { id: 'mysterieux', nom: '🌫 Mystérieux', tags: 'mysterious, dark, atmospheric' },
    { id: 'festif', nom: '🎉 Festif', tags: 'festive, celebratory, danceable' }, { id: 'spirituel', nom: '✨ Méditatif', tags: 'meditative, contemplative, serene' },
  ];
  const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const TONALITES = [...NOTES.map((n) => n + ' major'), ...NOTES.map((n) => n + ' minor'), 'B flat major'];
  const LANGUES_CHANT = { fr: 'français', kab: 'kabyle', ar: 'arabe', en: 'anglais', es: 'espagnol' };

  const tous = () => CATEGORIES.flatMap((c) => c.sous.map((x) => ({ ...x, categorie: c.id, categorieNom: c.nom, icone: c.icone })));
  const sousCategorie = (id) => tous().find((x) => x.id === id) || null;
  const voix = (id, perso) => [...(perso || []), ...VOIX].find((v) => v.id === id) || VOIX[0];

  /** Prompt ACE-Step (tags) : style de la sous-catégorie + voix + ambiance + instruments ajoutés. */
  function composer(o = {}) {
    const sc = sousCategorie(o.sous) || sousCategorie('kabyle-chanson');
    const v = voix(o.voix, o.voixPerso);
    const am = AMBIANCES.find((a) => a.id === o.ambiance);
    const instrumental = v.id === 'instrumental' || !String(o.paroles || '').trim();
    const bpm = Math.max(40, Math.min(220, Math.round(Number(o.bpm) || sc.bpm)));
    const tonalite = TONALITES.includes(o.tonalite) ? o.tonalite : sc.ton;
    let style = [sc.style, instrumental ? 'instrumental, no vocals' : v.tags, am && am.tags, String(o.instruments || '').replace(/\s+/g, ' ').trim().slice(0, 200)].filter(Boolean).join(', ');
    if (instrumental) style = style.replace(/,?\s*[^,]*\b(vocals?|chants?|singing|instrumental)\b[^,]*/gi, '').replace(/^,\s*/, '') + ', instrumental, no vocals';
    return { style: style.slice(0, 900), bpm, tonalite, instrumental, sous: sc.id, nom: sc.nom };
  }

  // ------------------------------------------------------------ paroles
  const SECTIONS = { verse: 'Couplet', chorus: 'Refrain', bridge: 'Pont', intro: 'Intro', outro: 'Fin', 'pre-chorus': 'Pré-refrain', hook: 'Accroche' };
  const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function langue(t) {
    const x = String(t || '');
    if ((x.match(/[؀-ۿ]/g) || []).length > x.length * 0.2) return 'ar';
    const n = ' ' + norm(x).replace(/[^a-zɛɣḥčǧṭẓṣḍṛ\s']/g, ' ') + ' ';
    const score = (mots) => mots.reduce((k, m) => k + (n.split(' ' + m + ' ').length - 1), 0);
    const sc = { kab: (x.match(/[ɛɣḥčǧṭẓṣḍṛ]/g) || []).length * 2 + score(['ad', 'ur', 'deg', 'yiwen', 'nek', 'kecc', 'nekk', 'tayri', 'azul', 'yemma', 'ul', 'iw', 'inu', 'ara', 'acu', 'mačči', 'yella', 'tura']),
      fr: score(['le', 'la', 'les', 'je', 'tu', 'et', 'de', 'des', 'un', 'une', 'mon', 'ton', 'est', 'pas', 'que', 'qui', 'dans', 'mais']),
      en: score(['the', 'you', 'and', 'my', 'your', 'is', 'to', 'love', 'me', 'in', 'of', 'it', 'we', 'are', 'oh']),
      es: score(['el', 'los', 'yo', 'que', 'mi', 'amor', 'con', 'por', 'una', 'corazon', 'es', 'y', 'te', 'quiero']) };
    const best = Object.entries(sc).sort((a, b) => b[1] - a[1])[0];
    return best[1] ? best[0] : 'fr';
  }
  const syllabes = (l) => { const t = norm(l).replace(/[^a-zəɛ؀-ۿ]+/g, ' '); const ar = (t.match(/[؀-ۿ]/g) || []).length; return (t.match(/[aeiouyəɛ]+/g) || []).length + Math.round(ar / 2); };
  const finale = (l) => { const m = norm(l).replace(/[^a-zɛɣ؀-ۿ]+$/g, '').match(/([aeiouyɛ]+[^aeiouyɛ\s]*|[^\s]{2})$/); return m ? m[1] : ''; };

  /** Analyse des paroles : structure, langue, syllabes, rimes, refrain, durée chantée, conseils. */
  function analyserParoles(texte) {
    const brut = String(texte || '').replace(/\r/g, '').trim();
    const lignes = brut.split('\n');
    const sections = []; let cur = null;
    for (const l of lignes) {
      const m = l.trim().match(/^\[([^\]]{1,30})\]$/);
      if (m) { cur = { type: norm(m[1]).replace(/\s*\d+$/, '').trim(), lignes: [] }; sections.push(cur); continue; }
      if (!l.trim()) { if (cur && cur.auto) cur = null; continue; }
      if (!cur) { cur = { type: 'strophe', lignes: [], auto: true }; sections.push(cur); }
      cur.lignes.push(l.trim());
    }
    const vers = sections.flatMap((x) => x.lignes);
    const syl = vers.map(syllabes);
    const moy = syl.length ? syl.reduce((a, b) => a + b, 0) / syl.length : 0;
    let rimes = 0, paires = 0;
    for (const x of sections) for (let i = 1; i < x.lignes.length; i++) { paires++; const a = finale(x.lignes[i - 1]), b = finale(x.lignes[i]); if (a && b && (a === b || a.slice(-2) === b.slice(-2))) rimes++; }
    const cles = sections.map((x) => x.lignes.join('\n').toLowerCase());
    const repetees = cles.filter((c, i) => c && cles.indexOf(c) !== i).length;
    const aStructure = sections.some((x) => !x.auto);
    const aRefrain = sections.some((x) => /chorus|refrain|hook/.test(x.type)) || repetees > 0;
    const duree = Math.round(syl.reduce((a, b) => a + b, 0) * 0.3 + sections.length * 4);
    const conseils = [];
    if (!vers.length) conseils.push('Aucune parole : la musique sera instrumentale.');
    else {
      if (!aStructure) conseils.push('Ajoutez des balises [Verse], [Chorus], [Bridge] : ACE-Step chante mieux une chanson structurée (bouton « Structurer »).');
      if (!aRefrain) conseils.push('Pas de refrain : un refrain répété rend la chanson plus mémorable.');
      if (moy > 14) conseils.push(`Vers longs (${moy.toFixed(1)} syllabes en moyenne) : visez 6 à 12 syllabes pour qu'ils se chantent bien.`);
      const ecart = syl.length ? Math.max(...syl) - Math.min(...syl) : 0;
      if (ecart > 10) conseils.push('Longueurs de vers très inégales : équilibrez-les dans chaque couplet.');
      if (paires >= 3 && rimes / paires < 0.25) conseils.push('Peu de rimes : des fins de vers qui riment aident la mélodie.');
      if (vers.length > 60) conseils.push('Texte long : ACE-Step crée au plus 4 minutes ; gardez 2 couplets et le refrain.');
    }
    return { langue: vers.length ? langue(vers.join(' ')) : null, vers: vers.length, sections: sections.map((x) => ({ type: x.type, nom: SECTIONS[x.type] || (x.auto ? 'Strophe' : x.type), vers: x.lignes.length })),
      syllabesMoy: Math.round(moy * 10) / 10, rimes: paires ? Math.round((rimes / paires) * 100) : 0, aStructure, aRefrain, dureeChantee: duree, conseils };
  }
  /** Ajoute les balises : la strophe la plus répétée (ou la 2e) devient le refrain, les autres des couplets. */
  function structurer(texte) {
    const brut = String(texte || '').replace(/\r/g, '').trim();
    if (!brut) return '';
    if (/^\s*\[[^\]]+\]\s*$/m.test(brut)) return brut;
    const st = brut.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
    const cle = (x) => x.toLowerCase().replace(/\s+/g, ' ');
    const comptes = st.map((x) => st.filter((y) => cle(y) === cle(x)).length);
    const max = Math.max(...comptes);
    const refrain = max > 1 ? cle(st[comptes.indexOf(max)]) : (st.length >= 3 ? cle(st[1]) : null);
    let c = 0;
    return st.map((x) => (refrain && cle(x) === refrain ? `[Chorus]\n${x}` : `[Verse${st.length > 2 ? ' ' + (++c) : ''}]\n${x}`)).join('\n\n');
  }
  /** Messages pour faire écrire des paroles par l'IA de l'utilisateur. */
  function messagesParoles(o = {}) {
    const sc = sousCategorie(o.sous); const am = AMBIANCES.find((a) => a.id === o.ambiance);
    return [{ role: 'user', content: `Écris les paroles d'une chanson en ${LANGUES_CHANT[o.langue] || 'français'}${o.langue === 'kab' ? ' (écriture latine usuelle : ɛ ɣ ḥ č ǧ ṭ ẓ)' : ''}.
Sujet : ${String(o.sujet || '').slice(0, 600)}
Genre : ${sc ? sc.nom : 'libre'}${am ? `, ambiance ${am.nom.replace(/^\S+\s/, '')}` : ''}.
Structure obligatoire avec balises sur leur propre ligne : [Verse 1], [Chorus], [Verse 2], [Chorus], [Bridge], [Chorus]. Vers de 6 à 12 syllabes, rimes simples, refrain court et répété à l'identique.
Réponds uniquement avec les paroles, sans titre ni commentaire. Rien de choquant.` }];
  }
  return { CATEGORIES, VOIX, AMBIANCES, TONALITES, LANGUES_CHANT, tous, sousCategorie, voix, composer, langue, syllabes, analyserParoles, structurer, messagesParoles };
}));
