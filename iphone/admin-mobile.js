/* 🛡 1.18 : Sécurité et administration sur le téléphone.
   - 📊 Ressources du PC (processeur, carte graphique, VRAM, mémoire, disques, cache, base) d'après la présence du PC ;
   - 🛡 Sécurité du PC : contrôle des utilisateurs, activité des 24 dernières heures, ce que le PC permet aux téléphones ;
   - 📱 Ce téléphone : mémoire, stockage, et journal local (ouvertures, demandes envoyées au PC, refus).
   Le journal du téléphone reste sur le téléphone (jamais le contenu des demandes). Développé par Messaoud BELGHAZI. */
(function () {
  'use strict';
  const A = () => window.IvassAdmin;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const CLE = 'ivass-journal-mobile';
  let H = null, minuteur = null;

  // ------------------------------------------------------------------ 📜 journal local du téléphone
  const Journal = {
    lire() { try { const l = JSON.parse(localStorage.getItem(CLE) || '[]'); return Array.isArray(l) ? l : []; } catch (_) { return []; } },
    /** e = { cat: connexion|action|telechargement|generation, libelle, resultat: ok|erreur|refuse, detail } */
    noter(e) {
      try {
        if (!e || !A() || !A().CATEGORIES[e.cat]) return;
        const l = this.lire();
        const x = { t: Date.now(), cat: e.cat, libelle: String(e.libelle || '').slice(0, 90), resultat: ['ok', 'erreur', 'refuse'].includes(e.resultat) ? e.resultat : 'ok' };
        if (e.detail) x.detail = A().propre(e.detail, 120);
        l.unshift(x); localStorage.setItem(CLE, JSON.stringify(l.slice(0, 300)));
      } catch (_) { /* stockage plein : jamais bloquant */ }
    },
    effacer() { try { localStorage.removeItem(CLE); } catch (_) { /* rien */ } },
  };

  // ------------------------------------------------------------------ affichage
  const barre = (v, type) => { const n = A().niveau(type, v); return `<div class="am-barre am-${n}"><i style="width:${v == null ? 0 : Math.min(100, v)}%"></i></div>`; };
  const ligne = (titre, v, type, sous) => `<div class="am-l"><span>${titre}</span><b class="am-${A().niveau(type, v)}">${v == null ? 'non disponible' : Math.round(v) + (type.startsWith('temperature') ? ' °C' : ' %')}</b></div>${type.startsWith('temperature') ? '' : barre(v, type)}${sous ? `<p class="help">${sous}</p>` : ''}`;
  function ressourcesHtml(r) {
    if (!r) return '<p class="help">Le PC n’a pas encore envoyé ses mesures (Ivass AI 3.75 ou plus, ouvert sur le PC).</p>';
    const O = A().octets, P = A().pct;
    const age = Math.round((Date.now() - (r.t || 0)) / 60000);
    return `${(r.alertes || []).map((a) => `<div class="am-alerte am-${esc(a.niveau)}">${a.niveau === 'critique' ? '🔴' : '🟠'} ${esc(a.texte)}</div>`).join('')}
      <h4>🧠 Processeur</h4>${ligne('Charge', r.cpu && r.cpu.charge, 'charge')}${ligne('Température', r.cpu && r.cpu.temperature, 'temperatureCpu')}
      ${r.gpu ? `<h4>🎮 ${esc(r.gpu.nom || 'Carte graphique')}</h4>${ligne('Utilisation', r.gpu.utilisation, 'charge')}${ligne('Température', r.gpu.temperature, 'temperatureGpu')}${ligne('VRAM utilisée', P(r.gpu.vramUtilisee, r.gpu.vramTotale), 'memoire', r.gpu.vramTotale ? `${O(r.gpu.vramUtilisee)} utilisés · <b>${O(Math.max(0, r.gpu.vramTotale - (r.gpu.vramUtilisee || 0)))} disponibles</b> sur ${O(r.gpu.vramTotale)}` : '')}` : ''}
      ${r.ram ? `<h4>💾 Mémoire vive</h4>${ligne('Utilisée', P(r.ram.utilisee, r.ram.totale), 'memoire', `<b>${O(r.ram.totale - r.ram.utilisee)} disponibles</b> sur ${O(r.ram.totale)}`)}` : ''}
      ${r.disque ? `<h4>🗄 Stockage</h4>${ligne('Disque ' + esc(r.disque.nom), P(r.disque.total - r.disque.libre, r.disque.total), 'disque', `<b>${O(r.disque.libre)} libres</b> sur ${O(r.disque.total)}`)}` : ''}
      ${r.cache != null || r.base != null ? `<p class="help">🧹 Cache d’Ivass : ${O(r.cache)} · 🗃 Base de données : ${O(r.base)}</p>` : ''}
      <p class="help">Mesuré il y a ${age < 1 ? 'moins d’une minute' : age + ' min'}. Le détail en temps réel est sur le PC : 🛡 Sécurité et administration › 📊 Centre Ressources.</p>`;
  }
  function securiteHtml(s) {
    if (!s) return '<p class="help">Information non reçue du PC.</p>';
    const j = s.jour || {};
    return `<p>${s.controle ? `<b>👥 Contrôle des utilisateurs activé (${+s.profils || 0} profil${s.profils > 1 ? 's' : ''}).</b>` : '👤 Un seul propriétaire (contrôle des utilisateurs désactivé).'}</p>
      <div class="am-stats"><span><b>${+j.connexions || 0}</b>🔐 connexions</span><span><b>${+j.generations || 0}</b>✨ générations</span><span><b>${+j.telechargements || 0}</b>⬇ téléchargements</span><span class="${j.refus ? 'am-rouge' : ''}"><b>${+j.refus || 0}</b>⛔ refus</span><span class="${j.echecsConnexion ? 'am-rouge' : ''}"><b>${+j.echecsConnexion || 0}</b>🚫 codes faux</span></div>
      <p class="help">Activité des dernières 24 heures sur le PC. Ce téléphone peut demander au PC : ${(s.telephones || []).map((p) => { const x = A().permission(p); return x ? `${x.icone} ${esc(x.nom)}` : esc(p); }).join(' · ') || 'rien'}.</p>`;
  }
  async function telephoneHtml() {
    let st = null; try { st = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null; } catch (_) { /* rien */ }
    const O = A().octets;
    const l = Journal.lire().slice(0, 40);
    const C = A().CATEGORIES;
    return `<p>${navigator.hardwareConcurrency ? `🧠 ${navigator.hardwareConcurrency} cœurs` : ''}${navigator.deviceMemory ? ` · 💾 ${navigator.deviceMemory} Go de mémoire (environ)` : ''}${st && st.usage != null ? ` · 🗄 Ivass utilise ${O(st.usage)}${st.quota ? ` (place permise : ${O(st.quota)})` : ''}` : ''}</p>
      <h4>📜 Journal de ce téléphone</h4>
      ${l.length ? `<div class="am-journal">${l.map((x) => `<div class="am-j am-r-${esc(x.resultat)}"><span>${new Date(x.t).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span><span>${(C[x.cat] || {}).icone || ''} ${esc(x.libelle)}${x.resultat === 'refuse' ? ' ⛔' : x.resultat === 'erreur' ? ' ⚠' : ''}${x.detail ? `<small>${esc(x.detail)}</small>` : ''}</span></div>`).join('')}</div>
        <button class="btn" id="amEffacer" style="margin-top:8px">🗑 Effacer le journal du téléphone</button>` : '<p class="help">Rien pour l’instant.</p>'}
      <p class="help">Noté sur le téléphone seulement : ouvertures de l’application et demandes envoyées au PC (jamais leur contenu).</p>`;
  }
  async function dessiner(z) {
    const relie = H.pcRelie && H.pcRelie();
    let p = null; if (relie && H.pcPresence) p = await H.pcPresence().catch(() => null);
    const c = (p && p.creations) || {};
    $('#amPc', z).innerHTML = relie ? (p ? ressourcesHtml(c.ressources) : '<p class="help">Le PC ne répond pas : ouvrez Ivass AI sur le PC.</p>') : '<p class="help">Reliez ce téléphone au PC (☰ › Synchroniser) pour voir ses ressources.</p>';
    $('#amSecu', z).innerHTML = relie && p ? securiteHtml(c.securite) : '<p class="help">—</p>';
    $('#amTel', z).innerHTML = await telephoneHtml();
    const ef = $('#amEffacer', z); if (ef) ef.onclick = () => { if (confirm('Effacer le journal de ce téléphone ?')) { Journal.effacer(); dessiner(z); } };
  }
  function ouvrir(hote) {
    H = hote;
    if (!A()) return H.N.toast('Sécurité indisponible.');
    H.openPanel('🛡 Sécurité', `<div class="card"><div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">📊 Ressources du PC</h3><button class="btn" id="amMaj">🔄</button></div><div id="amPc"><p class="help">Lecture…</p></div></div>
      <div class="card"><h3>🛡 Sécurité du PC</h3><div id="amSecu"></div></div>
      <div class="card"><h3>📱 Ce téléphone</h3><div id="amTel"></div></div>`, (z) => {
      $('#amMaj', z).onclick = () => dessiner(z);
      dessiner(z);
      clearInterval(minuteur);
      minuteur = setInterval(() => { if (!document.body.contains(z) || !$('#amPc', z)) { clearInterval(minuteur); return; } if (!document.hidden) dessiner(z); }, 30000);
    });
  }

  window.IvassAdminMobile = { ouvrir, Journal };
  window.IvassJournalMobile = Journal;
  // Ouverture de l'application : notée une fois par lancement
  try { if (A()) Journal.noter({ cat: 'connexion', libelle: 'Application ouverte' }); } catch (_) { /* rien */ }
})();
