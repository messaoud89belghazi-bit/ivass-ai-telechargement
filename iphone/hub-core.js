/* 📚 3.73 : Hub de connaissances — cœur partagé PC et téléphone (même fichier des deux côtés).
   Types de sources, classement intelligent (catégories et sous-catégories), empreinte et comparaison de versions
   d'un contenu, détection de numéros de version, résumé d'un contrôle. Aucun réseau. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.IvassHub = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ------------------------------------------------------------ catégories
  const CATEGORIES = [
    { id: 'ia', nom: 'IA', icone: '🤖', sous: [
      { id: 'llm', nom: 'LLM', mots: ['llm', 'large language model', 'gpt', 'claude', 'llama', 'mistral', 'qwen', 'gemma', 'deepseek', 'transformer', 'tokenizer', 'token', 'prompt', 'fine-tuning', 'finetuning', 'lora', 'gguf', 'ollama', 'quantization', 'quantification', 'rag', 'embedding', 'inference', 'inférence', 'chatbot', 'modèle de langage'] },
      { id: 'agents', nom: 'Agents', mots: ['agent', 'agents', 'agentique', 'agentic', 'mcp', 'tool use', 'function calling', 'langchain', 'langgraph', 'autogen', 'crewai', 'orchestration', 'workflow', 'planificateur', 'multi-agent'] },
      { id: 'gpu', nom: 'GPU', mots: ['gpu', 'cuda', 'nvidia', 'rtx', 'vram', 'tensor core', 'h100', 'a100', 'l40s', 'rocm', 'amd', 'runpod', 'scaleway', 'cloud gpu', 'carte graphique', 'tflops', 'pytorch', 'xformers', 'flash attention'] },
      { id: 'image-ia', nom: 'Image IA', mots: ['stable diffusion', 'sdxl', 'flux', 'comfyui', 'diffusion', 'controlnet', 'z-image', 'text-to-image', 'midjourney', 'upscale', 'inpainting', 'checkpoint', 'vae', 'sampler'] },
    ] },
    { id: 'musique', nom: 'Musique', icone: '🎵', sous: [
      { id: 'composition', nom: 'Composition', mots: ['composition', 'composer', 'accord', 'accords', 'chord', 'mélodie', 'melody', 'harmonie', 'harmony', 'gamme', 'scale', 'tonalité', 'refrain', 'couplet', 'paroles', 'lyrics', 'arrangement', 'tempo', 'bpm', 'rythme', 'ace-step', 'suno', 'midi', 'solfège'] },
      { id: 'mixage', nom: 'Mixage', mots: ['mixage', 'mixing', 'mastering', 'mastérisation', 'égaliseur', 'equalizer', 'eq', 'compresseur', 'compressor', 'reverb', 'réverbération', 'lufs', 'daw', 'ableton', 'fl studio', 'reaper', 'plugin vst', 'vst', 'stéréo', 'sidechain', 'limiteur'] },
      { id: 'instruments', nom: 'Instruments', mots: ['guitare', 'guitar', 'piano', 'violon', 'violin', 'mandole', 'mandolin', 'derbouka', 'darbuka', 'bendir', 'flûte', 'oud', 'luth', 'batterie', 'drums', 'synthétiseur', 'synth', 'basse'] },
    ] },
    { id: 'video', nom: 'Vidéo', icone: '🎬', sous: [
      { id: 'animation', nom: 'Animation', mots: ['animation', 'animé', 'anime', 'manga', '2d', '3d', 'blender', 'keyframe', 'image clé', 'rigging', 'motion design', 'after effects', 'stop motion', 'personnage animé', 'cartoon'] },
      { id: 'cinema', nom: 'Cinéma', mots: ['cinéma', 'cinema', 'film', 'réalisateur', 'scénario', 'screenplay', 'storyboard', 'plan séquence', 'cadrage', 'caméra', 'camera', 'étalonnage', 'color grading', 'montage', 'editing', 'davinci', 'premiere', 'court métrage', 'documentaire', 'tournage'] },
      { id: 'video-ia', nom: 'Vidéo IA', mots: ['ltx', 'wan', 'hunyuan', 'text-to-video', 'image-to-video', 'sora', 'runway', 'kling', 'veo', 'génération vidéo', 'video generation', 'interpolation', 'frames'] },
    ] },
    { id: 'kabyle', nom: 'Kabyle', icone: 'ⵣ', sous: [
      { id: 'langue', nom: 'Langue', mots: ['kabyle', 'taqbaylit', 'tamazight', 'amazigh', 'berbère', 'berber', 'tifinagh', 'grammaire', 'conjugaison', 'vocabulaire', 'dictionnaire', 'awal', 'awalen', 'tajerrumt', 'prononciation', 'lexique'] },
      { id: 'culture', nom: 'Culture', mots: ['kabylie', 'tizi ouzou', 'béjaïa', 'bejaia', 'bouira', 'djurdjura', 'yennayer', 'tadyant', 'conte', 'timucuha', 'poésie', 'isefra', 'si mohand', 'matoub', 'idir', 'aït menguellet', 'mouloud mammeri', 'feraoun', 'village', 'taddart', 'bijoux', 'tradition', 'histoire', 'achewiq', 'urar'] },
    ] },
    { id: 'dev', nom: 'Développement', icone: '💻', sous: [
      { id: 'code', nom: 'Code', mots: ['javascript', 'typescript', 'python', 'node', 'npm', 'react', 'electron', 'api', 'sdk', 'github', 'git', 'docker', 'kubernetes', 'sql', 'base de données', 'fonction', 'function', 'class', 'compilation', 'build'] },
      { id: 'documentation', nom: 'Documentation', mots: ['documentation', 'docs', 'reference', 'référence', 'guide', 'tutorial', 'tutoriel', 'getting started', 'installation', 'changelog', 'release notes', 'notes de version', 'readme', 'faq', 'manuel'] },
    ] },
    { id: 'autre', nom: 'Autre', icone: '📁', sous: [{ id: 'divers', nom: 'Divers', mots: [] }] },
  ];
  const TYPES = {
    site: { nom: 'Site web', icone: '🌐' }, pdf: { nom: 'PDF', icone: '📄' }, video: { nom: 'Vidéo', icone: '🎬' },
    image: { nom: 'Image', icone: '🖼' }, livre: { nom: 'Livre', icone: '📚' }, documentation: { nom: 'Documentation', icone: '📘' }, texte: { nom: 'Note', icone: '📝' },
  };
  const ETATS = {
    ok: '✓ À jour', nouveau: '🆕 Ajouté', modifie: '✏ Modifié', 'nouvelle-version': '⬆ Nouvelle version', supprime: '🗑 Page supprimée', erreur: '⚠ Injoignable', inchange: '✓ Inchangé',
  };

  const sansAccent = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const echapper = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const sousCategorie = (cat, sous) => { const c = CATEGORIES.find((x) => x.id === cat); return c && c.sous.find((x) => x.id === sous) ? { cat: c, sous: c.sous.find((x) => x.id === sous) } : null; };

  /** Type d'une source d'après son adresse ou son nom de fichier. */
  function typeDe(adresse, mime) {
    const a = String(adresse || '').toLowerCase().split(/[?#]/)[0], m = String(mime || '').toLowerCase();
    if (/\.pdf$/.test(a) || m === 'application/pdf') return 'pdf';
    if (/\.(png|jpe?g|webp|gif|bmp|tiff?|avif|heic)$/.test(a) || m.startsWith('image/')) return 'image';
    if (/\.(mp4|mkv|webm|mov|avi|m4v)$/.test(a) || m.startsWith('video/') || /^https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be|vimeo\.com|dailymotion\.com|dai\.ly|tiktok\.com|peertube)/.test(a)) return 'video';
    if (/\.(epub|mobi|azw3?|fb2)$/.test(a)) return 'livre';
    if (/\.(md|txt|rst|adoc|docx?|odt|rtf|html?)$/.test(a) && !/^https?:/.test(a)) return 'documentation';
    if (/^https?:\/\/[^/]*(docs?\.|readthedocs|developer\.|devdocs|wiki)|\/(docs?|documentation|reference|api|manual|guide)(\/|$)/.test(a)) return 'documentation';
    if (/^https?:/.test(a)) return 'site';
    return 'texte';
  }

  /** Classement intelligent : score de chaque sous-catégorie selon les mots-clés trouvés (titre compté triple). */
  function classer(titre, texte, adresse) {
    const t = sansAccent(titre) + ' ' + sansAccent(adresse), corps = sansAccent(String(texte || '').slice(0, 60000));
    const scores = [];
    for (const c of CATEGORIES) for (const s of c.sous) {
      let sc = 0; const trouves = [];
      for (const m of s.mots) {
        const re = new RegExp('(^|[^a-z0-9ɛɣḥčǧṭẓṣḍṛ])' + echapper(sansAccent(m)) + '($|[^a-z0-9ɛɣḥčǧṭẓṣḍṛ])', 'g');
        const nT = (t.match(re) || []).length, nC = Math.min(12, (corps.match(re) || []).length);
        if (nT || nC) { sc += nT * 3 + Math.sqrt(nC) * (m.length > 6 ? 1.4 : 1); trouves.push(m); }
      }
      if (sc > 0) scores.push({ cat: c.id, sous: s.id, score: Math.round(sc * 10) / 10, mots: trouves.slice(0, 6) });
    }
    scores.sort((a, b) => b.score - a.score);
    const top = scores[0];
    if (!top || top.score < 2) return { cat: 'autre', sous: 'divers', confiance: 0, mots: [], autres: scores.slice(0, 3) };
    const second = scores[1] ? scores[1].score : 0;
    const confiance = Math.max(0.2, Math.min(1, (top.score - second) / top.score + Math.min(0.5, top.score / 30)));
    return { cat: top.cat, sous: top.sous, confiance: Math.round(confiance * 100) / 100, mots: top.mots, autres: scores.slice(1, 4) };
  }
  /** Étiquettes : mots-clés trouvés + type. */
  const etiquettes = (cl, type) => [...new Set(['hub', cl.cat, cl.sous, type, ...(cl.mots || []).slice(0, 4)])].filter(Boolean);

  // ------------------------------------------------------------ empreinte, changements, versions
  /** Texte réduit à l'essentiel (espaces, dates du jour, compteurs) pour ne pas voir de faux changements. */
  function essentiel(texte) {
    return String(texte || '').replace(/\r/g, '').replace(/\b\d{1,2}:\d{2}(:\d{2})?\b/g, '').replace(/\b(il y a|ago)\s+\d+\s+\w+/gi, '')
      .replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
  }
  /** Empreinte FNV-1a 32 bits (même résultat PC, téléphone, navigateur). */
  function empreinte(texte) {
    const s = essentiel(texte); let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8) + ':' + s.length;
  }
  const lignes = (t) => essentiel(t).split('\n').map((x) => x.trim()).filter((x) => x.length > 2);
  /** Compare deux versions d'un contenu : lignes ajoutées et retirées, part du texte changée. */
  function comparer(ancien, nouveau) {
    const A = lignes(ancien), B = lignes(nouveau), sa = new Set(A), sb = new Set(B);
    const ajouts = B.filter((x) => !sa.has(x)), retraits = A.filter((x) => !sb.has(x));
    const total = Math.max(1, A.length, B.length);
    const part = Math.round(((ajouts.length + retraits.length) / (2 * total)) * 100);
    return { identique: !ajouts.length && !retraits.length, part: Math.min(100, part), ajouts: ajouts.slice(0, 12).map((x) => x.slice(0, 200)), retraits: retraits.slice(0, 12).map((x) => x.slice(0, 200)), nAjouts: ajouts.length, nRetraits: retraits.length };
  }
  /** Plus haut numéro de version trouvé (v1.2.3, version 4.5, 2.0.0-beta…) ; null sinon. */
  function versionDans(texte) {
    const s = String(texte || '').slice(0, 200000); const re = /(?:\bv(?:ersion)?\s?|\brelease\s|\bversion\s|\bversion\s*:\s*)(\d{1,4}(?:\.\d{1,4}){1,3})(?:[-+]([0-9a-z.]+))?/gi;
    let m, best = null;
    while ((m = re.exec(s))) { const v = m[1]; if (/^(19|20)\d\d\./.test(v) && v.split('.').length === 2) continue; if (!best || compVersions(v, best) > 0) best = v; }
    return best;
  }
  function compVersions(a, b) {
    const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number);
    for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0 ? 1 : -1; }
    return 0;
  }
  /** Résultat d'un contrôle : ancien relevé {empreinte, version, texte} + nouvelle lecture {texte, statut}. */
  function controle(avant, lecture) {
    if (lecture && (lecture.statut === 404 || lecture.statut === 410 || lecture.absent)) return { etat: 'supprime', detail: lecture.absent ? 'Fichier introuvable à cet emplacement.' : `La page répond « ${lecture.statut} » : elle a été supprimée ou déplacée.` };
    if (!lecture || lecture.erreur) return { etat: 'erreur', detail: (lecture && lecture.erreur) || 'Lecture impossible.' };
    const emp = empreinte(lecture.texte), version = versionDans(lecture.texte);
    if (avant && avant.version && version && compVersions(version, avant.version) > 0) return { etat: 'nouvelle-version', detail: `Version ${avant.version} → ${version}`, empreinte: emp, version, diff: comparer(avant.texte || '', lecture.texte) };
    if (avant && avant.empreinte === emp) return { etat: 'inchange', detail: 'Aucun changement.', empreinte: emp, version: version || avant.version || null };
    const diff = comparer((avant && avant.texte) || '', lecture.texte);
    if (!diff.identique && avant && avant.texte && diff.part < 2 && diff.nAjouts + diff.nRetraits <= 2) return { etat: 'inchange', detail: 'Petites retouches ignorées (moins de 2 % du contenu).', empreinte: avant.empreinte, version: (avant && avant.version) || null, mineur: true };
    if (diff.identique) return { etat: 'inchange', detail: 'Aucun changement de contenu.', empreinte: emp, version: version || (avant && avant.version) || null };
    return { etat: 'modifie', detail: `${diff.part} % du contenu a changé (${diff.nAjouts} ligne(s) ajoutée(s), ${diff.nRetraits} retirée(s)).`, empreinte: emp, version: version || (avant && avant.version) || null, diff };
  }
  /** Prochain contrôle : sites et documentation chaque jour, le reste chaque semaine ; jamais pour les notes. */
  function intervalle(type) { return type === 'texte' || type === 'image' ? 0 : (type === 'site' || type === 'documentation' ? 1 : 7) * 86400000; }
  function aControler(sources, maintenant = Date.now()) {
    return (sources || []).filter((s) => s.suivi !== false && intervalle(s.type) && (!s.verifie || s.verifie + intervalle(s.type) <= maintenant));
  }
  /** Arborescence avec compteurs, pour l'affichage. */
  function arbre(sources) {
    return CATEGORIES.map((c) => ({ id: c.id, nom: c.nom, icone: c.icone, n: sources.filter((s) => s.cat === c.id).length,
      sous: c.sous.map((s) => ({ id: s.id, nom: s.nom, n: sources.filter((x) => x.cat === c.id && x.sous === s.id).length })) }));
  }
  /** Page d'attente anti-robot ou de consentement : ne doit jamais remplacer le vrai contenu. */
  function pageBloquee(titre, texte) {
    const t = sansAccent(titre), x = sansAccent(String(texte || '').slice(0, 3000));
    return /^(client challenge|just a moment|attention required|access denied|un instant|verification|are you a robot|security check|ddos-guard)/.test(t.trim())
      || (String(texte || '').length < 1500 && /(enable javascript and cookies|verify you are (a )?human|checking your browser|captcha|activez javascript)/.test(x));
  }
  /** Validation d'une adresse saisie (http/https seulement). */
  function adresseValide(u) { try { const x = new URL(String(u).trim()); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (_) { return null; } }

  return { CATEGORIES, TYPES, ETATS, typeDe, classer, etiquettes, sousCategorie, essentiel, empreinte, comparer, versionDans, compVersions, controle, intervalle, aControler, arbre, adresseValide, pageBloquee };
}));
