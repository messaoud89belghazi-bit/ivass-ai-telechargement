/* Ivass AI — 🛡 Sécurité et administration (3.75) : cœur commun PC et téléphone.
   Permissions, rôles, groupes ; classement des commandes d'Ivass (quelle permission, quelle catégorie de journal) ;
   lecture des mesures du Centre Ressources (niveaux, alertes, formats).
   Aucune donnée ici : uniquement des règles. Développé par Messaoud BELGHAZI. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.IvassAdmin = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ------------------------------------------------------------------ 🔑 permissions
  const PERMISSIONS = [
    { id: 'ia', icone: '💬', nom: 'Discuter avec l’IA', aide: 'Discussions, recherche web, conseil d’IA, agents.' },
    { id: 'images', icone: '🖼', nom: 'Créer des images', aide: 'Studio, retouche, détourage, agrandissement.' },
    { id: 'video', icone: '🎬', nom: 'Créer des vidéos', aide: 'Vidéo IA, montage, film long, carte graphique (ComfyUI).' },
    { id: 'musique', icone: '🎵', nom: 'Musique, voix et sons', aide: 'Composer, chansons, bruitages, voix, livres audio.' },
    { id: 'kabyle', icone: 'ⵣ', nom: 'Centre kabyle', aide: 'Traduction, écriture, cours et voix kabyles.' },
    { id: 'projets', icone: '🎞', nom: 'Projets et personnages', aide: 'Créer mon projet, personnages, campagnes.' },
    { id: 'bibliotheque', icone: '📚', nom: 'Bibliothèque, Hub et Savoir', aide: 'Bibliothèque d’apprentissage, Hub de connaissances, encyclopédies.' },
    { id: 'apprentissage', icone: '🎓', nom: 'Académies', aide: 'Académies Développeur et Systèmes, cours, quiz.' },
    { id: 'emails', icone: '📧', nom: 'Emails', aide: 'Lire, répondre, classer les emails des comptes ajoutés.' },
    { id: 'telechargements', icone: '⬇', nom: 'Télécharger et installer', aide: 'Modèles d’IA, encyclopédies, extensions, mises à jour, fichiers.' },
    { id: 'code', icone: '🧑‍💻', nom: 'Code, compilation et automatisations', aide: 'Lancer du code, compiler, skills, automatisations, écosystème.' },
    { id: 'cloud', icone: '💳', nom: 'Cloud GPU et services payants', aide: 'Cloud Pilot, Comfy Cloud, achats : peut coûter de l’argent.' },
    { id: 'reglages', icone: '⚙', nom: 'Réglages, clés API et connecteurs', aide: 'Fournisseurs d’IA, clés, coffre, connecteurs, compte IVASS.' },
    { id: 'telephone', icone: '📱', nom: 'Téléphones et synchronisation', aide: 'Lier un téléphone, synchroniser, envoyer les clés.' },
    { id: 'sauvegardes', icone: '💾', nom: 'Sauvegardes et restauration', aide: 'Sauvegarder, restaurer, points de retour.' },
    { id: 'suppression', icone: '🗑', nom: 'Supprimer des données', aide: 'Toute suppression (discussions, fichiers, sources, comptes…).' },
    { id: 'administration', icone: '🛡', nom: 'Administration', aide: 'Utilisateurs, rôles, groupes, journal complet.' },
  ];
  const IDS = PERMISSIONS.map((p) => p.id);
  const permission = (id) => PERMISSIONS.find((p) => p.id === id) || null;

  // ------------------------------------------------------------------ 👥 rôles
  const ROLES = {
    administrateur: { nom: 'Administrateur', icone: '👑', aide: 'Tout, y compris les utilisateurs et le journal.', permissions: IDS.slice() },
    createur: { nom: 'Créateur', icone: '🎨', aide: 'Toute la création, sans réglages, argent ni administration.', permissions: ['ia', 'images', 'video', 'musique', 'kabyle', 'projets', 'bibliotheque', 'apprentissage', 'telechargements'] },
    utilisateur: { nom: 'Utilisateur', icone: '🙂', aide: 'Discuter, images, kabyle, apprendre ; ne supprime rien.', permissions: ['ia', 'images', 'kabyle', 'bibliotheque', 'apprentissage'] },
    invite: { nom: 'Invité', icone: '👀', aide: 'Discuter et apprendre seulement.', permissions: ['ia', 'kabyle', 'apprentissage'] },
  };
  // Ce que les téléphones liés peuvent demander au PC (par défaut : comme avant la 3.75)
  const PERMS_TELEPHONE = ['images', 'video', 'musique', 'projets', 'bibliotheque'];
  const TELEPHONE_DEFAUT = PERMS_TELEPHONE.slice();
  const permTelephone = (type) => ({ image: 'images', musique: 'musique', bruitage: 'musique', hub: 'bibliotheque', projet: 'projets', refaire: 'projets' }[type] || 'video');

  /** Permissions effectives : rôle ∪ groupes ∪ autorisations individuelles, moins les interdictions (l'interdiction gagne). */
  function effectives(profil, groupes = []) {
    if (!profil) return [];
    const r = ROLES[profil.role] || ROLES.invite;
    if (profil.role === 'administrateur') return IDS.slice(); // un administrateur ne peut pas se retirer l'administration
    const s = new Set(r.permissions);
    for (const g of groupes) if ((profil.groupes || []).includes(g.id)) for (const p of g.permissions || []) s.add(p);
    for (const p of profil.autoriser || []) s.add(p);
    for (const p of profil.interdire || []) s.delete(p);
    return IDS.filter((p) => s.has(p));
  }

  // ------------------------------------------------------------------ 🧭 classement des commandes (canaux IPC)
  // Valeur : une permission, ou une liste (« l'une de ces permissions suffit »). Premier motif qui correspond.
  const ZONES = [
    [/^(secu:|admin:|fondateur:|bac:|restrictions:|refus:)/, 'administration'],
    [/^(cloud:|comfyCloud:|cloudpilot:|licence:buy)/, 'cloud'],
    [/^(settings:pickWorkspace|provider:|cles:|coffre:|connect:|comptes:|integ:|platform:|plateforme:|secrets:|reseau:proxy|geo:|router:reset|ollama:createCustom|licence:(logout|forget|transfer|removeDevice|delete|activate|parrain|newParrain|changePassword|2fa|recovery|trust|sessionsClose|biometricsSet))/, 'reglages'],
    // 🛡 3.78 (audit) : compte IVASS, licence, contributions, communauté, installation… n'étaient classés nulle part
    // une restauration remplace aussi le contrôle des utilisateurs : réservée aux administrateurs
    [/^(sauvegarde:(restaurer|confirmer|revenir)|compte:restaurer|backup:restore)$/, 'administration'],
    [/^compte:envoyerSauvegarde$/, 'sauvegardes'],
    [/^(compte:|licence:|contrib:(setConsent|exporter|forget|remove)$|newsletter:set$|communaute:(activer|activerPubliques|partager|oubli)$|diagnostic:reparer$|pfw:|inst:)/, 'reglages'],
    [/^(phone:|connexion:)/, 'telephone'],
    [/^(backup:|sauvegarde:)/, 'sauvegardes'],
    [/^mail:/, 'emails'],
    [/^(kabyle:|kabcours:)/, 'kabyle'],
    [/^voixkab:/, ['kabyle', 'musique']],
    [/^(mus:|sono:|audio:|voix:(?!transcrire)|crea:audio)/, 'musique'],
    [/^(vgen:|video:|montage:|tournante:|creer:video)/, 'video'],
    [/^(comfy:|gpuAgent:|gpuBiblio:|gpu:|iao:|instCrea:|crea:)/, ['images', 'video', 'musique']],
    [/^(studio:|creer:|atelier:|livrable:image)/, 'images'],
    [/^(projet:|cerveau:|perso:|campagne:|business:)/, 'projets'],
    [/^depenses:regler$/, 'reglages'],
    [/^separation:/, ['musique', 'video']],
    [/^recette:/, ['images', 'video', 'musique']],
    [/^(travaux|depenses):/, ['projets', 'images', 'video', 'musique', 'ia', 'code']],
    [/^(lib:|biblio:|hub:|savoir:|encyclo:|libfirst:|ouvert:|watch:|pack:|learn:|explore:)/, 'bibliotheque'],
    [/^(dev:|sys:)/, 'apprentissage'],
    [/^(code:|project:|compilation:|devops:|env:|auto:|eco:|skills:|skill:|market:|tools:|agentsPerso:|rea:|compagnon:)/, 'code'],
    [/^(chat:|communaute:|council:|salle:|arena:|agent:|ceo:|research:|moteur:|text:|conv:|voix:transcrire|livrable:)/, 'ia'],
  ];
  const TELECHARGE = /^(ollama:pull|inst:(lancer|reessayer)|instCrea:installer|sono:installer|comfy:installer|iao:installerComfy|update:install|vgen:installerFfmpeg|skills:installer\w*|market:installer\w*|encyclo:(starter|deepen)|fichier:telecharger|connect:importRepo|code:install|tools:install|rea:installer|sono:enLigne)$/;
  const SUPPRIME = /:(supprimer|delete|remove|effacer|wipe|oublier|forget|retirer|vider|purger|supprimerRegle|supprimerEquipe|supprimerPrompt|voixSupprimer|removeImport|retirerCollection|retirerDossier|abandonner)\w*$/i;
  // Toujours permis (démarrage, langue, état de la connexion, écran de verrouillage)
  // 🛡 3.78 : chaque alternative est fermée par « $ » (avant, « licence:biometricsSet » passait par le préfixe « licence:biometrics »)
  const LIBRES = /^(cfg:get$|i18n:|net:|usage:|legal:|capacites:|update:(status|check)$|licence:(status|biometrics|unlock|refresh|passwordCheck)$|secu:(moi|connexion|connexionHello|secours|profilsPublics|activite|verrouiller|deconnexion|ressources|pinChanger|historique|confidentialite)$|open:external$|inst:(etat|conditions|capacites|aProposer|invitationVue)$)/;
  // 🛡 3.78 : commandes non classées mais sans risque, permises à tout profil connecté. Toute AUTRE commande non classée
  // est refusée par défaut (réservée à l'administration) : une nouvelle commande oubliée ne s'ouvre plus à tous.
  const OUVERTES = /^(contrib:(record|flush|preview|suggest|status)|diagnostic:(analyser|enregistrer|complet\w*)|news:(list|seen)|newsletter:status|fichier:montrer|file:(export|extract|media)|fichier:enregistrerSous|open:(datadir|vscode|path)|settings:save|shield:(recheck|scanProject|status)|camera:armer|local:scan|audit:document|materiel:profil|reseau:(etat|tester)|controle:etat|inst:recommander|accueil:etat)$/;

  /** → liste des exigences : chaque élément est une permission ou une liste d'alternatives. */
  // Lectures d'état (menus, compteurs, listes de moteurs) : permises pour que l'interface s'affiche, sauf dans les zones privées
  const LECTURE = /:(etat|status|stats|liste|lister|list|report|catalog|catalogue|categories|providers|inventory|detect|detecter|available|bilan|sources|top|modeles|info|capacites|dispo|detourageDispo)$/;
  const PRIVEES = new Set(['emails', 'administration', 'reglages', 'telephone', 'sauvegardes', 'cloud']);
  function exigences(canal) {
    const c = String(canal || '');
    if (LIBRES.test(c)) return [];
    const ex = [];
    for (const [re, p] of ZONES) if (re.test(c)) { ex.push(p); break; }
    if (!ex.length && !LECTURE.test(c) && !OUVERTES.test(c) && !TELECHARGE.test(c)) return ['administration'];
    if (ex.length && LECTURE.test(c) && !PRIVEES.has(ex[0]) && !Array.isArray(ex[0]) && !TELECHARGE.test(c)) return [];
    if (ex.length && LECTURE.test(c) && Array.isArray(ex[0])) return [];
    if (TELECHARGE.test(c)) ex.push('telechargements');
    if (SUPPRIME.test(c)) ex.push('suppression');
    return ex;
  }
  /** Toujours permis, même Ivass verrouillé (démarrage, langue, écran de connexion, ressources). */
  const libre = (canal) => LIBRES.test(String(canal || ''));
  /** Les permissions suffisent-elles ? → null (oui) ou la permission manquante. */
  function manque(canal, perms) {
    const s = new Set(perms || []);
    for (const e of exigences(canal)) {
      if (Array.isArray(e) ? !e.some((p) => s.has(p)) : !s.has(e)) return Array.isArray(e) ? e[0] : e;
    }
    return null;
  }
  // Réglages sans risque qu'on peut toujours changer (langue, thème, zoom…) même sans « Réglages »
  const REGLAGES_LIBRES = /^(lang|theme|zoomUi|think|accueilDemarrage|police\w*|taille\w*|sons?|animations?|interfaceLegere|densite|vue\w*|dernier\w*)$/;
  const reglagesLibres = (patch) => Object.fromEntries(Object.entries(patch || {}).filter(([k]) => REGLAGES_LIBRES.test(k)));

  // ------------------------------------------------------------------ 📜 journal
  const CATEGORIES = {
    connexion: { nom: 'Connexions', icone: '🔐' },
    action: { nom: 'Actions', icone: '⚙' },
    telechargement: { nom: 'Téléchargements', icone: '⬇' },
    generation: { nom: 'Générations', icone: '✨' },
  };
  const GENERE = /^(chat:start|council:start|salle:(start|tester)|arena:\w*(lancer|start|run|duel|comparer)\w*|agent:start|agentsPerso:(lancerEquipe|essayer)|studio:(generate|enhance|storyboard|upscaleAI|retoucheIA|detourer|scene3d|api)|creer:(image|video|analyser)|vgen:(generate|filmLTX|assemble|enhance|shots)|montage:refairePlan|recette:refaire|separation:lancer|mus:(creer|composer|ecrireParoles|paroles|structurer|voixCreer)|crea:audio|audio:(tts|musique|effet|dialogue|livre|doubler|cloner|changerVoix|concevoir|isoler)|projet:(lancer|refaire)|cerveau:(creer|lancer|reprendre)|perso:portrait|kabyle:(traduire|ecrire|corriger|versPrompt)|kabcours:genererLecon|voixkab:\w*(parler|lire|synth)\w*|mail:(proposer|resumer|analyserIA)|text:fix|atelier:generatePrompt|code:fix|devops:generate|livrable:create|campagne:demarrer|research:start)$/;
  const EXPORTE = /^(file:export|fichier:enregistrerSous|creer:enregistrerSous|livrable:saveAs|biblio:exporter|lib:exportDataset|sauvegarde:exporter|cles:exporter\w*|coffre:exporterPortable|env:exporter|market:exporter|eco:exporterAudit)$/;
  const CONNEXION = /^(licence:(login|logout|signup|unlock|step|reset)|compte:action)$/; // les connexions aux profils sont notées par l'administration elle-même
  const MUTE = /^(tournante:(segment|segmentFini|lire)|video:(frame|status)|usage:|secu:|chat:abort|cfg:get)/; // secu: note ses actions lui-même
  const VERBES_ACTION = /(:lu$|:\w*(save|sauver|sauvegarder|enregistrer|ajouter|add|creer|create|modifier|update|supprimer|delete|remove|effacer|activer|desactiver|regler|reglages|installer|importer|restaurer|restore|envoyer|send|deplacer|attach|detach|lancer|run|executer|arreter|stop|abort|set|new|wipe|retirer|renommer|publier|publish|valider|approuver|rejeter|oublier|vider|purger|transfer|activate|delete|now|confirmer|revenir|point|sync|synchroniser|pull|kill|install|consentement|connecter|demarrer|pause|annuler|choisir|garder|definir|retenir|tester|test|verifier|proxy|accept|announce|offrir|ajouterCle))/i;

  /** Catégorie de journal d'une commande, ou null (lecture simple : non journalisée). */
  function categorie(canal) {
    const c = String(canal || '');
    if (MUTE.test(c)) return null;
    if (CONNEXION.test(c)) return 'connexion';
    if (TELECHARGE.test(c) || EXPORTE.test(c)) return 'telechargement';
    if (GENERE.test(c)) return 'generation';
    if (VERBES_ACTION.test(c)) return 'action';
    return null;
  }
  const NOMS_ZONES = {
    chat: 'Discussion IA', council: 'Conseil d’IA', salle: 'Salle des IA', arena: 'Arène', agent: 'Agent', agentsPerso: 'Agents perso', research: 'Recherche web', explore: 'Exploration',
    studio: 'Studio images', creer: 'Création', atelier: 'Atelier', vgen: 'Vidéo IA', video: 'Vidéo', montage: 'Montage', tournante: 'Film long',
    mus: 'Musique', sono: 'Sonothèque', audio: 'Studio audio', voix: 'Voix', voixkab: 'Voix kabyle', crea: 'Création GPU', comfy: 'ComfyUI', comfyCloud: 'Comfy Cloud',
    kabyle: 'Centre kabyle', kabcours: 'Cours kabyle', projet: 'Projet', cerveau: 'Orchestrateur', travaux: 'Mes travaux', depenses: 'Dépenses', recette: 'Recette', separation: 'Séparation voix / musique', perso: 'Personnage', campagne: 'Campagne', lib: 'Bibliothèque', biblio: 'Bibliothèque studio',
    hub: 'Hub de connaissances', savoir: 'Savoir ouvert', encyclo: 'Encyclopédies', mail: 'Emails', code: 'Code', compilation: 'Compilation', devops: 'DevOps',
    env: 'Environnement', auto: 'Automatisation', eco: 'Écosystème', skills: 'Skills', market: 'Marché', cloud: 'Cloud GPU', settings: 'Réglages', provider: 'Fournisseur d’IA',
    cles: 'Clés API', coffre: 'Coffre-fort', connect: 'Connecteurs', comptes: 'Comptes IA', phone: 'Téléphone', connexion: 'Connexion téléphone', backup: 'Sauvegarde',
    sauvegarde: 'Sauvegarde', licence: 'Compte IVASS', compte: 'Compte IVASS', secu: 'Sécurité', ollama: 'IA locale', update: 'Mise à jour', instCrea: 'Installation création',
    iao: 'IA ouvertes', fichier: 'Fichier', file: 'Fichier', livrable: 'Document', conv: 'Discussion', text: 'Texte', dev: 'Académie Dev', sys: 'Académie Systèmes',
    rea: 'Réalité augmentée', tools: 'Outils', admin: 'Édition Développeur', fondateur: 'Édition Développeur', shield: 'Bouclier', skill: 'Skill', gpuAgent: 'Agent GPU',
  };
  const NOMS_VERBES = {
    start: 'lancer', generate: 'générer', save: 'enregistrer', add: 'ajouter', remove: 'supprimer', delete: 'supprimer', update: 'modifier', run: 'exécuter',
    abort: 'arrêter', send: 'envoyer', restore: 'restaurer', now: 'maintenant', pull: 'télécharger', install: 'installer', login: 'connexion', logout: 'déconnexion',
    signup: 'inscription', unlock: 'déverrouillage', export: 'exporter', fix: 'corriger', enhance: 'améliorer', assemble: 'assembler', filmLTX: 'film LTX',
    connexionHello: 'connexion Windows Hello', secours: 'connexion par code de secours', deconnexion: 'déconnexion', verrouiller: 'verrouillage',
  };
  function libelle(canal) {
    const [z, v = ''] = String(canal || '').split(':');
    const verbe = NOMS_VERBES[v] || v.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
    return (NOMS_ZONES[z] || z) + (verbe ? ' · ' + verbe : '');
  }
  /** Un message d'erreur sans secret (clés, jetons, mots de passe, adresses email masquées). */
  function propre(t, n = 160) {
    return String(t || '').replace(/(sk|pk|rk|hf|gh[pousr]|xox[abp]|AIza|ya29)[-_A-Za-z0-9.]{8,}/g, '[secret]').replace(/\b[A-Za-z0-9_-]{32,}\b/g, '[secret]')
      .replace(/([A-Za-z0-9._%+-])[A-Za-z0-9._%+-]*@([A-Za-z0-9.-]+\.[a-z]{2,})/g, '$1…@$2').replace(/(mot de passe|password|pin)\s*[:=]\s*\S+/gi, '$1 : [masqué]').slice(0, n);
  }

  // ------------------------------------------------------------------ 🔢 PIN
  /** PIN ou mot de passe : 4 à 128 caractères (phrases de passe, espaces, accents et emojis permis, collage permis) ;
      un code de chiffres répétés ou suivis, ou trop courant, est refusé (liste locale, rien n'est envoyé). */
  const COURANTS = new Set(['0000', '1111', '1212', '1234', '12345', '123456', '1234567', '12345678', '123456789', '1234567890', '2580', '4321', '6969', '7777', '0123', '1004', '2000', '2468', '1357',
    'azerty', 'azertyuiop', 'qwerty', 'qwertz', 'qwertyuiop', 'password', 'password1', 'passw0rd', 'motdepasse', 'mot de passe', 'motdepasse1', 'admin', 'admin123', 'administrateur', 'root', 'toor', 'user',
    'soleil', 'bonjour', 'doudou', 'chouchou', 'loulou', 'marseille', 'nicolas', 'julien', 'camille', 'coucou', 'iloveyou', 'jetaime', 'je t aime', 'princesse', 'football', 'dragon', 'monkey', 'letmein',
    'welcome', 'bienvenue', 'secret', 'abc123', 'abcd', 'abcdef', 'aaaa', 'test', 'test123', 'ivass', 'ivassai', 'ivass ai', 'ivass123', 'changeme', 'default', 'login', 'master', 'sunshine', 'shadow',
    'superman', 'batman', 'starwars', 'pokemon', 'naruto', 'qazwsx', '1q2w3e4r', '1q2w3e', 'zaq12wsx', 'q1w2e3r4', 'azerty123', 'qwerty123', '000000', '111111', '123123', '121212', '654321', '666666',
    '696969', '112233', '159753', '147258', '789456', '123321', 'aaaaaa', 'password123', 'motdepasse123']);
  const PIN_MAX = 128;
  function evaluerPin(pin) {
    const p = String(pin == null ? '' : pin);
    const n = [...p].length; // longueur en caractères (un emoji compte pour un)
    if (n < 4) return { ok: false, raison: '4 caractères au moins.' };
    if (n > PIN_MAX) return { ok: false, raison: PIN_MAX + ' caractères au plus.' };
    if (/^(.)\1+$/u.test(p)) return { ok: false, raison: 'Évitez un même caractère répété.' };
    if (/^\d+$/.test(p) && ('01234567890'.includes(p) || '09876543210'.includes(p))) return { ok: false, raison: 'Évitez une suite (1234, 4321…).' };
    const simple = p.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\s._-]+/g, ' ').trim();
    if (COURANTS.has(simple) || COURANTS.has(simple.replace(/ /g, '')) || COURANTS.has(simple.replace(/[!?.]+$/, ''))) return { ok: false, raison: 'Trop courant : il fait partie des codes que l’on essaie en premier.' };
    const familles = [/[a-z]/.test(p), /[A-Z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length;
    const score = n >= 16 ? 4 : n >= 12 ? (familles >= 2 ? 4 : 3) : n >= 10 ? (familles >= 2 ? 3 : 2) : n >= 6 ? (familles >= 3 ? 2 : 1) : 0;
    return { ok: true, score, force: ['faible', 'correct', 'correct', 'fort', 'très fort'][score], conseil: score < 3 ? 'Plus long = plus sûr : une phrase de 4 ou 5 mots est facile à retenir et difficile à deviner.' : '' };
  }
  /** 🔒 3.82 : délais de verrouillage automatique proposés (secondes ; 0 = jamais). */
  const DELAIS_VERROU = [30, 60, 120, 300, 600, 900, 1800, 2700, 3600, 5400, 7200, 9000, 10800];
  const delaiTexte = (s) => { s = Number(s) || 0; if (!s) return 'jamais'; if (s < 60) return s + ' s'; if (s < 3600) return Math.round(s / 60) + ' min'; const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return h + ' h' + (m ? ' ' + m : ''); };
  /** Avertissement avant verrouillage (s) : aucun pour 30 s, 15 s pour 1 à 2 min, 60 s au-delà. */
  const avertissementVerrou = (s) => (!s || s < 60 ? 0 : s <= 120 ? 15 : 60);
  /** Attente après des échecs : 5 essais libres, puis 1 min, 2, 4… jusqu'à 30 min. */
  const attenteEchecs = (n) => (n < 5 ? 0 : Math.min(30, 2 ** (n - 5)) * 60e3);

  // ------------------------------------------------------------------ 🪟 vues de l'interface PC → permission
  const VUES = {
    chat: 'ia', council: 'ia', salle: 'ia', arena: 'ia', research: 'ia', compagnon: 'code', studio: 'images', atelier: 'images', musique: 'musique', kabyle: 'kabyle', projet: 'projets', cerveau: 'projets',
    business: 'projets', library: 'bibliotheque', hub: 'bibliotheque', explorer: 'bibliotheque', learn: 'bibliotheque', dev: 'apprentissage', email: 'emails', tools: 'code',
    connect: 'reglages', connecteurs: 'reglages', shield: 'administration', centre: 'administration', securite: null, communaute: null, accueil: null, travaux: null,
  };
  const vuesInterdites = (perms) => { const s = new Set(perms || []); return Object.keys(VUES).filter((v) => VUES[v] && !s.has(VUES[v])); };

  // ------------------------------------------------------------------ 📊 Centre Ressources
  const pct = (a, b) => (b > 0 ? Math.max(0, Math.min(100, Math.round((a / b) * 1000) / 10)) : null);
  function octets(n) {
    if (n == null || !isFinite(n)) return '—';
    const u = ['o', 'Ko', 'Mo', 'Go', 'To']; let i = 0; let x = Math.abs(n);
    while (x >= 1024 && i < u.length - 1) { x /= 1024; i++; }
    return (x >= 100 || i === 0 ? Math.round(x) : Math.round(x * 10) / 10).toString().replace('.', ',') + ' ' + u[i];
  }
  /** niveau d'une mesure : ok | attention | critique */
  const SEUILS = { charge: [85, 97], temperatureCpu: [85, 95], temperatureGpu: [83, 92], memoire: [85, 95], disque: [90, 97] };
  function niveau(type, v) {
    if (v == null || !isFinite(v)) return 'inconnu';
    const s = SEUILS[type]; if (!s) return 'ok';
    return v >= s[1] ? 'critique' : v >= s[0] ? 'attention' : 'ok';
  }
  /** Alertes lisibles depuis un instantané du Centre Ressources. */
  function alertes(r) {
    const a = [];
    if (!r) return a;
    const add = (niv, texte, conseil) => a.push({ niveau: niv, texte, conseil });
    const cpu = r.cpu || {};
    if (niveau('charge', cpu.charge) !== 'ok' && cpu.charge != null) add(niveau('charge', cpu.charge), `Processeur chargé à ${Math.round(cpu.charge)} %`, 'Une génération ou une installation est peut-être en cours ; fermez les applications inutiles.');
    if (cpu.temperature != null && niveau('temperatureCpu', cpu.temperature) !== 'ok') add(niveau('temperatureCpu', cpu.temperature), `Processeur à ${Math.round(cpu.temperature)} °C`, 'Vérifiez la ventilation (poussière, PC posé sur un tissu) ; une longue génération chauffe beaucoup.');
    for (const g of r.gpu || []) {
      if (g.temperature != null && niveau('temperatureGpu', g.temperature) !== 'ok') add(niveau('temperatureGpu', g.temperature), `${g.nom || 'Carte graphique'} à ${Math.round(g.temperature)} °C`, 'Laissez la carte refroidir entre deux longues vidéos.');
      const vp = pct(g.vramUtilisee, g.vramTotale);
      if (vp != null && niveau('memoire', vp) !== 'ok') add(niveau('memoire', vp), `Mémoire de la carte graphique (VRAM) pleine à ${Math.round(vp)} %`, 'Une vidéo ou une image trop grande peut échouer : Ivass réduit alors en 720p puis agrandit.');
    }
    const ram = r.ram || {};
    const rp = pct(ram.utilisee, ram.totale);
    if (rp != null && niveau('memoire', rp) !== 'ok') add(niveau('memoire', rp), `Mémoire vive (RAM) utilisée à ${Math.round(rp)} %`, 'Fermez les onglets et logiciels inutiles pendant les générations.');
    for (const d of ((r.stockage || {}).disques) || []) {
      const dp = pct(d.total - d.libre, d.total);
      if (dp != null && (niveau('disque', dp) !== 'ok' || d.libre < 10 * 1073741824)) add(d.libre < 5 * 1073741824 || niveau('disque', dp) === 'critique' ? 'critique' : 'attention', `Disque ${d.nom} : ${octets(d.libre)} libres`, 'Les modèles de création demandent 20 à 60 Go ; videz le cache d’Ivass ou déplacez des fichiers.');
    }
    return a;
  }
  /** Version courte pour le téléphone (présence du PC). */
  function resume(r) {
    if (!r) return null;
    const g = (r.gpu || [])[0] || null;
    const d = ((r.stockage || {}).disques || [])[0] || null;
    return {
      t: r.t, cpu: { charge: r.cpu && r.cpu.charge, temperature: r.cpu && r.cpu.temperature },
      gpu: g ? { nom: g.nom, utilisation: g.utilisation, temperature: g.temperature, vramUtilisee: g.vramUtilisee, vramTotale: g.vramTotale } : null,
      ram: r.ram ? { utilisee: r.ram.utilisee, totale: r.ram.totale } : null,
      disque: d ? { nom: d.nom, libre: d.libre, total: d.total } : null,
      cache: r.stockage && r.stockage.cache ? r.stockage.cache.octets : null, base: r.stockage && r.stockage.base ? r.stockage.base.octets : null,
      alertes: alertes(r).map((x) => ({ niveau: x.niveau, texte: x.texte })),
    };
  }

  return {
    PERMISSIONS, IDS, permission, ROLES, PERMS_TELEPHONE, TELEPHONE_DEFAUT, permTelephone, effectives,
    exigences, libre, manque, reglagesLibres, CATEGORIES, categorie, libelle, propre, evaluerPin, attenteEchecs, PIN_MAX, DELAIS_VERROU, delaiTexte, avertissementVerrou,
    VUES, vuesInterdites, pct, octets, niveau, alertes, resume,
  };
});
