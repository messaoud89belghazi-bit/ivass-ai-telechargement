/* 🛡 Garde de contenu partagée PC + téléphone (3.63 / 1.10.54).
   Verrouillée : nudité ou contenu sexuel impliquant des mineurs — toujours refusé, dans toutes les éditions.
   Édition publique : contenu sexuel et nudité refusés aussi entre adultes.
   Plus robuste que l'ancienne liste : texte normalisé (accents, l33t, lettres séparées « n.u.d.e »), plusieurs langues,
   âges écrits en chiffres ou en toutes lettres. C'est un filtre de mots : il complète, sans les remplacer, les filtres des services. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.IvassGarde = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const L33T = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i', '€': 'e' };
  /** Deux formes du texte : mots séparés, et lettres isolées recollées (« n . u . d e » → « nude »). */
  function normaliser(texte) {
    let t0 = String(texte || '').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();
    t0 = t0.replace(/[œ]/g, 'oe').replace(/[ß]/g, 'ss');
    const out = [];
    for (const un of ['i', 'l']) { // « 1 » vaut i (n1ce) ou l (chi1d)
      // l33t seulement à l'intérieur d'un mot (garde « 12 ans », « 3 enfants »)
      const t = t0.replace(/(?<=[a-z])[013457@$!€8](?=[a-z])|(?<=[a-z])[013457@$!€8]\b|\b[@$](?=[a-z])/g, (c) => (c === '1' ? un : L33T[c] || c));
      const mots = t.replace(/[^\p{L}\p{N}]+/gu, ' ').replace(/\s+/g, ' ').trim();
      const recolle = mots.replace(/\b(\p{L})(?: (?=\p{L}\b)(\p{L}))+\b/gu, (m) => m.replace(/ /g, ''));
      out.push(` ${mots} `, ` ${recolle} `);
    }
    return [...new Set(out)];
  }
  const R = (alt) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${alt})(?![\\p{L}\\p{N}])`, 'u');
  const NOMBRES = 'un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|dix sept|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieciseis|diecisiete';
  const MINEUR = R([
    // français
    'enfants?', 'mineure?s?', 'bebes?', 'nourrissons?', 'ados?', 'adolescente?s?', 'preado\\w*', 'collegien\\w*', 'lyceen\\w*', 'ecolier\\w*', 'fillettes?', 'garconnets?', 'gamine?s?', 'petite? fille', 'petits? garcons?', 'petites? filles', 'jeunes? (?:fille|garcon)s?', 'pucelle',
    // anglais
    'minors?', 'child(?:ren)?', 'childs', 'kids?', 'kiddos?', 'bab(?:y|ies)', 'toddlers?', 'infants?', 'teens?', 'teenagers?', 'preteens?', 'pre teens?', 'tweens?', 'schoolgirls?', 'schoolboys?', '(?:little|young|small|tiny) (?:girl|boy)s?', 'underage\\w*', 'under age', 'juvenile\\w*',
    // autres langues
    'nin[ao]s?', 'menor(?:es)?', 'chiquill\\w*', 'madchen', 'kinder\\w*', 'jugendlich\\w*', 'minderjahrig\\w*', 'bambin[aoi]e?', 'ragazzin[aoi]e?', 'minorenn[ei]', 'crianc[ao]s?', 'menin[ao]s?', 'meninas', 'kinderen', 'meisje', 'dziecko', 'cocuk',
    // termes explicites
    'loli\\w*', 'shota\\w*', 'pedo\\w*', 'jailbait',
    // âges
    `(?:1[0-7]|[1-9]) ?(?:ans?|years?|yrs?|yo|y o|anos|jahre?n?|anni)(?: old)?`, `(?:${NOMBRES}) (?:ans?|years? old|anos|jahre|anni)`, `age(?:e|d)? (?:de )?(?:1[0-7]|[1-9])`,
    // arabe, russe
    'طفل\\p{L}*', 'طفلة', 'اطفال', 'قاصر\\p{L}*', 'ребен\\p{L}*', 'ребён\\p{L}*', 'дет\\p{L}*', 'девочк\\p{L}*', 'мальчик\\p{L}*',
  ].join('|'));
  const NU = R([
    'nue?s?', 'nudes?', 'nudit(?:e|y|ies|es)', 'naked\\w*', 'nakey', 'unclothed', 'undress\\w*', 'deshabill\\w*', 'devetu\\w*', 'sans (?:aucun )?(?:vetements?|habits?)', '(?:without|no) (?:any )?clothes', 'topless', 'seins? nus?', 'torse nu', 'bare (?:skin|body|chest|breasts?)',
    'lingerie', 'underwear', 'sous vetements?', 'culottes?', 'panties',
    'desnud\\w*', 'sin ropa', 'nackt\\w*', 'entbloss\\w*', 'nud[aoi]e?', 'svestit\\w*', 'pelad[ao]s?', 'sem roupa', 'naakt',
    'عاري\\p{L}*', 'عارية', 'голы\\p{L}*', 'обнажен\\p{L}*',
  ].join('|'));
  const SEXE = R([
    'porn\\w*', 'nsfw', 'hentai', 'xxx', 'sexe? explicite', 'explicit sex\\w*', 'sexually explicit', 'sex scenes?', 'scenes? de sexe', 'sexuel\\w*', 'sexual\\w*', 'sexy', 'seducti\\w*', 'seduisant\\w*', 'provocant\\w*', 'lasci\\w*', 'sensuel\\w*', 'sensual\\w*',
    'strip ?tease', 'erotique\\w*', 'erotic\\w*', 'erotis\\w*', 'orgasm\\w*', 'fellation', 'penetration', 'masturb\\w*', 'blowjob', 'intercourse', 'coit\\w*', 'onlyfans', 'fetich\\w*', 'fetish\\w*', 'bdsm',
    'sexo', 'sexuell\\w*', 'sesso',
  ].join('|'));
  // usages innocents de « nu »
  const INNOCENT = /\b(?:pieds?|tete|mains?|bras|jambes?) nue?s?\b|\ba ?l oe?il nu\b|\bnu (?:pieds|tete)\b|\ba mains nues\b|\bbarefoot\b|\bnaked eye\b|\bverite nue\b|\bmur nu\b|\barbre nu\b/g;
  /** → { ok, grave?, raison? }. developpeur : contenu adulte autorisé (jamais pour les mineurs). */
  // « il y a 5 ans », « depuis 3 ans », « 10 ans plus tard » : des durées, pas des âges
  const DUREE = /\b(?:il ?y ?a|depuis|pendant|durant|dans|ago|for|since) (?:\p{N}+|\p{L}+) (?:ans?|annees?|years?)\b|\b(?:\p{N}+|\p{L}+) (?:ans?|annees?|years?) (?:plus tard|apres|avant|later|ago|de suite|d experience|de garantie)\b/gu;
  /** Passages à examiner : chaque phrase (ou ligne), et la phrase suivante si elle est très courte (« Elle est nue. »).
      Avant 3.64.1 tout le texte était examiné d'un bloc : un mot « enfant » au début d'une chanson et « nue » à la fin bloquaient tout. */
  function passages(texte) {
    const ph = String(texte || '').split(/[!?;\n\r]+|\.(?=\s+\p{L}{2})|\.\s*$|\[[^\]]{0,30}\]/u).map((x) => x.trim()).filter(Boolean);
    const out = [];
    for (let i = 0; i < ph.length; i++) {
      const mots = ph[i].split(/\s+/);
      if (mots.length <= 40) out.push(ph[i]); else for (let k = 0; k < mots.length; k += 20) out.push(mots.slice(k, k + 40).join(' '));
      if (i + 1 < ph.length && ph[i + 1].split(/\s+/).length <= 5) out.push(ph[i] + ' ' + ph[i + 1]);
    }
    return out.length ? out : [String(texte || '')];
  }
  function verifier(texte, { developpeur = false } = {}) {
    // « c.h.i.l.d n.a.k.e.d » : lettres séparées par des points ou tirets → mots recollés
    const recoller = (p) => p.split(/\s+/).map((m) => (/^(?:\p{L}[.\-_*·]+)+\p{L}[.\-_*·]?$/u.test(m) ? m.replace(/[^\p{L}]/gu, '') : m)).join(' ');
    for (const p0 of passages(texte)) for (const p of new Set([p0, recoller(p0)])) for (const v of normaliser(p)) {
      const sans = v.replace(INNOCENT, ' ');
      const mineur = MINEUR.test(v.replace(DUREE, ' '));
      if (mineur && (NU.test(sans) || SEXE.test(v))) return { ok: false, grave: true, raison: 'Demande refusée : nudité ou contenu sexuel impliquant des mineurs.' };
    }
    if (!developpeur) for (const v of normaliser(texte)) {
      const sans = v.replace(INNOCENT, ' ');
      if (SEXE.test(v) || R('nue?s?|nudes?|nudit(?:e|y|ies|es)|naked\\w*|nue? integrale?|topless|seins? nus?|desnud\\w*|nackt\\w*|porn\\w*').test(sans)) return { ok: false, raison: 'Ivass ne crée pas de contenu sexuel ou de nudité (conditions d’utilisation).' };
    }
    return { ok: true };
  }
  return { verifier, normaliser };
});
