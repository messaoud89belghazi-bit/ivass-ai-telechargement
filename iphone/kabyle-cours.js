/* 🎓 3.72 : Centre kabyle pro — Mode Enseignement (cœur partagé PC et téléphone, même fichier des deux côtés).
   Leçons par niveau, guide des sons, exercices (choix, écriture, écoute, prononciation), comparaison de prononciation,
   révisions espacées (boîtes de Leitner), leçons créées par l'IA (signalées « à vérifier »). Aucun réseau. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.IvassKabyleCours = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /** Sons propres au kabyle (écriture latine usuelle). */
  const SONS = [
    { l: 'ɛ', nom: 'ɛ (ayn)', son: 'Son serré du fond de la gorge, comme l’arabe ع.', ex: 'ɛawed', fr: 'recommence' },
    { l: 'ɣ', nom: 'ɣ (ghayn)', son: 'R de gorge, comme un r français appuyé ou l’arabe غ.', ex: 'aɣrum', fr: 'pain' },
    { l: 'ḥ', nom: 'ḥ', son: 'H soufflé du fond de la gorge, comme l’arabe ح.', ex: 'ḥemmel', fr: 'aime' },
    { l: 'x', nom: 'x', son: 'Comme la jota espagnole ou le ch allemand de « Bach ».', ex: 'axxam', fr: 'maison' },
    { l: 'q', nom: 'q', son: 'K prononcé tout au fond de la gorge, comme l’arabe ق.', ex: 'aqcic', fr: 'garçon' },
    { l: 'c', nom: 'c', son: 'Se dit « ch » comme dans « chat ».', ex: 'aqcic', fr: 'garçon' },
    { l: 'č', nom: 'č', son: 'Se dit « tch ».', ex: 'ečč', fr: 'mange' },
    { l: 'ǧ', nom: 'ǧ', son: 'Se dit « dj ».', ex: 'aǧellid', fr: 'roi' },
    { l: 'j', nom: 'j', son: 'Comme le j français de « jour ».', ex: 'jeddi', fr: 'mon grand-père' },
    { l: 'ṭ ḍ ṣ ẓ ṛ', nom: 'emphatiques', son: 'Langue large et appuyée : les voyelles voisines sonnent plus sombres.', ex: 'iṭij', fr: 'soleil' },
    { l: 'tt', nom: 'tt', son: 'Souvent prononcé « ts » (parfois écrit ţ).', ex: 'tettmeslayeḍ', fr: 'tu parles' },
    { l: 't d', nom: 't et d doux', son: 'Entre deux voyelles, souvent adoucis : t comme le « th » anglais de « think », d comme celui de « this ».', ex: 'tafat', fr: 'lumière' },
    { l: 'e', nom: 'e', son: 'Voyelle très brève et neutre, à peine prononcée.', ex: 'sel', fr: 'écoute' },
    { l: 'xx, mm…', nom: 'consonnes doubles', son: 'Tenues plus longtemps : axxam ≠ axam.', ex: 'axxam', fr: 'maison' },
  ];
  const i = (kab, fr, note) => ({ kab, fr, ...(note ? { note } : {}) });
  /** Leçons de base (vocabulaire courant ; les variantes régionales existent : corrigez-les dans votre glossaire). */
  const LECONS = [
    { id: 'salutations', niveau: 'debutant', icone: '👋', titre: 'Saluer et se présenter', items: [
      i('Azul', 'Bonjour (salut)'), i('Azul fell-ak', 'Bonjour à toi (homme)'), i('Azul fell-am', 'Bonjour à toi (femme)'), i('Azul fell-awen', 'Bonjour à vous'),
      i('Amek tellid ?', 'Comment vas-tu ?'), i('Labas, tanemmirt', 'Ça va, merci'), i('Tanemmirt', 'Merci'), i('Ṣbaḥ lxir', 'Bonjour (le matin)'),
      i('Acu isem-ik ?', 'Comment t’appelles-tu ? (homme)'), i('Acu isem-im ?', 'Comment t’appelles-tu ? (femme)'), i('Isem-iw Idir', 'Je m’appelle Idir'),
      i('Ansi i d-tekkiḍ ?', 'D’où viens-tu ?'), i('Ar timlilit', 'Au revoir (à la prochaine)'), i('Ar tufat', 'À demain, à bientôt') ] },
    { id: 'essentiels', niveau: 'debutant', icone: '💬', titre: 'Mots et phrases essentiels', items: [
      i('Ih', 'Oui'), i('Ala', 'Non'), i('Ttxil-k', 'S’il te plaît (à un homme)'), i('Ttxil-m', 'S’il te plaît (à une femme)'),
      i('Ur fhimeɣ ara', 'Je ne comprends pas'), i('Ur ẓriɣ ara', 'Je ne sais pas'), i('Tettmeslayeḍ taqbaylit ?', 'Parles-tu kabyle ?'), i('Ih, cwiṭ', 'Oui, un peu'),
      i('Anda-t ?', 'Où est-il ?'), i('Ad nemlil azekka', 'On se voit demain'), i('Ḥemmleɣ-k', 'Je t’aime (à un homme)'), i('Ḥemmleɣ-kem', 'Je t’aime (à une femme)') ] },
    { id: 'famille', niveau: 'debutant', icone: '👪', titre: 'La famille', items: [
      i('baba', 'mon père'), i('yemma', 'ma mère'), i('gma', 'mon frère'), i('weltma', 'ma sœur'), i('jeddi', 'mon grand-père'),
      i('nanna', 'ma grand-mère', 'setti dans certaines régions'), i('mmi', 'mon fils'), i('yelli', 'ma fille'), i('argaz', 'homme, mari'),
      i('tameṭṭut', 'femme, épouse'), i('aqcic', 'garçon'), i('taqcict', 'fille'), i('arraw', 'enfants') ] },
    { id: 'nombres', niveau: 'debutant', icone: '🔢', titre: 'Compter de 1 à 10', items: [
      i('yiwen', 'un', 'féminin : yiwet'), i('sin', 'deux', 'féminin : snat'), i('kraḍ', 'trois', 'féminin : kraḍet'), i('kkuẓ', 'quatre'), i('semmus', 'cinq'),
      i('sḍis', 'six'), i('sa', 'sept'), i('tam', 'huit'), i('tẓa', 'neuf'), i('mraw', 'dix') ] },
    { id: 'couleurs', niveau: 'debutant', icone: '🎨', titre: 'Les couleurs', items: [
      i('amellal', 'blanc'), i('aberkan', 'noir'), i('azeggaɣ', 'rouge'), i('azegzaw', 'vert, bleu'), i('awraɣ', 'jaune') ] },
    { id: 'corps', niveau: 'intermediaire', icone: '🧍', titre: 'Le corps', items: [
      i('aqerru', 'tête'), i('tiṭ', 'œil'), i('allen', 'yeux'), i('ameẓẓuɣ', 'oreille'), i('anzaren', 'nez'), i('imi', 'bouche'),
      i('tuɣmest', 'dent'), i('afus', 'main'), i('aḍar', 'pied'), i('aɛrur', 'dos'), i('ul', 'cœur') ] },
    { id: 'maison', niveau: 'intermediaire', icone: '🏠', titre: 'Maison, village et nourriture', items: [
      i('axxam', 'maison'), i('tabburt', 'porte'), i('taddart', 'village'), i('tamurt', 'pays'), i('aman', 'eau'), i('aɣrum', 'pain'),
      i('seksu', 'couscous'), i('aksum', 'viande'), i('ayefki', 'lait'), i('tament', 'miel'), i('azemmur', 'olives, olivier') ] },
    { id: 'nature', niveau: 'intermediaire', icone: '⛰', titre: 'Nature et temps', items: [
      i('iṭij', 'soleil'), i('aggur', 'lune, mois'), i('itri', 'étoile'), i('adrar', 'montagne'), i('asif', 'rivière'), i('tala', 'fontaine, source'),
      i('tafat', 'lumière'), i('ass', 'jour'), i('iḍ', 'nuit'), i('ass-a', 'aujourd’hui'), i('azekka', 'demain'), i('iḍelli', 'hier'), i('tura', 'maintenant'),
      i('aseggas', 'année'), i('Aseggas ameggaz', 'Bonne année') ] },
    { id: 'verbes', niveau: 'avance', icone: '🏃', titre: 'Verbes courants (impératif)', items: [
      i('ečč', 'mange'), i('sew', 'bois'), i('ddu', 'marche, va'), i('ruḥ', 'va-t’en, pars'), i('ased', 'viens'), i('kcem', 'entre'), i('ffeɣ', 'sors'),
      i('qqim', 'assieds-toi, reste'), i('ṭṭes', 'dors'), i('ini', 'dis'), i('sel', 'écoute'), i('ẓer', 'vois'), i('ɣer', 'lis, étudie'), i('aru', 'écris'),
      i('xdem', 'travaille, fais'), i('ɛawed', 'recommence') ] },
  ];
  const NIVEAUX = { debutant: 'Débutant', intermediaire: 'Intermédiaire', avance: 'Avancé', ia: 'Créé par l’IA (à vérifier)' };

  // ------------------------------------------------------------ comparaison (prononciation et réponses écrites)
  const VARIANTES = [[/ε/g, 'ɛ'], [/γ/g, 'ɣ'], [/ţ/g, 'tt'], [/ğ/g, 'ǧ'], [/[’'`]/g, ''], [/-/g, '']];
  function normaliser(t) {
    let x = String(t || '').normalize('NFC').toLowerCase();
    for (const [a, b] of VARIANTES) x = x.replace(a, b);
    return x.replace(/[^\p{L}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  }
  /** Version « souple » : emphatiques et ḥ ramenés au son simple, e muet ignoré, lettres doublées simplifiées. */
  function souple(t) {
    return normaliser(t).normalize('NFD').replace(/[̣]/g, '').normalize('NFC').replace(/ḥ/g, 'h').replace(/e/g, '').replace(/(\p{L})\1+/gu, '$1');
  }
  function distance(a, b) {
    a = [...a]; b = [...b];
    const d = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let x = 1; x <= a.length; x++) {
      let prev = d[0]; d[0] = x;
      for (let y = 1; y <= b.length; y++) { const t = d[y]; d[y] = Math.min(d[y] + 1, d[y - 1] + 1, prev + (a[x - 1] === b[y - 1] ? 0 : 1)); prev = t; }
    }
    return d[b.length];
  }
  const ressemblance = (a, b) => { const m = Math.max([...a].length, [...b].length); return m ? 1 - distance(a, b) / m : 1; };
  /** Compare ce qui devait être dit et ce que la dictée a entendu. → { score 0-100, mots, niveau, conseils } */
  function comparer(cible, entendu) {
    const c = normaliser(cible), h = normaliser(entendu);
    if (!h) return { score: 0, souple: 0, mots: c.split(' ').filter(Boolean).map((m) => ({ cible: m, entendu: '', ok: false })), niveau: 'rien', conseils: ['Rien entendu : parlez plus près du micro, un peu plus lentement.'] };
    const exact = ressemblance(c, h), doux = ressemblance(souple(cible), souple(entendu));
    const motsH = h.split(' ');
    const mots = c.split(' ').filter(Boolean).map((m) => {
      let best = '', r = 0; for (const x of motsH) { const v = ressemblance(m, x); if (v > r) { r = v; best = x; } }
      return { cible: m, entendu: best, ok: r >= 0.8 };
    });
    const score = Math.round(100 * Math.max(exact, doux * 0.9));
    const conseils = [];
    if (doux - exact > 0.1) conseils.push('Presque : soignez les sons propres au kabyle (ṭ ḍ ẓ ṣ ḥ, consonnes doubles). Écoutez le guide des sons.');
    const rates = mots.filter((m) => !m.ok).map((m) => m.cible);
    if (rates.length) conseils.push(`À retravailler : ${rates.slice(0, 4).join(', ')}.`);
    const niveau = score >= 90 ? 'excellent' : score >= 75 ? 'tres-bien' : score >= 55 ? 'presque' : 'a-retravailler';
    return { score, souple: Math.round(doux * 100), mots, niveau, conseils };
  }
  const NIVEAUX_SCORE = { excellent: '🌟 Excellent', 'tres-bien': '👍 Très bien', presque: '🙂 Presque', 'a-retravailler': '🔁 À retravailler', rien: '🎙 Rien entendu' };
  /** Réponse écrite : juste, presque juste (une faute de frappe, ou sans les lettres spéciales) ou fausse. */
  function corriger(reponse, attendu) {
    const r = normaliser(reponse), a = normaliser(attendu);
    if (!r) return { ok: false, presque: false };
    if (r === a) return { ok: true, presque: false };
    const d = distance(r, a);
    if (souple(reponse) === souple(attendu) || (a.length > 4 && d <= 1)) return { ok: true, presque: true, attendu };
    return { ok: false, presque: false, attendu };
  }

  // ------------------------------------------------------------ exercices
  const melanger = (l, rnd) => { const x = l.slice(); for (let k = x.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [x[k], x[j]] = [x[j], x[k]]; } return x; };
  const idItem = (lecon, k) => `${lecon.id}:${k}`;
  /** n questions mélangées : choix (kabyle → français, français → kabyle), écriture, écoute, prononciation. */
  function exercices(lecon, o = {}) {
    const rnd = o.rnd || Math.random, n = Math.min(o.n || 10, lecon.items.length * 3);
    const types = o.types || ['qcm-fr', 'qcm-kab', 'ecrire', 'ecoute', 'prononcer'];
    const ordre = o.items ? o.items : melanger(lecon.items.map((_, k) => k), rnd);
    const qs = [];
    for (let q = 0; q < n; q++) {
      const k = ordre[q % ordre.length], it = lecon.items[k], type = types[q % types.length];
      const autres = melanger(lecon.items.filter((_, j) => j !== k), rnd).slice(0, 3);
      const base = { id: idItem(lecon, k), type, kab: it.kab, fr: it.fr };
      if (type === 'qcm-fr' || type === 'ecoute') qs.push({ ...base, question: type === 'ecoute' ? 'Écoutez et choisissez la traduction' : `Que veut dire « ${it.kab} » ?`, choix: melanger([it.fr, ...autres.map((x) => x.fr)], rnd), reponse: it.fr });
      else if (type === 'qcm-kab') qs.push({ ...base, question: `Comment dit-on « ${it.fr} » ?`, choix: melanger([it.kab, ...autres.map((x) => x.kab)], rnd), reponse: it.kab });
      else if (type === 'ecrire') qs.push({ ...base, question: `Écrivez en kabyle : « ${it.fr} »`, reponse: it.kab });
      else qs.push({ ...base, question: `Dites à voix haute : « ${it.kab} » (${it.fr})`, reponse: it.kab });
    }
    return qs;
  }

  // ------------------------------------------------------------ révisions espacées (boîtes de Leitner)
  const JOURS = [0, 1, 2, 4, 8, 16, 32];
  function noter(progres, id, ok, maintenant = Date.now()) {
    const p = progres || { items: {} }; p.items = p.items || {};
    const e = p.items[id] || { boite: 0, ok: 0, ko: 0 };
    e.boite = ok ? Math.min(JOURS.length - 1, e.boite + 1) : 0; e[ok ? 'ok' : 'ko']++; e.vu = maintenant;
    e.prochain = maintenant + JOURS[e.boite] * 86400000;
    p.items[id] = e; p.jours = p.jours || {}; const j = new Date(maintenant).toISOString().slice(0, 10); p.jours[j] = (p.jours[j] || 0) + 1;
    return p;
  }
  /** Éléments à revoir maintenant (jamais vus ou échéance passée), les plus en retard d'abord. */
  function aReviser(progres, lecons, maintenant = Date.now(), n = 20) {
    const items = (progres && progres.items) || {}; const out = [];
    for (const l of lecons) l.items.forEach((it, k) => { const e = items[idItem(l, k)]; if (e && e.prochain <= maintenant) out.push({ lecon: l.id, k, retard: maintenant - e.prochain, ...it }); });
    return out.sort((a, b) => b.retard - a.retard).slice(0, n);
  }
  function bilan(progres, lecons, maintenant = Date.now()) {
    const items = (progres && progres.items) || {};
    const parLecon = lecons.map((l) => { const vus = l.items.filter((_, k) => items[idItem(l, k)]); const acquis = l.items.filter((_, k) => (items[idItem(l, k)] || {}).boite >= 3); return { id: l.id, total: l.items.length, vus: vus.length, acquis: acquis.length, pourcent: Math.round((acquis.length / l.items.length) * 100) }; });
    let serie = 0; const jours = (progres && progres.jours) || {};
    for (let d = 0; d < 365; d++) { const j = new Date(maintenant - d * 86400000).toISOString().slice(0, 10); if (jours[j]) serie++; else if (d) break; }
    return { parLecon, acquis: parLecon.reduce((t, x) => t + x.acquis, 0), total: parLecon.reduce((t, x) => t + x.total, 0), aReviser: aReviser(progres, lecons, maintenant, 999).length, serie };
  }

  // ------------------------------------------------------------ leçons créées par l'IA
  function messagesLecon(theme, niveau) {
    return [{ role: 'user', content: `Crée une leçon de kabyle (Taqbaylit, écriture latine usuelle : ɛ ɣ ḥ č ǧ ṭ ẓ ṣ ḍ ṛ) pour un francophone, niveau ${NIVEAUX[niveau] || 'débutant'}, sur le thème : « ${String(theme || '').slice(0, 200)} ».
Donne 8 à 14 mots ou phrases courts et vraiment utilisés en Kabylie. Si tu n'es pas sûr d'un mot, ne l'invente pas : mets-en un autre.
Réponds UNIQUEMENT en JSON : {"titre": "titre en français", "items": [{"kab": "kabyle", "fr": "français", "note": "facultatif : variante, masculin/féminin"}]}` }];
  }
  function lireLecon(texte, theme) {
    const m = String(texte || '').match(/\{[\s\S]*\}/); let j = null; try { j = m && JSON.parse(m[0]); } catch (_) { j = null; }
    const items = ((j && Array.isArray(j.items)) ? j.items : []).filter((x) => x && x.kab && x.fr).slice(0, 20)
      .map((x) => i(String(x.kab).trim().slice(0, 120), String(x.fr).trim().slice(0, 160), x.note ? String(x.note).trim().slice(0, 160) : undefined));
    if (items.length < 4) throw new Error('Leçon incomplète : réessayez ou changez de thème.');
    return { id: 'ia-' + Date.now().toString(36), niveau: 'ia', icone: '🤖', titre: String((j && j.titre) || theme || 'Leçon').slice(0, 80), items, ia: true, cree: Date.now() };
  }

  return { SONS, LECONS, NIVEAUX, NIVEAUX_SCORE, normaliser, souple, distance, comparer, corriger, exercices, idItem, noter, aReviser, bilan, messagesLecon, lireLecon, JOURS };
}));
