/* Fichier commun PC (processus principal et interface) et téléphone (www). */
/**
 * ⵣ Centre kabyle et amazigh (3.66) — Taqbaylit dans tout Ivass AI.
 *  - detecter() : reconnaît un message écrit en kabyle (latin ou tifinagh) pour que la discussion réponde en kabyle.
 *  - consigne() : instructions données à l'IA (orthographe usuelle à lettres ɛ ɣ ḥ č ǧ ṭ ẓ ṣ ḍ ṛ, niveau de langue,
 *    ne jamais inventer un mot : à défaut, le mot français entre parenthèses) + le glossaire de l'utilisateur.
 *  - normaliser() : ε/γ grecs → ɛ/ɣ, « gh » non touché (ambigu), espaces.
 *  - traduction, écriture créative, correction : messages prêts pour le routeur d'IA. Le tifinagh se fait par
 *    conversion exacte (jamais demandé à l'IA, qui l'écrit mal) : texte kabyle latin ↔ néo-tifinagh.
 *  - glossaire : les corrections de l'utilisateur, gardées sur ce PC, réutilisées dans toutes les réponses.
 * Tout reste sur ce PC, sauf le texte envoyé à l'IA choisie pour traduire ou écrire. Développé par Messaoud BELGHAZI.
 */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) module.exports = fabrique(() => require('./directeur-crea.js'));
  else racine.IvassKabyle = fabrique(() => racine.IvassDirecteurCrea);
})(typeof self !== 'undefined' ? self : this, function (D) {
  'use strict';

  const LANGUES = { kab: 'kabyle (Taqbaylit, écriture latine usuelle)', fr: 'français', en: 'anglais', ar: 'arabe', es: 'espagnol', de: 'allemand', it: 'italien', tzm: 'tamazight (amazigh standard, écriture latine)', tifinagh: 'kabyle en tifinagh' };
  const NOMS = { kab: 'Kabyle', fr: 'Français', en: 'Anglais', ar: 'Arabe', es: 'Espagnol', de: 'Allemand', it: 'Italien', tzm: 'Tamazight', tifinagh: 'Tifinagh ⵜⵉⴼⵉⵏⴰⵖ' };

  // Lexique de base (mots courants, sûrs) : affiché dans le Centre et utilisé pour reconnaître le kabyle.
  const LEXIQUE = [
    ['azul', 'bonjour (salut)'], ['tanemmirt', 'merci'], ['ih', 'oui'], ['ala', 'non'], ['amek telliḍ ?', 'comment vas-tu ?'],
    ['labas', 'ça va'], ['ansuf yis-wen', 'bienvenue'], ['aman', 'eau'], ['aɣrum', 'pain'], ['axxam', 'maison'], ['taddart', 'village'], ['adrar', 'montagne'],
    ['tafat', 'lumière'], ['iṭij', 'soleil'], ['aggur', 'lune'], ['itri', 'étoile'], ['asif', 'rivière'], ['tamurt', 'pays'], ['argaz', 'homme'], ['tameṭṭut', 'femme'],
    ['aqcic', 'garçon'], ['taqcict', 'fille'], ['yemma', 'ma mère'], ['baba', 'mon père'], ['ul', 'cœur'], ['tayri', 'amour'], ['tilelli', 'liberté'], ['awal', 'parole, mot'],
    ['isem', 'nom'], ['ass', 'jour'], ['iḍ', 'nuit'], ['tura', 'maintenant'], ['azekka', 'demain'], ['iḍelli', 'hier'], ['aṭas', 'beaucoup'], ['cwiṭ', 'un peu'],
    ['amek', 'comment'], ['acu', 'quoi'], ['anwa', 'qui'], ['anida', 'où'], ['melmi', 'quand'], ['acimi', 'pourquoi'], ['aɣerbaz', 'école'], ['adlis', 'livre'],
    ['tira', 'écriture'], ['aḍris', 'texte'], ['tasuqilt', 'traduction'], ['amedya', 'exemple'], ['aseggas', 'année'], ['Yennayer', 'nouvel an amazigh'], ['asefru', 'poème'],
    ['tazemmurt', 'olivier'], ['zzit', 'huile'], ['ayefki', 'lait'], ['Taqbaylit', 'la langue kabyle'], ['Tamaziɣt', 'la langue amazighe'], ['Imaziɣen', 'les Amazighs'],
  ].filter((x, i, l) => l.findIndex((y) => y[0] === x[0]) === i);

  // Mots-outils très fréquents en kabyle, rares en français/anglais : base de la détection.
  const MOTS = new Set(['azul', 'tanemmirt', 'ih', 'acu', 'anwa', 'anida', 'melmi', 'acimi', 'amek', 'tura', 'deg', 'ɣef', 'ghef', 'yiwen', 'yiwet', 'nekk', 'kečč', 'kecc', 'kemm', 'nekkni', 'nutni', 'netta', 'nettat', 'ur', 'ara', 'ad', 'yella', 'tella', 'tellid', 'telliḍ', 'aṭas', 'atas', 'cwiṭ', 'cwit', 'axxam', 'taddart', 'tamurt', 'yemma', 'baba', 'akken', 'imi', 'ma', 'mačči', 'macci', 'ula', 'iwakken', 'labas', 'tikli', 'ruḥ', 'ruh', 'yeqqar', 'nniɣ', 'bɣiɣ', 'bghigh', 'ẓriɣ', 'zrigh', 'ssneɣ', 'sneɣ', 'taqbaylit', 'tamaziɣt', 'azekka', 'iḍelli', 'ass-a', 'assa', 'fell-ak', 'fell-am', 'fell-awen', 'yis-k', 'yid-k', 'yid-m', 'ayen', 'win', 'tin', 'wid', 'tid', 'xas', 'daɣen', 'dagen', 'neɣ', 'negh', 'ihi']);
  const AMBIGUS = new Set(['ad', 'ma', 'ur', 'win', 'tin', 'ula', 'baba', 'imi']); // existent aussi en français/anglais/arabe translittéré

  /** Normalise l'écriture : lettres grecques (ε γ) tapées à la place de ɛ ɣ, apostrophes. */
  function normaliser(texte) {
    return String(texte || '').replace(/ε/g, 'ɛ').replace(/Ε/g, 'Ɛ').replace(/γ/g, 'ɣ').replace(/Γ/g, 'Ɣ').replace(/ğ/g, 'ǧ').replace(/[’‘]/g, "'");
  }

  /** → { kabyle: bool, score, tifinagh: bool } */
  function detecter(texte) {
    const t = normaliser(texte).slice(0, 4000);
    const tif = (t.match(/[ⴰ-⵿]/g) || []).length;
    if (tif >= 3) return { kabyle: true, score: 1, tifinagh: true };
    const mots = t.toLowerCase().split(/[^\p{L}\-ɛɣḥṭẓṣḍṛčǧ]+/u).filter(Boolean);
    if (!mots.length) return { kabyle: false, score: 0, tifinagh: false };
    let fort = 0, faible = 0;
    for (const m of mots) { if (MOTS.has(m)) (AMBIGUS.has(m) ? faible++ : fort++); }
    const lettres = (t.match(/[ɛɣḥṭẓṣḍṛčǧƐƔ]/g) || []).length;
    const score = Math.min(1, (fort * 2 + faible * 0.5 + Math.min(lettres, 6)) / Math.max(4, mots.length));
    return { kabyle: (fort >= 2 && score >= 0.25) || (fort >= 1 && lettres >= 2) || (mots.length <= 6 && fort >= 1 && score >= 0.4), score: Math.round(score * 100) / 100, tifinagh: false };
  }

  const NIVEAUX = {
    simple: 'Phrases courtes et mots du quotidien, comme pour un débutant ou un enfant.',
    courant: 'Kabyle courant, naturel, comme on le parle en famille et entre amis.',
    soutenu: 'Kabyle soigné et riche (littéraire), avec des néologismes amazighs reconnus quand ils existent.',
  };

  /** Glossaire pertinent pour un texte : les entrées dont un mot apparaît, puis les plus récentes, max n. */
  function glossairePour(glossaire, texte, n = 40) {
    const g = Array.isArray(glossaire) ? glossaire : [];
    const t = normaliser(texte).toLowerCase();
    const presents = g.filter((x) => x && x.kab && (t.includes(String(x.kab).toLowerCase()) || (x.fr && t.includes(String(x.fr).toLowerCase()))));
    const reste = g.filter((x) => !presents.includes(x)).slice(-Math.max(0, n - presents.length));
    return [...presents, ...reste].slice(0, n);
  }

  /** Consigne pour l'IA : répondre en kabyle. */
  function consigne({ niveau = 'courant', glossaire = [], texte = '' } = {}) {
    const g = glossairePour(glossaire, texte);
    return `LANGUE KABYLE (Taqbaylit) : l'utilisateur écrit ou veut des réponses en kabyle. Réponds entièrement en kabyle, en écriture latine usuelle (lettres ɛ ɣ ḥ č ǧ ṭ ẓ ṣ ḍ ṛ, jamais ε γ grecs ni chiffres comme 3 ou 7), naturel et respectueux de la culture kabyle et amazighe.
  Niveau : ${NIVEAUX[niveau] || NIVEAUX.courant}
  Si un terme technique n'a pas d'équivalent kabyle sûr, écris le mot usuel suivi du mot français entre parenthèses. N'invente jamais un mot, un proverbe ou un fait historique : si tu n'es pas sûr, dis-le en kabyle. Si l'utilisateur demande une explication en français, réponds en français.${g.length ? '\nGLOSSAIRE DE L\'UTILISATEUR (prioritaire, à respecter) : ' + g.map((x) => `${x.kab} = ${x.fr}`).join(' ; ') : ''}`;
  }

  /** Messages pour traduire. Le tifinagh est obtenu par conversion exacte (voir traduirePlan). */
  function messagesTraduction(texte, de, vers, glossaire = []) {
    const g = glossairePour(glossaire, texte, 30);
    const sys = `Tu es un traducteur professionnel spécialiste du kabyle (Taqbaylit) et des langues amazighes. Traduis fidèlement du ${LANGUES[de] || de} vers le ${LANGUES[vers] || vers} en préservant le sens, le contexte, les nuances culturelles, les expressions locales et le niveau de langue. Pour une expression idiomatique, donne l'équivalent naturel, pas le mot à mot. Kabyle : écriture latine usuelle (ɛ ɣ ḥ č ǧ ṭ ẓ ṣ ḍ ṛ). Réponds UNIQUEMENT par la traduction, sans commentaire${g.length ? '. Glossaire imposé : ' + g.map((x) => `${x.kab} = ${x.fr}`).join(' ; ') : ''}.`;
    return { system: sys, messages: [{ role: 'user', content: normaliser(texte) }] };
  }

  /** Plan de traduction : étapes (convertir, IA, convertir). → { avant, de, vers, apres, direct } */
  function traduirePlan(de, vers) {
    if (!LANGUES[de] || !LANGUES[vers]) throw new Error('Langue inconnue.');
    if (de === vers) throw new Error('Choisissez deux langues différentes.');
    const avant = de === 'tifinagh' ? 'depuisTifinagh' : null;
    const apres = vers === 'tifinagh' ? 'versTifinagh' : null;
    const d2 = de === 'tifinagh' ? 'kab' : de, v2 = vers === 'tifinagh' ? 'kab' : vers;
    return { avant, apres, de: d2, vers: v2, direct: d2 === v2 }; // kab ↔ tifinagh : conversion seule, sans IA
  }

  const GENRES = {
    article: 'un article clair et structuré (titre, intertitres)', histoire: 'une histoire courte avec un début, un nœud et une fin', roman: 'le début d’un roman (premier chapitre)',
    dialogue: 'un dialogue naturel entre deux personnes', script: 'un script vidéo (scènes, voix off, indications de plans)', chanson: 'une chanson (couplets, refrain, rimes ; balises [Verse] [Chorus] pour la musique)',
    poeme: 'un poème (asefru) aux vers rythmés', reseaux: 'trois publications pour les réseaux sociaux, courtes et engageantes, avec hashtags', pro: 'un document professionnel (courrier ou note) poli et précis',
    pedagogie: 'un support pédagogique (explication, exemples, petit exercice et corrigé)', conte: 'un conte traditionnel à la manière des contes kabyles (tamacahut), sans prétendre que c’est un conte authentique',
  };
  function messagesEcriture({ genre, sujet, niveau = 'courant', glossaire = [] }) {
    if (!GENRES[genre]) throw new Error('Genre inconnu.');
    const s = normaliser(sujet).trim();
    if (s.length < 3) throw new Error('Donnez un sujet (en kabyle ou en français).');
    return { system: consigne({ niveau, glossaire, texte: s }), messages: [{ role: 'user', content: `Écris en kabyle ${GENRES[genre]} sur ce sujet : ${s}` }] };
  }
  function messagesCorrection(texte, glossaire = []) {
    return { system: `Tu es correcteur de kabyle (Taqbaylit). Corrige l'orthographe usuelle (notation latine : ɛ ɣ ḥ č ǧ ṭ ẓ ṣ ḍ ṛ, tirets des affixes : fell-as, yid-k, ass-a), la grammaire et les mots français inutiles quand un mot kabyle courant existe. Réponds en deux parties : « Texte corrigé : » puis « Explications : » (en français, une ligne par correction). Si le texte est déjà correct, dis-le. N'invente aucun mot.${glossaire.length ? ' Glossaire imposé : ' + glossairePour(glossaire, texte, 30).map((x) => `${x.kab} = ${x.fr}`).join(' ; ') : ''}`, messages: [{ role: 'user', content: normaliser(texte) }] };
  }
  /** Description kabyle → prompt de création (français) pour le Studio et les Directeurs. */
  function messagesVersPrompt(texte, cible) {
    return { system: `Traduis cette description écrite en kabyle (ou en partie en kabyle) en une description française précise et visuelle pour ${cible === 'musique' ? 'générer une musique (genre, instruments, ambiance, voix)' : cible === 'video' ? 'générer une vidéo (personnages, lieu, action, caméra, lumière)' : 'générer une image (sujet, lieu, lumière, style)'}. Garde les éléments culturels kabyles (village de montagne, robe kabyle, bijoux en argent, poterie, tapis, olivier…). Réponds uniquement par la description.`, messages: [{ role: 'user', content: normaliser(texte) }] };
  }

  /** Glossaire : ajout ou mise à jour (kab unique), 500 entrées max. */
  function ajouterGlossaire(glossaire, kab, fr) {
    const k = normaliser(kab).trim().slice(0, 80), f = String(fr || '').trim().slice(0, 120);
    if (!k || !f) throw new Error('Indiquez le mot kabyle et sa traduction.');
    const g = (Array.isArray(glossaire) ? glossaire : []).filter((x) => x.kab.toLowerCase() !== k.toLowerCase());
    g.push({ kab: k, fr: f, quand: Date.now() });
    return g.slice(-500);
  }

  const VOIX = [
    { id: 'synthese', nom: 'Voix kabyle naturelle', etat: 'Sur l’appareil, sans Internet : modèle libre MMS de Meta (114 Mo, à télécharger une fois, usage non commercial).' },
    { id: 'dictee', nom: 'Dictée kabyle', etat: 'Sur l’appareil, sans Internet : modèle libre entraîné sur Common Voice kabyle (317 Mo, à télécharger une fois). Environ 1 mot sur 3 à corriger : relisez avant d’envoyer.' },
    { id: 'lecture', nom: 'Sans modèle téléchargé', etat: 'Le texte kabyle est lu avec une voix française du système (accent approximatif).' },
  ];

  return { LANGUES, NOMS, LEXIQUE, GENRES, NIVEAUX, VOIX, normaliser, detecter, consigne, glossairePour, messagesTraduction, traduirePlan, messagesEcriture, messagesCorrection, messagesVersPrompt, ajouterGlossaire, versTifinagh: (t) => D().versTifinagh(t), depuisTifinagh: (t) => D().depuisTifinagh(t) };
});
