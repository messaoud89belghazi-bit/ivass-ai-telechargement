/* 🗣 Voix et dictée kabyles sur l'appareil (Ivass AI PC 3.67 / mobile 1.11) — même fichier sur PC et téléphone.
   - Voix : modèle VITS « MMS » de Meta pour le kabyle (licence CC BY-NC 4.0, usage non commercial), 16 kHz.
   - Dictée : wav2vec2 XLS-R affiné sur Common Voice kabyle (Akashpb13/Kabyle_xlsr, Apache-2.0), converti en ONNX int8
     par Ivass AI (WER 32 %, CER 9 % sur Common Voice 8).
   Tout tourne sur l'appareil avec onnxruntime-web : aucun son ni texte n'est envoyé sur Internet. Les modèles sont
   téléchargés une fois, avec l'accord de l'utilisateur, puis vérifiés (empreinte SHA-256). Développé par Messaoud BELGHAZI. */
(function (racine, fabrique) {
  if (typeof module === 'object' && module.exports) module.exports = fabrique();
  else racine.IvassVoixKab = fabrique();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const MODELES = {
    voix: {
      id: 'voix', nom: 'Voix kabyle (masculine)', fichier: 'kab-voix-mms.onnx', taille: 114022900,
      sha256: 'aaedf579f89e5e7f0127109707e8202aa12343b6ae83309d9265bae76e699737',
      url: 'https://huggingface.co/AitBAD/mms-tts-kab-sherpa/resolve/4b31df3cef22880ca8d8a968054ecea6b1c69ce8/model.onnx',
      licence: 'CC BY-NC 4.0 (Meta MMS) : usage non commercial', source: 'facebook/mms-tts-kab',
    },
    dictee: {
      id: 'dictee', nom: 'Dictée kabyle', fichier: 'kab-dictee-int8.onnx', taille: 317390819,
      sha256: '8456488ec9869e36a2a1c035a58b6af6a2109791cf007e908ea138b7eb4d9348',
      url: 'https://github.com/messaoud89belghazi-bit/ivass-ai-modeles/releases/download/voix-kab-1/kab-dictee-int8.onnx',
      licence: 'Apache-2.0', source: 'Akashpb13/Kabyle_xlsr (Common Voice kabyle)',
    },
  };
  const SR = 16000;

  // ---------- voix : caractères → identifiants (tokens.txt du modèle MMS kabyle) ----------
  const TOK = new Map();
  'a e i n d t l s m r u - y w k ɣ b g ṛ ɛ f q ḥ c z x ṭ ḍ h ṣ ǧ č ẓ j \' ‐'.split(' ').forEach((c, i) => { TOK.set(c, i + 1); });
  TOK.set(' ', 37);
  /** Écriture usuelle : lettres grecques ε γ, ğ, ţ (tt), apostrophes typographiques. */
  function normaliser(t) {
    return String(t || '').normalize('NFC').replace(/[εԑ]/g, 'ɛ').replace(/Ε/g, 'Ɛ').replace(/γ/g, 'ɣ').replace(/Γ/g, 'Ɣ').replace(/ğ/g, 'ǧ').replace(/ţ/g, 'tt').replace(/[’‘ʼ]/g, "'").replace(/[–—]/g, '-');
  }
  /** Texte → identifiants avec « blanc » (0) intercalé, comme à l'entraînement (add_blank). */
  function idsVoix(texte) {
    const s = normaliser(texte).toLowerCase().replace(/\s+/g, ' ').trim();
    const ids = [];
    for (const c of s) { const i = TOK.get(c); if (i != null && !(i === 37 && ids[ids.length - 1] === 37)) ids.push(i); }
    const x = [0];
    for (const i of ids) x.push(i, 0);
    return x;
  }
  /** Découpe un long texte en phrases de 250 caractères au plus (la voix reste naturelle et la mémoire faible). */
  function decouper(texte, max = 250) {
    const out = [];
    for (const ph of normaliser(texte).split(/(?<=[.!?;:\n])\s+/)) {
      let p = ph.trim();
      while (p.length > max) { let k = p.lastIndexOf(' ', max); if (k < 40) k = max; out.push(p.slice(0, k).trim()); p = p.slice(k).trim(); }
      if (/[\p{L}]/u.test(p)) out.push(p);
    }
    return out;
  }

  // ---------- dictée : décodage CTC ----------
  const VOCAB = ['ó', 'p', 'm', 'ɛ', 'x', 'j', 'b', 'n', 'v', 'ɣ', 'i', ' ', 'l', 'tt', 't', 'h', 'f', 'ɛ', 'k', 'y', 'ḥ', 'æ', 'č', 'ï', 'd', 'r', 'ṣ', 'ɣ', 'σ', 'g', 'a', 'ff', '-', 'q', 'ṭ', 's', 'ṉ', 'ǧ', 'w', 'ẓ', 'e', 'z', 'è', 'c', 'ḥ', "'", '', 'u', 'ɛ', 'ḍ', 'ḏ', 'o', 'ǧ', 'ṛ', 'ǧ', '', ''];
  const PAD = 56;
  /** logits [T × V] → texte : meilleur symbole par trame, répétitions et blancs retirés. */
  function decoderCTC(data, T, V) {
    let out = '', prev = -1;
    for (let t = 0; t < T; t++) {
      let best = 0, bv = -Infinity;
      for (let v = 0; v < V; v++) { const x = data[t * V + v]; if (x > bv) { bv = x; best = v; } }
      if (best !== prev && best !== PAD) out += VOCAB[best] || '';
      prev = best;
    }
    return out.replace(/\s+/g, ' ').replace(/ ?- ?/g, '-').trim();
  }
  /** Rééchantillonnage linéaire (ex. 48 000 → 16 000 Hz). */
  function reechantillonner(a, de, vers = SR) {
    if (de === vers) return Float32Array.from(a);
    const n = Math.max(1, Math.round(a.length * vers / de)), out = new Float32Array(n), r = (a.length - 1) / Math.max(1, n - 1);
    for (let i = 0; i < n; i++) { const x = i * r, k = Math.floor(x), f = x - k; out[i] = a[k] * (1 - f) + (a[Math.min(k + 1, a.length - 1)] || 0) * f; }
    return out;
  }
  /** Moyenne nulle, variance 1 (do_normalize du modèle). */
  function normaliserAudio(a) {
    let m = 0; for (let i = 0; i < a.length; i++) m += a[i]; m /= a.length || 1;
    let v = 0; for (let i = 0; i < a.length; i++) v += (a[i] - m) ** 2; v /= a.length || 1;
    const d = Math.sqrt(v + 1e-7), out = new Float32Array(a.length);
    for (let i = 0; i < a.length; i++) out[i] = (a[i] - m) / d;
    return out;
  }
  /** Découpe une longue dictée en morceaux de 20 s, coupés dans un silence quand c'est possible. */
  function morceaux(a, sec = 20) {
    const L = sec * SR, out = [];
    let i = 0;
    while (i < a.length) {
      let fin = Math.min(a.length, i + L);
      if (fin < a.length) {
        let best = fin, bas = Infinity;
        for (let j = fin - SR * 2; j < fin; j += 160) { let e = 0; for (let k = j; k < j + 160; k++) e += a[k] * a[k]; if (e < bas) { bas = e; best = j; } }
        fin = best;
      }
      if (fin - i > SR * 0.3) out.push(a.subarray(i, fin));
      i = fin;
    }
    return out;
  }
  /** WAV 16 bits mono. */
  function encoderWav(a, sr = SR) {
    const b = new ArrayBuffer(44 + a.length * 2), v = new DataView(b);
    const s = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    s(0, 'RIFF'); v.setUint32(4, 36 + a.length * 2, true); s(8, 'WAVE'); s(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, a.length * 2, true);
    for (let i = 0; i < a.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, a[i])) * 32767, true);
    return new Uint8Array(b);
  }
  function hex(buf) { return [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, '0')).join(''); }
  /** Vérifie l'empreinte d'un modèle téléchargé (WebCrypto). */
  async function verifier(octets, id) {
    const m = MODELES[id]; if (!m) return false;
    const c = (typeof crypto !== 'undefined' && crypto.subtle) ? crypto : (typeof require === 'function' ? require('crypto').webcrypto : null);
    return hex(await c.subtle.digest('SHA-256', octets)) === m.sha256;
  }

  /**
   * Moteur : o = { ort (onnxruntime-web), octets(id) → ArrayBuffer|Uint8Array du modèle }.
   * parler(texte, {vitesse}) → Float32Array 16 kHz ; transcrire(Float32Array 16 kHz) → texte.
   */
  function Moteur(o) {
    const sessions = {};
    const session = (id) => sessions[id] || (sessions[id] = (async () => o.ort.InferenceSession.create(await o.octets(id), { executionProviders: ['wasm'], graphOptimizationLevel: 'all' }))().catch((e) => { delete sessions[id]; throw e; }));
    const ten = (type, data, dims) => new o.ort.Tensor(type, data, dims);
    async function parler(texte, opt = {}) {
      const s = await session('voix');
      const morceauxAudio = [];
      const pause = new Float32Array(Math.round(SR * 0.25));
      for (const ph of decouper(texte)) {
        const x = idsVoix(ph); if (x.length < 3) continue;
        const r = await s.run({
          x: ten('int64', BigInt64Array.from(x, BigInt), [1, x.length]), x_length: ten('int64', BigInt64Array.from([BigInt(x.length)]), [1]),
          noise_scale: ten('float32', Float32Array.from([0.667]), [1]), length_scale: ten('float32', Float32Array.from([1 / Math.max(0.5, Math.min(2, opt.vitesse || 1))]), [1]), noise_scale_w: ten('float32', Float32Array.from([0.8]), [1]),
        });
        morceauxAudio.push(r.y.data, pause);
        if (opt.arret && opt.arret()) break;
      }
      const n = morceauxAudio.reduce((t, a) => t + a.length, 0), out = new Float32Array(n);
      let k = 0; for (const a of morceauxAudio) { out.set(a, k); k += a.length; }
      return out;
    }
    async function transcrire(a16, opt = {}) {
      const s = await session('dictee');
      const textes = [];
      for (const m of morceaux(a16)) {
        const x = normaliserAudio(m);
        const r = await s.run({ input_values: ten('float32', x, [1, x.length]) });
        const lg = r.logits; textes.push(decoderCTC(lg.data, lg.dims[1], lg.dims[2]));
        if (opt.progression) opt.progression(textes.join(' '));
        if (opt.arret && opt.arret()) break;
      }
      return textes.filter(Boolean).join(' ');
    }
    return { parler, transcrire, pret: (id) => !!sessions[id] };
  }

  /** Enregistreur du micro (navigateur) : demarrer(), arreter() → Float32Array 16 kHz mono. */
  function Enregistreur() {
    let flux = null, rec = null, morceauxRec = [];
    return {
      get actif() { return !!rec; },
      async demarrer() {
        flux = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
        morceauxRec = []; rec = new MediaRecorder(flux);
        rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) morceauxRec.push(ev.data); };
        rec.start(250);
      },
      async arreter() {
        if (!rec) return new Float32Array(0);
        const r = rec; rec = null;
        await new Promise((ok) => { r.onstop = ok; try { r.stop(); } catch (_) { ok(); } });
        if (flux) flux.getTracks().forEach((t) => t.stop()); flux = null;
        const octets = await new Blob(morceauxRec, { type: r.mimeType || 'audio/webm' }).arrayBuffer();
        const AC = self.AudioContext || self.webkitAudioContext;
        const ctx = new AC({ sampleRate: SR });
        try { const b = await ctx.decodeAudioData(octets); const a = b.getChannelData(0); return b.sampleRate === SR ? Float32Array.from(a) : reechantillonner(a, b.sampleRate); } finally { try { ctx.close(); } catch (_) { /* rien */ } }
      },
      annuler() { try { if (rec) rec.stop(); } catch (_) { /* rien */ } rec = null; if (flux) flux.getTracks().forEach((t) => t.stop()); flux = null; },
    };
  }

  return { Enregistreur, MODELES, SR, normaliser, idsVoix, decouper, decoderCTC, reechantillonner, normaliserAudio, morceaux, encoderWav, verifier, Moteur };
});
