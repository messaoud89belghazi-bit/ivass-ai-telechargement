/* 🗂 1.10.69 : « Mes travaux » sur le téléphone — même format et mêmes états que sur le PC (travaux-core.js) :
   les travaux du PC relié (films, projets, vidéos, musiques, recherches…) et les demandes envoyées depuis ce téléphone. */
(function () {
  'use strict';
  const T = () => window.IvassTravaux;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  let H = null, minuteur = null;

  function ligne(t) {
    const S = T().SOURCES[t.source] || { icone: '•', nom: t.source };
    const E = T().ETATS[t.etat] || T().ETATS['en-cours'];
    const barre = t.actif ? `<div class="tm-barre${t.pct == null ? ' tm-inconnue' : ''}"><div style="width:${t.pct == null ? 30 : t.pct}%"></div></div>` : '';
    return `<div class="tm-ligne${t.actif ? ' tm-actif' : ''}"><div class="tm-tete"><span>${esc(S.icone)}</span><b>${esc(t.titre)}</b></div>
      <div class="tm-etat tm-${esc(t.etat)}">${esc(E.icone)} ${esc(E.nom)} · ${esc(T().duree(Date.now() - t.maj))}</div>${barre}${t.detail ? `<small class="muted">${esc(t.detail)}</small>` : ''}</div>`;
  }
  /** Les demandes envoyées au PC depuis le Labo de ce téléphone (gardées dans labo.json). */
  function demandesTelephone() {
    let l = []; try { l = ((H.N.read && H.N.read('labo.json')) || {}).encours || []; } catch (_) { l = []; }
    return l.slice(0, 20).map((j) => T().normaliser({ source: 'telephone', id: j.id, titre: j.titre || j.type, etat: 'attente', debut: j.at, maj: j.at, detail: 'Envoyée au PC, suivie dans 🎨 Labo créatif' }));
  }
  async function dessiner(r) {
    const pc = H.pcRelie() ? await H.pcPresence().catch(() => null) : null;
    const tr = pc && pc.creations && pc.creations.travaux;
    const liste = T().fusionner(tr ? tr.liste.map((x) => T().normaliser({ ...x, id: x.source + '-' + x.maj + '-' + x.titre })) : [], demandesTelephone());
    const s = T().resume(liste);
    $('#tmResume', r).innerHTML = `<span class="tm-compteur"><b>${s.actifs}</b> en cours</span><span class="tm-compteur"><b>${s.termines}</b> terminé(s)</span><span class="tm-compteur${s.erreurs ? ' tm-alerte' : ''}"><b>${s.erreurs}</b> erreur(s)</span>`;
    $('#tmPc', r).textContent = !H.pcRelie() ? '🖥 PC non relié : seules les demandes de ce téléphone s’affichent (☰ → 📱 Synchronisation PC).' : tr ? `🖥 ${pc.name || 'PC'} : travaux du PC à jour.${tr.file && tr.file.n ? ` File de la carte graphique : ${tr.file.n}${tr.file.enPause ? ' (en pause)' : ''}.` : ''}` : '🖥 PC relié mais Ivass AI n’y est pas ouvert : dernières demandes de ce téléphone seulement.';
    $('#tmListe', r).innerHTML = liste.length ? liste.map(ligne).join('') : '<p class="help">Aucun travail pour l’instant : lancez une création depuis 🎨 Labo créatif.</p>';
    clearTimeout(minuteur);
    if (s.actifs && document.body.contains(r)) minuteur = setTimeout(() => { if (document.body.contains(r)) dessiner(r); }, 15000);
  }
  function ouvrir(hote) {
    H = hote;
    H.openPanel('🗂 Mes travaux', `<div class="card"><p class="help">Tout ce qu’Ivass AI fabrique, au même endroit et au même format que sur le PC : en cours d’abord, puis les derniers terminés.</p>
      <div id="tmResume" class="tm-compteurs"></div><p class="help" id="tmPc">🖥 Lecture du PC…</p><button class="btn sm" id="tmMaj">↻ Actualiser</button></div><div id="tmListe" class="tm-liste"></div>`, (r) => {
      $('#tmMaj', r).onclick = () => dessiner(r);
      dessiner(r);
    });
  }
  window.IvassTravauxMobile = { ouvrir, _ligne: ligne };
})();
