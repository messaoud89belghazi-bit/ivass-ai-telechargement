/* 📧 1.17 : Emails sur le téléphone — collez un message : urgence, importance, catégorie, hameçonnage (sur l'appareil),
   résumé et réponse proposée par votre IA, puis envoi depuis l'application e-mail du téléphone. Compteurs du Centre Email du PC. */
(function () {
  'use strict';
  const E = () => window.IvassEmail;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  let H = null;

  /** Texte collé → message : repère « De : », « Objet : », « À : » s'ils sont présents. */
  function lireColle(t, de, sujet) {
    const s = String(t || ''); const m = { texte: s, de: String(de || '').trim(), sujet: String(sujet || '').trim(), a: [], liens: [] };
    const ch = (re) => { const x = s.match(re); return x ? x[1].trim() : ''; };
    if (!m.de) { const d = ch(/^(?:De|From)\s*:\s*(.+)$/im); const a = d.match(/<([^>]+)>/); m.de = a ? a[1] : d; m.deNom = a ? d.replace(/<[^>]+>/, '').replace(/"/g, '').trim() : ''; }
    if (!m.sujet) m.sujet = ch(/^(?:Objet|Subject)\s*:\s*(.+)$/im);
    const re = /https?:\/\/[^\s<>"')]+/g; let x; while ((x = re.exec(s)) && m.liens.length < 50) m.liens.push({ href: x[0], texte: '' });
    return m;
  }
  function analyseHtml(a) {
    const C = E().CATEGORIES[a.categorie] || {};
    return `<p>${C.icone || '📁'} <b>${esc(C.nom || '')}</b> · urgence <b>${E().NIV[a.urgence]}</b> · importance <b>${E().NIV[a.importance]}</b></p>
      ${a.suspect ? `<div class="card" style="border-left:4px solid #c62828"><b>⚠ Message suspect (hameçonnage possible)</b> : ne cliquez sur aucun lien, ne donnez aucun code.<ul>${a.signes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      ${a.raisons.length ? `<p class="help">${a.raisons.map(esc).join(' · ')}</p>` : ''}`;
  }
  function ouvrir(hote) {
    H = hote;
    if (!E()) return H.N.toast('Centre Email indisponible.');
    H.openPanel('📧 Emails', `<div id="emPc"></div>
      <div class="card"><h3>🧠 Analyser un e-mail</h3><p class="help">Copiez un message depuis votre application e-mail et collez-le ici. L’analyse (urgence, importance, catégorie, hameçonnage) se fait sur le téléphone ; le résumé et la réponse utilisent votre IA.</p>
        <input class="field" id="emDe" placeholder="Expéditeur (facultatif)"><input class="field" id="emSujet" placeholder="Objet (facultatif)" style="margin-top:6px">
        <textarea class="field" id="emTxt" rows="7" placeholder="Collez le message…" style="margin-top:6px"></textarea>
        <div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap"><button class="btn primary" id="emAn">🎯 Analyser</button><button class="btn" id="emRes">🧠 Résumer</button></div><div id="emOut"></div></div>
      <div class="card"><h3>✍ Réponse proposée</h3>
        <select class="field" id="emTon">${Object.entries(E().TONS).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select>
        <input class="field" id="emConsigne" placeholder="Ce que vous voulez dire (facultatif)" style="margin-top:6px">
        <button class="btn primary" id="emProp" style="margin-top:8px">🧠 Proposer une réponse</button>
        <textarea class="field" id="emRep" rows="8" style="margin-top:8px" placeholder="La proposition apparaît ici : relisez-la et complétez-la."></textarea>
        <div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap"><button class="btn" id="emCopier">📋 Copier</button><button class="btn" id="emMail">📤 Ouvrir dans l’app e-mail</button></div>
        <p class="help">Rien n’est envoyé par Ivass : vous envoyez depuis votre application e-mail, après relecture.</p></div>`, monter);
  }
  function monter(z) {
    if (H.pcRelie && H.pcRelie() && H.pcPresence) H.pcPresence().then((p) => { const em = p && p.creations && p.creations.emails, zp = $('#emPc', z); if (em && zp) zp.innerHTML = `<div class="card"><h3>🖥 Centre Email du PC</h3><p>${+em.nonLus || 0} non lu(s) · 🔥 ${+em.urgents || 0} urgent(s)${em.suspects ? ` · ⚠ ${+em.suspects || 0} suspect(s)` : ''} sur ${+em.comptes || 0} compte(s).</p><p class="help">Lecture, classement et envoi complets dans 📧 Emails sur le PC (OVHcloud, Gmail, Outlook).</p></div>`; }).catch(() => {});
    const msg = () => lireColle($('#emTxt', z).value, $('#emDe', z).value, $('#emSujet', z).value);
    const vide = () => { if ($('#emTxt', z).value.trim().length < 5) { H.N.toast('Collez d’abord le message.'); return true; } return false; };
    $('#emAn', z).onclick = () => { if (vide()) return; $('#emOut', z).innerHTML = analyseHtml(E().analyser(msg())); };
    $('#emRes', z).onclick = async () => {
      if (vide()) return; const o = $('#emOut', z); o.innerHTML = '<p class="help">⏳…</p>';
      try { const m = E().messagesResume(msg()); o.innerHTML = analyseHtml(E().analyser(msg())) + `<div class="card bubble" style="white-space:pre-wrap">${esc(await H.chat({ system: m.system, messages: m.messages, maxTokens: 800 }))}</div>`; } catch (er) { o.innerHTML = `<p class="help">${esc(er.message)}</p>`; }
    };
    $('#emProp', z).onclick = async () => {
      if (vide()) return; const b = $('#emProp', z); b.disabled = true; b.textContent = '⏳';
      try { const m = E().messagesReponse(msg(), { ton: $('#emTon', z).value, consigne: $('#emConsigne', z).value }); $('#emRep', z).value = String(await H.chat({ system: m.system, messages: m.messages, maxTokens: 1500 })).trim(); } catch (er) { H.N.toast(er.message); } finally { b.disabled = false; b.textContent = '🧠 Proposer une réponse'; }
    };
    $('#emCopier', z).onclick = () => { H.N.copy($('#emRep', z).value); H.N.toast('Copié'); };
    $('#emMail', z).onclick = () => {
      const m = msg(), corps = $('#emRep', z).value;
      if (/\[à compléter\]/i.test(corps)) return H.N.toast('Complétez d’abord les passages [à compléter].');
      const a = E().emailValide(m.de) ? m.de : '';
      const url = `mailto:${encodeURIComponent(a)}?subject=${encodeURIComponent(m.sujet ? E().sujetReponse(m.sujet) : '')}&body=${encodeURIComponent(corps)}`;
      window.open(url, '_blank', 'noopener');
      return null;
    };
  }
  window.IvassEmailMobile = { ouvrir, lireColle };
})();
