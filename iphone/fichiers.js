/**
 * 📎 Pièces jointes d'Ivass AI Mobile : images, vidéos, sons, PDF, Word, Excel, PowerPoint, OpenDocument, ZIP, RTF, EPUB, e-mails, anciens Office, textes et code — et une fiche pour tout autre format.
 * Tout est lu SUR LE TÉLÉPHONE : rien ne part ailleurs qu'à l'IA choisie, avec le message.
 *   - images : réduites à 1 600 px (JPEG) pour l'IA + vignette de 240 px gardée dans la discussion ;
 *   - vidéo : envoyée telle quelle à Gemini (15 Mo au plus) ; les autres IA reçoivent une note ;
 *   - documents : texte extrait (tableaux Excel en tableaux Markdown), joint au message.
 */
(function (root) {
  'use strict';
  const MAX_TEXT = 200000;
  const MAX_VIDEO = 15 * 1024 * 1024;
  const TEXT_EXT = /\.(txt|md|markdown|csv|tsv|json|xml|html?|css|js|mjs|ts|tsx|jsx|py|java|kt|c|cc|cpp|h|cs|go|rs|php|rb|sh|bat|ps1|sql|yaml|yml|ini|log|srt|vtt)$/i;
  const ent = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&amp;/g, '&');
  const clean = (t) => String(t || '').replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, MAX_TEXT);

  const b64 = (buf) => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s); };

  /** Image → { data (base64 JPEG ≤ 1600 px), thumb (dataURL ≤ 240 px) } */
  function image(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      (root.IvassBlobs || (root.IvassBlobs = new Map())).set(url, file); // la visionneuse relit le fichier (CSP : pas de fetch sur blob:)
      const img = new Image();
      img.onload = () => {
        const draw = (max, q) => {
          const r = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
          const c = document.createElement('canvas');
          c.width = Math.max(1, Math.round(img.naturalWidth * r)); c.height = Math.max(1, Math.round(img.naturalHeight * r));
          const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
          return c.toDataURL('image/jpeg', q);
        };
        const full = draw(1600, 0.85), thumb = draw(240, 0.7);
        URL.revokeObjectURL(url);
        resolve({ mime: 'image/jpeg', data: full.split(',')[1], thumb });
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Image illisible (format non pris en charge par le téléphone).')); };
      img.src = url;
    });
  }

  // ---------------------------------------------------------------- ZIP (Word, Excel, PowerPoint, OpenDocument)
  async function inflate(data) {
    const ds = new DecompressionStream('deflate-raw');
    const out = new Response(new Blob([data]).stream().pipeThrough(ds));
    return new Uint8Array(await out.arrayBuffer());
  }
  /** Lit le répertoire central d'un ZIP → { nom: async () => texte } */
  async function unzip(buf) {
    const u = new Uint8Array(buf), dv = new DataView(buf);
    let eocd = -1;
    for (let i = u.length - 22; i >= Math.max(0, u.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('Fichier abîmé (archive illisible).');
    const n = dv.getUint16(eocd + 10, true);
    let p = dv.getUint32(eocd + 16, true);
    const files = {};
    const dec = new TextDecoder();
    for (let k = 0; k < n; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
      const nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      const name = dec.decode(u.subarray(p + 46, p + 46 + nl));
      files[name] = async () => {
        const ln = dv.getUint16(off + 26, true), le = dv.getUint16(off + 28, true);
        const raw = u.subarray(off + 30 + ln + le, off + 30 + ln + le + csize);
        return dec.decode(method === 0 ? raw : await inflate(raw));
      };
      p += 46 + nl + el + cl;
    }
    return files;
  }
  const xmlText = (xml) => ent(xml.replace(/<w:tab\/>/g, '\t').replace(/<(w:p|a:p|text:p|text:h)[ >][\s\S]*?<\/\1>/g, (q) => q.replace(/<[^>]+>/g, '') + '\n').replace(/<[^>]+>/g, ''));
  async function docx(z) {
    if (!z['word/document.xml']) throw new Error('Document Word illisible.');
    let xml = await z['word/document.xml']();
    xml = xml.replace(/<w:tbl>[\s\S]*?<\/w:tbl>/g, (tbl) => {
      const rows = [...tbl.matchAll(/<w:tr[ >][\s\S]*?<\/w:tr>/g)].map((r) => [...r[0].matchAll(/<w:tc>[\s\S]*?<\/w:tc>/g)].map((c) => xmlText(c[0]).replace(/\s+/g, ' ').trim().replace(/\|/g, '/')));
      if (!rows.length) return '';
      const w = Math.max(...rows.map((r) => r.length));
      const line = (r) => '| ' + Array.from({ length: w }, (_, i) => r[i] || '').join(' | ') + ' |';
      return '<w:p>' + [line(rows[0]), '|' + ' --- |'.repeat(w), ...rows.slice(1).map(line)].join('</w:p><w:p>') + '</w:p>';
    });
    return xmlText(xml);
  }
  async function pptx(z) {
    const slides = Object.keys(z).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f)).sort((a, b) => +a.match(/(\d+)\.xml/)[1] - +b.match(/(\d+)\.xml/)[1]);
    const out = [];
    for (const [i, f] of slides.entries()) out.push(`## Diapositive ${i + 1}\n${clean(xmlText(await z[f]()))}`);
    return out.join('\n\n');
  }
  async function xlsx(z) {
    const shared = z['xl/sharedStrings.xml'] ? [...(await z['xl/sharedStrings.xml']()).matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => ent(m[1].replace(/<[^>]+>/g, ''))) : [];
    const wb = z['xl/workbook.xml'] ? await z['xl/workbook.xml']() : '';
    const names = [...wb.matchAll(/<sheet [^>]*name="([^"]+)"/g)].map((m) => ent(m[1]));
    const sheets = Object.keys(z).filter((f) => /^xl\/worksheets\/sheet\d+\.xml$/.test(f)).sort((a, b) => +a.match(/(\d+)\.xml/)[1] - +b.match(/(\d+)\.xml/)[1]).slice(0, 5);
    const col = (ref) => { let n = 0; for (const ch of ref.replace(/\d+/g, '')) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
    const out = [];
    for (const [i, f] of sheets.entries()) {
      const xml = await z[f]();
      const rows = [];
      for (const r of [...xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].slice(0, 200)) {
        const cells = [];
        for (const c of r[1].matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
          const ref = (c[1].match(/r="([A-Z]+\d+)"/) || [])[1] || '';
          const t = (c[1].match(/t="(\w+)"/) || [])[1];
          const v = ((c[2] || '').match(/<v>([\s\S]*?)<\/v>/) || [])[1];
          const is = ((c[2] || '').match(/<t[^>]*>([\s\S]*?)<\/t>/) || [])[1];
          const val = t === 's' ? shared[+v] || '' : t === 'inlineStr' ? ent(is || '') : v != null ? ent(v) : '';
          cells[ref ? col(ref) : cells.length] = String(val).replace(/\|/g, '/').replace(/\s+/g, ' ');
        }
        if (cells.some((x) => x)) rows.push(cells);
      }
      if (!rows.length) continue;
      const w = Math.max(...rows.map((r) => r.length));
      const line = (r) => '| ' + Array.from({ length: w }, (_, k) => r[k] || '').join(' | ') + ' |';
      out.push(`## Feuille « ${names[i] || 'Feuille ' + (i + 1)} » (${rows.length} lignes)\n` + [line(rows[0]), '|' + ' --- |'.repeat(w), ...rows.slice(1).map(line)].join('\n'));
    }
    return out.join('\n\n');
  }
  async function odt(z) { if (!z['content.xml']) throw new Error('Document OpenDocument illisible.'); return xmlText(await z['content.xml']()); }

  // ---------------------------------------------------------------- PDF (pdf.js, chargé seulement quand il sert)
  let pdfjs = null;
  async function pdf(buf) {
    if (!pdfjs) {
      pdfjs = await import('./vendor/pdfjs/pdf.min.js');
      pdfjs.GlobalWorkerOptions.workerSrc = new URL('./vendor/pdfjs/pdf.worker.min.js', location.href).href;
    }
    const doc = await pdfjs.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise;
    const pages = [];
    let size = 0;
    for (let i = 1; i <= Math.min(doc.numPages, 300) && size < MAX_TEXT; i++) {
      const c = await (await doc.getPage(i)).getTextContent();
      const t = c.items.map((x) => x.str + (x.hasEOL ? '\n' : ' ')).join('').trim();
      pages.push(`--- page ${i} ---\n${t}`); size += t.length;
    }
    const text = pages.join('\n\n');
    if (!text.replace(/--- page \d+ ---/g, '').trim()) throw new Error('PDF scanné (images) : pas de texte à lire. Prenez plutôt une photo des pages.');
    return text;
  }

  // ---------------------------------------------------------------- autres formats (lus sur le téléphone)
  const sansBalises = (h) => ent(String(h).replace(/<(script|style|head)[\s\S]*?<\/\1>/gi, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|h\d|li|tr|section|article)>/gi, '\n').replace(/<[^>]+>/g, ''));
  function rtf(t) {
    return t.replace(/\\par[d]?/g, '\n').replace(/\\tab/g, '\t').replace(/\\'([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
      .replace(/\\u(-?\d+)\??/g, (_, n) => String.fromCharCode(+n < 0 ? +n + 65536 : +n)).replace(/\{\\\*[^{}]*\}/g, '').replace(/\\[a-z]+-?\d* ?/gi, '').replace(/[{}]/g, '');
  }
  async function epub(z) {
    const pages = Object.keys(z).filter((f) => /\.(x?html?)$/i.test(f)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    const out = []; let n = 0;
    for (const f of pages) { const t = clean(sansBalises(await z[f]())); if (t) { out.push(t); n += t.length; } if (n > MAX_TEXT) break; }
    return out.join('\n\n');
  }
  function qp(t) { return t.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))); }
  function utf8(bin) { try { return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))); } catch (_) { return bin; } }
  function eml(t) {
    const [tete] = t.split(/\r?\n\r?\n/);
    const h = (k) => ((tete.match(new RegExp('^' + k + ':\\s*(.*(?:\\r?\\n[ \\t].*)*)', 'mi')) || [])[1] || '').replace(/\s+/g, ' ').replace(/=\?([^?]+)\?([BQ])\?([^?]*)\?=/gi, (_, cs, e, v) => utf8(e.toUpperCase() === 'B' ? atob(v) : qp(v.replace(/_/g, ' '))));
    const parts = [];
    for (const m of t.matchAll(/Content-Type:\s*text\/(plain|html)[^]*?(?:Content-Transfer-Encoding:\s*([\w-]+)[^]*?)?\r?\n\r?\n([\s\S]*?)(?=\r?\n--|$)/gi)) {
      let corps = m[3]; const enc = (m[2] || '').toLowerCase();
      if (enc === 'base64') { try { corps = utf8(atob(corps.replace(/\s+/g, ''))); } catch (_) { /* tel quel */ } } else if (enc === 'quoted-printable') corps = utf8(qp(corps));
      parts.push(m[1].toLowerCase() === 'html' ? sansBalises(corps) : corps);
      if (m[1].toLowerCase() === 'plain') break;
    }
    const pj = [...t.matchAll(/filename="?([^"\r\n;]+)/gi)].map((m) => m[1]);
    return `De : ${h('From')}\nÀ : ${h('To')}\nDate : ${h('Date')}\nObjet : ${h('Subject')}\n` + (pj.length ? `Pièces jointes : ${pj.join(', ')}\n` : '') + '\n' + (parts[0] || t.split(/\r?\n\r?\n/).slice(1).join('\n\n'));
  }
  /** Textes lisibles d'un fichier binaire (anciens .doc, .xls, .ppt, .msg…) : ASCII et UTF-16. */
  function chaines(buf, min = 5) {
    const u = new Uint8Array(buf); const out = []; let cur = '';
    const pousse = () => { if (cur.trim().length >= min) out.push(cur.trim()); cur = ''; };
    for (let i = 0; i < u.length; i++) { const c = u[i]; if ((c >= 32 && c < 127) || c >= 192 || c === 9) cur += String.fromCharCode(c); else pousse(); }
    pousse();
    for (const d of [0, 1]) { for (let i = d; i + 1 < u.length; i += 2) { const c = u[i] | (u[i + 1] << 8); if ((c >= 32 && c < 0x7f) || (c >= 0xc0 && c < 0x2000) || c === 9) cur += String.fromCharCode(c); else pousse(); } pousse(); }
    const vus = new Set();
    return out.filter((x) => /[a-zà-ÿ]{3}/i.test(x) && !vus.has(x) && vus.add(x)).join('\n').slice(0, MAX_TEXT);
  }
  const SIGNATURES = [[[0x25, 0x50, 0x44, 0x46], 'PDF'], [[0x50, 0x4b, 0x03, 0x04], 'archive ZIP'], [[0xd0, 0xcf, 0x11, 0xe0], 'ancien format Microsoft Office (OLE)'], [[0x52, 0x61, 0x72, 0x21], 'archive RAR'], [[0x37, 0x7a, 0xbc, 0xaf], 'archive 7-Zip'], [[0x1f, 0x8b], 'archive GZIP'], [[0x49, 0x44, 0x33], 'son MP3'], [[0xff, 0xfb], 'son MP3'], [[0x66, 0x4c, 0x61, 0x43], 'son FLAC'], [[0x4f, 0x67, 0x67, 0x53], 'son/vidéo OGG'], [[0x52, 0x49, 0x46, 0x46], 'RIFF (WAV, AVI ou WebP)'], [[0x1a, 0x45, 0xdf, 0xa3], 'vidéo MKV/WebM'], [[0x4d, 0x5a], 'programme Windows (EXE)'], [[0x7f, 0x45, 0x4c, 0x46], 'programme Linux (ELF)'], [[0x89, 0x50, 0x4e, 0x47], 'image PNG'], [[0xff, 0xd8, 0xff], 'image JPEG'], [[0x47, 0x49, 0x46], 'image GIF'], [[0x53, 0x51, 0x4c, 0x69], 'base SQLite']];
  function signature(buf) {
    const u = new Uint8Array(buf.slice(0, 16));
    for (const [sig, nom] of SIGNATURES) if (sig.every((b, i) => u[i] === b)) return nom;
    if (u[4] === 0x66 && u[5] === 0x74 && u[6] === 0x79 && u[7] === 0x70) return 'vidéo/son MP4 (ISO)';
    return '';
  }
  const taille = (o) => (o > 1048576 ? (o / 1048576).toFixed(1) + ' Mo' : Math.max(1, Math.round(o / 1024)) + ' Ko');
  function fiche(name, file, buf, extra) {
    const sig = signature(buf), txt = chaines(buf);
    return `Fiche du fichier « ${name} »\nType : ${sig || file.type || 'inconnu'} · Taille : ${taille(file.size)}\n` + (extra ? extra + '\n' : '') + (txt ? `\nTexte lisible trouvé dans le fichier :\n${txt.slice(0, 60000)}` : '\n(Aucun texte lisible : contenu binaire.)');
  }
  const LISIBLE_ZIP = /\.(txt|md|csv|tsv|json|xml|html?|css|js|mjs|ts|py|java|kt|c|cpp|h|cs|go|rs|php|rb|sh|sql|ya?ml|ini|log|srt|vtt|docx|xlsx|pptx|odt|ods|odp|rtf)$/i;
  async function zip(buf) {
    const z = await unzip(buf);
    const noms = Object.keys(z).filter((f) => !f.endsWith('/'));
    const out = [`Archive ZIP : ${noms.length} fichier(s)`, ...noms.slice(0, 300).map((f) => '  • ' + f)];
    if (noms.length > 300) out.push(`  … et ${noms.length - 300} autres`);
    let budget = MAX_TEXT, lus = 0;
    for (const f of noms) {
      if (lus >= 40 || budget <= 0 || !LISIBLE_ZIP.test(f) || /\.(docx|xlsx|pptx|odt|ods|odp)$/i.test(f)) continue; // documents imbriqués : listés seulement
      try { const t = clean(/\.rtf$/i.test(f) ? rtf(await z[f]()) : /\.html?$/i.test(f) ? sansBalises(await z[f]()) : await z[f]()).slice(0, 20000); if (t) { out.push(`\n--- ${f} ---\n${t}`); budget -= t.length; lus++; } } catch (_) { /* entrée chiffrée ou méthode inconnue */ }
    }
    return out.join('\n');
  }

  /** Lit un fichier choisi → { name, kind: 'image'|'video'|'audio'|'doc', mime, size, data?, thumb?, url?, text? }
      Tous les formats sont acceptés : ce qui n'est pas lisible devient une fiche (type, taille, texte trouvé). */
  async function read(file) {
    const name = file.name || 'fichier';
    const type = file.type || '';
    const ext = (name.match(/\.([a-z0-9]+)$/i) || [, ''])[1].toLowerCase();
    if (/^image\//.test(type) || /^(jpe?g|png|webp|gif|heic|heif|bmp|avif|ico|svg)$/.test(ext)) {
      try { return { name, kind: 'image', size: file.size, ...(await image(file)) }; } catch (e) { if (file.size > 30 * 1048576) throw e; }
    }
    const estVideo = /^video\//.test(type) || /^(mp4|m4v|mov|webm|3gp|mkv|avi|wmv|mpe?g|ogv|ts)$/.test(ext);
    const estAudio = !estVideo && (/^audio\//.test(type) || /^(mp3|wav|ogg|oga|opus|m4a|aac|flac|amr|wma|aiff?)$/.test(ext));
    if (estVideo || estAudio) {
      const nature = estVideo ? 'vidéo' : 'son';
      const mime = type || (estVideo ? 'video/mp4' : ({ mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg', m4a: 'audio/mp4', aac: 'audio/aac', flac: 'audio/flac', amr: 'audio/amr' }[ext] || 'audio/mpeg'));
      const url = URL.createObjectURL(file);
      (root.IvassBlobs || (root.IvassBlobs = new Map())).set(url, file); // la visionneuse relit le fichier (CSP : pas de fetch sur blob:)
      if (file.size > MAX_VIDEO) return { name, kind: estVideo ? 'video' : 'audio', size: file.size, mime, url, tropLourd: true, note: `(${nature} de ${taille(file.size)} : lisible ici, mais trop lourde pour être envoyée à l'IA, 15 Mo au plus)` };
      return { name, kind: estVideo ? 'video' : 'audio', size: file.size, mime, url, data: b64(await file.arrayBuffer()) };
    }
    if (file.size > 60 * 1048576) throw new Error(`« ${name} » est trop lourd (${taille(file.size)}) : 60 Mo au plus.`);
    const buf = await file.arrayBuffer();
    let text;
    try {
      if (ext === 'pdf' || type === 'application/pdf') text = await pdf(buf);
      else if (/^(docx|xlsx|xlsm|pptx|odt|ods|odp)$/.test(ext)) {
        const z = await unzip(buf);
        text = ext === 'docx' ? await docx(z) : ext === 'pptx' ? await pptx(z) : /^od[tsp]$/.test(ext) ? await odt(z) : await xlsx(z);
      } else if (ext === 'zip' || type === 'application/zip') text = await zip(buf);
      else if (ext === 'epub') text = await epub(await unzip(buf));
      else if (ext === 'rtf') text = rtf(new TextDecoder().decode(buf));
      else if (ext === 'eml') text = eml(new TextDecoder().decode(buf));
      else if (/^(html?|xhtml)$/.test(ext)) text = sansBalises(new TextDecoder().decode(buf));
      else if (/^(doc|xls|ppt|msg|pub|wps)$/.test(ext)) text = `Ancien format Office « ${name} » : texte retrouvé dans le fichier (mise en forme perdue).\n\n` + chaines(buf);
      else if (TEXT_EXT.test(name) || /^text\//.test(type) || type === 'application/json') text = new TextDecoder().decode(buf);
      else {
        const brut = new Uint8Array(buf.slice(0, 8192));
        text = brut.includes(0) ? fiche(name, file, buf) : new TextDecoder().decode(buf);
      }
    } catch (e) { text = fiche(name, file, buf, `(Lecture complète impossible : ${e.message})`); }
    text = clean(text);
    if (!text) text = fiche(name, file, buf);
    return { name, kind: 'doc', size: file.size, text };
  }

  root.IvassFichiers = { read, unzip, zip, rtf, eml, chaines, signature, MAX_VIDEO };
})(typeof self !== 'undefined' ? self : this);
