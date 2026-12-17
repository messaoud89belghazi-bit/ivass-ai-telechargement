## Ivass AI — PC {PC} · Android {MOB}

Ivass AI : votre assistant d'intelligence artificielle, sur PC, Android et iPhone

Développé par **Messaoud BELGHAZI**.

### ⬇ Télécharger
| Appareil | Fichier |
|---|---|
| 💻 **PC Windows 10 / 11** (64 bits) | **Ivass-AI-Setup-{PC}.exe** ci-dessous |
| 🤖 **Android 7 ou plus récent** | **Ivass-AI-Mobile.apk** ci-dessous |
| 📱 **iPhone** (iOS 16.4+) | ouvrez https://messaoud89belghazi-bit.github.io/ivass-ai-telechargement/iphone/ dans **Safari**, puis Partager → « Sur l'écran d'accueil » |

Page de téléchargement avec toutes les explications : https://messaoud89belghazi-bit.github.io/ivass-ai-telechargement/

### 🧹 PC plus léger après Ivass (3.80)
Audit « mon PC est lent depuis Ivass » : Ivass ne se lance pas avec Windows, n'installe aucun service et ne laisse rien tourner après sa fermeture (mesure : environ 1 % d'un cœur au repos). Mais ComfyUI, lancé ou utilisé par Ivass, gardait ses modèles en mémoire après la fermeture.
- Quand vous fermez Ivass, la mémoire de la carte graphique gardée par ComfyUI est libérée, seulement si aucun calcul ne tourne. Aucun programme n'est arrêté. Réglage : Studio › 🖥 Carte graphique · ComfyUI.
- Avant de télécharger un modèle d'IA (Ollama), Ivass vérifie qu'il reste au moins 10 Go sur le disque, pour ne pas remplir le disque du PC.
- Rapport complet : AUDIT-PERFORMANCE-2026-12-17.md.

### 🤖 Agent GPU accessible depuis la Musique (3.79.1)
- Quand ComfyUI bloque une musique ou un bruitage, un bouton « 🤖 Ouvrir l’Agent GPU (vérifier et réparer) » apparaît sous le message : il ouvre Studio › 🖥 Carte graphique · ComfyUI et lance le diagnostic tout seul.

### 🎞 Films qui s'enchaînent sans rupture (3.79)
Avant, chaque plan d'un film repartait d'une nouvelle image : le personnage « sautait » d'une action à l'autre, et une demande de suite (« montre-la courir ») recommençait une vidéo à zéro.
- **Scénario continu** : chaque plan commence exactement là où le précédent s'arrête. Ivass écrit lui-même les gestes de transition. Exemple : elle tourne la tête vers le village, voit les camions, serre le sac, se retourne, puis court.
- **Plans raccordés** : quand l'action continue au même endroit, le plan suivant part de la **dernière image** du plan précédent (même pose, même lumière, même décor). Le fondu est très court sur un raccord et normal sur un changement de lieu.
- **➡ Continuer ce film** (Vidéo IA et Créer mon projet) : écrivez ce qui se passe ensuite. La suite repart de la dernière image du film, avec la même histoire, les mêmes personnages et le même rendu, puis s'ajoute à la fin du film.
- **Téléphone** : case « ➡ Continuer mon dernier film » dans Vidéo.

