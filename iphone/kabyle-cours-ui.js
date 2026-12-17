/* 🎓 3.72 : Mode Enseignement du Centre kabyle — interface partagée PC et téléphone (même fichier des deux côtés).
   hote = { lire(texte), micro: { dispo(), demarrer(), arreter() → texte entendu }, charger(), sauver(donnees),
            genererLecon(theme, niveau) → texte de l'IA, toast(msg), cls: { btn, petit, primaire, champ } } */
(function () {
  'use strict';
  const K = () => window.IvassKabyleCours;
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function monter(zone, hote) {
    const C = Object.assign({ btn: 'btn', petit: 'small', primaire: 'primary', champ: '' }, hote.cls || {});
    const b = (txt, attrs, prim) => `<button type="button" class="${C.btn} ${C.petit} ${prim ? C.primaire : ''}" ${attrs || ''}>${txt}</button>`;
    let D = { progres: { items: {} }, lecons: [] };
    let micro = null; // enregistrement en cours : { bouton, fin }
    const lecons = () => [...K().LECONS, ...(D.lecons || [])];
    const sauver = () => Promise.resolve(hote.sauver(D)).catch(() => {});
    const noter = (id, ok) => { D.progres = K().noter(D.progres, id, ok); sauver(); };
    const lire = (t) => Promise.resolve(hote.lire(t)).catch((x) => hote.toast((x && x.message) || 'Lecture impossible.'));

    /** 🎙 premier appui : écouter ; second appui : comparer à la cible. */
    async function prononcer(bouton, cible, sortie, idItem) {
      if (micro && micro.bouton === bouton) {
        bouton.disabled = true; bouton.textContent = '⏳';
        try {
          const entendu = await hote.micro.arreter(); micro = null;
          const r = K().comparer(cible, entendu);
          if (idItem) noter(idItem, r.score >= 75);
          sortie.innerHTML = `<div class="kc-res kc-${r.niveau}"><b>${K().NIVEAUX_SCORE[r.niveau]} · ${r.score} %</b> — entendu : « ${e(entendu || '…')} »<br>${r.mots.map((m) => `<span class="${m.ok ? 'kc-ok' : 'kc-ko'}">${e(m.cible)}</span>`).join(' ')}${r.conseils.map((c) => `<div>💡 ${e(c)}</div>`).join('')}</div>`;
          return r;
        } catch (x) { micro = null; hote.toast((x && x.message) || 'Micro indisponible.'); } finally { bouton.disabled = false; bouton.textContent = '🎙'; bouton.classList.remove('kc-rec'); }
        return null;
      }
      if (micro) return hote.toast('Terminez d’abord l’enregistrement en cours.');
      if (!hote.micro || !hote.micro.dispo()) return hote.toast('Téléchargez d’abord la dictée kabyle (carte « 🗣 Voix et dictée ») pour noter la prononciation.');
      try { await hote.micro.demarrer(); micro = { bouton }; bouton.textContent = '⏹'; bouton.classList.add('kc-rec'); hote.toast('🎙 Dites la phrase, puis appuyez sur ⏹.'); }
      catch (x) { micro = null; hote.toast((x && x.message) || 'Micro indisponible.'); }
      return null;
    }

    function accueil() {
      const L = lecons(), bi = K().bilan(D.progres, L);
      const parNiv = {}; for (const l of L) (parNiv[l.niveau] = parNiv[l.niveau] || []).push(l);
      zone.innerHTML = `<h3>🎓 Mode Enseignement</h3>
        <p class="kc-aide">Apprenez le kabyle pas à pas : écoutez chaque mot (voix kabyle), répétez-le au micro et Ivass note votre prononciation ; exercices et révisions espacées. Les variantes régionales existent : corrigez-les dans votre glossaire.</p>
        <div class="kc-bilan">📈 ${bi.acquis}/${bi.total} acquis · 🔥 ${bi.serie} jour(s) de suite · 🔁 ${bi.aReviser} à réviser</div>
        <div class="kc-ligne">${bi.aReviser ? b(`🔁 Réviser (${Math.min(bi.aReviser, 20)})`, 'data-k="reviser"', true) : ''}${b('🔤 Guide des sons', 'data-k="sons"')}</div>
        ${Object.entries(parNiv).map(([n, ls]) => `<h4>${e(K().NIVEAUX[n] || n)}</h4><div class="kc-lecons">${ls.map((l) => { const p = bi.parLecon.find((x) => x.id === l.id); return `<button type="button" class="${C.btn} kc-lecon" data-lecon="${e(l.id)}">${l.icone} <b>${e(l.titre)}</b><span>${l.items.length} mots · ${p.pourcent} % acquis</span><i style="width:${p.pourcent}%"></i></button>`; }).join('')}</div>`).join('')}
        <h4>🤖 Nouvelle leçon par l’IA</h4>
        <div class="kc-ligne"><input class="${C.champ}" id="kcTheme" placeholder="Thème : au marché, la météo, les métiers…" style="flex:1"><select class="${C.champ}" id="kcNiv"><option value="debutant">Débutant</option><option value="intermediaire">Intermédiaire</option><option value="avance">Avancé</option></select>${b('🤖 Créer', 'data-k="ia"')}</div>
        <p class="kc-aide">Les leçons créées par l’IA sont marquées « à vérifier » : l’IA peut se tromper en kabyle.</p>`;
    }
    function lecon(id) {
      const l = lecons().find((x) => x.id === id); if (!l) return accueil();
      zone.innerHTML = `<div class="kc-ligne">${b('← Leçons', 'data-k="accueil"')}<b>${l.icone} ${e(l.titre)}</b>${l.ia ? ' <span class="kc-ia">🤖 à vérifier</span>' : ''}</div>
        <div class="kc-ligne">${b('📝 Exercices', `data-k="exos" data-l="${e(l.id)}"`, true)}${b('🔊 Tout écouter', `data-k="tout" data-l="${e(l.id)}"`)}${l.ia ? b('🗑 Supprimer la leçon', `data-k="supl" data-l="${e(l.id)}"`) : ''}</div>
        ${l.items.map((it, k) => `<div class="kc-item" data-id="${e(K().idItem(l, k))}"><div class="kc-ligne"><b class="kc-kab">${e(it.kab)}</b><span class="kc-fr">${e(it.fr)}</span>${it.note ? `<small class="kc-aide">${e(it.note)}</small>` : ''}<span style="flex:1"></span>${b('🔊', `data-k="lire" data-t="${e(it.kab)}"`)}${b('🎙', `data-k="pron" data-t="${e(it.kab)}"`)}</div><div class="kc-sortie"></div></div>`).join('')}`;
    }
    function sons() {
      zone.innerHTML = `<div class="kc-ligne">${b('← Leçons', 'data-k="accueil"')}<b>🔤 Guide des sons</b></div>
        ${K().SONS.map((s) => `<div class="kc-item"><div class="kc-ligne"><b class="kc-kab">${e(s.l)}</b><span>${e(s.son)}</span></div><div class="kc-ligne"><span>Exemple : <b>${e(s.ex)}</b> (${e(s.fr)})</span><span style="flex:1"></span>${b('🔊', `data-k="lire" data-t="${e(s.ex)}"`)}${b('🎙', `data-k="pron" data-t="${e(s.ex)}"`)}</div><div class="kc-sortie"></div></div>`).join('')}`;
    }
    // ---------- exercices ----------
    let serie = null;
    function lancerExos(qs, titre) { serie = { qs, n: 0, bons: 0, titre }; question(); }
    function question() {
      const s = serie, q = s.qs[s.n];
      if (!q) {
        zone.innerHTML = `<div class="kc-ligne">${b('← Leçons', 'data-k="accueil"')}<b>${e(s.titre)}</b></div><div class="kc-fin">🎉 ${s.bons}/${s.qs.length} bonnes réponses</div><div class="kc-ligne">${b('🔁 Recommencer', 'data-k="encore"', true)}</div>`;
        return;
      }
      zone.innerHTML = `<div class="kc-ligne">${b('← Leçons', 'data-k="accueil"')}<b>${e(s.titre)}</b><span style="flex:1"></span><span>${s.n + 1}/${s.qs.length} · ✓ ${s.bons}</span></div>
        <div class="kc-question">${e(q.question)}</div>
        ${q.type === 'ecoute' ? `<div class="kc-ligne">${b('🔊 Écouter', `data-k="lire" data-t="${e(q.kab)}"`, true)}</div>` : ''}
        ${q.choix ? `<div class="kc-choix">${q.choix.map((c) => b(e(c), `data-k="choix" data-v="${e(c)}"`)).join('')}</div>` : ''}
        ${q.type === 'ecrire' ? `<div class="kc-ligne"><input class="${C.champ}" id="kcRep" placeholder="Votre réponse (ɛ ɣ ḥ č ǧ ṭ ẓ ṣ ḍ ṛ)" style="flex:1" autocomplete="off">${b('✔', 'data-k="valider"', true)}</div><div class="kc-ligne">${['ɛ', 'ɣ', 'ḥ', 'č', 'ǧ', 'ṭ', 'ẓ', 'ṣ', 'ḍ', 'ṛ'].map((x) => b(x, `data-k="lettre" data-v="${x}"`)).join('')}</div>` : ''}
        ${q.type === 'prononcer' ? `<div class="kc-ligne">${b('🔊 Modèle', `data-k="lire" data-t="${e(q.kab)}"`)}${b('🎙', 'data-k="pronq"', true)}${b('Passer →', 'data-k="suivant"')}</div>` : ''}
        <div class="kc-sortie" id="kcSortie"></div>`;
      if (q.type === 'ecoute') lire(q.kab);
      const rep = zone.querySelector('#kcRep'); if (rep) { rep.focus(); rep.onkeydown = (ev) => { if (ev.key === 'Enter') verifier(rep.value); }; }
    }
    function verifier(v) {
      const s = serie, q = s.qs[s.n], out = zone.querySelector('#kcSortie');
      if (!q || zone.querySelector('[data-k="suivant"][data-fait]')) return;
      const r = q.choix ? { ok: v === q.reponse } : K().corriger(v, q.reponse);
      if (r.ok) s.bons++;
      noter(q.id, r.ok);
      zone.querySelectorAll('[data-k="choix"]').forEach((x) => { x.disabled = true; if (x.dataset.v === q.reponse) x.classList.add('kc-bon'); else if (x.dataset.v === v) x.classList.add('kc-faux'); });
      out.innerHTML = `<div class="kc-res ${r.ok ? 'kc-excellent' : 'kc-a-retravailler'}">${r.ok ? (r.presque ? `👍 Presque parfait : on écrit <b>${e(q.reponse)}</b>` : '✅ Juste !') : `❌ Réponse : <b>${e(q.reponse)}</b> (${e(q.fr)})`}</div><div class="kc-ligne">${b('🔊', `data-k="lire" data-t="${e(q.kab)}"`)}${b('Suivant →', 'data-k="suivant" data-fait="1"', true)}</div>`;
    }

    zone.onclick = async (ev) => {
      const x = ev.target.closest('[data-k],[data-lecon]'); if (!x) return;
      if (x.dataset.lecon) return lecon(x.dataset.lecon);
      const k = x.dataset.k;
      if (k === 'accueil') { serie = null; return accueil(); }
      if (k === 'sons') return sons();
      if (k === 'lire') return lire(x.dataset.t);
      if (k === 'tout') { const l = lecons().find((y) => y.id === x.dataset.l); for (const it of l.items) { await lire(it.kab); } return null; }
      if (k === 'pron') { const it = x.closest('.kc-item'); return prononcer(x, x.dataset.t, it.querySelector('.kc-sortie'), it.dataset.id); }
      if (k === 'exos') { const l = lecons().find((y) => y.id === x.dataset.l); return lancerExos(K().exercices(l, { n: Math.min(12, l.items.length * 2) }), `${l.icone} ${l.titre}`); }
      if (k === 'reviser') {
        const L = lecons(), r = K().aReviser(D.progres, L);
        const qs = r.map((it, n) => { const l = L.find((y) => y.id === it.lecon); return K().exercices(l, { n: 1, items: [it.k], types: [['qcm-kab', 'ecrire', 'qcm-fr', 'ecoute'][n % 4]] })[0]; });
        return lancerExos(qs, '🔁 Révision');
      }
      if (k === 'encore') { serie.n = 0; serie.bons = 0; return question(); }
      if (k === 'choix') return verifier(x.dataset.v);
      if (k === 'valider') return verifier((zone.querySelector('#kcRep') || {}).value || '');
      if (k === 'lettre') { const c = zone.querySelector('#kcRep'); if (c) { c.value += x.dataset.v; c.focus(); } return null; }
      if (k === 'pronq') {
        const q = serie.qs[serie.n]; const r = await prononcer(x, q.kab, zone.querySelector('#kcSortie'), null);
        if (r) { if (r.score >= 75) serie.bons++; noter(q.id, r.score >= 75); zone.querySelector('#kcSortie').insertAdjacentHTML('beforeend', `<div class="kc-ligne">${b('Suivant →', 'data-k="suivant"', true)}</div>`); }
        return null;
      }
      if (k === 'suivant') { serie.n++; return question(); }
      if (k === 'supl') { if (!window.confirm('Supprimer cette leçon créée par l’IA ?')) return null; D.lecons = (D.lecons || []).filter((y) => y.id !== x.dataset.l); await sauver(); return accueil(); }
      if (k === 'ia') {
        const theme = (zone.querySelector('#kcTheme') || {}).value || ''; if (theme.trim().length < 3) return hote.toast('Donnez un thème.');
        x.disabled = true; x.textContent = '⏳';
        try { const l = K().lireLecon(await hote.genererLecon(theme, zone.querySelector('#kcNiv').value), theme); D.lecons = [...(D.lecons || []), l].slice(-50); await sauver(); lecon(l.id); }
        catch (er) { hote.toast((er && er.message) || 'Leçon impossible.'); x.disabled = false; x.textContent = '🤖 Créer'; }
        return null;
      }
      return null;
    };
    Promise.resolve(hote.charger()).then((d) => { if (d && typeof d === 'object') D = { progres: d.progres || { items: {} }, lecons: Array.isArray(d.lecons) ? d.lecons : [] }; }).catch(() => {}).then(accueil);
    return { accueil, lecon, sons };
  }
  window.IvassKabyleCoursUI = { monter };
})();
