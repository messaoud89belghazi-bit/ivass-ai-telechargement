/**
 * 🧠 Orchestrateur central Ivass AI (3.76) : cœur commun PC + téléphone, sans dépendance.
 * Le « cerveau » : 1. comprendre la demande, 2. la décomposer en tâches, 3. choisir le meilleur moteur pour chacune,
 * 4. lancer les tâches dans l'ordre, 5. vérifier chaque résultat, 6. corriger tout seul (nouvel essai, puis autre moteur),
 * 7. assembler le dossier du projet, 8. livrer (rapport + fichiers). L'utilisateur ne voit qu'un bouton : « Créer mon projet ».
 * Les outils réels (IA, images, musique, film, fichiers) sont injectés par le PC : ce module ne touche ni au disque ni au réseau.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.IvassCerveau = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const MAX_LIVRABLES = 8;
  const MAX_ESSAIS = 2; // essais par moteur avant de passer au suivant

  // ------------------------------------------------------------------ catalogue des livrables
  /** kind = ce que fait la tâche principale ; ext = format du fichier livré. */
  const LIVRABLES = {
    film: { nom: 'Film / vidéo', icone: '🎬', kind: 'film', ext: 'mp4' },
    musique: { nom: 'Musique', icone: '🎵', kind: 'musique', ext: 'mp3' },
    image: { nom: 'Image / affiche', icone: '🖼', kind: 'image', ext: 'png' },
    document: { nom: 'Document Word', icone: '📄', kind: 'ecrire', ext: 'docx' },
    pdf: { nom: 'Document PDF', icone: '📕', kind: 'ecrire', ext: 'pdf' },
    presentation: { nom: 'Présentation', icone: '📊', kind: 'ecrire', ext: 'pptx' },
    tableur: { nom: 'Tableur Excel', icone: '📈', kind: 'ecrire', ext: 'xlsx' },
    site: { nom: 'Page web', icone: '🌐', kind: 'ecrire', ext: 'html' },
    texte: { nom: 'Texte', icone: '✍', kind: 'ecrire', ext: 'md' },
  };
  const ETATS = { 'a-faire': 'À faire', 'en-cours': 'En cours', fait: 'Fait', corrige: 'Fait (corrigé)', echec: 'Échec', ignore: 'Ignoré' };
  const ETAPES = ['comprendre', 'decomposer', 'choisir', 'lancer', 'verifier', 'corriger', 'assembler', 'livrer'];
  const NOMS_ETAPES = { comprendre: 'Comprendre', decomposer: 'Décomposer', choisir: 'Choisir les moteurs', lancer: 'Lancer', verifier: 'Vérifier', corriger: 'Corriger', assembler: 'Assembler', livrer: 'Livrer' };

  // ------------------------------------------------------------------ 1. comprendre
  const VIDEO = /\b(film|court[- ]metrage|long[- ]metrage|dessin anime|anime|manga|clip|video|documentaire|serie|episode|pub(licite)?|spot|bande[- ]annonce|teaser)\b/;
  const REGLES = [
    ['presentation', /\b(presentation|diaporama|power ?point|pptx|slide|pitch deck|keynote)s?\b/],
    ['tableur', /\b(tableur|excel|xlsx|feuille de calcul|tableau (de|des) (budget|depenses|suivi|chiffres)|budget previsionnel|planning de tournage)\b/],
    ['site', /\b(site( web| internet)?|page web|landing|page d'accueil|html)\b/],
    ['pdf', /\b(pdf|dossier de presse|plaquette|brochure|fiche technique)\b/],
    ['document', /\b(document|word|docx|rapport|livre|ebook|cours|memoire|cv|lettre|contrat|guide|manuel|dossier|bible( du projet)?)\b/],
    ['image', /\b(affiche|poster|image|illustration|logo|couverture|vignette|miniature|visuel|portrait|dessin)s?\b/],
    ['musique', /\b(musique|chanson|bande[- ]son|morceau|melodie|chant|instrumental|generique)\b/],
    ['texte', /\b(scenario|article|histoire|conte|poeme|texte|synopsis|script|discours|post)\b/],
  ];
  const NOMBRE = { une: 1, un: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, dix: 10 };

  /** Coupe la demande en morceaux (« et », « avec », virgules) : chaque morceau peut nommer un livrable. */
  function morceaux(t) { return t.split(/\s*(?:,|;|\bet aussi\b|\bainsi qu'?(?:un|une)?\b|\bplus\b|\bpuis\b|\b(?:et|avec)\b(?= (?:un|une|des|le|la|les|son|sa|ses|l'|\d{1,2}|deux|trois|quatre|cinq|six|sept|huit|dix)\b))\s*/).map((x) => x.trim()).filter(Boolean); }

  /**
   * Règles seules (toujours disponibles, sans IA) → { demande, titre, langue, livrables: [{ type, titre, details, nombre }] }.
   * Le film absorbe sa musique et ses voix (le pipeline vidéo les fait déjà) ; une affiche ou un dossier à côté restent séparés.
   */
  function comprendre(texte) {
    const brut = String(texte || '').trim().slice(0, 4000);
    const t = norm(brut);
    const langue = /\bkabyle|taqbaylit|amazigh|berbere\b/.test(t) ? 'kab' : /\barabe\b/.test(t) ? 'ar' : /\banglais|english\b/.test(t) ? 'en' : /\bespagnol\b/.test(t) ? 'es' : 'fr';
    const titre = brut.replace(/^(cr[ée]e[rz]?|fais|faire|r[ée]alise[rz]?|g[ée]n[èe]re[rz]?|je veux|produis|pr[ée]pare[rz]?)\s+(moi\s+)?/i, '').replace(/\s+/g, ' ').slice(0, 80);
    const out = [];
    const ajouter = (type, details, nombre = 1) => {
      if (out.length >= MAX_LIVRABLES) return;
      const deja = out.find((x) => x.type === type);
      if (deja) { if (type === 'image') deja.nombre = Math.min(12, deja.nombre + nombre); return; }
      out.push({ type, titre: titreDe(type, details || brut), details: String(details || brut).slice(0, 600), nombre: Math.max(1, Math.min(12, nombre)) });
    };
    const film = VIDEO.test(t);
    if (film) ajouter('film', brut);
    for (const m of morceaux(t)) {
      if (film && VIDEO.test(m)) continue; // ce morceau décrit le film lui-même (« avec musique kabyle et voix kabyle »)
      for (const [type, re] of REGLES) {
        if (!re.test(m)) continue;
        if (film && (type === 'texte' || (type === 'musique' && !/^(une?|la|sa|le|des|ses|l')\s*(musique|chanson|bande|morceau|generique|album)/.test(m)))) continue; // musique, voix et scénario font partie du film ; « une musique » à part reste un livrable
        const n = (m.match(/\b(\d{1,2}|une?|deux|trois|quatre|cinq|six|sept|huit|dix)\s+(affiches?|images?|illustrations?|visuels?|logos?|portraits?)/) || [])[1];
        ajouter(type, m, n ? (Number(n) || NOMBRE[n] || 1) : 1);
        break;
      }
    }
    if (!out.length) ajouter(/\b(dessine|image|photo)\b/.test(t) ? 'image' : 'texte', brut);
    return { demande: brut, titre: titre || 'Mon projet', langue, livrables: out };
  }
  function titreDe(type, s) {
    const x = String(s || '').replace(/^(cr[ée]e[rz]?|fais|faire|une?|des|le|la|les|avec|et)\s+/gi, '').trim();
    return (LIVRABLES[type].nom + (x ? ' — ' + x : '')).slice(0, 90);
  }

  /** L'IA peut affiner la compréhension (JSON) ; sa réponse est filtrée par la liste blanche. */
  function messagesComprendre(demande) {
    return [{ role: 'user', content: `Demande de l'utilisateur : « ${String(demande).slice(0, 2000)} »\n\nListe les livrables à produire, en JSON uniquement : {"titre":"titre court du projet","langue":"fr|kab|ar|en|es","livrables":[{"type":"${Object.keys(LIVRABLES).join('|')}","titre":"…","details":"ce qu'il doit contenir","nombre":1}]}\nRègles : 1 à ${MAX_LIVRABLES} livrables ; un film inclut déjà son scénario, ses voix et sa musique ; n'ajoute rien que la demande ne suggère pas.` }];
  }
  function lireComprendre(texte, base, choisi) {
    const b = base || comprendre('');
    let j = null;
    try { const m = String(texte || '').match(/\{[\s\S]*\}/); j = m ? JSON.parse(m[0]) : null; } catch (_) { j = null; }
    if (!j || !Array.isArray(j.livrables)) return b;
    const vus = new Set();
    const liv = j.livrables.filter((x) => x && LIVRABLES[x.type] && !vus.has(x.type) && vus.add(x.type)).slice(0, MAX_LIVRABLES)
      .map((x) => ({ type: x.type, titre: String(x.titre || titreDe(x.type, '')).replace(/[\u0000-\u001f]/g, ' ').slice(0, 90), details: String(x.details || b.demande).slice(0, 600), nombre: Math.max(1, Math.min(12, Math.trunc(Number(x.nombre)) || 1)) }));
    if (!liv.length) return b;
    // la règle « film » prime : si la demande parle d'un film, il reste dans la liste
    if (!choisi && b.livrables.some((x) => x.type === 'film') && !liv.some((x) => x.type === 'film')) liv.unshift(b.livrables.find((x) => x.type === 'film'));
    return { ...b, titre: String(j.titre || b.titre).replace(/[\u0000-\u001f]/g, ' ').slice(0, 80) || b.titre, langue: ['fr', 'kab', 'ar', 'en', 'es'].includes(j.langue) ? j.langue : b.langue, livrables: liv.slice(0, MAX_LIVRABLES), ia: true };
  }

  // ------------------------------------------------------------------ 2. décomposer
  /** → tâches { id, livrable, kind, nom, deps[] } : une note d'intention commune, puis chaque livrable, puis l'assemblage. */
  function decomposer(c) {
    const taches = [{ id: 'intention', livrable: null, kind: 'ecrire', format: 'intention', nom: '🧭 Note d’intention commune (ton, public, univers)', deps: [] }];
    c.livrables.forEach((l, i) => {
      const L = LIVRABLES[l.type], k = `${l.type}${i}`;
      if (L.kind === 'film') taches.push({ id: k, livrable: i, kind: 'film', nom: `${L.icone} ${l.titre}`, deps: ['intention'] });
      else if (L.kind === 'image') {
        taches.push({ id: k + '-invite', livrable: i, kind: 'ecrire', format: 'invite', nom: `✍ Description de ${l.nombre > 1 ? l.nombre + ' images' : 'l’image'}`, deps: ['intention'] });
        taches.push({ id: k, livrable: i, kind: 'image', nom: `${L.icone} ${l.titre}`, deps: [k + '-invite'] });
      } else if (L.kind === 'musique') {
        taches.push({ id: k + '-paroles', livrable: i, kind: 'ecrire', format: 'paroles', nom: '✍ Style et paroles', deps: ['intention'] });
        taches.push({ id: k, livrable: i, kind: 'musique', nom: `${L.icone} ${l.titre}`, deps: [k + '-paroles'] });
      } else {
        taches.push({ id: k + '-texte', livrable: i, kind: 'ecrire', format: l.type, nom: `✍ Rédaction : ${l.titre}`, deps: ['intention'] });
        taches.push({ id: k, livrable: i, kind: 'fichier', nom: `${L.icone} Fichier ${L.ext.toUpperCase()}`, deps: [k + '-texte'] });
      }
    });
    taches.push({ id: 'assembler', livrable: null, kind: 'assembler', nom: '📦 Assemblage du dossier et rapport', deps: taches.map((x) => x.id) });
    return taches.map((x) => ({ ...x, etat: 'a-faire', essais: 0, journal: [] }));
  }

  // ------------------------------------------------------------------ 3. choisir le meilleur moteur
  /**
   * cap = { ia: [{ id, nom, local }], image: [{ id, nom, local, bloque }], video: [{ id, nom, local }], musique: bool, voix: [...], vramGo, ffmpeg }
   * → { moteur, nom, raison, alternatives: [{ id, nom }] } ; moteur null = impossible pour l'instant.
   * Ordre : gratuit sur ce PC (si la carte graphique suffit) > gratuit en ligne > avec clé.
   */
  const IMG_GRATUIT = ['comfyui', 'sdwebui', 'pollinations'];
  function choisir(tache, cap = {}) {
    const v = Number(cap.vramGo) || 0;
    const sortir = (liste, raison) => liste.length ? { moteur: liste[0].id, nom: liste[0].nom || liste[0].id, raison: raison(liste[0]), alternatives: liste.slice(1, 4).map((x) => ({ id: x.id, nom: x.nom || x.id })) } : { moteur: null, nom: 'aucun', raison: '', alternatives: [] };
    if (tache.kind === 'ecrire') {
      const ia = (cap.ia || []).slice().sort((a, b) => (b.local ? 1 : 0) - (a.local ? 1 : 0));
      if (!ia.length) return { moteur: null, nom: 'aucune IA', raison: 'Activez une IA (sans clé ou avec clé).', alternatives: [] };
      return { moteur: 'auto', nom: 'IA automatique', raison: ia[0].local ? `IA locale d’abord (${ia[0].nom}), gratuite et privée ; les autres prennent le relais.` : `Le routeur choisit la meilleure IA disponible (${ia.slice(0, 3).map((x) => x.nom).join(', ')}).`, alternatives: [] };
    }
    if (tache.kind === 'fichier' || tache.kind === 'assembler') return { moteur: 'ivass', nom: 'Ivass AI (sur ce PC)', raison: 'Fabriqué sur ce PC, sans envoi en ligne.', alternatives: [] };
    if (tache.kind === 'image') {
      const ok = (cap.image || []).filter((x) => !x.bloque && (x.id !== 'comfyui' || !v || v >= 4))
        .sort((a, b) => rang(a.id) - rang(b.id));
      return sortir(ok, (x) => x.id === 'comfyui' ? `Carte graphique locale (${v ? v + ' Go' : 'détectée'}) : gratuit, illimité, privé.` : IMG_GRATUIT.includes(x.id) ? 'Gratuit, sans clé.' : 'Clé enregistrée : meilleure qualité disponible.');
    }
    if (tache.kind === 'musique') return cap.musique ? { moteur: 'ace-step', nom: 'ACE-Step (ComfyUI, sur ce PC)', raison: 'Musique et chant générés en local, gratuits.', alternatives: [] } : { moteur: null, nom: 'aucun', raison: 'ACE-Step doit être prêt dans ComfyUI.', alternatives: [] };
    if (tache.kind === 'film') {
      const ok = (cap.video || []).filter((x) => !x.local || !v || v >= 8);
      return sortir(ok, (x) => x.local ? `Vidéo locale (${v ? v + ' Go de mémoire vidéo' : 'carte graphique'}) : gratuite ; voix et musique incluses.` : 'Moteur vidéo en ligne prêt (clé enregistrée).');
    }
    return { moteur: null, nom: 'aucun', raison: '', alternatives: [] };
    function rang(id) { const i = IMG_GRATUIT.indexOf(id); return i < 0 ? 10 : i; }
  }

  /** Plan complet (étapes 1 à 3) : compris + tâches avec leurs moteurs + estimation. */
  function planifier(c, cap = {}) {
    const taches = decomposer(c).map((t) => ({ ...t, choix: choisir(t, cap) }));
    const avert = [];
    for (const t of taches) if (!t.choix.moteur) avert.push(`${t.nom} : ${t.choix.raison || 'aucun moteur prêt'} (la tâche sera ignorée).`);
    let minutes = 0;
    for (const t of taches) minutes += t.kind === 'ecrire' ? 1 : t.kind === 'image' ? (c.livrables[t.livrable].nombre || 1) * (t.choix.moteur === 'comfyui' ? 0.5 : 0.3) : t.kind === 'musique' ? 3 : t.kind === 'film' ? 30 : 0.2;
    const possible = taches.some((t) => t.kind !== 'ecrire' && t.kind !== 'assembler' && t.choix.moteur) || taches.some((t) => t.kind === 'fichier');
    return { compris: c, taches, minutes: Math.max(1, Math.round(minutes)), possible: possible && !!(taches[0].choix.moteur), avertissements: avert };
  }

  // ------------------------------------------------------------------ consignes d'écriture
  const SYS = 'Tu es le directeur de création d’Ivass AI. Tu écris en français clair (ou dans la langue demandée), sans blabla d’introduction ni de conclusion sur toi-même. Tu respectes le format demandé à la lettre.';
  const LANGUE = { fr: 'français', kab: 'kabyle (taqbaylit, alphabet latin)', ar: 'arabe', en: 'anglais', es: 'espagnol' };
  function consigne(tache, o) {
    const c = o.compris, l = tache.livrable == null ? null : c.livrables[tache.livrable];
    const fmt = tache.format;
    if (fmt === 'intention') return `Rédige une note d’intention courte (200 mots au plus, Markdown) pour ce projet : public visé, ton, univers visuel (couleurs, lieux, époque), personnages principaux s’il y en a, et ce qui doit rester identique dans tous les livrables. Projet : « ${c.demande} ».`;
    if (fmt === 'invite') return `Écris ${l.nombre > 1 ? l.nombre + ' descriptions d’images différentes, une par ligne,' : 'une description d’image'} en anglais (40 mots au plus chacune), pour un générateur d’images, cohérente(s) avec la note d’intention. Rien d’autre que la ou les lignes. Sujet : « ${l.details} ».`;
    if (fmt === 'paroles') return `Écris pour un générateur de musique : première ligne « STYLE: » suivie du style musical en anglais (instruments, tempo, ambiance) ; puis, si la demande parle de chant, les paroles en ${LANGUE[c.langue] || 'français'} (couplets et refrain marqués [verse] et [chorus], 24 lignes au plus). Sujet : « ${l.details} ».`;
    const base = `Livrable : « ${l.titre} ». Contenu attendu : « ${l.details} ». Langue : ${LANGUE[c.langue] || 'français'}.`;
    if (fmt === 'presentation') return `${base}\nÉcris une présentation de 8 à 12 diapositives en Markdown : chaque diapositive commence par « ## Titre », puis 3 à 5 puces courtes, et une ligne « Notes : … » pour l’orateur.`;
    if (fmt === 'tableur') return `${base}\nRéponds uniquement par un tableau Markdown (ligne d’en-tête, séparateur, puis les lignes) : au moins 8 lignes réalistes, chiffres sans unité dans les cellules numériques. Plusieurs feuilles possibles : un titre « ## Nom de la feuille » avant chaque tableau.`;
    if (fmt === 'site') return `${base}\nÉcris une page web complète et autonome : un seul fichier HTML5 (<!doctype html>, CSS dans <style>, aucun script externe, aucune image externe), responsive, accessible, aux couleurs de la note d’intention. Réponds uniquement par le code HTML.`;
    if (fmt === 'texte') return `${base}\nÉcris le texte complet en Markdown (titres « ## », paragraphes).`;
    return `${base}\nÉcris le document complet en Markdown : un titre « # », des parties « ## », des paragraphes développés, des listes et un tableau si utile. Au moins 600 mots.`;
  }
  /** Messages pour une tâche d'écriture ; `correction` = raisons du dernier refus du vérificateur. */
  function messagesEcrire(tache, o, correction) {
    const intention = (o.taches.find((x) => x.id === 'intention') || {}).texte;
    const m = [{ role: 'user', content: (intention && tache.id !== 'intention' ? `Note d’intention du projet :\n${String(intention).slice(0, 2500)}\n\n` : '') + consigne(tache, o) }];
    if (correction) m.push({ role: 'assistant', content: String(correction.texte || '').slice(0, 6000) }, { role: 'user', content: `Ta réponse ne convient pas : ${correction.raisons.join(' ; ')}. Recommence en corrigeant ces points, au format demandé.` });
    return { system: SYS, messages: m };
  }
  /** Nettoie la réponse d'une IA (blocs de code autour, politesse). */
  function nettoyer(format, t) {
    let s = String(t || '').trim();
    const bloc = s.match(/```(?:html|markdown|md)?\s*\n([\s\S]*?)```/i);
    if (bloc && (format === 'site' || s.startsWith('```'))) s = bloc[1].trim();
    if (format === 'site') { const i = s.search(/<!doctype|<html/i); if (i > 0) s = s.slice(i); }
    return s;
  }

  // ------------------------------------------------------------------ 5. vérifier
  const MIN = { intention: 80, invite: 20, paroles: 30, document: 1200, pdf: 1200, presentation: 400, tableur: 120, site: 400, texte: 300 };
  const REFUS = /^(je ne peux pas|je suis desole|desole,|i can't|i cannot|i'm sorry|en tant qu'ia)/;
  /**
   * r = pour 'ecrire' { texte } ; pour un fichier { taille, entete (premiers octets en texte latin1), ext } ; pour 'film' { etat, fichier }.
   * → { ok, raisons[] }
   */
  function verifier(tache, r = {}) {
    const raisons = [];
    if (tache.kind === 'ecrire') {
      const s = String(r.texte || ''), f = tache.format;
      if (s.trim().length < (MIN[f] || 100)) raisons.push(`texte trop court (${s.trim().length} caractères, ${MIN[f] || 100} au moins)`);
      if (REFUS.test(norm(s.trim().slice(0, 60)))) raisons.push('l’IA a refusé ou s’est excusée au lieu de répondre');
      if (f === 'presentation' && (s.match(/^##\s/mg) || []).length < 4) raisons.push('moins de 4 diapositives « ## »');
      if (f === 'tableur' && !/^\s*\|.*\|\s*$/m.test(s) && !/^[[{]/.test(s.trim())) raisons.push('aucun tableau');
      if (f === 'site' && !/<html|<!doctype/i.test(s)) raisons.push('pas de page HTML complète');
      if (f === 'site' && /<script[^>]+src=|<img[^>]+src=["']https?:/i.test(s)) raisons.push('ressource externe interdite (script ou image en ligne)');
      if (f === 'paroles' && !/^\s*style\s*:/im.test(s)) raisons.push('ligne « STYLE: » absente');
    } else if (tache.kind === 'film') {
      if (r.etat !== 'termine') raisons.push(r.etat === 'erreur' ? 'le film s’est arrêté sur une erreur' : 'film inachevé');
      if (!r.fichier) raisons.push('aucun film monté');
    } else if (tache.kind !== 'assembler') {
      const n = Number(r.taille) || 0, h = String(r.entete || ''), ext = String(r.ext || '').toLowerCase();
      if (n < (tache.kind === 'image' ? 2000 : tache.kind === 'musique' ? 8000 : 200)) raisons.push(`fichier vide ou trop petit (${n} octets)`);
      if (['docx', 'pptx', 'xlsx'].includes(ext) && !h.startsWith('PK')) raisons.push('fichier Office illisible');
      if (ext === 'pdf' && !h.startsWith('%PDF')) raisons.push('PDF illisible');
      if (ext === 'png' && !h.startsWith('\u0089PNG')) raisons.push('image PNG illisible');
      if ((ext === 'jpg' || ext === 'jpeg') && !h.startsWith('ÿØ')) raisons.push('image JPEG illisible');
    }
    return { ok: !raisons.length, raisons };
  }

  // ------------------------------------------------------------------ orchestration persistante
  function creer(plan, id) {
    return { v: 1, id: String(id), titre: plan.compris.titre, cree: Date.now(), maj: Date.now(), etat: 'pret', etape: 'choisir', compris: plan.compris, taches: plan.taches, minutes: plan.minutes, avertissements: plan.avertissements, fichiers: [], rapport: null };
  }
  /** Les tâches prêtes : à faire (ou interrompues) dont toutes les dépendances sont terminées (ou ignorées). */
  function pretes(o) {
    const fin = (id) => { const t = o.taches.find((x) => x.id === id); return !t || ['fait', 'corrige', 'echec', 'ignore'].includes(t.etat); };
    return o.taches.filter((t) => (t.etat === 'a-faire' || t.etat === 'en-cours') && t.deps.every(fin));
  }
  function avancement(o) {
    const n = o.taches.length, f = o.taches.filter((t) => ['fait', 'corrige', 'echec', 'ignore'].includes(t.etat)).length;
    return { faites: f, total: n, pct: n ? Math.round((f / n) * 100) : 0, echecs: o.taches.filter((t) => t.etat === 'echec').length };
  }
  /** Reprend une orchestration : les tâches en échec ou ignorées repartent (avec, peut-être, un nouveau moteur). */
  function reouvrir(o, cap) {
    let n = 0;
    for (const t of o.taches) if (t.etat === 'echec' || t.etat === 'ignore' || t.id === 'assembler') { if (t.id !== 'assembler') n++; t.etat = 'a-faire'; t.essais = 0; if (cap) t.choix = choisir(t, cap); }
    o.etat = 'pret'; o.rapport = null;
    return n;
  }
  const sansDep = (o, t) => t.deps.some((d) => { const x = o.taches.find((y) => y.id === d); return x && (x.etat === 'echec' || x.etat === 'ignore') && x.id !== 'intention'; });

  /**
   * 4 à 8 : lance les tâches dans l'ordre, vérifie, corrige, assemble, livre.
   * outils = { progress(texte, pct), sauver(o), ecrire({system,messages}) → texte, fichier(tache, texte, livrable) → { chemin, taille, entete, ext },
   *   image(tache, invites[], moteur) → [{ chemin, taille, entete, ext }], musique(tache, { style, paroles }, moteur) → { chemin, taille, entete, ext },
   *   film(tache, o, moteur) → { etat, fichier, projet }, assembler(o) → { dossier, index } }
   */
  async function executer(o, outils, opt = {}) {
    const sig = opt.signal;
    const stop = () => { if (sig && sig.aborted) { const e = new Error('Arrêté'); e.code = 'ABORT'; throw e; } };
    const note = (t, txt) => { t.journal = [...(t.journal || []), { at: Date.now(), t: String(txt).slice(0, 300) }].slice(-12); };
    o.etat = 'en-cours';
    for (let tour = 0; tour < 200; tour++) {
      stop();
      const lot = pretes(o);
      if (!lot.length) break;
      const t = lot[0];
      if (t.kind === 'assembler') { o.etape = 'assembler'; outils.progress('📦 Assemblage du dossier du projet…', 95); const a = await outils.assembler(o); o.dossier = a.dossier; t.etat = 'fait'; note(t, 'Dossier assemblé'); outils.sauver(o); continue; }
      if (!t.choix || !t.choix.moteur) { t.etat = 'ignore'; note(t, `Ignorée : ${(t.choix && t.choix.raison) || 'aucun moteur prêt'}`); outils.sauver(o); continue; }
      if (sansDep(o, t)) { t.etat = 'ignore'; note(t, 'Ignorée : l’étape précédente a échoué'); outils.sauver(o); continue; }
      const moteurs = [t.choix.moteur, ...(t.choix.alternatives || []).map((x) => x.id)];
      t.etat = 'en-cours'; outils.sauver(o);
      let correction = null, ok = false;
      for (let mi = t.moteurIndex || 0; mi < moteurs.length && !ok; mi++) {
        t.moteurIndex = mi; t.moteurUtilise = moteurs[mi];
        for (let essai = 0; essai < MAX_ESSAIS && !ok; essai++) {
          stop();
          t.essais = (t.essais || 0) + 1;
          o.etape = correction ? 'corriger' : 'lancer';
          outils.progress(`${correction ? '🔧 Correction' : '▶'} ${t.nom}${mi ? ` (moteur de secours : ${moteurs[mi]})` : ''}`, avancement(o).pct);
          let r;
          try { r = await lancer(t, moteurs[mi], correction); }
          catch (e) {
            if (e && e.code === 'ABORT') throw e;
            correction = { texte: '', raisons: [String((e && e.message) || e).slice(0, 200)] }; note(t, `Erreur : ${correction.raisons[0]}`); continue;
          }
          o.etape = 'verifier';
          const v = verifier(t, r);
          t.verification = v;
          if (v.ok) { ok = true; t.etat = correction ? 'corrige' : 'fait'; note(t, correction ? `Corrigé et validé (${moteurs[mi]})` : `Validé (${moteurs[mi]})`); garder(t, r); }
          else { correction = { texte: r && r.texte, raisons: v.raisons }; note(t, `Refusé par le vérificateur : ${v.raisons.join(' ; ')}`); }
        }
      }
      if (!ok) t.etat = 'echec';
      outils.sauver(o);
    }
    o.etape = 'livrer';
    o.rapport = rapport(o);
    const av = avancement(o);
    o.etat = av.faites === av.total && !o.taches.some((t) => t.etat === 'a-faire' || t.etat === 'en-cours') ? (av.echecs ? 'partiel' : 'termine') : 'erreur';
    o.maj = Date.now();
    outils.sauver(o);
    outils.progress(o.etat === 'termine' ? '✅ Projet livré.' : `⚠ Projet livré en partie (${av.echecs} tâche(s) en échec).`, 100);
    return o;

    async function lancer(t, moteur, correction) {
      const l = t.livrable == null ? null : o.compris.livrables[t.livrable];
      if (t.kind === 'ecrire') return { texte: nettoyer(t.format, await outils.ecrire(messagesEcrire(t, o, correction))) };
      const src = (suffixe) => (o.taches.find((x) => x.id === `${l.type}${t.livrable}-${suffixe}`) || {}).texte || '';
      if (t.kind === 'fichier') return outils.fichier(t, src('texte'), l);
      if (t.kind === 'image') {
        const invites = src('invite').split(/\n+/).map((x) => x.replace(/^\s*(\d+[.)]|[-*•])\s*/, '').trim()).filter((x) => x.length > 8).slice(0, l.nombre || 1);
        const r = await outils.image(t, invites.length ? invites : [l.details], moteur);
        const premier = r[0] || {};
        return { ...premier, fichiers: r.map((x) => x.chemin), taille: Math.min(...r.map((x) => x.taille || 0)) };
      }
      if (t.kind === 'musique') {
        const s = src('paroles'), m = s.match(/^\s*style\s*:\s*(.+)$/im);
        return outils.musique(t, { style: m ? m[1].trim().slice(0, 300) : l.details, paroles: s.replace(/^\s*style\s*:.*$/im, '').trim().slice(0, 4000) }, moteur);
      }
      if (t.kind === 'film') return outils.film(t, o, moteur);
      throw new Error('Tâche inconnue');
    }
    function garder(t, r) {
      if (t.kind === 'ecrire') t.texte = String(r.texte).slice(0, 200000);
      const fs = r.fichiers || (r.chemin ? [r.chemin] : r.fichier ? [r.fichier] : []);
      if (r.projet) t.projet = r.projet;
      if (fs.length) { t.fichiers = fs; for (const f of fs) if (!o.fichiers.includes(f)) o.fichiers.push(f); }
    }
  }

  // ------------------------------------------------------------------ 7-8. rapport de livraison
  function rapport(o) {
    const av = avancement(o);
    const lignes = [`# ${o.titre}`, '', `> Demande : ${o.compris.demande}`, '', `**${av.faites - av.echecs}/${av.total} tâche(s) réussie(s)**${av.echecs ? ` · ${av.echecs} en échec` : ''}.`, '', '## Livrables', ''];
    o.compris.livrables.forEach((l, i) => {
      const t = o.taches.find((x) => x.id === `${l.type}${i}`) || {};
      lignes.push(`- ${LIVRABLES[l.type].icone} **${l.titre}** : ${ETATS[t.etat] || t.etat}${t.moteurUtilise ? ` · moteur ${t.moteurUtilise}` : ''}${(t.fichiers || []).length ? ` · ${(t.fichiers || []).map((f) => String(f).split(/[\\/]/).pop()).join(', ')}` : ''}`);
    });
    lignes.push('', '## Déroulé (comprendre → livrer)', '');
    for (const t of o.taches) lignes.push(`- ${t.nom} — ${ETATS[t.etat] || t.etat}${t.essais > 1 ? ` (${t.essais} essais)` : ''}${t.choix && t.choix.raison ? ` — ${t.choix.raison}` : ''}${t.verification && !t.verification.ok ? ` — ${t.verification.raisons.join(' ; ')}` : ''}`);
    return lignes.join('\n');
  }
  function nomMoteur(t) {
    const c = t.choix || {};
    if (!t.moteurUtilise || t.moteurUtilise === c.moteur) return c.nom || t.moteurUtilise || null;
    const a = (c.alternatives || []).find((x) => x.id === t.moteurUtilise);
    return a ? a.nom : t.moteurUtilise;
  }
  function resume(o) {
    const av = avancement(o);
    return { id: o.id, titre: o.titre, etat: o.etat, etape: o.etape, cree: o.cree, maj: o.maj, avancement: av, dossier: o.dossier || null,
      livrables: o.compris.livrables.map((l, i) => { const t = o.taches.find((x) => x.id === `${l.type}${i}`) || {}; return { type: l.type, icone: LIVRABLES[l.type].icone, titre: l.titre, etat: t.etat, moteur: nomMoteur(t), fichiers: (t.fichiers || []).length, projet: t.projet || null }; }),
      taches: o.taches.map((t) => ({ id: t.id, nom: t.nom, etat: t.etat, moteur: t.choix && t.choix.nom, raison: t.choix && t.choix.raison, essais: t.essais || 0, dernier: (t.journal || []).slice(-1)[0] || null })) };
  }

  return { LIVRABLES, ETATS, ETAPES, NOMS_ETAPES, MAX_LIVRABLES, MAX_ESSAIS, norm, comprendre, messagesComprendre, lireComprendre, decomposer, choisir, planifier, consigne, messagesEcrire, nettoyer, verifier, creer, pretes, avancement, reouvrir, executer, rapport, resume };
});