### 🛡 Grande tournée de contrôle (3.78)
Ivass AI a été vérifié de A à Z : les 28 menus du PC et les 14 panneaux du téléphone ont été ouverts un par un (aucune erreur), avec un contrôle des certificats, des dépendances et de la sécurité. Ce qui a été corrigé :
- **Profils (contrôle des utilisateurs)** : une commande qui n'est classée nulle part est maintenant **refusée par défaut** (réservée aux administrateurs). Un profil limité ne peut plus envoyer une sauvegarde de vos clés vers un autre serveur, restaurer une sauvegarde, changer le compte IVASS, couper la biométrie ni lancer une installation depuis l'écran verrouillé.
- **Contrôle protégé** : une copie du contrôle est gardée avec vos clés. Si son fichier est supprimé ou abîmé, Ivass reste verrouillé au lieu de s'ouvrir avec tous les droits.
- **Restaurer une sauvegarde** : réservé aux administrateurs (cela remplace aussi les profils).
- **Hub et Sonothèque** : une page ou un fichier piégé ne peut plus geler Ivass ni saturer la mémoire (lectures plafonnées). Les téléchargements de sons ne peuvent plus être redirigés vers votre réseau local.
- **E-mails** : un message piégé ne gèle plus Ivass et ne bloque plus la relève. Sur le port 143, le chiffrement est désormais obligatoire.
- **Téléphone** : les nombres venus du PC sont vérifiés avant affichage. Les mises à jour Android vérifient chaque redirection. Le nom d'un modèle est validé avant tout fichier (Android et iPhone).
- **Serveur de synchronisation** : taille des envois plafonnée dans tous les cas. Il n'est jamais mis en ligne si ses tests échouent.
- **Dépendances** : semver corrigé.
- **Certificats** : serveurs de synchronisation et de contributions valides (Let's Encrypt, renouvelés automatiquement). Signature Android conforme, valable jusqu'en 2126.

### 🗂 Homogénéité : « Mes travaux », menu réorganisé, composants communs (3.77.0)
- **Nouveau menu « 🗂 Mes travaux »** : tout ce qu'Ivass AI fabrique pour vous, au même endroit.
  - Ce qui est suivi : films, projets orchestrés, vidéos IA et films LTX, musiques, créations audio, voix et livres audio, recherches autonomes, Centre IA (hub, Arena, équipes d'agents), compilations, demandes du téléphone.
  - En cours d'abord, puis les derniers terminés, avec les mêmes états partout : En attente, En cours, Arrêté, Terminé, Terminé en partie, Erreur.
  - Mêmes boutons : **⏸ Arrêter**, **▶ Reprendre** (films et projets), **📂 Dossier**, **↗ Ouvrir** le menu concerné.
  - Filtres par type, état et texte ; suivi en direct ; **pastille** dans le menu avec le nombre de travaux en cours ; historique des 60 derniers, que l'on peut vider (les fichiers ne sont pas touchés).
- **Menu réorganisé en 5 groupes clairs** : Travailler, Créer, Connaissances, Développer, Protéger. Emails et Compagnon sont dans « Travailler », le Centre kabyle dans « Créer », le Hub dans « Connaissances », les connecteurs dans « Développer ».
- **Composants communs** : pastille d'état, barre de progression, message « rien ici », en-tête de menu et ligne de travail identiques. « Créer mon projet » et les projets orchestrés les utilisent déjà ; les autres menus suivront.
- **Corrigé (important)** : depuis la 3.73, deux commandes portaient le même nom (« arrêter » du Hub de connaissances et du Centre IA). Le PC s'arrêtait alors en cours de démarrage, et plusieurs fonctions ne répondaient plus : sauvegardes, santé des clés, assistant d'installation, une partie du Centre IA.
  - Tout se charge de nouveau.
  - Un contrôle automatique empêche désormais les commandes, noms et identifiants en double.
- **Corrigé** : le Centre musique et le Studio partageaient des champs du même nom, de même que le Hub et le Centre IA. Un bouton pouvait lire les réglages de l'autre menu ; chacun a maintenant les siens.
- **Sur téléphone** : tiroir › **🗂 Mes travaux** montre les travaux du PC relié et les demandes envoyées depuis ce téléphone, au même format que sur le PC.

### 🧠 Orchestrateur central : « Créer mon projet » pour tous les livrables (3.76.0)
- **Le cerveau d'Ivass AI** : dans **🚀 Créer mon projet**, une seule phrase et un seul bouton. Ivass **comprend** la demande, la **découpe en tâches**, **choisit le meilleur moteur** pour chacune, **lance** les tâches dans l'ordre, **vérifie** chaque résultat, **corrige tout seul**, **assemble** le dossier et **livre** le projet final.
- **Plusieurs livrables d'une phrase** : film, clip, dessin animé, musique ou chanson, images et affiches (jusqu'à 12), documents **Word** et **PDF**, **présentations PowerPoint**, **tableurs Excel**, **pages web**, textes. Exemple : « un dessin animé kabyle avec sa musique, 2 affiches et un dossier de presse en PDF ».
- **Comprendre** : des règles sûres, affinées par l'IA quand elle est disponible ; sa réponse est filtrée (types permis seulement). Bouton **🔎 Analyser** : vous voyez ce qui a été compris et vous décochez ce que vous ne voulez pas.
- **Cohérence** : une **note d'intention commune** (public, ton, couleurs, personnages) est écrite d'abord ; tous les livrables la suivent.
- **Choisir le meilleur moteur** :
  - d'abord **gratuit sur votre PC**, si la carte graphique a assez de mémoire ;
  - puis **gratuit en ligne**, puis les services **avec clé** ;
  - les moteurs bloqués (facturation) sont écartés ;
  - la raison du choix et les moteurs de secours sont affichés.
- **Vérifier et corriger** :
  - textes trop courts, refus de l'IA, présentation sans diapositives, tableur sans tableau, page web avec ressources externes ;
  - fichiers vides ou illisibles (Word, PowerPoint, Excel, PDF, PNG, JPEG).
  - En cas de défaut, l'IA reçoit les raisons et recommence ; si un moteur tombe en panne, le **moteur de secours** prend le relais. Le rapport dit ce qui a été corrigé.
- **Le film** passe par le pipeline vidéo de la 3.68 : scénario, personnages, plans, voix, musique, montage et contrôle qualité. L'exemple « film manga kabyle de 2 heures avec musique et voix kabyles » reste un seul film complet.
- **Livraison** : un dossier par projet dans *Documents › Ivass AI Studio › Mes projets Ivass*, avec tous les fichiers et un **LISEZ-MOI** (rapport). Le projet se reprend où il en était ; **🔁 Refaire les échecs** relance seulement ce qui a raté.
- **Sur téléphone** : Labo › 🚀 Créer mon projet montre ce que le PC va produire pendant que vous écrivez. Une demande à plusieurs livrables part vers le cerveau du PC, et les **projets orchestrés** se suivent (tâches, pourcentage, état de chaque livrable).
- **Sécurité** : permission « Projets » de la 3.75, et chaque création est notée au journal. La protection des mineurs contrôle la demande et chaque texte écrit. Aucune clé n'est enregistrée dans les dossiers des projets.

### 🛡 Sécurité et administration : utilisateurs, journal, Centre Ressources (3.75.0)
- **Nouveau menu « 🛡 Sécurité et administration »**, en 3 onglets.
- **👥 Contrôle des utilisateurs** (à activer d'un clic, désactivé par défaut : rien ne change tant que vous ne l'activez pas) : un **profil** par personne (famille, équipe, élèves) avec son **rôle** (👑 Administrateur, 🎨 Créateur, 🙂 Utilisateur, 👀 Invité), ses **groupes** (ex. « Studio vidéo ») et ses **permissions** (17 : discuter, images, vidéos, musique, kabyle, projets, bibliothèque, académies, emails, téléchargements, code, cloud payant, réglages et clés, téléphones, sauvegardes, suppressions, administration), avec des exceptions par profil (l'interdiction gagne toujours).
- Ivass s'ouvre sur le **choix du profil et un code** (jamais gardé en clair) ; Windows Hello possible pour l'administrateur ; 5 essais puis attente croissante ; **verrouillage automatique** après inactivité (15 min par défaut) ; bouton 🔒 pour changer d'utilisateur ; **code de secours** donné une seule fois. Chaque profil a **ses propres discussions** ; les menus non permis sont masqués et **chaque commande est vérifiée** dans le cœur d'Ivass (bureau et onglet Ivass Navigateur).
- **📜 Journal d'activité** : **connexions** (codes faux compris), **actions**, **téléchargements**, **générations**, avec le profil, le résultat (réussi, erreur, refusé) et la durée ; **jamais le contenu** (ni prompts, ni textes, ni clés). Filtres, recherche, résumé des 24 dernières heures, **export CSV** (Excel), **vérification d'intégrité** (entrées chaînées : une modification se voit), durée de conservation réglable.
- **📊 Centre Ressources en temps réel** : processeur (charge, température), carte graphique (utilisation, température), **VRAM utilisée et disponible**, mémoire vive, disques (SSD), **cache** et **base de données** d'Ivass, avec alertes et conseils (VRAM pleine, disque presque plein, surchauffe) et 🧹 Vider le cache. Mesures de Windows (toutes langues), nvidia-smi, ComfyUI ; températures AMD/Intel précises avec LibreHardwareMonitor ouvert. Une mesure introuvable est dite « non disponible », jamais inventée.
- **Téléphones liés** : l'administrateur choisit ce que l'application mobile peut demander au PC (images, vidéos, musique, projets, hub) ; chaque demande est notée au journal.
- **Sur téléphone** : tiroir › **🛡 Sécurité** : ressources du PC (processeur, carte graphique, VRAM, mémoire, disque, alertes), activité des 24 h du PC (connexions, générations, refus, codes faux), ce que le PC permet au téléphone, et le **journal du téléphone** (ouvertures, demandes au PC, refus), gardé sur le téléphone.
- **À savoir** : ce contrôle protège l'usage d'Ivass sur ce PC ; pour protéger les fichiers eux-mêmes, donnez à chacun son compte Windows.

### 📧 Centre Email : OVHcloud, Gmail, Outlook (3.74.0)
- **Nouveau menu « 📧 Emails »** : ajoutez vos boîtes **OVHcloud** (MX Plan, E-mail Pro), **Gmail** (mot de passe d'application), **Outlook / Hotmail** (connexion Microsoft sécurisée par code) ou tout autre serveur IMAP/SMTP. La connexion est testée avant l'enregistrement ; le mot de passe et le cache des messages sont **chiffrés** sur ce PC.
- **Lecture** : relève (manuelle ou automatique toutes les 15 min), dossiers, recherche, filtres Non lus / Urgents / catégories ; les messages HTML sont affichés **en texte seul** (aucune image espion, aucun script).
- **IA Email** : chaque message reçoit une **urgence**, une **importance** et une **catégorie** (Sécurité et codes, Factures, Administratif, Travail, Rendez-vous, Commandes, Personnel, Réseaux, Newsletters) avec le « pourquoi » ; la liste se trie **par priorité**. **⚠ Détection d'hameçonnage** : faux expéditeurs de marques (paypa1…), liens trompeurs ou vers une adresse IP, demande de mot de passe avec menace, pièces jointes exécutables.
- **🧠 Résumer** et **🎯 Analyse IA** (résumé, actions à faire, échéance) à la demande : le contenu d'un email n'est envoyé à l'IA **que si vous cliquez**.
- **✍ Réponse proposée** : brouillon dans le ton choisi (formel, amical, bref, refus poli, acceptation) et suivant votre consigne ; l'IA n'invente rien et met **[à compléter]** quand une info manque (l'envoi est bloqué tant qu'il en reste). **Rien n'est jamais envoyé sans votre clic et votre confirmation** ; la réponse garde le fil de discussion et une copie va dans « Envoyés ».
- **📂 Classement** : vers vos dossiers ou un dossier « Ivass/<Catégorie> » créé au besoin.
- **Sur téléphone** : tiroir › **📧 Emails** : collez un email pour l'analyser (urgence, catégorie, hameçonnage), le résumer et obtenir une réponse proposée, puis copiez-la ou ouvrez votre application mail ; les compteurs du PC (non lus, urgents, suspects) s'affichent.
- **À savoir** : Outlook demande une fois l'identifiant d'application Microsoft (⚙ dans le Centre Email) ; Gmail demande la validation en 2 étapes et un mot de passe d'application (comptes Google Workspace non pris en charge) ; les pièces jointes sont listées mais pas ouvertes ; la relève fonctionne quand Ivass est ouvert.

### 📚 Hub de connaissances (3.73.0)
- **Nouveau menu « 📚 Hub de connaissances »** : ajoutez des **sites**, des **pages de documentation**, des **PDF** (en ligne ou sur le PC), des **vidéos** (YouTube, Vimeo, Dailymotion : titre, auteur et description ; fichiers vidéo : fiche), des **images**, des **livres** (EPUB, PDF, Word…) et vos **notes**.
- **Classement intelligent** : chaque source est rangée toute seule dans **IA** (LLM, agents, GPU, image IA), **Musique** (composition, mixage, instruments), **Vidéo** (animation, cinéma, vidéo IA), **Kabyle** (langue, culture), **Développement** (code, documentation) ou Autre, avec le degré de confiance et les mots repérés ; vous pouvez la reclasser d'un clic.
- **Utilisé par l'IA** : le contenu de chaque source entre dans la bibliothèque d'apprentissage, donc les réponses s'appuient dessus ; 🔎 recherche dans tout le contenu du hub.
- **Contrôle automatique** : Ivass relit les sources suivies (sites et docs chaque jour, le reste chaque semaine) et signale **✏ contenu modifié** (lignes ajoutées et retirées), **⬆ nouvelle version** (ex. v0.5.7 → v0.6.0), **🗑 page supprimée ou déplacée** (la copie gardée reste consultable) et **⚠ site injoignable** ; journal des changements, alertes, contrôle manuel ou désactivable. Les petites retouches (publicité, compteur) ne déclenchent pas d'alerte.
- **Sûr** : réseau local refusé, robots.txt respecté, ordres cachés aux IA neutralisés, pages anti-robot jamais gardées comme contenu, tailles bornées. Tout reste sur ce PC.
- **Sur téléphone** : Labo › **📚 Hub de connaissances** envoie un lien ou une note au hub du PC (type détecté, catégorie au choix) et affiche le résumé du hub (sources, catégories, alertes).

### 🎓 Centre kabyle pro : Mode Enseignement et prononciation (3.72.0)
- **Nouvelle carte « 🎓 Mode Enseignement »** dans ⵣ Centre kabyle : **9 leçons, 107 mots et phrases** en trois niveaux (débutant : saluer, essentiels, famille, nombres, couleurs ; intermédiaire : corps, maison et nourriture, nature et temps ; avancé : verbes courants).
- **Prononciation notée** : 🔊 écoutez chaque mot avec la voix kabyle, 🎙 répétez-le : Ivass le transcrit avec la dictée kabyle du PC et donne un **score**, les mots justes en vert et ceux à reprendre en rouge, et des **conseils** (emphatiques ṭ ḍ ṣ ẓ, ɣ, ɛ, consonnes doubles…).
- **🔤 Guide des sons** : chaque lettre propre au kabyle, comment la dire, avec un exemple à écouter et à répéter.
- **Exercices** : choix kabyle → français et français → kabyle, écriture (avec les lettres ɛ ɣ ḥ č ǧ ṭ ẓ ṣ ḍ ṛ en boutons ; une lettre spéciale oubliée compte « presque juste » et montre la bonne écriture), écoute, prononciation.
- **Révisions espacées** : chaque mot revient au bon moment (1, 2, 4, 8… jours) ; bilan des mots acquis, jours d'affilée et mots à réviser. La progression reste sur ce PC.
- **🤖 Leçons créées par l'IA** sur le thème de votre choix (au marché, la météo, les métiers…), marquées **« à vérifier »** : l'IA peut se tromper en kabyle.
- **Sur téléphone** : la même carte dans ⵣ Centre kabyle, avec la voix et la dictée kabyles du téléphone ; progression gardée sur l'appareil.
- À savoir : le vocabulaire est celui d'usage courant ; les variantes régionales existent (ajoutez les vôtres au glossaire). La note de prononciation dépend de la dictée kabyle : téléchargez-la (carte 🗣 Voix et dictée) pour l'activer.

### 🎵 Centre musique (3.71.0)
- **Nouveau menu « 🎵 Centre musique »** (groupe Créer) : **8 catégories et 41 styles** — kabyle et amazigh (urar, chanson moderne, achewiq, chanson engagée, chaoui, touareg), Maghreb (chaâbi, raï, andalou, gnawa, malouf), Orient (tarab, khaliji, turc…), pop et urbain, musiques du monde, rock-folk-jazz, film et classique, enfants-pub-événements. Chaque style a son tempo et sa tonalité.
- **Sélecteur de voix** : 13 voix (homme doux, puissant, grave, rauque ; femme douce, puissante, aérienne ; enfant, duo, chœur, rap…) et **vos propres profils de voix** ; **10 ambiances** ; tonalité, tempo, durée (jusqu'à 4 min), instruments ajoutés. Le prompt envoyé à ACE-Step est affiché avant de créer.
- **Paroles** : ✍ écrites par votre IA (sujet, langue dont le kabyle, genre), 🧩 structurées automatiquement ([Verse], [Chorus] : la strophe répétée devient le refrain), 🔍 analysées (langue, sections, syllabes par vers, rimes, durée chantée, conseils).
- **Bibliothèque analysée sur ce PC** (sans IA ni Internet) : 📥 importez vos morceaux (MP3, WAV, FLAC, OGG, M4A…) ou gardez vos créations ; chaque morceau reçoit **tempo (BPM), tonalité, volume perçu (LUFS), crête, humeur et usages suggérés**. Filtres par catégorie, recherche, ♻ « reprendre ce style ».
- **Sur téléphone** : Labo › Musique propose les mêmes catégories, styles, voix et ambiances, l'analyse et la structure des paroles ; tempo et tonalité sont envoyés au PC, et la musique créée est aussi rangée dans le Centre musique du PC.

### 🎞 Film Composer : contrôle qualité et plans refaits tout seuls (3.70.0)
- **Chaque plan est contrôlé dès qu'il est créé** (FFmpeg, sur votre PC) : **écran noir**, **image figée** (le moteur n'a pas animé), **plan trop court ou illisible**, **changement de plan brutal** au milieu, **saut de continuité** avec le plan précédent (début du plan trop différent de la fin du précédent).
- **Défaut grave → plan refait automatiquement** avec une autre graine (2 fois au plus, puis moteur suivant) ; avant que le plan suivant parte de lui. S'il reste défectueux, il est **gardé et signalé** plutôt que perdu.
- **🔍 Rapport qualité** sur chaque projet : plans contrôlés, refaits, signalés (scène, plan, défaut). Boutons **🔁 Refaire ce plan** et **🔁 Refaire les plans signalés** : seuls ces plans sont refaits, puis le film est remonté.
- **💬 Sous-titres** des répliques, calés sur le montage (fondus compris) : fichiers .srt et .vtt à côté du film, affichés dans le lecteur.
- Les projets 3.68-3.69 déjà faits peuvent être contrôlés : « Refaire » ajoute l'étape de contrôle.
- **Sur téléphone** : Labo › 🚀 Créer mon projet montre vos projets du PC (avancement, plans refaits, signalés) avec « 🔁 Refaire les plans signalés ».

### 🧑 Personnages et continuité vidéo (3.69.0)
- **Bibliothèque « 🧑 Mes personnages »** (dans 🚀 Créer mon projet) : nom, rôle, âge, voix, style et **apparence fixe**. Chaque personnage a une **graine fixe** et un **portrait de référence** : 🎨 créé par Ivass (ComfyUI Z-Image gratuit d'abord, sinon votre générateur d'images) ou 📥 importé (votre photo, votre dessin).
- **Vos personnages dans vos projets** : cochez-les avant de créer ; le scénario les garde avec leur nom et leur apparence exacts. Les personnages inventés par un projet s'ajoutent tout seuls à la bibliothèque, réutilisables ensuite.
- **🔗 Continuité des plans** : chaque plan part de la **dernière image du plan précédent** (même décor, mêmes vêtements, même lumière) ; nouvelle image clé tous les 4 plans pour éviter que l'image dérive. Les portraits sont aussi envoyés aux moteurs qui acceptent des images de référence (Comfy Cloud). Un moteur sans « image de départ » fait le plan sans elle.
- Si un portrait ne peut pas être créé, le projet continue avec la description seule (noté au rapport).
- **Sur téléphone** : Labo › 🚀 Créer mon projet affiche vos personnages du PC à cocher.

### 🚀 Créer mon projet : une phrase, Ivass fait tout (3.68.0)
- **Nouveau menu « 🚀 Créer mon projet »** (groupe Créer) : écrivez par exemple « Crée un dessin animé kabyle de 5 minutes sur un petit berger, avec musique ». Ivass détecte le **type** (film, clip, documentaire, pub, histoire, chanson, musique), la **durée** (jusqu'à 6 h), la **langue** (français, kabyle, arabe, anglais, espagnol) et le **style** (dessin animé, manga, réaliste, historique, fantastique, science-fiction).
- **🔎 Analyser** montre avant de lancer : nombre de plans et de scènes, temps de calcul estimé, place disque, moteurs prêts (vidéo, voix, musique, FFmpeg) et ce qui manque.
- Ivass enchaîne tout seul : **scénario → personnages (apparence fixe répétée à chaque plan) → plans vidéo → voix → musique → montage scène par scène → film final → vérification**. Un plan raté est réessayé, puis confié au moteur suivant ; un refus de contenu n'est pas répété.
- **Reprise** : le projet est enregistré après chaque étape. ⏸ Arrêter, éteindre le PC, ▶ Reprendre : rien n'est refait. Le film se regarde directement dans la liste « Mes projets ».
- **Sur téléphone** : Labo › 🚀 Créer mon projet envoie la phrase au PC, qui lance le projet.
- Limites honnêtes : un film long demande beaucoup de calcul (un film de 2 h = 1 440 plans, souvent plus de 24 h de carte graphique) ; la musique dure 10 min au plus ; les images de référence des personnages arrivent à l'étape suivante.

### 🔧 Sonothèque et vidéos de film réparées (3.67.1)
- **Sonothèque** : les boutons « ⬇ Ajouter » ajoutaient 0 son. Cause : Wikimedia Commons refuse en ce moment beaucoup de demandes (« trop de demandes », « recherche trop occupée ») et Ivass ne le disait pas. Maintenant : reprises espacées, **seconde source de sons libres Openverse** (Freesound, Jamendo, ccMixter… licences Creative Commons, licence et auteur notés), et un message clair si aucune source ne répond. Aussi sur téléphone.
- **Vidéo d'un film (« Téléchargement de la vidéo impossible : HTTP 404 »)** : avec ComfyUI, Ivass prend désormais le vrai fichier vidéo (et plus un aperçu ou l'image de départ), essaie les autres fichiers produits si le premier est introuvable, et indique où il a cherché.

### 🗣 Voix et dictée kabyles, aussi sur téléphone (3.67.0)
- **Voix kabyle naturelle** : Ivass lit le kabyle à voix haute (🔊 Écouter, vitesse réglable, 💾 enregistrement WAV), sur votre appareil et **sans Internet** une fois le modèle téléchargé (114 Mo, modèle libre MMS de Meta, usage non commercial).
- **Dictée kabyle** : 🎙 parlez en kabyle, le texte s'écrit (modèle libre entraîné sur Common Voice kabyle, 317 Mo). Environ 1 mot sur 3 à corriger : relisez avant d'envoyer.
- **Rien n'est envoyé** : le son et le texte restent sur l'appareil. Les modèles sont téléchargés une seule fois, **avec votre accord**, et vérifiés (empreinte SHA-256). Suppression en un clic.
- **Téléphone (Android et iPhone)** : nouveau menu **ⵣ Centre kabyle** (traduction, tifinagh, écriture, correction, glossaire, voix et dictée), réponses en kabyle dans la discussion, micro kabyle et réponses lues en kabyle en conversation vocale.

### ⵣ Centre kabyle et amazigh (3.66.0)
- **Nouvelle page ⵣ Centre kabyle** : Taqbaylit dans tout Ivass AI.
- **Discussion en kabyle** : Ivass répond en kabyle dès que vous écrivez en kabyle (ou toujours, au choix), niveau simple, courant ou soutenu.
- **Traduction** kabyle ↔ français, anglais, arabe, espagnol, allemand, italien, tamazight et **tifinagh** (conversion exacte sur votre PC, sans IA).
- **Écrire en kabyle** : article, histoire, conte, roman, dialogue, script vidéo, chanson, poème (asefru), réseaux sociaux, document pro, cours — aussi en tifinagh.
- **Correcteur** d'orthographe usuelle (ɛ ɣ ḥ č ǧ ṭ ẓ…) avec explications ; clavier des lettres kabyles et clavier tifinagh.
- **Créer à partir d'une idée en kabyle** : image et vidéo (Directeur ComfyUI), musique (Studio), chanson kabyle → paroles dans le Studio.
- **Mon glossaire** : vos mots et variantes, imposés à toutes les IA ; lexique de base. Tout reste sur votre PC.
- Voix kabyle : état expliqué honnêtement (dictée et voix naturelles kabyles : prochaine étape, avec téléchargement soumis à votre accord).

### 🌐 Réseau communautaire sans clé API (3.65.0)
- **Nouvelle page 🌐 Réseau communautaire** : ce qui marche sur votre PC **sans aucune clé** (discussion, recherche, images, vidéo, musique, sons, voix, mixage) et activation en un clic des **IA publiques gratuites sans clé** (avec l'avertissement : ce que vous leur écrivez part chez ces services).
- **Bibliothèque de prompts de la communauté** : meilleurs prompts par type (image, vidéo, musique, bruitages, voix, texte), recherche, votes 👍 / 👎, copie, **modèles les mieux notés**.
- **👍 Partager le prompt** sous vos images, musiques et bruitages ; suggestions de la communauté dans les Directeurs ComfyUI et musical.
- **Vie privée** : partage uniquement avec votre accord, révocable ; aucun compte, e-mail ni adresse IP ; clés, e-mails, téléphones, chemins retirés sur votre PC avant l'envoi ; **🗑 effacement complet en un clic** ; rien n'est utilisé pour entraîner une IA. Pas de contenu adulte ni rien visant des mineurs dans la bibliothèque publique.
- Le partage demande la mise à jour du serveur de contributions (deployer-serveur.bat).

### 🛡 Fin des faux refus « mineurs » (3.64.1)
- Le bouclier examinait tout le texte d'un bloc : un mot comme « enfants » au début d'une chanson et « nue » (une montagne nue) à la fin suffisaient à tout bloquer ; des mots ambigus (« kind », « string », « il y a 5 ans ») déclenchaient aussi des refus. Il examine maintenant phrase par phrase : les créations entre adultes passent, la protection des mineurs reste entière (PC et téléphone).

### 🎚 Studio audio, 🔑 clés partout et 🎬 directeur ComfyUI (3.64.0)
- **🎧 Sonothèque réparée** : les sons ne se lisaient pas (le lecteur recevait une adresse bloquée par la sécurité de la page) ; ils passent maintenant par le canal média interne d'Ivass.
- **🎧 Sound Hub** : recherche en français naturel (« pluie intense dans une forêt », « foule dans un stade »…), catégories professionnelles (effets, ambiances, musiques, voix), recherche en ligne de sons libres (Wikimedia Commons, licence notée), ajout en un clic, favoris ⭐.
- **🎚 Table de mixage** (Studio Musique) : importer des morceaux, 🎙 enregistrer sa voix, pistes avec volume, panoramique, muet/solo, égaliseur, compresseur, réverbération, écho, porte de bruit, 🧹 nettoyage de la voix et réduction du bruit, mixage automatique, cibles Spotify / YouTube / TikTok / cinéma / podcast, export WAV.
- **🔍 Analyse musicale** : durée, tempo (BPM), tonalité, énergie, niveau sonore de chaque piste.
- **🔑 Menu des clés sur tous les écrans** (bouton en bas à droite) : tester, remplacer, supprimer, renommer, utiliser en premier, déconnecter / reconnecter, et supprimer d'un coup les clés refusées ou expirées — pour les IA de discussion et les services de création.
- **🎬 Directeur ComfyUI** : votre idée en français devient des plans avec prompts positifs, négatifs et réglages adaptés au modèle (LTX-2.3, Wan 2.2, Z-Image, FLUX, SDXL), mouvements de caméra, transitions et personnages identiques d'un plan à l'autre ; ✨ affinage par votre IA.
- **🎼 Directeur musical** : genre, instruments, tempo, tonalité, structure (intro, couplets, refrains, pont), squelette de paroles (dont kabyle), 3 directions artistiques et la cible de diffusion.
- **ⵣ Tifinagh** : conversion kabyle latin ↔ Tifinagh.
- **🧩 Pinokio** : un ComfyUI installé avec Pinokio est maintenant reconnu.

### 🎮 Carte graphique : la vraie mémoire vidéo (3.63.2)
- Windows annonce au plus **4 Go** pour les cartes graphiques (limite ancienne de Windows). Ivass lit maintenant la vraie taille dans le pilote : une Radeon RX 9070 XT affiche bien **16 Go**, et les créations locales (images, vidéo, musique) sont proposées en conséquence.

### 🔧 Validation de publication réparée (3.63.1)
- **Tests PC** : l'essai de montage vidéo réel est ignoré proprement quand FFmpeg n'est pas installé sur la machine de compilation (il bloquait toute la suite sous Windows).
- **Dépendances** : la bibliothèque de lecture ZIP utilisée par l'export Excel passe en version corrigée (faille « zip-slip » de gravité élevée supprimée).
- **Serveur de synchronisation** : un déploiement demandé sans les accès Cloudflare est désormais signalé en échec au lieu de passer en silence ; outil de déploiement figé sur une version précise.

### 📱 Téléphone et 🛡 audit complet (3.63.0 · Android 1.10.54)

**Sur le téléphone, les nouveautés de la 3.62 :**
- 🌍 **Encyclopédies libres** (Bibliothèque › 🌍) : savoir de base et « Approfondir » un sujet, jusqu'à 100 000 fiches selon la puissance du téléphone. Les fiches restent sur le téléphone, hors synchronisation, et servent à répondre même sans IA.
- 🚦 **Refus des IA** (Bibliothèque › 🚦) : un refus est noté ; Ivass essaie une autre de vos IA, puis répond avec ses propres connaissances.
- 🖼 **Séries d'images** (Labo › Image) : 4 à 200 images d'un seul prompt, cadrages et lumières variés, bouton Arrêter.
- 🎼 **12 styles de musique** prêts (kabyle festif, chanson kabyle, achewiq, chaâbi, raï, andalou, oriental, tarab, danse orientale, khaliji, gnawa, blues du désert).
- 🎧 **Sonothèque libre** (Labo › Musique & voix) : musique kabyle et orientale, instruments, effets, ambiances ; écouter et enregistrer, licence et auteur indiqués.
- 📱 **Profil du téléphone** : téléchargements et plafonds adaptés à sa mémoire et à sa connexion.

**Corrections issues de l'audit complet :**
- 🛡 Protection des mineurs renforcée (PC et téléphone) : plusieurs langues, fautes volontaires, lettres séparées, âges écrits en lettres. Elle couvre aussi les images du téléphone et les séries.
- 🚦 Quand une demande est interdite, Ivass respecte le refus de l'IA et ne la renvoie ni à une autre IA ni à ses encyclopédies. Un blocage par le filtre d'un fournisseur ne déclenche plus de bascule.
- 🔑 Import d'une configuration de fournisseurs : si l'adresse d'un fournisseur change, vos clés ne la suivent pas (alerte affichée).
- 🔒 Réglages sensibles (licence, dossier de travail, ComfyUI, restrictions) protégés ; journal des refus sans secrets ; modèles « pickle » acceptés seulement depuis le dépôt officiel Comfy-Org.
- ⚡ Sauvegarde du jour plus rapide (l'application ne gèle plus) ; tout ce qui tourne s'arrête quand vous quittez Ivass ; une seule fenêtre d'erreur par minute.
- 📱 Android : la taille de police du téléphone est respectée ; l'application se relance si son moteur de page plante ; plus de fichier tronqué après un téléchargement coupé ; boutons mieux nommés pour les lecteurs d'écran.
- ☁ Serveur de synchronisation : recherches plus économes (à redéployer).

### 🎨 Nouveau : Ivass s'installe, s'adapte à votre PC et crée sans dépendre des autres IA (3.62.0)

- **Installation créative automatique** : au premier lancement, Ivass analyse votre PC et propose les meilleurs outils de création pour lui :
  - FFmpeg et ComfyUI Desktop ;
  - images Z-Image Turbo ;
  - vidéo avec le son LTX-2.3 et agrandissement RelayVSR ×2, ou Wan 2.2 5B pour les cartes de 8 à 12 Go ;
  - musique ACE-Step 1.5, bruitages Stable Audio 3 et sonothèque.

  Vous cochez ce que vous acceptez. Ivass installe alors tout, télécharge les modèles depuis les workflows officiels de ComfyUI (adresses vérifiées, place disque contrôlée, reprise en cas de coupure) et se règle pour les utiliser en premier. Rien n'est installé sans votre accord. L'installation se retrouve à tout moment dans Studios › Moteurs de ce PC.
- **Profil matériel** : Ivass détecte le processeur, la mémoire, la carte graphique (vraie mémoire vue par ComfyUI), les disques et l'écran. Il règle tout seul :
  - le nombre de téléchargements simultanés ;
  - les moteurs d'images, de vidéo et de musique ;
  - l'interface, allégée sans animations sur un petit PC.
- **Encyclopédies libres** :
  - **« Approfondir » corrigé** : Wikipédia rend souvent les résumés en plusieurs fois, et Ivass s'arrêtait après une vingtaine d'articles. Il suit maintenant toute la suite.
  - **Jusqu'à 100 000 articles** par sujet. Au-delà du plafond de 10 000 de Wikipédia, Ivass relance la recherche dans d'autres ordres, sans doublon.
  - **Savoir de base jusqu'à 100 000 fiches**, réparties entre les domaines choisis.
  - **Beaucoup plus rapide** : les articles arrivent par 500 et les résumés par 20, plusieurs téléchargements à la fois selon votre PC, avec un bouton Arrêter qui garde ce qui est appris.
- **Séries d'images** : un seul prompt détaillé donne 20, 50, 100, 200, 500 ou 1 000 images, en un clic. Chaque image a sa propre graine, donc jamais deux fois la même. Une option fait varier les cadrages et les lumières. Le tout passe par les campagnes, avec pause et reprise.
- **🎧 Sonothèque** : des sons et musiques libres (Wikimedia Commons) gardés sur votre PC, avec la licence et l'auteur notés pour chaque son. Collections : musique kabyle et amazighe, orientale et arabe, chaâbi, raï, andalou, gnawa, instruments (mandole, bendir, derbouka, ghaïta, oud, qanun…), effets sonores, ambiances, voix et chants. On peut chercher dans les sons déjà sur le PC.
- **Styles musicaux du Maghreb et d'Orient** prêts pour ACE-Step : kabyle festif, chanson kabyle, achewiq, chaâbi, raï, andalou, oriental, tarab, danse orientale, khaliji, gnawa et blues du désert.
- **🚦 Restrictions et refus** (Console fondateur, édition Développeur) :
  - chaque règle d'Ivass a son interrupteur activer/désactiver ;
  - deux règles sont verrouillées : la protection des mineurs, et les règles des IA externes, appliquées sur leurs serveurs ;
  - un journal des refus note qui a refusé, quand, quoi et avec quel message ;
  - quand une IA refuse, Ivass essaie une autre IA, puis répond lui-même avec sa bibliothèque et les encyclopédies libres, en citant les sources.

### 🛠 Édition Développeur : accès complet pour le fondateur (3.61.0)

- **Plus d'écran des conditions d'utilisation** dans Ivass AI Développeur, ni de confirmation des conditions de REA. L'édition publique les garde.
- **Toutes les fonctions débloquées** dans l'édition Développeur, sans compte ni abonnement.
- **Filtre de génération** : la règle de l'édition publique sur le contenu adulte ne s'applique plus au fondateur. La protection des mineurs reste active dans toutes les éditions.
- Les règles propres à chaque IA (OpenAI, Google, Anthropic, Alibaba…) restent les leurs : Ivass transmet les demandes telles quelles et affiche leurs refus.

### 🎬 Nouveau : Ivass a appris la méthode testée sur votre PC (3.60.0)

- **Choisie en premier, sur PC comme sur téléphone** : pour une vidéo en 1080p, Ivass fait l'image clé avec Z-Image, la vidéo en 720p avec LTX-2.3 (avec le son), l'agrandissement RelayVSR ×2, puis la conversion en 1080p. Jamais de 1080p native (elle sature la carte graphique).
- **Vidéos de 30 s et de 1 min, plan par plan** : 6 ou 12 plans de 5 secondes. L'IA écrit le découpage : des personnages décrits une fois et répétés à l'identique, une action et un mouvement de caméra par plan, le son de chaque scène. La même graine est utilisée pour toutes les images clés, pour que les personnages restent les mêmes.
- **Musique du film** composée par ACE-Step à la bonne durée, puis montage : fondus de 0,5 s, son d'ambiance à 45 %, musique à 85 %.
- **Suivi pas à pas** : plan en cours, étape (image clé, animation, agrandissement) et temps restant estimé (environ 3 min par plan, donc environ 20 min pour 30 s et 40 min pour 1 min).
- **Savoir intégré** : 4 fiches « Méthode » ajoutées à la bibliothèque d'Ivass (méthode 1080p, film par plans, écriture des prompts LTX, pannes connues de ComfyUI). L'assistant s'en sert pour répondre et écrire les découpages.
- **Téléphone** : Labo › Vidéo longue (30 s, 1 min) utilise cette méthode quand le PC a LTX-2.3.
- **Serveur de synchronisation redéployé** avec la correction de l'erreur « HTTP 507 » de la 3.59.

### 🎛 Nouveau : Ivass AI branché en permanence sur ComfyUI Desktop (3.59.0)
- **Vos modèles ComfyUI utilisés automatiquement** dès que Comfy Desktop est ouvert, rien à régler :
  - **Vidéo avec le son — LTX-2.3** : nouveau moteur choisi en premier dans Vidéo IA et depuis le téléphone ;
  - **Images — Z-Image Turbo** : la carte graphique passe avant les services en ligne ;
  - **Agrandissement — RelayVSR ×2** ;
  - **Musique et chansons — ACE-Step 1.5** et **bruitages — Stable Audio 3**.
- **Qualité 1080p, avec la méthode testée sur votre PC** : image clé Z-Image 1280×720, animation LTX-2.3 en 720p avec le son, agrandissement ×2, puis 1080p. Le 1080p natif, qui dépasse les 16 Go de la carte, est évité. Vidéos de 30 s et 1 min par plans de 5 s enchaînés.
- **Workflows officiels de ComfyUI** : Ivass les prépare lui-même au format API, avec l’interface de ComfyUI dans une fenêtre cachée, puis garde le résultat en mémoire. Seuls les workflows connus sont préparés.
- **🎛 Studios, la nouvelle page d’accueil du Studio** :
  - « Moteurs de ce PC » : ComfyUI, carte graphique et mémoire libre, file d’attente, modèles prêts ou manquants, temps estimés ;
  - les 8 studios (Vidéo, Image, Retouche, Musique, Voix, Montage, Fusion, 3D) et la recherche dans tous les outils.
- **🎵 Nouveau Studio Musique & Bruitages** :
  - 8 styles prêts, paroles en français, anglais ou arabe, durée, BPM et tonalité ;
  - 6 ambiances prêtes ;
  - suivi en %, écoute directe, fichiers rangés dans Documents › Ivass AI Studio.
- **Avant chaque création** : vérification du texte, temps estimé, alerte si un modèle manque.
- **ComfyUI bloqué après un manque de mémoire** : Ivass le repère au bout de 3 minutes et vous dit comment redémarrer Comfy Desktop, au lieu d’attendre sans fin.
- **📱 Téléphone** : musique et bruitages créés par votre PC depuis le Labo. Les vidéos passent par LTX-2.3, avec le son.
- **Correctif de la synchronisation (erreur HTTP 507, « espace plein »)** :
  - le téléphone et le PC gardent les éléments les plus récents dans la limite de place du serveur et y libèrent la place des plus anciens, qui restent sur vos appareils ;
  - un espace plein ne bloque plus la synchronisation ;
  - le serveur recalcule sa place et garde une réserve pour les créations envoyées au téléphone ; cette partie n’agit qu’après le redéploiement du serveur.

### 📱🎨 Nouveau : la version mobile a son Labo créatif (3.58.0)
- **🎨 Labo créatif sur le téléphone** (☰ → 🎨 Labo créatif, ou Découvrez) : 6 ateliers avec leur table des matières (image, vidéo, musique & voix, retouche, histoires, mes créations) et une recherche dans tous les outils.
- **Vidéos créées par votre PC depuis le téléphone** : clip de 5 à 15 s, ou vidéo longue de 30 s ou 1 min (clips enchaînés puis assemblés). Le PC utilise d’abord ComfyUI et votre carte graphique (gratuit), ou le moteur que vous choisissez. Pour un service payant, le téléphone vous demande votre accord.
- **Suivi en direct sur le téléphone** : file d’attente, avancée en %, annulation. La vidéo finie arrive dans « Mes créations », à ouvrir ou partager. Tout passe chiffré par votre code de synchronisation et s’efface du serveur dès la réception. Au-delà de 30 Mo, le fichier reste sur le PC.
- **Images** : créées directement sur le téléphone (OpenAI ou Gemini avec vos clés, ou Pollinations gratuit), ou calculées par le PC.
- **Recettes créatives** : prompt cinéma, découpage en plans, publicité de 30 s, paroles, prompt musical, voix off, logo, affiche, personnage, univers. Votre IA les prépare dans une discussion.
- Sur le PC : rien à régler. Laissez Ivass AI ouvert avec « Répondre au téléphone » activé (⚙ → 📱 Téléphone).

### ☁ Nouveau : Comfy Cloud dans Vidéo IA (3.57.0)
- **Nouveau moteur « Comfy Cloud »** : vos workflows ComfyUI calculés sur les serveurs de Comfy, avec votre clé (COMFY_API_KEY). C’est utile pour les modèles trop lourds pour votre carte graphique.
- **Workflow intégré « MiniMax H3 »** : vidéo de 5 à 15 s avec le son, à partir de 2 images de référence (personnage, créature, décor). Le ⚡ mode rapide passe à 4 étapes.
- **Vos propres workflows** : importez un fichier `.json` (Workflow › Export (API) dans ComfyUI) ou `.py`, ou collez directement le script Python du SDK `comfy-sdk`. Ivass repère tout seul le texte, les images de référence, la durée, la graine et le mode rapide.
- **Suivi et sécurité** : position dans la file, avancée en %, « ■ Arrêter » annule aussi sur Comfy Cloud, messages clairs (clé refusée, crédits insuffisants, service saturé). La clé est vérifiée sans rien dépenser, puis chiffrée sur ce PC. Ivass demande votre accord avant de consommer des crédits.
- Correctif : erreur d’affichage du panneau « Sauvegarde automatique ».

### 🤖 Nouveau : Agent GPU et bibliothèque de votre carte graphique (3.56.0)
- **Création vidéo ComfyUI qui ne reste plus bloquée** : Ivass suit vraiment le calcul (position dans la file, chargement des modèles, étape 5/20 avec le temps restant, décodage). Il repère les pannes : tâche perdue, ComfyUI arrêté (souvent par manque de mémoire), aucune avancée depuis 20 min. Il les explique au lieu d’attendre une heure.
- **« ■ Arrêter » arrête aussi ComfyUI** : la tâche est retirée de sa file et le calcul interrompu. Avant, les tâches arrêtées restaient dans ComfyUI et bloquaient les suivantes.
- **Réglages adaptés à votre carte** : sous 20 Go de mémoire vidéo, le modèle Wan est chargé en fp8 (deux fois moins de mémoire, bien plus rapide) avec 20 étapes.
- **🤖 Agent GPU** (Studio › 🖥 Carte graphique · ComfyUI › « Vérifier et réparer ») : il vérifie ComfyUI, la carte utilisée, la mémoire libre, la file d’attente, les modèles vidéo et image, FFmpeg, la mémoire vive et la place sur le disque. Chaque problème a son bouton de réparation : vider la file, libérer la mémoire, lancer ComfyUI, installer Wan 2.2 ou FFmpeg. Toujours avec votre accord.
- **📚 Bibliothèque de ma carte graphique** : les modèles installés dans ComfyUI, rangés par type, avec leur taille et ce qu’ils demandent à votre carte (🟢 🟠 🔴), et les modèles conseillés pour sa mémoire.

### 🎬 FFmpeg en un clic (3.55.1)
- Plus besoin de passer par 🛠 Outils : quand une vidéo longue ou un film a besoin de FFmpeg, Vidéo IA propose de l’installer sur place (gratuit, environ 1 minute, avec l’installateur officiel de Windows), puis continue la création.
- FFmpeg est retrouvé tout de suite après l’installation, sans redémarrer Ivass AI.

### 🧪 Nouveau : le Studio devient un Labo de création (3.55.0)
- **Vidéo bloquée corrigée** : avec le moteur « LTX-Video sur votre GPU Scaleway » sans serveur GPU choisi, la création attendait sans fin. Elle s’arrête maintenant tout de suite avec un message clair. Par défaut, Vidéo IA choisit la carte graphique de votre PC (ComfyUI), puis un service prêt. Le GPU loué n’est utilisé que si vous le choisissez.
- **Vidéos longues : 15 s, 20 s, 30 s, 45 s et 1 min.** Ivass enchaîne plusieurs clips : chacun repart de la dernière image du précédent (mêmes personnages, même lieu), puis tout est assemblé.
- **🧪 Labo** : nouvel onglet d’accueil du Studio avec 7 ateliers (Image, Fusion, Retouche, Vidéo, Son & Musique, Montage, 3D), 55 outils classés en chapitres, une recherche et des recettes complètes (court-métrage de 1 min, Reel vertical, affiche HD, podcast illustré).
- **📚 Sommaire** dans chaque atelier : sa table des matières détaillée. Un clic ouvre l’outil, déplie sa section et le met en évidence.

### 🧩 Correctif : ComfyUI installé mais introuvable (3.54.3)
- Ivass repère maintenant ComfyUI **pendant qu’il tourne**, même sur un port inhabituel : il regarde les processus ComfyUI ouverts et leur vraie adresse.
- Recherche bien plus large de l’installation : tous les disques, dossiers imbriqués (ex. ComfyUI_windows_portable_nvidia\ComfyUI_windows_portable), installation manuelle (main.py + venv), application Desktop et son dossier de modèles.
- Nouveaux boutons **« 📁 Indiquer où est ComfyUI »** et **« 📂 Choisir son dossier »** : Ivass retient l’emplacement et lance ComfyUI ensuite tout seul.
- Le champ d’adresse accepte aussi « 127.0.0.1:8188 » ou l’adresse affichée par ComfyUI. Le détail « Ce qu’Ivass a vérifié » aide à comprendre ce qui bloque.

### 🧩 ComfyUI : reconnexion et images avec votre carte graphique (3.54.2)
- **Reconnexion automatique** : Ivass trouve ComfyUI aussi bien dans l’application ComfyUI Desktop (port 8000) que dans la version portable (port 8188), ou sur un autre PC du réseau local. Avant, seul le port 8188 était vérifié.
- **Studio › 🖥 Carte graphique · ComfyUI** : état de la connexion, carte graphique utilisée, modèles installés, boutons « ▶ Lancer ComfyUI », « 🔄 Rechercher », « ⬇ Installer ComfyUI » et champ d’adresse.
- **Nouveau générateur d’images « ComfyUI sur ce PC »** : gratuit, rien ne quitte votre PC. Ivass choisit le meilleur modèle installé (FLUX, SDXL, SD 1.5) et les réglages adaptés.
- Message clair si la mémoire de la carte graphique ne suffit pas.

### 🎨 Correctif : images quand Gemini refuse (3.54.1)

- Ivass n'affiche plus le message technique « REPLI::{…} » quand un générateur d'images refuse. Vous voyez une phrase claire avec les générateurs que vous pouvez utiliser à la place.
- **Gemini / Imagen** ne crée pas d'images avec l'offre gratuite de Google. Quand Gemini refuse, Ivass propose de passer à un autre générateur prêt : **Pollinations.ai** (gratuit, sans clé), Hugging Face ou OpenAI. Il essaie ces générateurs l'un après l'autre jusqu'à ce qu'un réussisse.
- Votre accord pour un service est **retenu** : la question n'est posée qu'une fois.
- Gemini est marqué 🟠 « images payantes chez ce service » et n'est plus choisi par défaut pendant 7 jours. Si vous activez la facturation chez Google, il redevient normal dès qu'une image réussit.

### 👤 Nouveau : comptes IVASS, serveur ivass.fr, sauvegarde automatique, variables d'environnement (3.54.0)

- **Compte IVASS** (bouton 👤) :
  - inscription avec validation de l'adresse e-mail par un code ;
  - connexion et déconnexion, mot de passe oublié, changement de mot de passe ;
  - **double authentification** avec Google Authenticator, Microsoft Authenticator, Aegis… ;
  - liste des appareils connectés ;
  - suppression du compte et de toutes ses données (RGPD).
- **Espace personnel** : vos sauvegardes complètes y sont chiffrées sur votre PC avant l'envoi, donc le serveur ne peut pas les lire. Les 5 dernières versions sont gardées et vous pouvez restaurer depuis n'importe quel PC.
- **Compte obligatoire** : c'est le serveur qui le décide. Si le serveur est injoignable, personne n'est bloqué. Une fois connecté, l'accès hors ligne est gardé 30 jours.
- **Serveur IVASS** (édition Développeur, Console fondateur › 🌐 Serveur IVASS) :
  - démarrage sur ce PC ou pour le réseau local, en un clic ;
  - statistiques, comptes (suspendre ou réactiver) et journal des événements ;
  - création d'un **paquet prêt à installer** sur un VPS, un NAS ou un serveur personnel : Docker, plus Caddy pour le HTTPS automatique sur ivass.fr, api, studio, developer et www ;
  - mode d'emploi pour louer un VPS et régler le DNS du domaine.
- **Sauvegarde automatique planifiée**, chaque jour ou chaque semaine, chiffrée avant l'envoi, avec le nombre de versions gardées au choix. Destinations :
  - dossier : disque, SSD, HDD, clé USB, NAS, ou dossier Google Drive, Dropbox ou OneDrive ;
  - **NextCloud / WebDAV** ;
  - **serveur SFTP** ;
  - votre compte IVASS.
- **Restauration sélective** : vous choisissez ce qui revient (discussions, bibliothèque, réglages, clés…) ou vous restaurez tout. Les fichiers portent maintenant l'extension **.ivassbackup** ; les anciens fichiers .ivass restent lisibles.
- **Fournisseurs IA** :
  - export et import de la **configuration** sans les clés, avec un import sélectif ;
  - **audit** par fournisseur : appels, tokens, première et dernière utilisation ;
  - **détection des fuites** : Ivass vous prévient si une de vos clés est écrite en clair dans une discussion, et vous conseille de la remplacer.
- **Système › Variables d'environnement** (Paramètres › Réglages) :
  - Ivass trouve tout seul les fichiers .env, .env.local, .env.production et .env.development ;
  - vous pouvez voir, créer, modifier et supprimer des variables, avec une copie de sécurité avant chaque modification ;
  - les secrets sont masqués ;
  - export et import chiffrés.
- **Interface** : un bouton ⬆ « retour en haut » apparaît dans les longues pages, et Maj + molette fait défiler les grands tableaux à l'horizontale.

### 💾 Nouveau : sauvegarde complète, restauration et clés API (3.53.0)

- **Sauvegarde complète** (Paramètres › Contribution & mises à jour) : un seul fichier **.ivass** avec toutes vos données (réglages, discussions, bibliothèque, assistants, Cloud Pilot) et vos clés API. Le fichier est chiffré par votre phrase secrète (12 caractères minimum). Vous pouvez le mettre sur une clé USB, le PC, **Google Drive, Dropbox ou OneDrive** : leur dossier est détecté tout seul.
- **Restauration après un formatage** : choisissez le fichier et tapez la phrase. Ivass vérifie le fichier, redémarre, puis remet tout en place. Les clés sont chiffrées à nouveau pour le nouveau Windows.
- **Points de restauration** : un point est créé avant chaque restauration, et vous pouvez en créer un à tout moment. Les 5 derniers sont gardés. Un bouton permet de revenir à un point.
- **Édition Développeur** : la sauvegarde peut inclure aussi les données d'Ivass AI (version publique).
- **Clés API** (Paramètres › Fournisseurs IA) : nouveaux boutons pour exporter et importer vos clés. Ivass vérifie aussi l'état de vos clés : chiffrement, clés illisibles, doublons, rappel si aucune sauvegarde depuis 30 jours. Un bouton nettoie les clés illisibles et les doublons.
- **Fichier .env de la plateforme IVASS** : un bouton le trouve et ouvre son dossier.
- **Correction** : la fenêtre Cloud & GPU défile maintenant jusqu'en bas (avant, le bas était coupé).
- **Signature du code** : les installateurs seront signés dès qu'un certificat sera ajouté aux secrets du dépôt GitHub.

### 🚀 Nouveau : IVASS Cloud Pilot intégré à Ivass AI (3.52.0)

IVASS Cloud Pilot fonctionne maintenant **dans Ivass AI**. Il n'y a plus de programme séparé à installer, que l'antivirus pouvait bloquer ou supprimer.

- **Un seul endroit** : ☁ Cloud & GPU › 🚀 Pilote GPU. La clé Scaleway suffit : le projet et l'organisation sont détectés tout seuls.
- **Crédit en direct** : le crédit restant, le nombre d'heures qu'il couvre, sa date de fin et la dépense du mois.
- **Votre GPU en direct** : la carte, la mémoire vidéo utilisée, le taux d'utilisation, la température, le coût de la session et le temps avant l'arrêt automatique.
- **Allumage automatique** : quand vous lancez une image ou une vidéo, le GPU démarre tout seul. Si Scaleway n'a plus de carte, Ivass réessaie jusqu'à en obtenir une (chasse). Au premier démarrage, il prépare le serveur (programmes et modèles, une seule fois).
- **Arrêt automatique** : le GPU s'éteint après 10 minutes sans création. Tout s'arrête aussi sous le seuil de crédit. Un bouton d'arrêt d'urgence éteint tout.
- **Cartes disponibles** : Ivass surveille le stock et vous prévient quand une carte se libère. Créer un serveur est toujours confirmé, avec le prix.
- **Coûts cachés** : les disques et adresses IP inutilisés sont signalés et peuvent être supprimés.
- **Tickets des plateformes** : la passerelle reste à la même adresse (127.0.0.1:7788). La plateforme IVASS (Docker) continue de fonctionner sans rien changer, car son ticket est repris. Vous pouvez créer un ticket pour IVASS AI Développeur, et un bouton branche la plateforme IVASS.
- **Sécurité** : la clé Scaleway et la clé SSH sont chiffrées sur votre PC, et seule l'empreinte des tickets est gardée. Ivass vérifie l'empreinte du serveur GPU. Tout ce qui coûte de l'argent ou supprime quelque chose est confirmé dans une vraie fenêtre.
- **D'autres fournisseurs plus tard** : Scaleway est branché ; OVHcloud, RunPod, Vast.ai, AWS, Azure et Google Cloud sont prévus.

Si l'ancien programme IVASS Cloud Pilot est encore ouvert, Ivass se met en veille et vous le dit. Fermez l'ancien programme, puis cliquez sur « Démarrer la passerelle d'Ivass ».

### ☁ Correctif : réglé sur IVASS Cloud Pilot 2.1.1 (3.51.3)

Ivass AI a été vérifié avec le code réel d'IVASS Cloud Pilot 2.1.1 (passerelle et programmes du GPU).

- **Images directement sur le GPU** : Cloud Pilot 2.1.1 sait faire des images (SDXL). Ivass AI les lui demande directement, sans passer par une vidéo.
- **Plusieurs images** : Cloud Pilot fait une image par tâche. Ivass AI envoie maintenant une tâche par image, au lieu d'en recevoir une seule.
- **Formats 4:3 et 3:4** : la taille envoyée était refusée par le GPU. Elle est corrigée, et tous les formats d'image sont acceptés.
- **Demandes longues** : une demande d'image de plus de 2 000 caractères était refusée. Elle est raccourcie avant l'envoi.
- **Graine** : une graine négative ou trop grande était refusée. Elle est ramenée dans les limites du GPU.
- **Avancement** : le studio affiche l'étape réelle (chargement du modèle, calcul, encodage, finalisation).

### ☁ Nouveau : centre Cloud & GPU, images sur votre GPU Scaleway (3.51.2)
- **Images sur votre GPU loué** : Ivass AI crée maintenant aussi des **images** avec le GPU Scaleway piloté par IVASS Cloud Pilot.
  - Si votre Cloud Pilot propose les images, elles sont créées directement ;
  - sinon (Cloud Pilot 2.1, vidéos seulement), Ivass tire une image nette d’une très courte vidéo LTX, sur le même GPU (FFmpeg nécessaire).
  - Choisissez « Votre GPU Scaleway (IVASS Cloud Pilot) » dans le Studio, ou cochez « d’abord sur mon GPU » pour les images et vidéos de la discussion.
- **☁ Centre Cloud & GPU** (Paramètres › Fonctionnement, ou tapez /cloud) :
  - **Vue d’ensemble** : la passerelle Cloud Pilot (reliée toute seule), l’état du GPU (allumé, éteint), une image d’essai ;
  - **Tâches** : les créations en cours sur le GPU, avec leur avancement et un bouton **Annuler** (le GPU s’arrête de calculer), et l’historique ;
  - **Serveurs Scaleway** (facultatif, avec votre clé API) : vos serveurs GPU de toutes les zones, la carte, le prix à l’heure, **allumer / éteindre / redémarrer** avec confirmation. Jamais de suppression ;
  - **Budget** : minutes de GPU et coût estimé par jour et par mois, **plafonds** (au-delà, rien n’est envoyé au GPU), **alerte** si un GPU reste allumé, **arrêt automatique** facultatif.
- L’agent connaît l’état de votre GPU (outil « cloud_gpu ») et l’**Analyse du système** signale un Cloud Pilot fermé ou un plafond atteint.
- **Sécurité** : le ticket Cloud Pilot ne va qu’à 127.0.0.1 ; la clé Scaleway reste chiffrée sur ce PC et ne va qu’à api.scaleway.com ; aucune image renvoyée n’est acceptée sans vérification de son contenu (pas de HTML ni de SVG).
- **Aucune dépense surprise** : le GPU loué n’entre jamais dans le repli automatique des images ; il sert seulement si vous le choisissez, si vous l’avez mis en premier, ou s’il est le seul moteur vidéo.

### ☁ Nouveau : IVASS Cloud Pilot, un GPU loué pour vos vidéos (3.51.1)
- Ivass AI se relie à **IVASS Cloud Pilot** : vos vidéos sont calculées par le **GPU Scaleway que vous louez**, sans rien configurer côté GPU.
  - Dans Cloud Pilot, **Passerelle › Créer un ticket**, puis collez le ticket dans **Paramètres › Ajout rapide** : il est reconnu tout seul.
  - **Texte → vidéo** et **image → vidéo** (LTX-Video), avec l’attente du GPU et l’avancement affichés dans la discussion.
  - **Annuler** dans Ivass arrête aussi le calcul chez Cloud Pilot : le GPU ne travaille pas pour rien.
- **Aucune dépense surprise** : le moteur gratuit sur votre PC (ComfyUI) et vos moteurs déjà payés passent avant. Le GPU loué n’est utilisé que si vous le choisissez ou s’il est le seul disponible. Les garde-fous de crédit restent ceux de Cloud Pilot.
- Le ticket reste **sur ce PC** : chiffré comme vos autres clés, jamais synchronisé avec le téléphone, jamais envoyé par un proxy.

### 🛟 Nouveau : plus de fenêtre noire, analyse du système, atelier de compilation (3.51)
- **Fini la fenêtre noire ou la fermeture pendant une discussion lourde** :
  - l’interface qui s’arrête est **relancée toute seule** (vos discussions sont intactes) ;
  - une interface figée propose d’attendre ou de relancer ;
  - si la carte graphique plante, Ivass propose le **mode sans échec** (affichage sans carte graphique) ;
  - la mémoire est surveillée : Ivass allège l’affichage avant la saturation.
- **Navigation beaucoup plus légère** : seuls les 40 derniers messages sont affichés (« Afficher les messages précédents » pour remonter), et une longue réponse n’est plus remise en forme 60 fois par seconde.
  - Mesuré sur une discussion de 400 messages : ouverture **10 fois plus rapide**, **10 fois moins** d’éléments à l’écran, **5 fois moins** de blocages pendant une longue réponse.
- **🩺 Analyse du système** (Paramètres › Fonctionnement, ou tapez /diagnostic) : mémoire, carte graphique, disque, incidents de la semaine, verdict clair et **réparations en un clic**. Le rapport se copie ou s’enregistre, sans aucune clé dedans.
- **🏗 Atelier de compilation** (Paramètres, carte d’un projet, ou /compiler) : transforme un projet en logiciel installable.
  - **.exe** Windows, **.apk / .aab** Android, **.ipa** iPhone, Mac et Linux ;
  - Electron, Tauri, .NET, Python, Go, Rust, Node, Android, Flutter, Capacitor, Cordova, React Native, Xcode ;
  - vérifie les outils et dit comment installer ceux qui manquent, journal en direct, fichiers produits montrés ;
  - **iPhone sans Mac** : Ivass écrit un workflow GitHub Actions qui compile Windows + Android + iOS dans le cloud, gratuitement ;
  - l’agent sait aussi compiler (outil « compiler », toujours avec votre accord) et corriger les erreurs.
- **🔎 Recherche sur tous les moteurs à la fois** : DuckDuckGo, Bing, Mojeek, Wikipédia (+ Brave et SearXNG si configurés). Les résultats sont fusionnés et classés, ceux confirmés par plusieurs moteurs passent en tête.
- **🔑 15 nouvelles IA reconnues** : GitHub Models (gratuit), SambaNova, Nebius, Hyperbolic, Chutes, Featherless, DeepInfra, SiliconFlow, Novita, Lambda, Scaleway, MiniMax, Moonshot (Kimi), AI21, Requesty. Une clé de forme inconnue est essayée auprès des plateformes courantes avant de vous demander laquelle choisir (PC et Android).
- **🧩 Skills** : 4 skills intégrées (rédaction française, dépannage, compilation, recherche multi-moteurs), 5 catalogues recommandés, bouton « Mettre à jour mes skills ».

### 🖱 Nouveau : clic droit organisé, visionneuse, correction en français, tous les formats (3.50)
- **Clic sur les photos et les vidéos** (discussion et champ de saisie) : ouverture en grand, zoom + / − / 100 % / ajuster, rotation, image précédente / suivante, copier, télécharger, utiliser.
- **Clic droit propre à chaque élément** :
  - image : ouvrir, zoom (+)(−), copier, télécharger, enregistrer, utiliser, décrire, lire le texte, retoucher ;
  - vidéo et son : lecture, son, boucle, vitesse, plein écran, image dans l’image, capture, télécharger, transcrire ;
  - champ de saisie et texte sélectionné : correction, réécriture, traduction, citer, expliquer, rechercher.
- **Correction dans la langue choisie** (français par défaut) : orthographe, grammaire, vocabulaire, réécriture, traduction. Sur téléphone, bouton ✨ dans la barre de saisie.
- **La barre de texte grandit** avec le texte, en douceur.
- **Tous les formats** : vidéos et sons (lecture et transcription), ZIP, RTF, EPUB, e-mails, OpenDocument, anciens Word / Excel / PowerPoint, images BMP / SVG / AVIF ; une fiche descriptive pour tout autre fichier.
- **Sécurité** : corrections de l’audit de décembre 2026 (liens, synchronisation, mises à jour Android, aperçus, agent, serveur).

### 🧭 Nouveau : l’assistant d’installation accessible à tous (3.49.1)
- Si vous utilisiez déjà Ivass, une carte **« Découvrir l’assistant d’installation »** s’affiche une fois au démarrage.
  - Votre configuration est conservée : rien ne change sans votre accord.
- L’assistant se relance à tout moment depuis l’**Accueil** (🧭 Assistant d’installation) et depuis **Paramètres › Réglages › Fonctionnement**.
- Le **Centre des capacités** (modèles, modules, outils installés et disponibles) est aussi accessible depuis ces deux endroits.

### 🧭 Assistant d’installation intelligent (3.49)
Au premier démarrage, Ivass AI s’active comme une vraie plateforme d’IA personnelle, en quelques clics.
- **Analyse automatique** de votre PC (processeur, mémoire, carte graphique, mémoire vidéo, disques) et verdict clair.
- **Profil** : Assistant personnel, Créateur, Développeur ou Expert ; la suite s’adapte toute seule.
- **Modèles IA open source** (Qwen, DeepSeek, Llama, Mistral, Phi, Gemma) choisis selon votre matériel.
  - Trois niveaux : Légère, Équilibrée, Performances maximales.
  - Chaque modèle est noté avec des étoiles pour VOTRE machine ; un modèle trop gros ne peut pas être choisi.
- **Modules** activables d’un geste, **dépendances installées automatiquement** (Ollama, FFmpeg, Git, Node.js, Python…).
- **Confidentialité** expliquée simplement : ce que nous faisons et ce que nous ne faisons pas. Le texte complet reste disponible.
- **Installation en direct** : progression réelle, mesures du processeur, de la mémoire, de la carte graphique, du réseau et du disque, possibilité d’annuler ou de réessayer.
- **Bienvenue guidée** puis **Centre des capacités** (IA locale, automatisation, création, développement), accessible ensuite depuis l’Accueil.
- **Mode développeur** au thème technologique : Node.js, Python, Git, Docker, MCP, API locale, installation sélective.
- Le programme d’installation Windows porte désormais les couleurs d’Ivass.
- Les utilisateurs existants ne voient rien changer de force. Les prochaines mises à jour proposeront seulement leurs nouveautés.

### 💬 Barre de saisie repensée, sur PC et sur Android (3.48)
- **＋ Options** : Appareil photo, Image ou Fichier, joints au message en un geste.
  - Sur PC, la webcam s’allume seulement pour la photo et s’éteint aussitôt ; sur le téléphone, c’est l’appareil photo du téléphone qui s’ouvre.
- **🔎 Recherche** et **💻 Agent** sur PC, **🔎 Web** et **🖥 Mon PC** sur le téléphone : un toucher pour changer de mode.
- **Modèle** : choisissez l’IA (et, sur le téléphone, la façon de répondre : Rapide, Plan, Profond, Ivass seul, Mémoire).
- **🎙 Dictée** : parlez, le texte s’écrit.
  - Sur PC, la voix est transcrite avec vos clés Groq, OpenAI ou Gemini, ou hors ligne avec whisper.cpp ; le son n’est pas gardé.
  - Sur le téléphone, c’est la reconnaissance vocale du téléphone qui écoute.
- **〰 Conversation vocale** : parlez, Ivass répond à voix haute, puis vous écoute de nouveau ; dites « stop » pour terminer.
- **Sur Android**, nouvelle barre en bas de l’écran : Accueil, Recherche (discussions et bibliothèque), Bibliothèque, Découvrez, et une bulle pour une nouvelle discussion.

### 🏠 Centre de commande et Bibliothèque ultra-rapide (3.47)
- **🏠 Centre de commande** : Ivass s’ouvre maintenant sur un écran d’accueil qui montre tout d’un coup d’œil.
  - Vos IA connectées et locales, vos agents et automatisations, les recherches en cours, les documents produits, vos connaissances, le podium Arena, la consommation du jour, les réponses obtenues sans IA payante et l’état du Compagnon.
  - Chaque tuile ouvre le bon outil, et vous pouvez poser une question directement depuis l’accueil.
  - Tout est lu sur votre PC, rien n’est envoyé en ligne. Vous pouvez désactiver l’ouverture sur cet écran.
- **🗄 Bibliothèque en SQLite** : avec 47 000 fiches, la première recherche passe d’environ 2 secondes (Ivass figé) à quelques dizaines de millisecondes, et chaque enregistrement ne réécrit plus tout le fichier.
  - Le passage se fait tout seul au premier démarrage (quelques secondes, une seule fois), avec vérification du nombre de fiches ; l’ancien fichier est gardé en sauvegarde.
  - Les résultats de recherche sont exactement les mêmes qu’avant.
  - Les sauvegardes quotidiennes continuent d’inclure toute la bibliothèque.
- **⚡ Plus fluide** : la configuration n’est plus relue sur le disque à chaque action.

### 🏟 Ivass Arena (3.46)
Nouveau menu **🏟 Arena** : comparez, testez, notez et classez **vos propres IA** (vos clés et vos modèles locaux, rien d’autre).
- **⚔ Duel à l’aveugle** : deux modèles tirés au sort répondent anonymement ; vous votez (A, B, égalité, les deux mauvaises), puis leurs noms sont révélés.
  - Un vote est écarté du classement si une réponse dévoile son identité.
- **🆚 Côte à côte** (jusqu’à 6 modèles) : temps de réponse, jetons, débit, **coût API**, qualité estimée et votre note ★.
- **🏆 Classement Elo** global, du mois et par catégorie : Rédaction, Programmation, Raisonnement, Vision, Traduction, Créativité, Analyse documentaire, Agents IA.
- **🧪 Laboratoire** : batteries de tests vérifiés automatiquement (sans juge IA) pour mesurer qualité, vitesse, coût, stabilité et cohérence, avec détection des régressions.
- **📊 Tableau de bord** (courbes, histogrammes, camemberts) et **🧠 Analyse** avec recommandations, par exemple « Pour Programmation, X obtient 12 % de votes de plus que Y ».
- **Exports** CSV, JSON, PDF et SQL (SQLite / PostgreSQL) ; recherche, filtres et tri dans tous les tableaux.
- **Nouveau fournisseur : Qwen** (Alibaba Cloud, API officielle) ; Ollama, LM Studio et vLLM sont détectés automatiquement.

### 🔬 REA « Reverse Engineer Anything » intégré (3.45)
Nouvel onglet **🔌 Connecteurs → 🔬 REA**. Il intègre le projet officiel [morluto/rea](https://github.com/morluto/rea) (licence MIT, paquet npm « rea-agents » 6.10.1, version figée), qui permet à l’agent d’Ivass de **comprendre un logiciel sans son code source** et de montrer ses preuves.
- **3 étapes guidées** :
  1. acceptation des conditions d’usage (case jamais pré-cochée : vos logiciels ou ceux que vous êtes autorisé à examiner, outils sous licence légale) ;
  2. **téléchargement et installation** du paquet officiel dans le dossier d’Ivass (rien d’autre n’est modifié sur le PC) ;
  3. **branchement** comme connecteur MCP : l’agent 🤖 dispose de ses 263 outils.
- **Analyse rapide** d’une application JavaScript / Electron (dossier, .asar, .zip, extension), sans moteur supplémentaire :
  - fichiers, modules, fenêtres, scripts preload, API exposées, canaux IPC, protocoles et limites de l’analyse ;
  - le rapport complet (avec ses preuves) est gardé.
- **🩺 Diagnostic** officiel : il indique quels moteurs sont disponibles (Ghidra, IDA, Hopper, jadx…) et ce qui manque.
- **🤖 Enquête avec l’agent** : l’agent choisit la bonne méthode de REA et explique ce qu’il trouve, avec les preuves. Chaque action de REA vous est montrée et demandée avant d’être faite.

### 🧭 Ivass répond lui-même, oriente vers le bon modèle et s’améliore tout seul (3.44)
- **Moteur de réponse** : à chaque message, Ivass reconnaît le besoin (calcul, conversion, date, définition, fait précis, actualité, mode d’emploi, création, code, analyse, conversation, vos fichiers).
  - Il répond **seul, sans IA** quand c’est possible :
    - **calcul exact** ;
    - **conversions** d’unités ;
    - **date et heure** ;
    - **🌐 Web direct** : il cherche sur le Web en arrière-plan, lit les pages, extrait les phrases qui répondent et les cite [W1] [W2], avec un indice de confiance.
  - Le bouton « 🤖 Demander à l’IA » reste toujours là.
- **🎯 Orchestrateur** : quand une IA est nécessaire, la tâche part vers le modèle le mieux classé pour CE type de tâche (affinités, vos votes, fiabilité mesurée), avec ce que le Web a trouvé.
- **📈 Apprentissage** (🚀 Centre IA) : chaque réponse est mesurée.
  - Vos 👍 / 👎 et « Demander à l’IA » ajustent tout seuls les seuils de confiance par type de question et le classement des modèles.
  - Le tableau de bord explique ce qui marche, ce qui échoue et pourquoi, et permet de tester le moteur.
- **🛰 Réseau** (🚀 Centre IA) : chaque fournisseur d’IA peut passer par son propre proxy (entreprise, VPN, proxy loué), dans une session réseau séparée, avec un test de l’adresse de sortie.
- **🔔 Notifications** :
  - elles sont maintenant petites, en haut à droite, sur 2 lignes au plus, 3 à la fois au plus, et se ferment d’un clic ;
  - la veille et les autres tâches de fond ne s’affichent plus par-dessus votre travail : elles vont dans le centre 🔔 (historique, et mode « toutes / importantes / silence »).
- **🎨 Studio** :
  - toutes les plateformes d’images sont sélectionnables ; une plateforme sans clé propose « 🔑 Ajouter la clé » ;
  - dans la discussion, des crédits épuisés chez un service n’arrêtent plus la création : Ivass essaie les autres, jusqu’au générateur gratuit.

### 🎙 Nouveau : le Studio Audio ElevenLabs (3.43)
Un nouvel onglet **🎙 Audio IA** dans le 🎨 Studio créatif, qui fonctionne avec **votre** clé ElevenLabs. En haut de l’onglet : vos crédits restants et leur date de renouvellement.
- **🗣 Voix off** :
  - toutes les voix et tous les modèles de votre compte (Multilingual v2, Eleven v3, Flash…) ;
  - des **émotions** en un clic avec Eleven v3 : chuchoter, rire, soupirer, enthousiaste, triste… ;
  - 6 styles d’interprétation et des réglages fins ;
  - des **sous-titres SRT** synchronisés au mot près.
- **🎭 Dialogue et podcast** : un script « NOM : réplique », une voix par personnage, et le modèle v3 joue l’échange. L’IA peut aussi écrire le script.
- **📚 Livre audio** :
  - le manuscrit est découpé en chapitres, avec un MP3 par chapitre et le livre complet ;
  - la voix reste cohérente d’un morceau à l’autre ;
  - le coût est estimé avant de lancer, et vous pouvez arrêter à tout moment.
- **💥 Effets et ambiances** : les sons et les ambiances en boucle parfaite sont générés avec Sound Effects v3.
- **🎵 Musique** : jusqu’à 10 minutes, instrumentale ou chantée, avec Music v2.5.
- **🔄 Transformer un son** :
  - isoler la voix (sans musique ni bruit) ;
  - changer la voix en gardant l’interprétation ;
  - transcrire (Scribe v2), avec plusieurs orateurs et des sous-titres.
- **🌍 Doublage** : une vidéo ou un son est traduit et redoublé avec les voix d’origine. Ivass suit le traitement (même après un redémarrage) et range l’audio et les sous-titres.
- **🧬 Cloner ma voix** : le clone est créé dans votre compte, uniquement après votre confirmation (case jamais pré-cochée) qu’il s’agit de votre voix ou que vous avez l’autorisation écrite de la personne.
- **🎨 Créer une voix** : une voix nouvelle est créée sur description, avec 3 essais à écouter ; vous gardez celle qui vous plaît.
- **📇 Voix et personnages** :
  - la bibliothèque de voix ElevenLabs (recherche, écoute, ajout à votre compte) ;
  - vos **personnages** (nom, voix, style) sont proposés partout et reconnus automatiquement dans les scripts.
- Tout ce que vous créez arrive dans la 📚 bibliothèque du Studio (collection « 🎙 Studio Audio »), où le 🎬 Montage le retrouve. Les voix ElevenLabs du Montage proposent aussi Eleven v3 et Flash.

### 🖥 Nouveau : l’Académie « Systèmes et Technologie » (3.42)
Un nouvel onglet **🖥 Systèmes et Technologie** dans 🧑‍💻 Ivass Dev, à côté de l’Académie Développeur :
- **🗺 Parcours** :
  - 10 modules et 74 leçons expliquées par votre IA, chacune avec son quiz et la documentation officielle : fondamentaux, ingénierie du matériel, cartes graphiques et IA, stockage, Windows / Linux / macOS, réparation et diagnostic, réseaux et fibre, sécurité du matériel, veille, conseil matériel ;
  - **7 niveaux** avec points d’expérience : Débutant, Utilisateur avancé, Technicien, Spécialiste systèmes, Expert matériel, Ingénieur infrastructure, Architecte technologique ;
  - **6 parcours personnalisés** : dépanneur, administrateur systèmes, ingénieur réseaux, station IA, conseiller vendeur, architecte. Les modules se remettent dans l’ordre le plus utile pour votre objectif.
- **🧪 Labs et simulations** : 17 laboratoires guidés par l’IA, dont des simulations de panne (l’IA joue un PC en panne, vous menez le diagnostic), l’assemblage d’un ordinateur virtuel et un jeu de rôle de conseil client.
- **🏅 Attestations** :
  - 5 attestations Systèmes et, nouveauté, 5 attestations pour l’Académie Développeur ;
  - l’examen est préparé par l’IA mais **corrigé par Ivass** : les bonnes réponses ne sont jamais envoyées à l’écran avant la fin ;
  - réussite à 80 % : vous obtenez une attestation imprimable avec un code de vérification ;
  - ce sont des attestations de réussite Ivass, pas des certifications officielles (c’est écrit dessus).
- **🩺 Mon PC** :
  - la vraie fiche de votre PC et un diagnostic des goulots selon votre usage (bureautique, jeu, montage, IA locale, développement) ;
  - un **banc d’essai réel** (processeur, mémoire, disque) avec historique, et des conseils d’évolution par l’IA ;
  - un compositeur de configuration selon un budget, et un comparateur de produits.
- **🧩 Compatibilité** : vérification instantanée, sans IA, du socket, de la génération de mémoire, des formats, des dimensions et de la puissance d’alimentation nécessaire.
- **📖 Encyclopédie** : 36 notions expliquées (VRAM, socket, NVMe, TPM, VLAN, GPON…), chacune avec une explication détaillée à la demande.
- **📡 Veille** : 8 sujets (processeurs, cartes graphiques, portables, smartphones, systèmes, matériel IA…). Ivass fait une vraie recherche web et rédige une synthèse **avec les sources citées**.
- **Améliorations du Centre IA** :
  - les automatisations ont une nouvelle étape « 🔎 Recherche web avec sources » ;
  - la Marketplace propose « Veille matériel et systèmes » (chaque lundi, automatiquement) et un agent « Expert matériel ».

### 🚀 Nouveau : le Centre IA (3.41)
Un nouvel espace **🚀 Centre IA** (menu « Travailler »), avec cinq onglets :
- **🌐 Hub IA universel** :
  - la même demande part en même temps vers 6 modèles au plus (GPT, Claude, Gemini, Mistral, Llama, modèles locaux…) ;
  - les réponses s’affichent côte à côte, en direct, avec le temps de réponse ;
  - un modèle en panne affiche sa vraie erreur au lieu d’être remplacé en silence, pour que la comparaison reste honnête ;
  - **🔀 Fusionner** rédige la meilleure réponse à partir de toutes les autres ;
  - **🧭 Choisir le meilleur modèle** reconnaît le type de tâche (code, maths, rédaction, traduction, résumé, analyse, créatif, recherche) et propose le meilleur modèle ;
  - Ivass apprend de vos 👍 / 👎 et tient compte de la fiabilité de chaque modèle.
- **🤖 Agents et équipes** :
  - créez vos propres agents (nom, rôle, instructions, modèle préféré, créativité) et essayez-les tout de suite ;
  - ils siègent aussi au 🏛 Conseil ;
  - les **équipes** font travailler plusieurs agents à la suite : chacun reçoit le travail des précédents, puis un coordinateur livre le résultat final.
- **⚙ Centre d’automatisation** :
  - des scénarios sans programmation, faits d’un déclencheur et d’étapes ;
  - déclencheurs : à la demande, chaque jour à une heure (jours au choix), toutes les N minutes, au démarrage, ou à l’arrivée d’un nouveau fichier dans un dossier ;
  - étapes : demander à une IA, confier la tâche à un de vos agents, écrire le résultat dans un fichier, recevoir une notification Windows ;
  - variables {{date}}, {{precedent}}, {{contenu_fichier}}…, et un historique de chaque exécution ;
  - une automatisation ne peut jamais lancer de programme et n’écrit que dans le dossier que vous avez choisi.
- **🛍 Marketplace** :
  - agents prêts à l’emploi (juriste, commercial, développeur, correcteur, marketing, expert fibre FTTH), une équipe « article de blog », des automatisations (veille quotidienne, résumé des nouveaux documents, bilan du soir) et des modèles de prompts, installables en un clic ;
  - partagez vos créations avec un fichier **.ivassmod**. Il ne contient que des données, jamais de programme ; Ivass vérifie son empreinte à l’installation et en retire les chemins de votre PC.
- **🔐 Coffre** :
  - **permissions** : pour chaque fournisseur, choisissez où il a le droit de servir (discussions, Hub, agents, automatisations) ;
  - **sauvegarde automatique** quotidienne de vos clés chiffrées (les 15 dernières sont gardées), restaurable sans créer de doublon ;
  - **sauvegarde portable**, protégée par votre phrase secrète, pour changer de PC ;
  - historique de toutes les modifications, sans aucune clé visible.

### 🔑 Clés API et comptes multiples (3.40)
- **Correction** : l’erreur « api.listeChoixCle is not a function » est réglée. Quand Ivass ne reconnaît pas une clé, il vous propose bien de choisir sa plateforme. C’était le cas pour beaucoup de clés, dans le Studio comme dans ⚙ Paramètres.
- **Plusieurs comptes par plateforme** : bouton **＋ Comptes** sur chaque plateforme. Vous pouvez connecter un nouveau compte, changer de compte en un clic (« Utiliser »), en renommer un, le tester, le déconnecter, et synchroniser tous les comptes. Une nouvelle clé collée dans l’ajout rapide devient un compte de plus au lieu d’effacer l’ancienne.
- **📊 Centre de contrôle** :
  - utilisation par service (appels, erreurs, limites) ;
  - quotas restants quand la plateforme les communique (ElevenLabs) ;
  - alertes de quota et de sécurité (clé refusée, peut-être expirée ou révoquée) ;
  - historique complet, sans aucune clé visible ;
  - vérification automatique une fois par jour.
- **🖥 Carte graphique** : Ivass détecte votre carte et vous dit ce que votre PC peut générer en local (images, vidéos) avec ComfyUI ou Stable Diffusion.
- **🆕 Modèle le plus récent** : quand Google ou OpenAI publient un nouveau modèle d’image, Ivass le détecte avec votre clé et le propose en premier.
- **🎬 Montage** :
  - barre de projets avec ＋ pour passer d’un projet à l’autre ;
  - fenêtre de titre avec 12 polices, 9 styles (cinématique, bande-annonce, néon, machine à écrire, bas de titre, générique…), fonds, contours et animations ;
  - format de sortie affiché sur l’écran (4K, 8K, MP4) et repères cinéma 2,39:1 ;
  - spectre sonore pour l’audio et égaliseur 3 bandes (identique à l’export) ;
  - sommaire complet du montage.
- **✨ Retouche** : ouvrez ou glissez vos images directement, choisissez dans la bibliothèque, et appliquez en un clic 12 rendus professionnels (aperçus calculés sur votre image) et 9 formats de publication (Instagram, Story, YouTube, LinkedIn, Facebook, affiche A4, 4K, 8K).
- **Saisie** : les fenêtres « renommer » fonctionnent partout dans Ivass.

### 🗣 Clés ElevenLabs reconnues (3.39.1)
- Collez votre clé ElevenLabs (elle commence par « sk_ ») dans le bouton 🔑 API ou l’Ajout rapide : Ivass la reconnaît et la vérifie tout seul.
- Une clé limitée à certaines permissions est acceptée ; vérifiez qu’elle autorise « Text to Speech » et « Voices ».

### 🎨 Studio créatif professionnel (3.39)
- **🎬 Montage, l’atelier principal** : chutier, moniteur avec timecode, inspecteur et timeline multipiste (vidéo, titres, voix, musique, effets).
  - Couper, rogner, déplacer, magnétisme, ripple, roulement, glissement, coulissement, multisélection, liens son/image, verrou, muet, solo et volume par piste.
  - Annuler / rétablir, sauvegarde automatique et points de reprise.
  - Transformations, recadrage, couleurs, transitions, images clés, titres et sous-titres (import / export SRT, transcription d’une voix).
  - Voix off au micro (écoutée avant d’être posée), voix de synthèse OpenAI ou ElevenLabs, musique qui baisse sous la voix.
  - Le MP4 est fabriqué avec le même dessin et le même mixage que l’aperçu, puis vérifié (durée, taille, images/s, son).
  - Les anciens montages à scènes s’ouvrent directement dedans.
- **📚 Bibliothèque** à la place de la « galerie de la session » : tout est gardé d’une fois sur l’autre et partagé par tous les ateliers.
  - Recherche, filtres, favoris, collections, versions, détail (origine, prompt, utilisations).
  - Bouton **🗑 Supprimer** sur chaque carte, corbeille récupérable 30 jours ; un média utilisé dans un projet n’est jamais effacé sans confirmation.
  - Glisser-déposer et « Envoyer vers… » (Retouche, Fusion, Montage, Vidéo IA, 3D).
- **🔑 Bouton API** dans l’en-tête du Studio : ajouter, tester, remplacer ou retirer vos clés (affichées masquées), avec l’état de chaque service. Le fournisseur et le modèle actifs sont affichés dans l’en-tête.
- **Choix du générateur** : Ivass vous demande avant d’essayer un autre générateur, car votre prompt partirait vers un autre service.
- **🪄 Fusion** :
  - le sujet se déplace dans toutes les directions, à toutes les tailles de fenêtre ;
  - l’aperçu reste visible pendant que vous faites défiler les réglages ;
  - plusieurs calques (ordre, verrou, opacité, modes de fusion), position X/Y, rotation, miroirs, perspective simulée ;
  - annuler, projet modifiable (.ivfusion), PNG transparent.
- **✨ Retouche** : annuler / rétablir, avant / après, inspection à 100 % et plus (grille des pixels), redresser, niveaux, préréglages, et « Nouvelle version » qui garde l’original.
- **🏭 Campagnes d’images** jusqu’à 100 000 images :
  - essai pilote et estimation avant de lancer, budget ou plafond, pause et reprise ;
  - jamais deux fois la même image après une coupure ;
  - résultats par pages et manifeste CSV.
- **🎥 Vidéo IA** : prises comparées côte à côte, points d’entrée et de sortie, envoi direct dans le Montage.
- **🧊 3D** : vidéos tournantes jusqu’à **1 heure**, avec estimation, essai de 3 s, rotation au choix, rendu par segments d’une minute et reprise après une fermeture.
- **🖱 Clic droit** : chaque page (et chaque atelier du Studio) propose ses propres actions, en plus de copier, coller et corriger.

### 🛠 Tableau de bord du créateur : fin de l'erreur « HTTP 500 » (3.38.2)
- Le serveur des contributions met à niveau sa base tout seul. Il ajoute les colonnes qui manquaient à une base créée par une ancienne version, sans rien effacer.
- Les contributions se téléchargent par pages d'environ 6 Mo au lieu d'un seul bloc, pour ne plus dépasser la mémoire du serveur.
- En cas de panne, le créateur (et lui seul) voit la cause exacte. Si les statistiques du serveur sont indisponibles, la lecture des contributions continue quand même.

### 🔐 Nouvelle clé de chiffrement des contributions (3.38.1)
- Les contributions que vous acceptez d'envoyer (toujours facultatives, désactivées par défaut) sont maintenant chiffrées avec une **nouvelle clé**, sur PC comme sur mobile.
- Rien ne change pour vous : aucun réglage à faire, et rien n'est envoyé sans votre accord.
- Ce qui attendait d'être envoyé sur votre appareil part chiffré avec la nouvelle clé.

### 🧸 Le compagnon vous entend, vous reconnaît et vous appelle par votre prénom (3.38 · compagnon 2.2)
- **🎙 Oreille par Ivass AI** : la voix captée par le compagnon est transcrite par le Whisper d'Ivass AI, avec votre clé **Groq** (gratuite) ou OpenAI. Il n'y a plus de service Python à installer. Le son n'est pas conservé. Sans clé Whisper ou quand Ivass AI est fermé, le compagnon se rabat sur son service local.
- **Prénom et famille** dans 🧸 Compagnon › Réglages :
  - votre prénom (par défaut « Messaoud » : c'en est fini de « Warda ») ;
  - homme ou femme, pour les accords ;
  - votre famille (par exemple « Nadia : épouse »).
- **🩺 Diagnostic complet** : huit maillons sont testés pour de vrai, dont une vraie réponse d'IA. Pour chaque problème, il dit exactement quoi faire.
  - Les maillons : dossier, installation, version, cerveau d'Ivass AI, réponse d'une IA, réglage du compagnon (adresse et jeton), prénom, oreille, compagnon lancé.
  - La dernière erreur vue par le cerveau est aussi affichée.
- **Reconnaissance des voix** (compagnon 2.2, onglet 👥 Voix de son panneau) :
  - chaque personne lit 3 phrases, avec son accord ;
  - seule une empreinte vocale (des nombres) est gardée sur le PC ;
  - le compagnon s'adresse à Nadia par son prénom quand c'est elle qui parle ;
  - une voix inconnue peut discuter mais ne peut ni faire agir le compagnon sur le PC, ni confirmer une action ;
  - l'exigence (stricte, normale ou souple) se règle dans Ivass AI.
- **Pannes expliquées** (compagnon 2.2) : « Ivass AI est fermé », « jeton refusé : cliquez sur Brancher », « aucune IA active » remplacent « cerveau hors ligne ».

### 📊 Mesure d'utilisation respectueuse et transparence (3.37)
- **Deux nouvelles catégories facultatives** dans ⚙ Paramètres › Contribution. Elles sont décochées par défaut, et rien n'est compté sans votre accord.
  - **📊 Utilisation des fonctions** : une fois par jour, des compteurs (écrans d'Ivass ouverts, boutons utilisés, enchaînements entre écrans, allers-retours rapides qui signalent un écran déroutant, nombre et durée des sessions, temps de démarrage et de réponse). Ivass ne compte jamais le texte d'un bouton, ce que vous tapez, les titres de vos discussions, ni rien en dehors d'Ivass.
  - **🖥 Informations techniques** : système et sa version, processeur, mémoire arrondie, taille d'écran, langue, version d'Ivass. Jamais le nom de l'ordinateur ni un numéro de série. Ces informations ne sont envoyées qu'une fois par changement.
- **📜 Charte de transparence**, sous les catégories : ce qui peut être collecté, ce qui ne l'est jamais, pourquoi, comment c'est protégé, comment le retirer.
- **⤓ Exporter mes données** : un fichier JSON avec votre accord, ce qui attend et ce qui est déjà parti (droits d'accès et de portabilité).
- **Retrait de l'accord** : quand vous décochez une catégorie, ce qui attendait et les compteurs du jour sont effacés aussitôt.
- **Tableau de bord du créateur** : nouvelles fiches **📊 Utilisation** (fonctions les plus et les moins utilisées, jamais ouvertes, écrans quittés aussitôt, parcours fréquents, sessions, performances) et **🖥 Compatibilité des appareils** (systèmes, écrans, mémoire, processeurs, langues, versions). Les chiffres sont regroupés et anonymes, et l'usage interdit est rappelé sur la fiche.
- **Politique de confidentialité, version 4** : les deux catégories, l'usage interdit (ni surveillance, ni profilage, ni publicité, ni revente, aucun lien avec le compte) et l'export.
- **Serveur de contributions** : il accepte les deux nouvelles catégories après sa mise à jour (`deployer-serveur.bat`). D'ici là, Ivass garde ces données sur le PC sans bloquer les autres envois.

### 🗂 Liste des discussions corrigée, registre des incidents RGPD (3.36.2)
- **Liste des discussions** : avec beaucoup de discussions, les titres se chevauchaient, une erreur introduite en 3.36. Chaque titre garde maintenant sa hauteur et la liste défile normalement.
- **Édition Développeur** : la marque « 🛠 Développeur » s'affiche de nouveau sous « Ivass AI ». Elle avait disparu avec le sous-titre retiré en 3.36.
- **🚨 Incidents RGPD** (console fondateur) : registre des violations de données personnelles, obligatoire même sans notification (RGPD art. 33.5).
  - **Déclarer un incident** : date de découverte et de survenue, nature, systèmes concernés, catégories de données, nombre de personnes et d'enregistrements, gravité (critique, élevée, moyenne, faible).
  - **Risque proposé** : faible, moyen ou élevé, à confirmer. Ivass en déduit les obligations : notifier la CNIL sauf si le risque est improbable, et informer les personnes concernées si le risque est élevé.
  - **Compte à rebours de 72 h** pour la CNIL, à partir de la découverte. Un retard est signalé.
  - **Chronologie datée** : confinement, investigation, décision de notification (motivée obligatoirement), CNIL notifiée (avec la référence), personnes informées, actions correctives (avec responsable, échéance et validation), rapport et cause racine.
  - **Clôture** : elle est refusée tant qu'une obligation manque.
  - **Brouillons** : notification à la CNIL et message aux personnes concernées, à relire puis à reporter. Un bouton ouvre la page de notification de la CNIL.
  - **Registre infalsifiable** : on ne peut qu'y ajouter des entrées, et chacune porte l'empreinte de la précédente, donc toute modification se voit.
  - **Revue annuelle** : nombre d'incidents, notifications faites et hors délai, délai moyen.
  - Ce registre n'existe que dans l'édition Développeur.

### 🛡 Jamais de version plus ancienne (3.36.1)
- **Console fondateur** : un candidat dont le numéro n'est pas plus récent que la version déjà publiée (par exemple Mobile 1.10.37 alors que la 1.10.39 est distribuée) est rangé dans « 🗄 Dépassés ». Il affiche un avertissement et n'a plus de bouton ✅ Approuver. Jusqu'ici, la console comparait les dates, et non les numéros de version.
- **Publication** : la publication est bloquée si la version n'est pas plus récente que celle en ligne. Un téléphone déjà à jour refuserait d'installer une version plus ancienne.

### 🪄 Fusion photo, codes repliés, menu allégé (3.36 · mobile 1.10)
- **🪄 Fusion** (Studio › Fusion sur PC, menu › Fusion photo sur le téléphone) : insérer une personne, un animal ou un objet dans la photo d'un lieu.
  - **Détourage** :
    - par IA avec vos clés : **Photoroom**, **BiRefNet** (via fal.ai) ou **Ideogram** ;
    - ou sur l'appareil, pour un sujet pris sur un fond uni ou simple ;
    - une gomme et un pinceau « Restaurer » corrigent les contours.
  - **Taille selon la perspective** : la ligne d'horizon correspond à la hauteur des yeux du photographe. Avec la taille réelle du sujet (1,75 m par défaut) et la hauteur de l'appareil photo, Ivass calcule la bonne taille à chaque endroit de l'image : plus loin, plus petit.
  - **Réalisme** :
    - le sens de la lumière est mesuré dans la photo du lieu, et l'ombre portée part du côté opposé ;
    - une ombre de contact est ajoutée sous les pieds ;
    - les couleurs sont accordées au lieu ;
    - le grain et la netteté sont assortis à ceux de l'appareil.
  - **Sur le téléphone** : le bouton 📷 ouvre directement l'appareil photo (pour photographier le lieu ou le sujet), et le montage est enregistré dans les fichiers.
  - Le détourage sur l'appareil ne quitte jamais l'appareil. Avec un détourage IA, seule la photo du sujet part, vers la plateforme choisie.
- **Codes longs repliés** : un code de plus de 16 lignes n'affiche que ses 12 premières lignes. Le bouton **▾ Plus · N lignes de plus**, en bas à gauche du code, le déroule, et **▴ Moins** le replie. Sur PC et sur téléphone.
- **Barre latérale** :
  - **＋ Nouveau projet** remplace « Nouvelle discussion » ;
  - le sous-titre « Création de logiciels » est retiré ;
  - seuls quatre outils restent affichés (Discussions, Recherche, Studio, Ivass Dev), les autres sont rangés dans **⋯ Plus** ;
  - la liste des discussions est resserrée : on voit davantage de titres.
- **Police** : le texte passe en **Times New Roman** sur PC et sur téléphone. Le code reste en police à chasse fixe.
- **Téléphone, clés d'API** : les clés Google « AQ. » sont acceptées. Pour une clé de forme inconnue, Ivass propose de choisir sa plateforme, comme sur le PC.
- **Bouclier** : les clés « AQ. » collées dans un texte sont repérées et masquées, comme les « AIza ».

### 🧸 Compagnon Ivass, toutes les clés d'IA, Flux et Ideogram, console plus lisible (3.35)
- **Clés Google AI Studio « AQ. »** : depuis 2026, Google délivre des clés qui commencent par « AQ. » au lieu de « AIza ». Ivass ne reconnaissait que l'ancien format et refusait donc ces clés. Les deux formats sont maintenant acceptés.
- **Clé d'un format inconnu** : au lieu d'un refus, Ivass propose la liste des plateformes (discussion, images, vidéo). Vous choisissez, puis Ivass vérifie la clé auprès de cette plateforme. La clé ne revient jamais dans la page : elle est gardée 15 minutes en mémoire, puis oubliée.
- **Nouveaux moteurs d'images** :
  - **Black Forest Labs (Flux 1.1 Pro)** : la clé est vérifiée dès l'ajout.
  - **Ideogram 3** : Ideogram n'offre pas de vérification gratuite, donc la clé est contrôlée à la première image. Les images signalées non sûres par Ideogram sont écartées.
  - Les deux entrent dans le choix automatique du moteur d'images.
- **🧸 Compagnon** : nouvel écran pour relier votre compagnon de bureau Ivass-Compagnon-3D (version 2.1 ou plus récente).
  - Mise en place : choisir son dossier, Brancher, Lancer.
  - Réglages :
    - taille en centimètres (2 cm par défaut, de 1 à 12) ;
    - écoute : mot d'éveil, permanente, bouton ou coupée ;
    - autonomie, voix et port.
  - Utilisation : l'éduquer (les leçons vont dans la bibliothèque d'Ivass AI), lui parler et lui faire faire des gestes.
  - Fonctionnement : le compagnon pense avec les IA et les clés d'Ivass AI par un serveur local, protégé par un jeton privé et un contrôle de l'hôte, qui n'écoute que sur 127.0.0.1. Ses actions risquées demandent toujours confirmation. Le téléphone ne peut pas piloter le compagnon du PC.
- **Console fondateur** : les longues listes sont rangées.
  - Candidats : filtres (en cours, à vérifier, approuvés, publiés, refusés, dépassés), recherche par version et pages de 8. Les fichiers sont repliés.
  - Journaux : recherche et « Afficher plus ».
  - Les filtres et les onglets restent visibles en haut.
- **Audit de sécurité** :
  - « Ouvrir » un fichier ne lance plus jamais un programme ni un script : il est montré dans l'Explorateur. Les chemins relatifs sont refusés.
  - Une fenêtre de plateforme n'ouvre plus que des liens http(s), jamais un protocole Windows (file:, ms-msdt:, search-ms:…).
  - Les jetons chiffrés ne sont plus jamais envoyés à la page.

### 🔐 Corrections issues de l'audit : secrets, état des IA, preuve d'exécution (3.34)
- **Clés d'API** : une clé n'est plus jamais écrite sur le disque sans chiffrement. Quand le chiffrement de Windows était indisponible, Ivass enregistrait la clé en Base64, qui est un simple encodage lisible. Désormais, dans ce cas, la clé reste en mémoire jusqu'à la fermeture et doit être ressaisie ensuite. Les anciennes clés encodées sont chiffrées au premier démarrage, ou retirées du disque.
- **État des IA** : une IA locale (Ollama, LM Studio…) n'est plus affichée « disponible » quand son serveur est arrêté ou sans modèle : le serveur est interrogé à chaque affichage. Pour une clé au repos, Ivass distingue **crédits épuisés** (recharger le compte : attendre ne rend pas de crédits), **limite temporaire** (nouvel essai automatique à l'heure indiquée) et **clé refusée** (à remplacer). L'heure du contrôle est affichée.
- **Mise à jour** : le bandeau dit « téléchargée, pas encore installée » et rappelle la version que vous utilisez.
- **Exécution de code** :
  - une commande de lancement (« python main.py ») s'exécute maintenant à côté des fichiers du même message : elle lance le vrai programme ;
  - après chaque exécution, Ivass affiche la **preuve** : fichier exécuté, taille, empreinte SHA-256, code de sortie ;
  - si le lancement a **réécrit le programme** du message, le résultat est marqué « Non vérifié » au lieu de « Terminé » ;
  - un code **sensible** (suppression massive, code téléchargé puis exécuté, registre ou tâches planifiées, droits administrateur) demande confirmation à chaque fois, même après « ne plus poser la question ».

### 📚 Approfondir un sujet : jusqu'à 10 000 articles au lieu de 40 (3.33)
Dans 📚 Bibliothèque › 🌍 Encyclopédies libres, « Approfondir un sujet » était plafonné à 40 articles.
- **Nouveau choix à côté du champ** : 40, 200, 1 000, 5 000 ou **10 000 articles (maximum)**. 10 000 est le plafond réel de Wikipédia pour un sujet : sa recherche ne renvoie jamais davantage. Pour apprendre plus, lancez plusieurs sujets : chacun peut apporter jusqu'à 10 000 fiches.
- **Enregistrement au fil de l'eau** : les fiches entrent dans la bibliothèque pendant le téléchargement. Bouton **⏹ Arrêter** : ce qui est déjà appris est gardé. En cas de coupure, Ivass réessaie, puis garde ce qu'il a reçu.
- **Pas de doublon** : relancer un sujet n'ajoute que les articles nouveaux ; le compteur indique combien étaient déjà dans la bibliothèque.
- Si Wikipédia a moins d'articles que demandé sur le sujet, Ivass s'arrête et le dit.
- Avant un gros téléchargement (1 000 articles et plus), Ivass annonce la durée et la place estimées. Les premiers articles sont les plus proches du sujet ; les derniers s'en éloignent.

### 🔎 Trouver et installer d'autres IA open source (3.32)
Dans ⚙ Paramètres › **🦙 IA locales gratuites**, nouvelle barre de recherche « Trouver d'autres IA open source » :
- **Types** : 🎬 vidéo, 🖼 image, 🎵 musique, 🗣 voix, 💬 discussion, 🧑‍💻 code, 👁 vision.
- **Catalogue intégré** (licence, taille, carte graphique conseillée, page officielle) et **recherche en direct sur Hugging Face**, les modèles les plus téléchargés d'abord. Les licences non libres et les modèles à accès restreint sont signalés.
- **Discussion, code, vision** : installation en un clic par Ollama, y compris les modèles GGUF trouvés sur Hugging Face.
- **🎬 Vidéo locale** : **Wan 2.2 TI2V 5B** (Apache-2.0, texte → vidéo et image → vidéo) s'installe en un clic dans ComfyUI : 3 fichiers, environ 18 Go, rangés dans les bons dossiers. Espace disque vérifié avant, téléchargement **repris où il s'est arrêté** en cas de coupure ou de pause. C'est le modèle qu'Ivass pilote directement pour créer des vidéos gratuitement sur votre carte graphique.
- Les autres modèles vidéo ouverts (Wan 14B, LTX-Video, HunyuanVideo, CogVideoX, Mochi, AnimateDiff) sont présentés avec leur page officielle : ils s'utilisent dans Ivass avec votre propre workflow ComfyUI. Les modèles de musique et de voix sont listés pour information : ils ne sont pas encore reliés à Ivass.
- ComfyUI doit être installé (comfy.org). Ivass cherche son dossier tout seul ; sinon, bouton « 📁 Dossier ComfyUI ».

### 🧭 Ivass ne promet plus ce qu'il ne sait pas faire, et vérifie ce qu'il écrit (3.31)
- **Règles de réalité** (discussion et mode Agent) : Ivass ne doit plus inventer d'images Docker, d'adresses de flux ou d'API, de prix ni de fonctions « déjà en place ». Les données d'exemple portent la mention « EXEMPLE FICTIF », un code jamais exécuté n'est plus annoncé « prêt à l'emploi », et aucun mot de passe n'est écrit en clair dans une commande.
- **Registre des capacités réelles** : à chaque réponse, Ivass reçoit l'état calculé de ce PC (IA reliées, moteurs d'images et de vidéos, outils installés, plateformes, skills, veilles) classé en *disponible*, *avec limites*, *à configurer*, *pas disponible*. Tapez **/capacites** dans la discussion pour voir ce tableau.
- **« Améliore-toi », « deviens meilleur que… »** : au lieu d'inventer un « système d'auto-amélioration », Ivass explique en clair qu'il ne peut ni se réentraîner ni se reprogrammer, puis propose les réglages qui améliorent vraiment ses résultats sur votre PC. Cette demande n'est plus confiée par erreur au profil « Marketing ».
- **🔎 Vérification automatique** : après une réponse contenant du code, Ivass teste en ligne les adresses et les images Docker qu'il a écrites. Celles qui n'existent pas sont signalées sous la réponse, ainsi qu'un mot de passe en clair dans une commande. Si tout répond, rien n'est ajouté.
- **🔧 Correction automatique** : une correction coupée ou mal fermée (une « } » qui ferme une « ( ») est maintenant refusée avant de remplacer votre code ; Ivass redemande une version complète, et garde votre code si elle est encore abîmée. Un message du type « Module requis non installé : feedparser » propose le bouton **📦 Installer** au lieu de réécrire le programme.

### 🎬 Vraies vidéos même en mode Agent, et toutes les grandes plateformes de création (3.30)
- **« Crée une vidéo de… » en mode 🤖 Agent** : l'Agent écrivait une page HTML animée et répondait qu'il ne pouvait pas produire de vidéo. Désormais, une demande de vidéo ou d'image lance **la vraie création** (fichier MP4 / PNG), en discussion comme en mode Agent. L'Agent dispose aussi de l'outil **creer_media** pour créer une vidéo ou une image au milieu d'une tâche. Il ne remplace plus jamais une vidéo par du code.
- **Nouvelles plateformes**, reconnues automatiquement dans ⚙ Paramètres › Ajout rapide (clé vérifiée, puis chiffrée sur votre PC) :
  - **Runway** (`key_…`) : vidéo **Gen-4.5** (5 ou 10 s), **image → vidéo** Gen-4 Turbo, images Gen-4 ;
  - **Replicate** (`r8_…`) : vidéo **MiniMax Hailuo** (texte ou image → vidéo), images **FLUX** ;
  - **fal.ai** (`identifiant:secret`) : vidéo **Hailuo 02** (6 ou 10 s, texte ou image → vidéo), images **FLUX** ;
  - **Stability AI** (`sk-…`) : images **Stable Image Core** (la clé est vérifiée chez Stability avant les autres détections).
- Le directeur artistique les intègre dans son choix (durée, format, agrandissement 4K par FFmpeg) et passe au moteur suivant si l'un refuse.
- Dans 🎨 Studio, Luma apparaît désormais comme disponible quand sa clé est enregistrée.

### 🎬 Nouvelles clés Luma « luma-api-… » acceptées (3.29.1)
- Luma a lancé une nouvelle API (**Luma Agents**, clés `luma-api-…` créées sur https://platform.lumalabs.ai). Ivass vérifiait ces clés auprès de l’ancienne API Dream Machine, qui répondait « HTTP 403 — Not authenticated ». Il reconnaît maintenant les deux sortes de clés et utilise la bonne API pour chacune.
- Avec une clé `luma-api-…` : **vidéo Ray 3.2** (jusqu’au 1080p, 5 ou 10 s, **image → vidéo** à partir d’une image de votre PC ; la 4K est obtenue par agrandissement FFmpeg) et **images Uni-1**.

### 🎬 Clé Luma reconnue : vidéo Ray 2 jusqu’en 4K et image Photon (3.29)
- Une clé **Luma** (`luma-…`) collée dans Ivass était confondue avec une clé de discussion et refusée par Together AI (« HTTP 401 »). Elle est maintenant reconnue comme une **clé de création** : vérifiée directement auprès de Luma, puis chiffrée sur votre PC.
- **🎬 Vidéo Luma Ray 2** : 540p à **4K native**, 5 ou 9 secondes par plan, tous les formats (16:9, 9:16, 1:1…). Le directeur artistique la choisit quand vous demandez de la 4K. Une vidéo à partir d’une image locale passe automatiquement au moteur suivant.
- **🖼 Image Luma Photon**, ajoutée aux moteurs d’images.
- Clé à créer sur https://lumalabs.ai/dream-machine/api/keys (la génération Luma est facturée sur votre compte Luma).

### 🧩 Skills : les compétences au format Agent Skills deviennent des ressources d’Ivass (3.29)
Dans 🔌 Connecteurs, nouvel onglet **🧩 Skills** :
- **Barre de recherche** : skills installées, catalogues de skills (par défaut le dépôt officiel `anthropics/skills`, ajoutez les vôtres) et dépôts publics GitHub.
- **Installer** : adresse GitHub (un dépôt entier ou le dossier d’une skill ; s’il y en a plusieurs, vous choisissez), archive **.zip / .skill**, dossier, ou **SKILL.md collé**. Toute skill au format ouvert *Agent Skills* (SKILL.md avec nom et description, plus scripts, références et ressources) est compatible.
- **Exploration autonome** : à l’installation, Ivass analyse chaque skill : langages, dépendances, outils nécessaires (présents ou non sur votre PC), références, ressources, **points de vigilance** (code téléchargé puis exécuté, suppressions massives, consignes de détournement), licence (les skills non libres sont signalées). L’IA résume ses capacités et une fiche est ajoutée à la bibliothèque.
- **Utilisation par Ivass** : en discussion, Ivass voit toutes vos skills actives et charge automatiquement les instructions complètes de **celles qui servent la demande**. Il peut en utiliser plusieurs à la fois, ou celle que vous nommez. En mode Agent, l’outil **« competence »** lui permet de lire une skill, ses références et ses fichiers. **Rien n’est jamais exécuté à l’installation** : les scripts d’une skill passent par l’Agent et attendent votre approbation, comme toute commande.
- Activer, désactiver, ouvrir le dossier, retirer : depuis chaque carte.

### 🖼 Icône du Bureau et réponses vides corrigées (3.28.2)
- **Icône du Bureau** : après une installation par-dessus une version précédente, le raccourci pouvait afficher une page blanche. Les raccourcis du Bureau et du menu Démarrer sont maintenant recréés avec une icône dédiée (fichier .ico séparé, toujours lisible), puis Windows recharge ses icônes.
- **Réponses vides** : à une question simple (« donne-moi le lien de l’API Luma »), l’IA pouvait répondre par un bloc « action » vide (un appel d’outil qu’elle n’avait pas le droit de faire en discussion). Ivass le détecte et fait répondre l’IA directement, avec les liens officiels du catalogue (Luma, Odoo… sont maintenant reconnus même par leur nom court).

### 🧪 Auto-correction honnête (3.28.1)
- « ✓ Corrigé et fonctionnel » ne s’affiche plus pour un programme qui s’exécute seulement « sans erreur ». Avant de valider une correction, Ivass vérifie qu’elle règle le vrai problème. Il **refuse** la correction si elle fabrique le fichier manquant avec un contenu inventé, avale l’erreur (try/catch ou except vide, SilentlyContinue, 2>$null, exit 0), retire la partie qui échouait, ajoute une simulation ou un « TODO », ou si la sortie se limite à un message comme « Exécution… ». Il essaie alors une autre approche.
- Fichier absent (par ex. « ivass_video_studio.py introuvable ») : Ivass ne l’invente plus. Il le dit clairement, garde votre code d’origine et propose **✍ Demander à Ivass d’écrire ce fichier** en décrivant ce qu’il doit faire.

### 🧠 Écosystème des connecteurs : toutes vos plateformes, une seule intelligence (3.28)
Dans 🔌 Connecteurs, quatre nouveaux onglets :
- **🧠 Centre de commande** : une question (« Montre tous les projets en retard », « Résume l’activité du jour sur toutes mes plateformes »…) ; Ivass interroge **en parallèle** toutes les plateformes reliées et autorisées, lit les éléments utiles, ajoute votre bibliothèque, puis rédige une **analyse croisée sourcée** [C1] : réponse directe, apport de chaque plateforme, liens entre les sources, risques et opportunités, actions conseillées, ce qui manque. Rien n’est modifié sur vos plateformes. Aussi depuis une discussion : `/centre votre question`.
- **🩺 État et droits** : santé de chaque connexion (vérifiée au démarrage puis toutes les 6 h, pannes signalées), reconnecter, désactiver, déconnecter ; **droits par plateforme** (consultable par l’IA, synchronisation, écriture — une écriture désactivée est refusée même en mode Agent) ; **synchronisation incrémentale** vers la bibliothèque (à la demande, chaque heure, toutes les 6 h ou chaque jour : seuls les éléments nouveaux ou modifiés sont relus) ; **journal d’accès** de chaque recherche, lecture et action, exportable en CSV pour un audit.
- **⚡ Automatisations** : Déclencheur (chaque jour à une heure, nouveautés d’une synchronisation, ou manuel) → Analyse par l’IA → Décision → Exécution → Suivi. La note dans la bibliothèque et la notification Windows se font seules ; **toute action sur une plateforme attend votre validation** (file « À valider »). 💡 L’IA peut proposer des automatisations adaptées à vos plateformes.
- **🛠 Créer un connecteur** : collez l’adresse d’une spécification **OpenAPI / Swagger** (ou choisissez le fichier) : Ivass lit l’adresse de l’API, l’authentification et les routes, crée et teste le connecteur, le rend interrogeable par le centre de commande et synchronisable route par route. Lecture seule.
- **Catalogue** : 217 plateformes, avec les ERP (SAP, Odoo, NetSuite, Sage, Dynamics 365, Oracle), PostgreSQL, MySQL, SQL Server, Redis, Elasticsearch, Azure DevOps, Kubernetes, Adobe Commerce, BigCommerce.

### 🌍 Publication du Savoir Ivass réparée (3.27.1)
- Quand le jeton « Savoir » est refusé (expiré, sans droit d’écriture, ou limité à un autre dépôt), Ivass publie automatiquement avec le **jeton du fondateur** (celui de « 🚀 Publier »), sans rien écrire avec le jeton refusé.
- Message précis : jeton expiré, droit « Contents » manquant ou dépôt non autorisé. Nouveau bouton **🔍 Vérifier les jetons** (avec la date d’expiration).

### 🎨 Ivass crée vos images et vos vidéos dans la discussion (3.27)
- Écrivez simplement « **génère une image** d’un phare au coucher du soleil, style aquarelle », « **crée une vidéo** TikTok de 30 secondes en 4K… », « fais un **logo** avec le texte “IVASS” » — ou joignez une photo et écrivez « **anime cette image** ». L’image ou la vidéo apparaît **dans la conversation**, avec 💾 Enregistrer, ↗ Ouvrir, 🔁 Nouvelle version, 🎬 En faire une vidéo, 🔍 Refaire en 4K.
- **Directeur artistique** : Ivass comprend la demande en français (format 16:9, vertical 9:16, carré, affiche ; qualité HD, Full HD, 4K, 8K ; durée ; nombre d’images ; style ; cadrage ; mouvement de caméra ; lumière ; ambiance ; dialogue et son ; texte exact à écrire ; « sans personnes »…), puis écrit un prompt professionnel en anglais, adapté à chaque moteur. Le prompt utilisé est visible sous le résultat.
- **Sans aucune clé** : un générateur d’images gratuit (Pollinations.ai) prend le relais — désactivable.
- **Vidéos** : nouveau moteur **Google Gemini Omni Flash** (720p, 1080p et **4K** agrandis par Google, son et dialogues). Les modèles « Veo 3.1 Preview », **arrêtés par Google le 22 octobre 2026**, sont remplacés automatiquement (Omni Flash, Veo 3). Une vidéo plus longue qu’un moteur ne le permet est découpée en plans cohérents puis assemblée. Si un moteur refuse (quota, clé, modèle arrêté), Ivass passe au suivant tout seul.
- **Aucun moteur vidéo relié** : Ivass compose un **diaporama animé** à partir d’images IA (mouvement de caméra lent, fondus) et le dit clairement.
- **4K honnête** : quand un moteur ne produit pas la 4K, Ivass l’annonce et agrandit (Real-ESRGAN si installé, sinon FFmpeg).

### 🔌 Nouvel outil « Connecteurs » dans la barre de menu
- **Se connecter avec Google** : un clic ouvre la page officielle de Google ; vous créez la clé, vous la copiez, Ivass la **reconnaît toute seule**, la vérifie, la range chiffrée et l’efface du presse-papiers. Même chose pour OpenAI, Claude, Hugging Face, OpenRouter, Groq, Mistral, DeepSeek, Grok, Perplexity (connexion Google, Microsoft, GitHub ou e-mail).
- **Mes plateformes IA** : ChatGPT, Gemini, Copilot, Claude, Perplexity, Le Chat, DeepSeek, Grok, Midjourney, Leonardo, Ideogram, Firefly, Canva, Runway, Kling, Pika, Luma, Hailuo, CapCut, Suno, ElevenLabs… **plusieurs comptes par plateforme**, chacun dans sa fenêtre isolée (connexion par e-mail) ou dans votre **profil Chrome / Edge** (connexion Google). Ivass n’enregistre aucun mot de passe et n’agit jamais à votre place dans ces pages.
- **Images et vidéos** : générateurs disponibles, moteur préféré, création automatique dans la discussion.

### 📥 Bibliothèque : beaucoup plus de formats
- Importez maintenant des **PDF, Word, Excel, PowerPoint, OpenDocument**, du **code** (.py, .js, .ts, .java, .cs, .php, .sql, .go, .rs…), CSV, HTML, YAML… Les longs documents sont découpés en parties pour de meilleures réponses.

### 👆 Plus de fenêtre Windows Hello au démarrage (3.26.1)
- La fenêtre « Sécurité Windows — Déverrouiller votre compte Ivass AI » ne s'ouvre **plus toute seule** à chaque lancement.
- Si la protection biométrique est activée, les réglages sensibles du compte restent protégés : le code PIN n'est demandé **que si vous cliquez sur « 👆 Déverrouiller »** dans ⭐ Versions › 👤 Compte.
- Pour ne plus jamais la voir : ⭐ Versions › 👤 Compte › 👆 Déverrouiller (une dernière fois) › 🔐 Sécurité › 👆 Biométrie → désactivé.

### 🎼 Ivass se sert enfin de tout ce que vous avez rattaché et installé
- **Plateformes rattachées consultées toutes seules selon le sujet**, sans avoir à les nommer : une erreur de code → Stack Overflow, npm & PyPI, GitHub ; une question scientifique ou d'IA → arXiv, OpenAlex ; un modèle ou un jeu de données → Hugging Face ; des statistiques → data.gouv.fr ; une définition, une personne, un lieu → Wikipédia ; vos sites web et dossiers rattachés pour les questions techniques. La meilleure réponse est **lue** (pas seulement le titre), nettoyée des consignes cachées et **citée [R1]**.
- La **🔎 Recherche approfondie** interroge aussi toutes ces plateformes, en plus du web, du Savoir ouvert et de la bibliothèque.
- **Vos outils installés** (Python, Node.js, Git, Docker, Go, Rust, .NET, Java…) sont connus d'Ivass : il propose du code et des commandes qui tournent sur **votre** PC, avec vos versions, et signale un outil absent (PHP…) avec sa commande d'installation.
- **Catalogue des 201 intégrations** : une plateforme citée (Airtable, Asana, Stripe…) → Ivass donne sa vraie méthode d'authentification, sa documentation officielle et la façon de la relier, au lieu d'inventer.
- Ivass connaît vos **rattachements** (Notion, Todoist, serveurs MCP…) et propose le mode 🤖 Agent pour agir dedans.
- Réglable : ⚙️ Paramètres › Réglages › 📚 Connaissances.


- Ivass ne doit plus jamais livrer un code qui **fait semblant** : un script qui affiche « diagnostic terminé, 0 problème » sans rien vérifier, une « simulation », un résultat écrit en dur, des modules ou des paramètres jamais utilisés.
- **Contrôle automatique de chaque code livré** : analyse du code (actions réelles derrière chaque message, imports et paramètres inutilisés, fonctions vides qui annoncent un succès) et **vérification de la syntaxe sans exécuter le programme** (Python et JavaScript).
- Un défaut trouvé déclenche **toujours** une correction, même si le contrôle qualité est désactivé : Ivass explique en clair ce qui n'allait pas, puis donne le **code corrigé complet** qui fait vraiment ce qu'il annonce, ou demande l'information qui lui manque (fichier à ouvrir, commande, message d'erreur).
- Le contrôle qualité voit maintenant **la discussion récente** : il vérifie que la réponse traite le vrai problème (par exemple le fichier qui pose souci), pas un sujet voisin.


- **L'historique des discussions passe en premier** : il garde toujours au moins un tiers de la hauteur, même sur un petit écran.
- « ＋ Nouvelle discussion » tout en haut ; le menu des outils en grille d'icônes compacte (nom au survol), ou en liste par groupes (bouton ▤), qui ne déborde plus.
- ⭐ Versions rejoint la rangée du bas ; les filtres tiennent sur une ligne ; 🧰 Outils & API n'a plus la même icône que la console.

 et contrôle qualité IVASS-QA
- Ivass travaille comme une **équipe complète d'experts** (CTO, architecte, développeur senior, cybersécurité, juriste, business, UX, cloud…) : il analyse les besoins explicites et cachés, les contraintes, les risques et les opportunités avant de répondre.
- **Projets, logiciels, stratégies** : réponse en rubriques (Analyse, Diagnostic, Solution, Architecture, Plan d'exécution, Risques, Optimisations, Évolutions futures, Guide utilisateur, Étapes suivantes) ; pour une idée, quatre niveaux **MVP · Startup · Enterprise · Mondiale** ; la documentation utile (cahier des charges, guides, feuille de route…) est proposée.
- **Question simple → réponse simple et juste** : pas de remplissage.
- **🛡 IVASS-QA** : une seconde IA **relit vraiment** chaque réponse de projet, de code ou de stratégie (bugs, sécurité, RGPD, faisabilité, business) et ajoute en dessous ce qu'elle a vérifié, les problèmes trouvés **avec leurs corrections**, les hypothèses et le niveau de confiance.
- Réglables dans ⚙️ Paramètres › Réglages › 💬 Réponses et intelligence (Automatique, Toujours complet ou Désactivé).


- **🔎 Recherche approfondie** (nouveau bouton, ou écrivez « fais une recherche sur… ») : Ivass prépare plusieurs recherches, lit des pages web, le Savoir ouvert et votre bibliothèque, rédige une réponse **sourcée [W1] [S1]**, puis **vérifie les faits** avant de vous l'afficher.
- **Plus de hors-sujet** : une fiche de la bibliothèque n'est jointe à la question que si elle en parle vraiment.
- **Réponses instantanées plus prudentes** : seulement pour la même question (ou une réponse que vous avez notée 👍), jamais quand une version ou un nombre change.
- **Fini les boucles** : un passage qui se répète est coupé, retiré de l'écran et la réponse reprend sans répéter. Quand vous écrivez « ça ne marche toujours pas », Ivass cherche la cause et **change d'approche** au lieu de redonner la même solution. L'Agent ne refait plus trois fois la même action.

### ⚙️ Paramètres réorganisés et 📍 localisation
- Les réglages sont rangés par **rubriques** (Apparence, Réponses et intelligence, Connaissances, Recherche web, Localisation, Fonctionnement, Instructions), avec une **recherche** pour trouver un réglage.
- **📍 Localisation** (désactivée par défaut) : votre ville choisie, détectée automatiquement (approximative) ou précise via Windows. Ivass s'en sert pour la météo sans préciser la ville, l'heure locale et « près de chez moi ». Seules la ville et l'heure locale sont données à l'IA.

### 🛡 Sécurité
- Moteur Electron mis à jour (version 44, maintenue) et exécutable verrouillé (fusibles : impossible de le détourner en Node.js ou d'y injecter du code au démarrage).
- Seule la fenêtre d'Ivass AI peut appeler le cœur de l'application ; les liens ne s'ouvrent que s'ils sont web ou e-mail ; la fenêtre principale ne peut plus être redirigée vers une autre page locale.
- Dépendance vulnérable corrigée (0 faille connue).

, une grande base de connaissances libre
- Ivass AI dispose d'une **base centrale de savoir libre** (objectif : plus de 5 Go de texte) : **Wikipédia** en français et en anglais, les **documentations officielles** de 57 langages et outils (JavaScript, Python, Node, React, SQL, Docker…), des **livres du domaine public** et des **jeux ouverts de questions-réponses**. Chaque document garde son **lien et sa licence**.
- Chaque PC en garde une **copie partielle** (vous choisissez les collections et la place maximale : 0,5 à 50 Go). Ivass y cherche **hors ligne et sans clé d'API**, puis cite ses sources **[S1], [S2]…** dans la réponse.
- 📚 Bibliothèque › **Savoir ouvert** : mise à jour de la copie (chaque paquet est vérifié par empreinte SHA-256), recherche directe, activation ou désactivation.
- Rien de personnel n'est envoyé : la copie est seulement téléchargée.

 que celui des grandes plateformes d'IA
- **Adresse e-mail vérifiée** par un code à 6 chiffres, puis **mot de passe** (10 caractères minimum, jauge de robustesse, mots de passe courants refusés). Le mot de passe n'est **jamais envoyé** : il est étiré sur votre appareil (PBKDF2-SHA-256, 600 000 tours) et seul le résultat part au serveur.
- **Double authentification (2FA)** : code à 6 chiffres de votre application d'authentification (Google Authenticator, Microsoft Authenticator, 2FAS…), QR code sur PC, lien direct sur téléphone, **10 codes de secours**.
- **Appareils de confiance** : un nouvel appareil est confirmé par un code envoyé par e-mail ; vous voyez et retirez vos appareils de confiance, et déconnectez tous les autres appareils en un clic.
- **Mot de passe oublié** : code par e-mail (+ code 2FA si elle est activée) ; tous les appareils sont déconnectés par sécurité.
- 👆 **Biométrie** quand l'appareil le permet : **Windows Hello** (visage, empreinte), **Touch ID** sur Mac, **empreinte / visage** sur Android, **Face ID / Touch ID** sur iPhone — déverrouille le compte au démarrage et confirme les actions sensibles. Votre empreinte et votre visage restent dans l'appareil.
- Protection contre la recherche d'adresses inscrites, limites de tentatives, alertes par e-mail.

### 🖥 Interface mesurée au pixel
- Plus aucun nom coupé dans le menu (« Recherche a… », « Bibli… », « Rattach… ») : les noms passent à la ligne, les compteurs sont des pastilles, le menu a de la place pour les futurs outils et la barre latérale s'élargit à la souris.
- **Adaptation automatique à l'écran** : taille de l'écran, densité de pixels et type de pointeur détectés ; zoom choisi tout seul (petit portable, Full HD, QHD, 4K, tablette Windows) ou réglé dans ⚙ Paramètres › Général › Taille de l'interface.
- Audit d'affichage sur 10 écrans (1024 × 640 à 4K) et plusieurs langues : textes, boutons, onglets, menus et fenêtres vérifiés en pixels ; l'interrupteur qui sortait de son rail est corrigé.

### 🤖 Agent : plus jamais bloqué sur une commande
- Un **serveur** lancé par l'agent (`node backend/src/main.js`, `npm start`, `nest start`, `uvicorn`, `python manage.py runserver`…) ne se termine jamais tout seul : Ivass vérifie qu'il **démarre**, puis l'arrête et continue la mission en vous donnant la commande pour le lancer vous-même.
- **Délai dépassé** ou bouton **■ Arrêter** : toute la chaîne de processus est arrêtée (sous Windows, `cmd.exe` **et** le programme lancé), et l'agent reprend la main.

### 🧭 Menu plus compact
- Les outils prennent moins de place ; la barre du bas (⭐ Versions, ⚙ Paramètres, 📣, 📤) et vos discussions restent **toujours visibles**, même sur un petit écran.
- Chaque groupe du menu (Travailler, Créer, Développer, Connaissances, Protéger) se **replie d'un clic** ; Ivass s'en souvient.
- Les compteurs sont abrégés (19 626 → 19,6k).

### ⚖️ Mentions légales complétées
- Éditeur et vendeur : **IVASS SERVICES**, SARL, SIRET 940 702 780 00013, 61 rue de Lyon, 75012 Paris — contact : **ivass.contact@gmail.com** (CGU, CGV, politique de confidentialité, page de téléchargement).

### 📧 Comptes : e-mails de vérification et de mot de passe oublié
- Envoi par **Brevo** (sans domaine : expéditeur ivass.contact@gmail.com, 300 e-mails/jour gratuits) ou **Resend** (avec votre domaine) — au choix dans `activer-comptes.bat`.
- Tant que les comptes ne sont pas ouverts sur le serveur, plus de formulaire inutilisable : un message clair à la place.
- Paiements pas encore ouverts : « Bientôt disponible » au lieu de boutons d'achat actifs.
- Menu : les pastilles (20k, 15…) ne recouvrent plus les noms ; si un nom ne tient pas (police Windows, langue), le menu passe sur une colonne.
