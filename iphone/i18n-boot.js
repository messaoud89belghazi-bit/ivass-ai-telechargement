/* 🌐 Charge la traduction AVANT le premier affichage (pas de texte français qui clignote). */
(function () {
  'use strict';
  var I = window.IvassI18n, lang = null;
  try { var st = window.Native && window.Native.read('settings.json'); lang = st && st.lang; } catch (e) { /* premier lancement */ }
  if (!lang) { try { lang = localStorage.getItem('ivass-lang'); } catch (e) { /* stockage indisponible */ } }
  if (!lang) lang = I.detect(navigator.languages || [navigator.language]);
  window.ivassBootLang = lang;
  window.ivassLocale = lang === 'ar' ? 'ar-u-nu-latn' : lang;
  // 🔒 le nom du fichier chargé vient du catalogue (l.code), jamais de la valeur enregistrée telle quelle
  var l = I.info(lang), base = l.full ? l.code : 'en';
  if (base !== 'fr' && base !== 'en') document.write('<script src="i18n/en.js"><\/script>'); // textes récents : anglais plutôt que français
  if (base !== 'fr' && /^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(base)) document.write('<script src="i18n/' + base + '.js"><\/script>');
  if (l.rtl) { document.documentElement.dir = 'rtl'; document.documentElement.lang = lang; }
})();
