/* 🎵 3.71 : Centre musique — cœur partagé PC et téléphone (même fichier des deux côtés).
   Catégories et sous-catégories, profils de voix, ambiances, prompt ACE-Step, analyse et structure des paroles. Aucun réseau. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.IvassMusique = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // plus (3.111) : note (ce que c'est), seul (ce qu'on joue quand il n'y a pas de paroles, pour un style fait pour la voix), patine (son d'époque proposé)
  const s = (id, nom, style, bpm, ton, plus) => ({ id, nom, style, bpm, ton, ...plus });
  const CATEGORIES = [
    { id: 'kabyle', icone: '🏔', nom: 'Kabyle et amazigh', sous: [
      s('kabyle-fete', 'Kabyle festif (urar)', 'Kabyle folk wedding music, mandole, bendir frame drum, derbouka, ghaita oboe, ajouwaq reed flute, joyful handclaps, group vocals, zgharit', 118, 'D minor'),
      s('kabyle-chanson', 'Chanson kabyle moderne', 'Modern Kabyle song, mandole, acoustic guitar, violin, derbouka, soulful vocals, warm and melodic', 96, 'A minor'),
      s('achewiq', 'Achewiq (chant a cappella)', 'Kabyle a cappella chant, achewiq, slow, ornamented melismatic vocals, natural reverb, no instruments', 60, 'E minor'),
      s('kabyle-engage', 'Chanson engagée (style années 70-80)', 'Kabyle protest folk song, acoustic guitar, mandole, flute, poetic storytelling vocals, steady rhythm', 100, 'G minor'),
      s('chaoui', 'Chaoui (Aurès)', 'Chaoui Berber music from Aures, gasba reed flute, bendir, powerful vocals, trance-like rhythm', 110, 'D minor'),
      s('desert', 'Blues du désert (touareg)', 'Tuareg desert blues, electric guitar, tinde drum, hand claps, hypnotic groove, call and response vocals', 104, 'E minor'),
    ] },
    { id: 'kabyle-ancien', icone: '🏺', nom: 'Kabyle ancien (vers 1900)', sous: [
      s('kab1900-isefra', 'Isefra, poèmes chantés', 'Early 1900s Kabyle sung poetry, solo elderly male voice, free rhythm, long ornamented melismatic phrases, narrow modal melody, stone room, unaccompanied', 58, 'D minor', { seul: 'solo ajouaq reed flute playing a slow free-rhythm Kabyle modal melody, stone room, sparse', patine: 'cylindre', note: 'Le poète dit et chante ses vers, sans instrument, dans l’esprit de Si Mohand ou-Mhand (mort en 1905).' }),
      s('kab1900-berger', 'Flûte du berger (ajouaq)', 'Solo Kabyle shepherd reed flute ajouaq, breathy tone, free rhythm, modal ornaments, mountain echo, wind, very sparse', 62, 'E minor', { patine: 'cylindre', note: 'Flûte de roseau seule, dans la montagne.' }),
      s('kab1900-idebbalen', 'Idebbalen (tambours et ghaita)', 'Traditional Kabyle idebbalen troupe, two loud ghaita oboes in unison, large tbel double-headed drums, bendir frame drum, outdoor village celebration, raw, driving 6/8', 112, 'D minor', { patine: 'cylindre', note: 'La troupe des fêtes : hautbois ghaita, gros tambours, bendir.' }),
      s('kab1900-urar', 'Urar des femmes', 'Traditional Kabyle women urar, group female vocals call and response, bendir frame drum, hand claps, ululation, 6/8, courtyard, no modern instruments', 116, 'A minor', { seul: 'bendir frame drums and hand claps in 6/8, courtyard, traditional Kabyle women celebration rhythm', patine: 'cylindre', note: 'Chant de fête des femmes, réponses en chœur, bendir et mains.' }),
      s('kab1900-henne', 'Tibugharin (chants du henné)', 'Kabyle henna ceremony praise songs, solo woman answered by women choir, slow solemn 6/8, unaccompanied, ululation, tender', 66, 'D minor', { seul: 'slow solemn bendir frame drum and soft ajouaq reed flute, henna ceremony mood', patine: 'cylindre', note: 'Chants de bénédiction pour les mariés, lents et solennels.' }),
      s('kab1900-azuzen', 'Azuzen (berceuse)', 'Traditional Kabyle lullaby, intimate solo mother voice, very soft, rocking rhythm, unaccompanied, small stone house', 56, 'A minor', { seul: 'very soft solo reed flute lullaby, rocking rhythm, intimate', patine: 'cylindre', note: 'La mère endort son enfant.' }),
      s('kab1900-amour', 'Ahiha (chant d’amour)', 'Old Kabyle women love song, solo female voice, short verses, ornamented, longing, unaccompanied, outdoor spring echo', 64, 'E minor', { seul: 'solo ajouaq reed flute, longing ornamented love melody, outdoor echo', patine: 'cylindre', note: 'Courts couplets d’amour des femmes, chantés loin des oreilles.' }),
      s('kab1900-travail', 'Chants de travail (tiwizi)', 'Kabyle olive harvest work song, leader and group vocals call and response, steady stamping rhythm, wooden sticks, outdoor, unaccompanied', 84, 'G minor', { seul: 'steady stamping and wooden sticks work rhythm, bendir frame drum, outdoor', patine: 'cylindre', note: 'Olives, moisson, entraide : un meneur, un groupe.' }),
      s('kab1900-adekker', 'Adekker (chant religieux)', 'Kabyle religious brotherhood vigil chant, deep male choir in unison, call and response, slow hypnotic repetition, unaccompanied, reverberant hall', 60, 'D minor', { seul: 'deep slow drone and low frame drum, solemn vigil mood, reverberant hall', patine: 'cylindre', note: 'Veillées chantées des confréries, voix d’hommes à l’unisson.' }),
      s('kab1900-conte', 'Veillée et conte (tamacahut)', 'Quiet Kabyle fireside storytelling underscore, soft ajouaq reed flute, gentle bendir touches, crackling fire, warm and mysterious', 60, 'A minor', { note: 'Fond discret pour raconter une histoire au coin du feu.' }),
      s('kab1940-exil', 'Chanson de l’exil (Paris, années 1930-50)', '1940s Algerian immigrant cafe song in Paris, male vocals, mandole, violin, darbuka, accordion touch, nostalgic exile, intimate live recording', 88, 'G minor', { patine: '78tours', note: 'Les cafés d’émigrés. Le mandole n’apparaît que dans les années 1930 : il est donc ici, pas dans les styles de 1900.' }),
      s('kab-hybride', 'Kabyle ancien et orchestre (film)', 'Cinematic score blending ancient Kabyle ajouaq reed flute, bendir and ghaita with dark strings and low drones, epic mountain landscape', 78, 'D minor', { note: 'Pour un film historique : instruments anciens et cordes de cinéma.' }),
    ] },
    { id: 'resistance', icone: '✊', nom: 'Résistance et mémoire', sous: [
      s('res-kabyle-1871', 'Résistance kabyle (1857-1871)', 'Kabyle mountain resistance song, deep male group vocals, large tbel war drums, ghaita oboe calls, bendir, proud and defiant, 19th century, no modern instruments', 92, 'D minor', { patine: 'cylindre', seul: 'large tbel war drums, ghaita oboe calls, bendir, proud and defiant mountain resistance', note: 'L’esprit des soulèvements du XIXe siècle : tambours, ghaita, voix d’hommes.' }),
      s('res-maquis', 'Marche des maquisards (années 1950)', 'Determined march of mountain fighters, male choir, snare drum, low strings, acoustic guitar, 1950s, courage, steady footsteps rhythm', 104, 'D minor', { patine: 'radio' }),
      s('res-femmes', 'Femmes de la résistance', 'Courageous solo female vocals, frame drum heartbeat, reed flute, rising strings, dignity and determination, cinematic', 80, 'A minor'),
      s('res-clandestin', 'Mission clandestine (tension)', 'Tense resistance film underscore, muted bendir pulse, low cello ostinato, whispering reed flute, heartbeat bass drum, danger, restrained', 88, 'C minor'),
      s('res-hymne', 'Hymne solennel', 'Solemn anthem, full choir, brass, snare drum rolls, timpani, strings, dignified and uplifting', 84, 'C major'),
      s('res-martyrs', 'Hommage aux disparus', 'Mournful memorial music, solo violin, distant choir, slow frame drum, funeral procession, respectful silence between phrases', 54, 'C minor'),
      s('res-prison', 'Chant de prison', 'Prison song, lone male vocals, bare stone reverb, slow foot stomps and chain-like percussion, sorrow and defiance', 66, 'E minor', { seul: 'slow foot stomps, chain-like percussion, lone mournful violin, bare stone reverb' }),
      s('res-exil', 'Exilés et déportés', 'Song of deported exiles, sea waves, slow accordion drone, ajouaq reed flute, nostalgic male vocals, longing for the homeland', 68, 'G minor'),
      s('res-partisans', 'Partisans (Europe, années 1940)', '1940s partisan song, whistled melody, male choir, snare drum, accordion, marching rhythm, clandestine then powerful', 100, 'E minor', { patine: '78tours' }),
      s('res-liberte', 'Jour de la liberté', 'Joyful liberation celebration, ululations, drums, ghaita oboe, brass, crowd clapping, triumphant and emotional', 120, 'D major'),
      s('res-contestation', 'Chanson contestataire', 'Protest song, acoustic guitar, harmonica, sincere storytelling vocals, crowd joining the chorus', 98, 'G major'),
    ] },
    { id: 'maghreb', icone: '🪕', nom: 'Maghreb', sous: [
      s('chaabi', 'Chaâbi algérois', 'Algerian chaabi, mandole, banjo, piano, violin, derbouka, tar, nostalgic soulful vocals', 92, 'G minor'),
      s('rai', 'Raï', 'Algerian rai, synthesizer, darbuka, drum machine, accordion, gasba flute, energetic emotional vocals', 108, 'A minor'),
      s('andalou', 'Andalou (nouba)', 'Andalusian nouba, oud, rebab, violin, qanun, tar frame drum, mandole, refined classical vocals', 80, 'D minor'),
      s('gnawa', 'Gnawa', 'Gnawa trance music, guembri bass lute, qraqeb metal castanets, hand claps, call and response chants', 112, 'F minor'),
      s('malouf', 'Malouf', 'Tunisian malouf, oud, violin, ney, darbuka, tar, ensemble vocals, elegant', 88, 'C minor'),
      s('hawzi', 'Hawzi (Tlemcen)', 'Algerian hawzi from Tlemcen, rebab, violin, mandolin, tar, darbuka, gentle poetic vocals', 84, 'G major'),
      s('rai-80', 'Raï des années 80', '1980s Algerian pop rai, analog synths, drum machine, trumpet, bass, rebellious vocals', 112, 'A minor'),
      s('staifi', 'Staïfi (Sétif)', 'Algerian staifi party music, fast synthesizer zorna melody, darbuka, energetic male vocals, dance', 140, 'D minor'),
      s('ahellil', 'Ahellil (Gourara)', 'Ahellil from Gourara oasis, slow group vocals in a circle, bengri lute, flute, hand claps, hypnotic, nocturnal', 72, 'D minor', { seul: 'bengri lute, low flute, slow hypnotic hand claps, nocturnal oasis circle' }),
      s('chaabi-marocain', 'Chaâbi marocain', 'Moroccan chaabi, violin held upright, darbuka, bendir, call and response vocals, 6/8 festive', 128, 'A minor'),
      s('ahidous', 'Ahidous (Moyen Atlas)', 'Middle Atlas ahidous, large group vocals, many bendir frame drums, slow to fast 5/8 groove, outdoor dance', 100, 'E minor', { seul: 'many bendir frame drums in a slow to fast 5/8 groove, outdoor Amazigh dance' }),
      s('mezoued', 'Mezoued (Tunisie)', 'Tunisian mezoued bagpipe, darbuka, bendir, popular party vocals, raw energy', 124, 'D minor'),
    ] },
    { id: 'orient', icone: '🌙', nom: 'Orient', sous: [
      s('oriental', 'Oriental', 'Oriental Arabic music, oud, qanun, ney flute, riq, darbuka, string ensemble, maqam melody', 90, 'D minor'),
      s('tarab', 'Tarab (grand orchestre)', 'Egyptian tarab orchestra, violins, oud, qanun, accordion, riq, emotional long vocal phrases', 76, 'C minor'),
      s('danse-orientale', 'Danse orientale', 'Belly dance music, darbuka solo, saidi rhythm, mizmar, accordion, festive', 120, 'D minor'),
      s('khaliji', 'Khaliji', 'Khaliji Gulf music, oud, hand claps, percussion, group vocals, rhythmic', 100, 'A minor'),
      s('turc', 'Turc et anatolien', 'Turkish Anatolian music, baglama saz, kanun, ney, darbuka, kemence, modal melody', 96, 'E minor'),
    ] },
    { id: 'urbain', icone: '🎤', nom: 'Pop et urbain', sous: [
      s('pop', 'Pop', 'Modern pop song, catchy hook, synths, punchy drums, bass, polished production', 116, 'C major'),
      s('rnb', 'R&B', 'Contemporary R&B, smooth keys, warm bass, laid-back drums, silky vocals', 88, 'F minor'),
      s('rap', 'Rap / hip-hop', 'Hip-hop beat, boom bap drums, deep bass, sampled piano, rap vocals with clear flow', 90, 'A minor'),
      s('trap', 'Trap', 'Trap beat, 808 bass, fast hi-hats, dark synths, modern rap vocals', 140, 'C minor'),
      s('electro', 'Électro / house', 'Deep house, four on the floor kick, warm bass, chords, vocal chops, club mix', 124, 'A minor'),
      s('lofi', 'Lo-fi', 'Lo-fi hip-hop, vinyl crackle, mellow jazzy piano, soft drums, relaxing', 75, 'D major'),
      s('rap-kabyle', 'Rap kabyle', 'Kabyle hip-hop, trap drums, sampled mandole riff, bendir accents, deep bass, assertive rap vocals', 92, 'D minor'),
      s('drill', 'Drill', 'Drill beat, sliding 808 bass, sharp hi-hats, dark piano, aggressive rap vocals', 142, 'C# minor'),
      s('rap-melo', 'Rap mélodique', 'Melodic rap, emotional guitar loop, soft 808, autotuned vocals', 130, 'G minor'),
      s('techno', 'Techno', 'Driving techno, hard kick, hypnotic synth loop, warehouse atmosphere', 132, 'A minor'),
      s('trance', 'Trance', 'Uplifting trance, supersaw leads, rolling bass, euphoric breakdown', 138, 'E minor'),
      s('dnb', 'Drum and bass', 'Drum and bass, fast breakbeat, deep reese bass, atmospheric pads', 174, 'F minor'),
      s('phonk', 'Phonk', 'Phonk, distorted cowbell melody, heavy 808, dark drift energy', 150, 'C# minor'),
      s('indie-pop', 'Pop indépendante', 'Indie pop, dreamy guitars, soft drums, warm synths, intimate vocals', 108, 'D major'),
      s('chanson-fr', 'Chanson française', 'French chanson, accordion, piano, acoustic guitar, expressive storytelling vocals', 96, 'A minor'),
      s('soul', 'Soul', 'Classic soul, horn section, organ, warm bass, passionate vocals', 92, 'G major'),
      s('gospel', 'Gospel', 'Gospel, powerful choir, Hammond organ, piano, claps, uplifting', 88, 'A# major'),
    ] },
    { id: 'monde', icone: '🌍', nom: 'Musiques du monde', sous: [
      s('afrobeat', 'Afrobeat', 'Afrobeat, highlife guitar, horns, talking drum, groovy bass, joyful vocals', 108, 'G major'),
      s('flamenco', 'Flamenco', 'Flamenco, nylon guitar rasgueado, palmas hand claps, cajon, passionate vocals', 110, 'E minor'),
      s('reggae', 'Reggae', 'Reggae, offbeat guitar skank, deep bass, one drop drums, organ, relaxed vocals', 76, 'G major'),
      s('bossa', 'Bossa nova', 'Bossa nova, nylon guitar, soft brushes, upright bass, gentle vocals', 128, 'D major'),
      s('amapiano', 'Amapiano', 'Amapiano, log drum bass, soft piano chords, shakers, laid-back groove', 113, 'F minor'),
      s('coupe-decale', 'Coupé-décalé', 'Ivorian coupe-decale, fast percussion, guitar loops, party chants', 130, 'G major'),
      s('soukous', 'Rumba congolaise et soukous', 'Congolese soukous, sparkling interlocking guitars, rolling bass, joyful vocals', 124, 'C major'),
      s('mandingue', 'Mandingue (kora)', 'Mandinka music, kora harp, balafon, calabash, warm griot vocals', 92, 'F major'),
      s('zouk', 'Zouk', 'Zouk love, soft synths, zouk drum pattern, warm bass, romantic vocals', 94, 'G major'),
      s('salsa', 'Salsa', 'Salsa, brass section, montuno piano, congas, timbales, energetic vocals', 180, 'A minor'),
      s('samba', 'Samba', 'Brazilian samba, surdo, tamborim, cavaquinho, carnival energy', 100, 'D major'),
      s('tango', 'Tango', 'Argentine tango, bandoneon, violin, piano, dramatic staccato rhythm', 122, 'D minor'),
      s('reggaeton', 'Reggaeton', 'Reggaeton, dembow rhythm, deep bass, catchy synth, Latin vocals', 95, 'B minor'),
      s('fado', 'Fado', 'Portuguese fado, Portuguese guitar, nylon guitar, melancholic vocals', 72, 'A minor'),
      s('rebetiko', 'Rebetiko (Grèce)', 'Greek rebetiko, bouzouki, baglamas, guitar, smoky tavern vocals', 82, 'D minor'),
      s('balkans', 'Fanfare des Balkans', 'Balkan brass band, fast trumpets, tuba, davul drum, wild wedding energy', 150, 'D minor'),
      s('celtique', 'Celtique', 'Celtic folk, fiddle, tin whistle, bodhran, acoustic guitar, lively reel', 116, 'D major'),
      s('indien', 'Inde classique', 'Indian classical raga, sitar, tabla, tanpura drone, gradual acceleration', 88, 'C# minor'),
      s('bollywood', 'Bollywood', 'Bollywood dance song, dhol, tabla, strings, bright synths, celebratory vocals', 128, 'A minor'),
      s('japon', 'Japon traditionnel', 'Japanese traditional music, koto, shakuhachi flute, sparse taiko, calm garden', 66, 'D minor'),
      s('chine', 'Chine traditionnelle', 'Chinese traditional music, erhu, guzheng, bamboo flute, graceful pentatonic melody', 76, 'G major'),
      s('kpop', 'K-pop', 'K-pop, punchy electronic drums, bright synths, sudden switches, catchy group vocals', 124, 'F# minor'),
    ] },
    { id: 'rock-jazz', icone: '🎸', nom: 'Rock, folk et jazz', sous: [
      s('rock', 'Rock', 'Rock song, electric guitars, driving drums, bass, energetic vocals', 128, 'E major'),
      s('folk', 'Folk acoustique', 'Acoustic folk, fingerpicked guitar, harmonica, soft percussion, warm storytelling vocals', 96, 'G major'),
      s('jazz', 'Jazz', 'Jazz quartet, piano, upright bass, brushed drums, saxophone, swing feel', 120, 'B flat major'),
      s('blues', 'Blues', 'Blues, electric guitar licks, shuffle rhythm, harmonica, soulful vocals', 84, 'E major'),
      s('hard-rock', 'Hard rock', 'Hard rock, heavy guitar riffs, powerful drums, screaming guitar solo, raspy vocals', 132, 'A minor'),
      s('metal', 'Metal', 'Heavy metal, fast distorted guitars, double kick drums, dark and powerful', 160, 'E minor'),
      s('punk', 'Punk', 'Punk rock, fast power chords, shouted vocals, raw garage sound', 184, 'A major'),
      s('country', 'Country', 'Country, acoustic guitar, pedal steel, fiddle, warm storytelling vocals', 104, 'G major'),
      s('jazz-manouche', 'Jazz manouche', 'Gypsy jazz, acoustic rhythm guitars, virtuoso lead guitar, violin, upright bass', 190, 'A minor'),
      s('jazz-oriental', 'Jazz oriental', 'Oriental jazz, oud, double bass, brushed drums, soft saxophone, modal improvisation', 96, 'D minor'),
    ] },
    { id: 'film', icone: '🎬', nom: 'Film, ambiance et classique', sous: [
      s('epique', 'Épique (bande-annonce)', 'Epic cinematic orchestral, huge drums, brass, choir, rising tension, heroic', 100, 'D minor'),
      s('emotion', 'Émotion (film)', 'Emotional cinematic score, soft piano, strings, slow build, touching', 70, 'C major'),
      s('suspense', 'Suspense', 'Suspense film score, low strings, pulses, dark atmosphere, ticking percussion', 90, 'F minor'),
      s('piano', 'Piano solo', 'Solo piano, intimate, expressive, natural room', 72, 'A minor'),
      s('ambient', 'Ambient', 'Ambient soundscape, evolving pads, soft textures, calm, spacious reverb', 60, 'D major'),
      s('classique', 'Classique (orchestre)', 'Classical orchestra, strings, woodwinds, French horns, timpani, elegant', 96, 'G major'),
      s('historique', 'Film historique', 'Historical drama score, solemn strings, solo woodwind, frame drum, wide landscapes, dignity', 76, 'D minor'),
      s('documentaire', 'Documentaire', 'Documentary underscore, light piano, soft strings, curious and informative, unobtrusive', 92, 'G major'),
      s('comedie', 'Comédie', 'Playful comedy score, pizzicato strings, clarinet, light percussion, mischievous', 118, 'C major'),
      s('sf', 'Science-fiction', 'Science fiction score, analog synth pulses, deep drones, cold strings, vast and futuristic', 84, 'C# minor'),
      s('fantasy', 'Fantastique', 'Fantasy score, harp, celesta, wordless choir, French horns, magical wonder', 86, 'E minor'),
      s('voyage', 'Voyage', 'Travel film music, acoustic guitar, hand percussion, warm strings, freedom and open road', 106, 'D major'),
      s('generique-debut', 'Générique de début', 'Main title theme, memorable melody, full orchestra, confident opening, builds to a clear ending', 100, 'D minor'),
      s('generique-fin', 'Générique de fin', 'End credits music, reflective piano and strings, emotional resolution, warm ending', 82, 'D major'),
      s('victoire', 'Victoire', 'Victory music, bright brass fanfare, soaring strings, celebratory drums', 122, 'C major'),
    ] },
    { id: 'action', icone: '💥', nom: 'Action et aventure', sous: [
      s('act-poursuite', 'Poursuite', 'Fast chase film score, driving string ostinato, taiko drums, brass stabs, relentless energy', 150, 'D minor'),
      s('act-combat', 'Combat', 'Intense battle score, heavy percussion, aggressive low brass, distorted bass hits, fast strings', 140, 'C minor'),
      s('act-hybride', 'Bande-annonce hybride', 'Hybrid trailer music, massive braams, cinematic drums, electronic pulses, rising risers, huge drops', 110, 'D minor'),
      s('act-kabyle', 'Action kabyle', 'Action score with bendir and tbel war drums, piercing ghaita oboe, fast strings, Kabyle mountain chase, 6/8 drive', 138, 'D minor', { note: 'Tambours et ghaita avec des cordes de cinéma.' }),
      s('act-infiltration', 'Infiltration', 'Stealth spy music, muted bass groove, soft ticking hi-hats, sneaky pizzicato strings, tension', 96, 'E minor'),
      s('act-rebours', 'Compte à rebours', 'Countdown tension, ticking clock, pulsing synth bass, rising strings, urgent', 120, 'F minor'),
      s('act-course', 'Course automobile', 'High speed racing music, electronic rock, overdriven guitars, breakbeat drums, adrenaline', 160, 'E minor'),
      s('act-heros', 'Super-héros', 'Heroic superhero theme, bold brass melody, soaring strings, powerful drums, triumphant', 118, 'C major'),
      s('act-aventure', 'Grande aventure', 'Sweeping adventure score, French horns, galloping strings, bright woodwinds, exploration and wonder', 124, 'G major'),
      s('act-guerre', 'Guerre', 'War film score, military snare drums, dark low brass, sustained strings, explosions of percussion, tragic intensity', 90, 'C minor'),
      s('act-martial', 'Arts martiaux', 'Martial arts action, taiko drums, shakuhachi flute, sharp plucked strings, sudden silences', 126, 'A minor'),
      s('act-western', 'Western', 'Spaghetti western, lonely whistle, twangy electric guitar, trumpet, galloping percussion, desert duel', 108, 'D minor'),
    ] },
    { id: 'drame', icone: '🎭', nom: 'Drame', sous: [
      s('dra-intime', 'Drame intime', 'Intimate drama score, felt piano, solo cello, long pauses, fragile and restrained', 62, 'A minor'),
      s('dra-deuil', 'Deuil', 'Grief, slow solo cello lament, soft strings, distant piano notes, deep sadness', 52, 'C minor'),
      s('dra-separation', 'Séparation', 'Heartbreaking farewell music, piano and violin, slow build then emptiness', 64, 'E minor'),
      s('dra-exil', 'Exil et nostalgie', 'Exile drama, ajouaq reed flute over warm strings, soft oud, longing for home, melancholic', 66, 'D minor'),
      s('dra-famille', 'Secrets de famille', 'Quiet family drama, muted piano, sparse strings, unspoken tension, bittersweet', 70, 'G minor'),
      s('dra-tragedie', 'Tragédie', 'Tragic orchestral music, swelling strings, mournful choir, heavy timpani, inevitable fate', 60, 'C minor'),
      s('dra-revelation', 'Révélation', 'Revelation scene, suspended strings, slowly rising harmony, sudden emotional release', 72, 'D minor'),
      s('dra-souvenir', 'Souvenirs d’enfance', 'Childhood memories, music box, soft piano, warm strings, tender nostalgia', 74, 'F major'),
      s('dra-guerre', 'Après la guerre', 'Aftermath of war, solo trumpet far away, low strings, empty landscape, sorrow and dignity', 56, 'B flat major'),
      s('dra-espoir', 'Espoir', 'Hopeful emotional score, piano arpeggios, strings rising from quiet to radiant', 80, 'D major'),
      s('dra-social', 'Drame social', 'Realistic social drama, sparse acoustic guitar, soft drone, understated and human', 78, 'E minor'),
    ] },
    { id: 'amour', icone: '❤️', nom: 'Amour', sous: [
      s('amo-kabyle', 'Chanson d’amour kabyle', 'Tender Kabyle love song, mandole arpeggios, acoustic guitar, soft violin, gentle derbouka, warm emotional vocals', 84, 'A minor'),
      s('amo-ballade', 'Ballade d’amour', 'Romantic ballad, piano, soft strings, emotional vocals, big heartfelt chorus', 72, 'C major'),
      s('amo-duo', 'Duo d’amour', 'Love duet, male and female vocals, acoustic guitar, warm piano, close harmonies', 78, 'G major'),
      s('amo-guitare', 'Sérénade à la guitare', 'Romantic nylon guitar serenade, warm summer night, delicate and intimate', 80, 'E minor'),
      s('amo-impossible', 'Amour impossible', 'Impossible love theme, yearning violin, piano, swelling strings, unresolved ending', 66, 'C# minor'),
      s('amo-oriental', 'Romance orientale', 'Oriental romance, oud, qanun, ney flute, lush string ensemble, passionate vocals', 76, 'D minor'),
      s('amo-slow', 'Slow années 60-70', '1960s slow dance love song, tremolo guitar, organ, doo-wop backing vocals, 12/8 feel', 68, 'F major', { patine: 'vinyle' }),
      s('amo-bolero', 'Boléro', 'Romantic bolero, nylon guitars, bongos, soft trumpet, velvet vocals', 90, 'A minor'),
      s('amo-rnb', 'Slow R&B', 'Sensual slow R&B, electric piano, deep bass, finger snaps, silky vocals', 70, 'E minor'),
      s('amo-valse', 'Valse romantique', 'Romantic waltz in 3/4, strings, accordion, elegant and dreamy', 108, 'D major'),
      s('amo-premier', 'Premier regard', 'First love, light ukulele, glockenspiel, soft piano, innocent and smiling', 100, 'G major'),
      s('amo-rupture', 'Rupture', 'Breakup song, lonely piano, breathy vocals, rainy mood, quiet pain', 68, 'A minor'),
    ] },
    { id: 'ambiance', icone: '🌿', nom: 'Ambiance et détente', sous: [
      s('amb-djurdjura', 'Montagnes du Djurdjura', 'Mountain ambience, distant ajouaq reed flute, soft wind pads, slow drone, wide open space, dawn', 60, 'D minor'),
      s('amb-nuit', 'Nuit étoilée', 'Night ambience, warm pads, sparse piano, crickets, gentle stillness', 58, 'E minor'),
      s('amb-pluie', 'Pluie à la fenêtre', 'Rainy day ambience, soft rain, mellow piano, warm low pads', 64, 'F major'),
      s('amb-mer', 'Bord de mer', 'Seaside ambience, slow waves, airy pads, soft guitar harmonics, peaceful', 62, 'G major'),
      s('amb-desert', 'Désert', 'Desert ambience, low drone, distant ney flute, warm wind, vast and hypnotic', 58, 'D minor'),
      s('amb-cafe', 'Café', 'Cozy coffee shop background, soft jazz guitar, brushed drums, upright bass', 92, 'C major'),
      s('amb-meditation', 'Méditation', 'Meditation music, singing bowls, long evolving pads, no beat, deep calm', 50, 'C major'),
      s('amb-sommeil', 'Sommeil', 'Deep sleep music, very slow soft pads, no percussion, dark and warm', 45, 'A major'),
      s('amb-concentration', 'Concentration', 'Focus music, soft repetitive piano patterns, light electronic textures, steady and unobtrusive', 86, 'A minor'),
      s('amb-espace', 'Espace', 'Space ambient, deep synth drones, shimmering textures, infinite reverb, weightless', 55, 'C# minor'),
      s('amb-marche', 'Vieux marché', 'Old Mediterranean market ambience, light oud, darbuka touches, lively crowd atmosphere, sunny', 98, 'G major'),
      s('amb-lounge', 'Lounge', 'Lounge chill, smooth Rhodes, soft bass, light percussion, elegant evening', 94, 'E minor'),
    ] },
    { id: 'peur', icone: '🕯', nom: 'Peur et mystère', sous: [
      s('peu-horreur', 'Horreur', 'Horror score, dissonant strings, low rumbles, scraping metal, sudden stingers, dread', 70, 'C minor'),
      s('peu-fantome', 'Maison hantée', 'Haunted house, detuned music box, ghostly wordless choir, creaking textures, cold reverb', 62, 'F# minor'),
      s('peu-enquete', 'Enquête policière', 'Crime investigation underscore, muted piano, pulsing bass, subtle electronic ticks, suspicion', 88, 'D minor'),
      s('peu-noir', 'Film noir', 'Film noir jazz, smoky saxophone, upright bass, brushed drums, muted trumpet, rainy city night', 76, 'C minor'),
      s('peu-legende', 'Légende et sorcellerie', 'Dark folk legend, frame drum, low flute, whispering textures, ancient ritual, mysterious', 74, 'D minor'),
      s('peu-thriller', 'Thriller psychologique', 'Psychological thriller, high sustained strings, heartbeat pulse, unsettling piano fragments', 80, 'G# minor'),
    ] },
    { id: 'epoques', icone: '📻', nom: 'Époques', sous: [
      s('epo-medieval', 'Médiéval', 'Medieval music, lute, hurdy-gurdy, recorder, frame drum, modal melody, tavern', 104, 'D minor'),
      s('epo-renaissance', 'Renaissance', 'Renaissance consort, viols, lute, recorders, courtly dance', 96, 'G major'),
      s('epo-baroque', 'Baroque', 'Baroque chamber music, harpsichord, violins, cello continuo, ornate counterpoint', 100, 'D major'),
      s('epo-romantique', 'Romantique (XIXe siècle)', '19th century romantic orchestra, expressive strings, solo piano, rich harmonies', 80, 'E minor'),
      s('epo-ragtime', 'Ragtime (1900)', 'Ragtime piano, 1900s, syncopated right hand, stride bass, cheerful upright piano', 104, 'C major', { patine: 'cylindre' }),
      s('epo-1920', 'Années folles (1920)', '1920s hot jazz, clarinet, banjo, tuba, muted cornet, charleston rhythm', 200, 'F major', { patine: '78tours' }),
      s('epo-swing', 'Swing (1930-40)', '1930s big band swing, brass section, clarinet solo, walking bass, ride cymbal', 168, 'B flat major', { patine: '78tours' }),
      s('epo-musette', 'Musette et guinguette', 'French musette accordion waltz, guitar, upright bass, Parisian ballroom', 176, 'A minor', { patine: '78tours' }),
      s('epo-rocknroll', 'Rock’n’roll (1950)', '1950s rock and roll, slapback guitar, boogie piano, upright bass, upbeat drums, lively vocals', 168, 'A major', { patine: 'radio' }),
      s('epo-yeye', 'Années 60', '1960s beat pop, jangly guitars, organ, tambourine, close harmony vocals', 132, 'E major', { patine: 'vinyle' }),
      s('epo-funk', 'Funk et disco (1970)', '1970s disco funk, slap bass, wah guitar, string stabs, four on the floor, joyful vocals', 118, 'E minor', { patine: 'vinyle' }),
      s('epo-synthwave', 'Synthwave (1980)', '1980s synthwave, analog synths, gated reverb drums, arpeggiated bass, neon night drive', 110, 'A minor'),
      s('epo-eurodance', 'Eurodance (1990)', '1990s eurodance, bright synth riffs, pounding kick, energetic female hook vocals', 138, 'A minor'),
    ] },
    { id: 'pratique', icone: '🧸', nom: 'Enfants, pub et événements', sous: [
      s('comptine', 'Comptine', 'Children song, ukulele, glockenspiel, claps, cheerful simple melody', 110, 'C major'),
      s('berceuse', 'Berceuse', 'Lullaby, music box, soft harp, gentle and slow, soothing', 60, 'F major'),
      s('jingle', 'Jingle publicitaire', 'Upbeat commercial jingle, bright synths, claps, catchy short hook, positive', 120, 'C major'),
      s('corporate', 'Entreprise (présentation)', 'Corporate background music, light piano, plucks, soft drums, inspiring', 105, 'G major'),
      s('mariage', 'Mariage et fête', 'Festive wedding music, percussion, joyful melody, celebratory group vocals', 120, 'D major'),
      s('jeu-8bits', 'Jeu vidéo 8 bits', 'Chiptune video game music, square wave melody, fast arpeggios, cheerful adventure', 140, 'C major'),
      s('jeu-rpg', 'Jeu de rôle (exploration)', 'Role playing game exploration theme, flute, harp, warm strings, peaceful village, loopable', 88, 'F major'),
      s('podcast', 'Podcast (intro)', 'Podcast intro music, light groove, warm bass, clean guitar, friendly and modern', 102, 'G major'),
      s('sport', 'Sport', 'Sports motivation music, big drums, electric guitar riffs, claps, unstoppable energy', 140, 'E minor'),
      s('noel', 'Noël', 'Christmas music, sleigh bells, celesta, warm strings, cozy and joyful', 104, 'C major'),
      s('anniversaire', 'Anniversaire', 'Birthday party song, claps, ukulele, bright brass, cheerful group vocals', 124, 'G major'),
    ] },
  ];
  const VOIX = [
    { id: 'instrumental', nom: 'Instrumental (sans voix)', tags: '' },
    { id: 'homme-doux', nom: 'Homme, voix douce', tags: 'soft male vocals, warm tone' },
    { id: 'homme-puissant', nom: 'Homme, voix puissante', tags: 'powerful male vocals, strong belting' },
    { id: 'homme-grave', nom: 'Homme, voix grave', tags: 'deep baritone male vocals' },
    { id: 'homme-rauque', nom: 'Homme, voix rauque', tags: 'raspy male vocals, gritty texture' },
    { id: 'femme-douce', nom: 'Femme, voix douce', tags: 'soft female vocals, gentle and breathy' },
    { id: 'femme-puissante', nom: 'Femme, voix puissante', tags: 'powerful female vocals, soaring high notes' },
    { id: 'femme-aerienne', nom: 'Femme, voix aérienne', tags: 'airy ethereal female vocals, light falsetto' },
    { id: 'enfant', nom: 'Voix d’enfant', tags: 'child vocals, innocent and clear' },
    { id: 'duo', nom: 'Duo homme et femme', tags: 'male and female duet vocals, harmonies' },
    { id: 'choeur', nom: 'Chœur', tags: 'choir, group vocals, rich harmonies' },
    { id: 'rap-homme', nom: 'Rap (homme)', tags: 'male rap vocals, rhythmic flow' },
    { id: 'rap-femme', nom: 'Rap (femme)', tags: 'female rap vocals, rhythmic flow' },
  ];
  const AMBIANCES = [
    { id: 'joyeux', nom: '😊 Joyeux', tags: 'happy, uplifting' }, { id: 'triste', nom: '😢 Triste', tags: 'sad, melancholic' },
    { id: 'nostalgique', nom: '🕰 Nostalgique', tags: 'nostalgic, bittersweet' }, { id: 'romantique', nom: '❤ Romantique', tags: 'romantic, tender' },
    { id: 'epique', nom: '⚔ Épique', tags: 'epic, powerful, heroic' }, { id: 'calme', nom: '🌿 Calme', tags: 'calm, peaceful, relaxing' },
    { id: 'energique', nom: '⚡ Énergique', tags: 'energetic, dynamic, driving' }, { id: 'mysterieux', nom: '🌫 Mystérieux', tags: 'mysterious, dark, atmospheric' },
    { id: 'festif', nom: '🎉 Festif', tags: 'festive, celebratory, danceable' }, { id: 'spirituel', nom: '✨ Méditatif', tags: 'meditative, contemplative, serene' },
  ];
  const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const TONALITES = [...NOTES.map((n) => n + ' major'), ...NOTES.map((n) => n + ' minor'), 'B flat major'];
  const LANGUES_CHANT = { fr: 'français', kab: 'kabyle', ar: 'arabe', en: 'anglais', es: 'espagnol' };

  const tous = () => CATEGORIES.flatMap((c) => c.sous.map((x) => ({ ...x, categorie: c.id, categorieNom: c.nom, icone: c.icone })));
  const sousCategorie = (id) => tous().find((x) => x.id === id) || null;
  const voix = (id, perso) => [...(perso || []), ...VOIX].find((v) => v.id === id) || VOIX[0];

  /** Quelle musique pour cette scène ? Mots français → styles, du plus probable au moins probable. Aucune IA. */
  const INDICES = [
    [/\bkabyl|\bdjurdjura|\bberger|\bvillage\b/, ['kab-hybride', 'amb-djurdjura'], 1], [/\b1900|\bancien|\bancetre|\bautrefois/, ['kab1900-isefra', 'kab-hybride'], 1], [/\bconte\b|\blegende|\bveillee|\bgrand-?mere/, ['kab1900-conte', 'peu-legende'], 2],
    [/\bresist|\bmaquis|\brevolt|\bsoulev|\bliberation|\bmartyr/, ['res-maquis', 'res-femmes', 'res-kabyle-1871'], 3], [/\bcach(e|er|ent)\b|\bclandestin|\bmessage secret|\bespion|\binfiltr/, ['res-clandestin', 'act-infiltration'], 3], [/\bsoldat|\bguerre|\bfusil|\bbombard|\barmee/, ['act-guerre', 'res-clandestin'], 2],
    [/\bpoursui|\bcour(t|ir|ent)\b|\bfui(t|r|ent)?\b|\bs.enfui/, ['act-poursuite', 'act-kabyle'], 3], [/\bcombat|\bbat(tre|aille|tent)\b|\battaqu|\bduel\b/, ['act-combat', 'act-kabyle'], 3], [/\baventure|\bexplor|\btresor/, ['act-aventure', 'voyage'], 2],
    [/\bmort\b|\bmeurt|\bdeuil|\benterr|\btombe\b|\bfuneraill/, ['dra-deuil', 'res-martyrs'], 4], [/\bpleur|\btristes?\b|\bchagrin|\blarme/, ['dra-intime', 'dra-separation'], 3], [/\bexil|\bdepart\b|\bquitt|\badieu|\bimmigr|\bemigr/, ['dra-exil', 'dra-separation'], 3], [/\bsouvenir|\benfance|\bphoto ancienne/, ['dra-souvenir', 'emotion'], 2], [/\bespoir|\brenaiss|\bretrouv/, ['dra-espoir', 'emotion'], 3],
    [/\bamour|\baime|\bembrass|\bamoureu|\bfianc/, ['amo-kabyle', 'amo-guitare', 'amo-impossible'], 3], [/\bmariage|\bfete\b|\bdans(e|ent|er)\b|\bhenne/, ['kabyle-fete', 'kab1900-idebbalen', 'mariage'], 3], [/\bpeur|\bhante|\bfantome|\bhorreur|\bmonstre/, ['peu-horreur', 'peu-fantome'], 3], [/\benquete|\bpolici|\bmeurtre|\bindice/, ['peu-enquete', 'peu-noir'], 3],
    [/\brire|\bdrole|\bfarce|\bcomi(que|cal)/, ['comedie'], 3], [/\bvictoire|\bgagn|\btriomph|\blibre\b|\bliberte/, ['res-liberte', 'victoire'], 3], [/\bnuit\b/, ['amb-nuit'], 1], [/\bmer\b|\bplage|\bvague/, ['amb-mer'], 1], [/\bpluie/, ['amb-pluie'], 1], [/\bdesert|\bdune/, ['amb-desert'], 1], [/\bmarche\b.*\b(etal|vend|fruit)|\bsouk/, ['amb-marche'], 2], [/\bespace\b|\bvaisseau|\brobot|\bfutur/, ['sf', 'amb-espace'], 2], [/\bmagi|\bdragon|\bfee\b/, ['fantasy'], 2],
  ];
  function proposer(texte, n = 4) {
    const t = String(texte || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), notes = {};
    for (const [re, ids, poids] of INDICES) if (re.test(t)) ids.forEach((id, i) => { notes[id] = (notes[id] || 0) + poids - i * 0.6; });
    return Object.entries(notes).sort((a, b) => b[1] - a[1]).slice(0, n).map(([id]) => sousCategorie(id)).filter(Boolean);
  }
  /** Recherche dans les styles : nom, catégorie, explication, instruments. */
  function chercher(texte) { const f = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), mots = f(texte).split(/\s+/).filter(Boolean); return mots.length ? tous().filter((x) => { const b = f(`${x.nom} ${x.categorieNom} ${x.note || ''} ${x.style}`); return mots.every((m) => b.includes(m)); }) : []; }

  /** Prompt ACE-Step (tags) : style de la sous-catégorie + voix + ambiance + instruments ajoutés. */
  function composer(o = {}) {
    const sc = sousCategorie(o.sous) || sousCategorie('kabyle-chanson');
    const v = voix(o.voix, o.voixPerso);
    const am = AMBIANCES.find((a) => a.id === o.ambiance);
    const instrumental = v.id === 'instrumental' || !String(o.paroles || '').trim();
    const bpm = Math.max(40, Math.min(220, Math.round(Number(o.bpm) || sc.bpm)));
    const tonalite = TONALITES.includes(o.tonalite) ? o.tonalite : sc.ton;
    let style = [sc.style, instrumental ? 'instrumental, no vocals' : v.tags, am && am.tags, String(o.instruments || '').replace(/\s+/g, ' ').trim().slice(0, 200)].filter(Boolean).join(', ');
    if (instrumental && sc.seul) style = [sc.seul, am && am.tags, String(o.instruments || '').replace(/\s+/g, ' ').trim().slice(0, 200)].filter(Boolean).join(', ') + ', instrumental, no vocals'; // chant seul sans paroles : un instrument tient la mélodie
    else if (instrumental) style = style.replace(/,?\s*[^,]*\b(vocals?|chants?|singing|instrumental)\b[^,]*/gi, '').replace(/^,\s*/, '') + ', instrumental, no vocals';
    return { style: style.slice(0, 900), bpm, tonalite, instrumental, sous: sc.id, nom: sc.nom, patine: sc.patine || null };
  }


  // ------------------------------------------------------------ 4.2.4 : une demande en français → une description que le moteur comprend
  const plat = (x) => String(x || '').toLowerCase().replace(/[’`]/g, "'").replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  /** Films et séries connus : on décrit un GENRE de musique, jamais la mélodie (protégée). Le nom n'est pas envoyé au moteur. */
  const OEUVRES = [
    [/\btitanic\b/, 'grande histoire d’amour en mer', 'A sweeping romantic movie theme played by a full symphony orchestra. Soaring violins and cellos carry an emotional melody, a Celtic tin whistle answers, french horns and timpani rise to a grand climax. Lush string section, concert hall', 74, 'D major'],
    [/\bstar ?wars\b|\bguerre des etoiles\b/, 'épopée spatiale', 'Grand symphonic space opera score, heroic brass fanfare, soaring strings, timpani, adventurous', 108, 'C major'],
    [/\bpirates? des caraibes\b/, 'aventure de pirates', 'Swashbuckling pirate adventure score, galloping low strings, bold brass, heavy drums, 6/8, daring', 130, 'E minor'],
    [/\bharry potter\b/, 'école de magie', 'Magical orchestral score, sparkling celesta, mysterious woodwinds, swirling strings, wonder', 92, 'A minor'],
    [/\bseigneur des anneaux\b|\blord of the rings\b|\bhobbit\b/, 'quête fantastique', 'Epic fantasy orchestral score, low male choir, noble french horns, folk fiddle, wide landscapes', 84, 'D minor'],
    [/\binterstellar\b/, 'espace et émotion', 'Vast emotional space score, pulsing pipe organ, slow building strings, ticking rhythm, awe', 72, 'F major'],
    [/\binception\b/, 'thriller de rêve', 'Massive dreamlike thriller score, deep brass swells, pulsing synths, slow piano, tension', 76, 'G minor'],
    [/\bgladiator\b/, 'héros antique', 'Ancient epic drama score, mournful ethnic flute, wide strings, war drums, noble and sad', 72, 'D minor'],
    [/\bjames bond\b|\b007\b/, 'agent secret', 'Sleek spy thriller music, twangy surf guitar, sharp big band brass, chromatic strings, danger and elegance', 128, 'E minor'],
    [/\ble parrain\b|\bgodfather\b/, 'saga familiale italienne', 'Melancholic Sicilian film music, mandolin tremolo, solo trumpet, slow waltz, strings, nostalgia', 80, 'C minor'],
    [/\bgame of thrones\b|\btrone de fer\b/, 'intrigue médiévale', 'Dark medieval drama score, driving solo cello, low strings, war drums, power and betrayal', 104, 'C minor'],
    [/\bamelie\b/, 'fantaisie parisienne', 'Whimsical Parisian film music, accordion waltz, toy piano, playful and nostalgic', 116, 'E minor'],
    [/\brocky\b/, 'dépassement de soi', 'Triumphant training montage music, bold trumpets, funk drums, strings, determination', 100, 'E minor'],
  ];
  /** Genres nommés dans la demande → styles du catalogue. Le premier trouvé donne la base. */
  const GENRES = [
    [/\brap kabyle/, 'rap-kabyle'], [/\brap melo/, 'rap-melo'], [/\bdrill\b/, 'drill'], [/\btrap\b/, 'trap'], [/\brap\b|\bhip.?hop\b/, 'rap'], [/\bjazz manouche/, 'jazz-manouche'], [/\bjazz\b/, 'jazz'], [/\bhard rock/, 'hard-rock'], [/\bmetal\b/, 'metal'], [/\bpunk\b/, 'punk'], [/\brock.?n.?roll/, 'epo-rocknroll'], [/\brock\b/, 'rock'], [/\bblues\b/, 'blues'], [/\bcountry\b/, 'country'], [/\bfolk\b/, 'folk'],
    [/\bchaabi marocain/, 'chaabi-marocain'], [/\bchaabi\b|\bcha3bi\b/, 'chaabi'], [/\brai\b.*\b80\b/, 'rai-80'], [/\brai\b/, 'rai'], [/\bandalou/, 'andalou'], [/\bgnawa/, 'gnawa'], [/\bmalouf/, 'malouf'], [/\bhawzi/, 'hawzi'], [/\bstaifi/, 'staifi'], [/\bachewiq/, 'achewiq'], [/\burar\b|\bkabyl\w*\b.*\b(fete|mariage|festi)/, 'kabyle-fete'], [/\bkabyl\w*\b.*\b(1900|ancien)/, 'kab-hybride'], [/\bkabyl/, 'kabyle-chanson'], [/\btouareg/, 'desert'], [/\boriental/, 'oriental'],
    [/\btechno\b/, 'techno'], [/\btrance\b/, 'trance'], [/\bdrum and bass\b|\bdnb\b/, 'dnb'], [/\blo.?fi\b/, 'lofi'], [/\bsynthwave\b|\bannees 80\b/, 'epo-synthwave'], [/\bdisco\b|\bfunk\b/, 'epo-funk'], [/\belectro|\bhouse\b/, 'electro'], [/\bafro/, 'afrobeat'], [/\bamapiano/, 'amapiano'], [/\breggaeton/, 'reggaeton'], [/\breggae\b/, 'reggae'], [/\bsalsa\b/, 'salsa'], [/\bsamba\b/, 'samba'], [/\bbossa/, 'bossa'], [/\bzouk\b/, 'zouk'], [/\bflamenco/, 'flamenco'], [/\btango\b/, 'tango'], [/\bfado\b/, 'fado'], [/\bceltique|\birlandais/, 'celtique'], [/\bbollywood/, 'bollywood'], [/\bk.?pop\b/, 'kpop'], [/\br.?n.?b\b/, 'rnb'], [/\bsoul\b/, 'soul'], [/\bgospel/, 'gospel'],
    [/\bbaroque/, 'epo-baroque'], [/\bmedieval/, 'epo-medieval'], [/\bmusette|\bguinguette/, 'epo-musette'], [/\bswing\b/, 'epo-swing'], [/\bberceuse|\bendormir/, 'berceuse'], [/\bcomptine/, 'comptine'], [/\bnoel\b/, 'noel'], [/\banniversaire/, 'anniversaire'], [/\bjingle|\bpublicit/, 'jingle'], [/\bpodcast/, 'podcast'], [/\bmeditation|\byoga\b|\brelax/, 'amb-meditation'], [/\bsommeil|\bdormir/, 'amb-sommeil'], [/\bsport\b/, 'sport'], [/\b8.?bits?\b/, 'jeu-8bits'], [/\bjeux? video/, 'jeu-rpg'], [/\bdocumentaire/, 'documentaire'], [/\bwestern/, 'act-western'], [/\bbande.?annonce/, 'act-hybride'], [/\bhorreur/, 'peu-horreur'], [/\bsuspense|\bthriller/, 'suspense'], [/\bsuper.?heros/, 'act-heros'], [/\bscience.?fiction/, 'sf'],
    [/\bepique/, 'epique'], [/\bfilm d'action|\bpoursuite/, 'act-poursuite'], [/\bfilm d'amour|\bballade\b|\bromanti/, 'amo-ballade'], [/\bclassique|\borchestre|\bsymphoni/, 'classique'], [/\bpiano solo|\bpiano seul/, 'piano'], [/\bambient/, 'ambient'], [/\bchanson francaise/, 'chanson-fr'], [/\bpop\b/, 'pop'],
  ];
  const INSTRUMENTS = [[/\bpianos?\b/, 'piano'], [/\bviolons?\b/, 'violin'], [/\bvioloncelles?\b/, 'cello'], [/\bguitares? electriques?\b/, 'electric guitar'], [/\bguitares?\b/, 'acoustic guitar'], [/\bmandoles?\b/, 'Algerian mandole'], [/\bflutes?\b/, 'flute'], [/\bouds?\b/, 'oud'], [/\bdarbou?kas?\b|\bderbou?kas?\b/, 'darbuka'], [/\bbendirs?\b/, 'bendir frame drum'], [/\btrompettes?\b/, 'trumpet'], [/\bsaxo\w*\b/, 'saxophone'], [/\baccordeons?\b/, 'accordion'], [/\bharpes?\b/, 'harp'], [/\bbatterie\b/, 'drums'], [/\btambours?\b|\bpercussions?\b/, 'percussion'], [/\bbasses?\b/, 'bass'], [/\bsynthe\w*\b/, 'synthesizer'], [/\bcordes\b/, 'string section'], [/\bcuivres\b/, 'brass section'], [/\borgues?\b/, 'pipe organ'], [/\bcornemuses?\b/, 'bagpipes'], [/\bharmonicas?\b/, 'harmonica'], [/\bbanjos?\b/, 'banjo'], [/\bchoeurs?\b/, 'choir']];
  const HUMEURS = [[/\bjoyeu|\bgai\b|\bgaie\b|\bheureu/, 'joyeux'], [/\btristes?\b|\bmelancoli/, 'triste'], [/\bnostalgi/, 'nostalgique'], [/\bromanti|\bamour/, 'romantique'], [/\bepique|\bheroi|\bpuissant/, 'epique'], [/\bcalmes?\b|\bdou(x|ce|cement)\b|\bpaisibl|\brelax/, 'calme'], [/\benergi|\bdynami|\brythmee?s?\b/, 'energique'], [/\bmysteri|\bsombre/, 'mysterieux'], [/\bfestif|\bfestive|\bfete\b|\bdanser?\b/, 'festif'], [/\bspirituel|\bmeditat/, 'spirituel']];
  /** Texte libre (et non une description déjà faite en anglais) ? */
  const FRANCAIS = new Set('cree creer fais faire compose genere musique musiques chanson chansons morceau un une des du les le la et pour avec sans dans facon comme veux voudrais doux douce doucement triste tristes joyeux joyeuse gai gaie lent lente lentement rapide vite seconde secondes minute minutes moderne ancien ancienne calme calmes sombre energique dynamique rythme rythmee festif festive fete mariage amour romantique melancolique nostalgique mysterieux puissant puissante epique heroique relaxante berceuse comptine femme homme voix choeur guitare guitares violon violons violoncelle tambour tambours batterie trompette accordeon harpe orgue cordes cuivres orchestre oriental orientale celtique kabyles andalou classique ambiance poursuite bataille guerre nuit jour pluie enfant enfants dormir sommeil noel anniversaire jeu video publicite generique bande annonce'.split(' ')), ANGLAIS = /\b(music|with|and|vocals?|drums?|strings?|beat|score|song|melody|guitar|violin|flute|brass|soundtrack|cinematic|bass|synths?|upbeat|soft|warm|deep|slow|fast|the)\b/g;
  /** Une description déjà faite en anglais contient plus de mots musicaux anglais que de mots français. */
  const estDemande = (t) => { const x = plat(t), fr = x.split(/[^a-z]+/).filter((m) => FRANCAIS.has(m)).length + (/[àâçéèêëîïôùûœ]/i.test(t) ? 1 : 0), en = (x.match(ANGLAIS) || []).length; return fr > en ? true : !en && x.split(/[^a-z0-9]+/).filter(Boolean).length <= 4 && GENRES.some(([re]) => re.test(x)); };
  /** Demande en français → { style (anglais), bpm, tonalite, nom, compris }. Aucune IA, aucun réseau. */
  function depuisDemande(texte, o = {}) {
    const chantee = !!String(o.paroles || '').trim(), refus = []; let t = plat(texte).slice(0, 2000);
    t = t.replace(/\bsans\s+(?:aucune?s?\s+|de\s+|les?\s+|la\s+)?(\w+(?:\s+electriques?)?)/g, (_m, x) => { const i = INSTRUMENTS.find(([re]) => re.test(x)); if (i) refus.push('no ' + i[1]); return ' '; });
    const oe = OEUVRES.find(([re]) => re.test(t)), g = GENRES.find(([re]) => re.test(t)), film = /\bfilms?\b|\bcinema|\bserie\b|\bgenerique\b|\bbande originale\b/.test(t), sc = g ? sousCategorie(g[1]) : oe ? null : proposer(t, 1)[0] || sousCategorie(film ? 'emotion' : 'pop');
    let base, bpm, tonalite, nom;
    if (sc) { const c = composer({ sous: sc.id, voix: chantee ? 'duo' : 'instrumental', paroles: o.paroles }); base = (chantee ? sc.style : c.style).replace(/,?\s*instrumental, no vocals$/, ''); bpm = sc.bpm; tonalite = sc.ton; nom = sc.nom; if (oe) { base += ', cinematic, inspired by: ' + oe[2]; nom += ' + ' + oe[1]; } } else { [, nom, base, bpm, tonalite] = oe; }
    for (const r of refus) { const mot = r.slice(3).split(' ').pop(), reste = base.split(', ').filter((x) => !new RegExp('\\b' + mot + 's?\\b', 'i').test(x)); if (reste.length) base = reste.join(', '); } // « sans batterie » : retirée aussi du style
    const plus = [], compris = [nom], humeur = HUMEURS.filter(([re]) => re.test(t)).slice(0, 2).map(([, id]) => AMBIANCES.find((a) => a.id === id)); for (const a of humeur) { plus.push(a.tags); compris.push(a.nom.replace(/^\S+\s/, '').toLowerCase()); }
    const ins = INSTRUMENTS.filter(([re], i) => re.test(t) && !(i === 4 && /\bguitares? electriques?\b/.test(t))).map(([, e]) => e).slice(0, 6); if (ins.length) { plus.push('featuring ' + ins.join(', ')); compris.push(ins.length + ' instrument' + (ins.length > 1 ? 's' : '') + ' demandé' + (ins.length > 1 ? 's' : '')); }
    if (/\bmodernes?\b|\bactuel|\bcontemporain|\bremix/.test(t)) { plus.push(oe || film || (sc && ['film', 'drame', 'action', 'amour'].includes(sc.categorie)) ? 'polished modern cinematic sound' : 'modern polished production'); compris.push('version moderne'); }
    if (/\bstyle ancien|\ba l'ancienne|\bretro\b|\bvintage/.test(t)) { plus.push('vintage recording, old-fashioned'); compris.push('à l’ancienne'); }
    if (/\blente?s?\b|\blentement/.test(t)) { bpm *= 0.82; plus.push('slow tempo'); compris.push('lent'); } else if (/\brapides?\b|\bvite\b/.test(t)) { bpm *= 1.2; plus.push('fast tempo'); compris.push('rapide'); }
    const m = /\b(\d{2,3})\s*bpm\b/.exec(t); if (m) bpm = Number(m[1]); bpm = Math.max(40, Math.min(220, Math.round(bpm)));
    const voixDite = chantee && (/\bfemme|\bfeminine|\bchanteuse/.test(t) ? 'female vocals' : /\bhomme|\bmasculine|\bchanteur\b/.test(t) ? 'male vocals' : '');
    return { style: [base, ...plus, ...refus, chantee ? voixDite : 'instrumental, no vocals'].filter(Boolean).join(', ').slice(0, 900), bpm, tonalite, nom, compris: compris.join(', ') + `, ${bpm} bpm` };
  }
  /**
   * 4.2.5 : plan du morceau instrumental, donné à la place des paroles. Essais avec le vrai modèle, même description et même graine :
   * « [Instrumental] » seul → nappe de synthétiseur ; plan par parties → vraie mélodie avec les instruments demandés.
   */
  const VOIX_PLAN = [['violin', 'violins'], ['string', 'strings'], ['cello', 'cello'], ['tin whistle', 'tin whistle'], ['mandole', 'mandole'], ['oud', 'oud'], ['reed flute', 'reed flute'], ['flute', 'flute'], ['ghaita', 'ghaita'], ['accordion', 'accordion'], ['saxophone', 'saxophone'], ['trumpet', 'trumpet'], ['mandolin', 'mandolin'], ['electric guitar', 'electric guitar'], ['guitar', 'guitar'], ['banjo', 'banjo'], ['kora', 'kora'], ['harp', 'harp'], ['celesta', 'celesta'], ['organ', 'organ'], ['piano', 'piano'], ['brass', 'brass'], ['synth', 'synth'], ['sampled', 'keys']];
  function plan(style, secondes = 60) {
    const s = String(style || '').toLowerCase().split(/\bno [a-z]/)[0], vus = VOIX_PLAN.map(([m, n]) => [s.indexOf(m), n]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]).map(([, n]) => n).filter((n, i, l) => l.indexOf(n) === i && !(n === 'flute' && l.includes('reed flute')) && !(n === 'guitar' && l.includes('electric guitar')));
    if (!vus.length) return '[Instrumental]'; const a = vus[0], b = vus[1] || a, calme = /\bcalm\b|peaceful|meditat|sleep|lullaby|no beat|ambient|drone|free rhythm/.test(s);
    const parties = calme ? [`[Intro - soft ${a}]`, `[Main Theme - ${a}]`, `[Interlude - ${b}]`, '[Outro - fade out]'] : [`[Intro - ${a}]`, `[Main Theme - ${a}]`, `[Build - ${b}]`, `[Climax - ${/orchestra/.test(s) ? 'full orchestra' : 'full band'}]`, '[Outro - fade out]'];
    return (secondes < 15 ? parties.slice(0, 2) : secondes < 30 ? parties.filter((x) => !/Build|Interlude/.test(x)) : parties).join('\n\n');
  }
  /** Réglages complets pour ACE-Step : une description déjà faite est gardée ; ce qui manque est rempli (sinon le modèle reprend 190 bpm). */
  function completer(p = {}) {
    if (!p.langue && String(p.paroles || '').trim()) { const l = langue(p.paroles); if (['fr', 'en', 'es', 'ar'].includes(l)) p = { ...p, langue: l }; } // sinon le modèle chante avec l'accent anglais
    const muet = !String(p.paroles || '').trim() || /^\[instrumental\]$/i.test(String(p.paroles).trim()), brut = String(p.style || p.prompt || '');
    if (!p.bpm || !p.tonalite) { const d = depuisDemande(brut, muet ? { ...p, paroles: '' } : p); p = { ...p, style: estDemande(brut) || !brut.trim() ? d.style : brut, bpm: p.bpm || d.bpm, tonalite: p.tonalite || d.tonalite }; }
    return muet ? { ...p, paroles: plan(p.style || p.prompt, Number(p.duree) || 30) } : p;
  }

  // ------------------------------------------------------------ paroles
  const SECTIONS = { verse: 'Couplet', chorus: 'Refrain', bridge: 'Pont', intro: 'Intro', outro: 'Fin', 'pre-chorus': 'Pré-refrain', hook: 'Accroche' };
  const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  function langue(t) {
    const x = String(t || '');
    if ((x.match(/[؀-ۿ]/g) || []).length > x.length * 0.2) return 'ar';
    const n = ' ' + norm(x).replace(/[^a-zɛɣḥčǧṭẓṣḍṛ\s']/g, ' ') + ' ';
    const score = (mots) => mots.reduce((k, m) => k + (n.split(' ' + m + ' ').length - 1), 0);
    const sc = { kab: (x.match(/[ɛɣḥčǧṭẓṣḍṛ]/g) || []).length * 2 + score(['ad', 'ur', 'deg', 'yiwen', 'nek', 'kecc', 'nekk', 'tayri', 'azul', 'yemma', 'ul', 'iw', 'inu', 'ara', 'acu', 'mačči', 'yella', 'tura']),
      fr: score(['le', 'la', 'les', 'je', 'tu', 'et', 'de', 'des', 'un', 'une', 'mon', 'ton', 'est', 'pas', 'que', 'qui', 'dans', 'mais']),
      en: score(['the', 'you', 'and', 'my', 'your', 'is', 'to', 'love', 'me', 'in', 'of', 'it', 'we', 'are', 'oh']),
      es: score(['el', 'los', 'yo', 'que', 'mi', 'amor', 'con', 'por', 'una', 'corazon', 'es', 'y', 'te', 'quiero']) };
    const best = Object.entries(sc).sort((a, b) => b[1] - a[1])[0];
    return best[1] ? best[0] : 'fr';
  }
  const syllabes = (l) => { const t = norm(l).replace(/[^a-zəɛ؀-ۿ]+/g, ' '); const ar = (t.match(/[؀-ۿ]/g) || []).length; return (t.match(/[aeiouyəɛ]+/g) || []).length + Math.round(ar / 2); };
  const finale = (l) => { const m = norm(l).replace(/[^a-zɛɣ؀-ۿ]+$/g, '').match(/([aeiouyɛ]+[^aeiouyɛ\s]*|[^\s]{2})$/); return m ? m[1] : ''; };

  /** Analyse des paroles : structure, langue, syllabes, rimes, refrain, durée chantée, conseils. */
  function analyserParoles(texte) {
    const brut = String(texte || '').replace(/\r/g, '').trim();
    const lignes = brut.split('\n');
    const sections = []; let cur = null;
    for (const l of lignes) {
      const m = l.trim().match(/^\[([^\]]{1,30})\]$/);
      if (m) { cur = { type: norm(m[1]).replace(/\s*\d+$/, '').trim(), lignes: [] }; sections.push(cur); continue; }
      if (!l.trim()) { if (cur && cur.auto) cur = null; continue; }
      if (!cur) { cur = { type: 'strophe', lignes: [], auto: true }; sections.push(cur); }
      cur.lignes.push(l.trim());
    }
    const vers = sections.flatMap((x) => x.lignes);
    const syl = vers.map(syllabes);
    const moy = syl.length ? syl.reduce((a, b) => a + b, 0) / syl.length : 0;
    let rimes = 0, paires = 0;
    for (const x of sections) for (let i = 1; i < x.lignes.length; i++) { paires++; const a = finale(x.lignes[i - 1]), b = finale(x.lignes[i]); if (a && b && (a === b || a.slice(-2) === b.slice(-2))) rimes++; }
    const cles = sections.map((x) => x.lignes.join('\n').toLowerCase());
    const repetees = cles.filter((c, i) => c && cles.indexOf(c) !== i).length;
    const aStructure = sections.some((x) => !x.auto);
    const aRefrain = sections.some((x) => /chorus|refrain|hook/.test(x.type)) || repetees > 0;
    const duree = Math.round(syl.reduce((a, b) => a + b, 0) * 0.3 + sections.length * 4);
    const conseils = [];
    if (!vers.length) conseils.push('Aucune parole : la musique sera instrumentale.');
    else {
      if (!aStructure) conseils.push('Ajoutez des balises [Verse], [Chorus], [Bridge] : ACE-Step chante mieux une chanson structurée (bouton « Structurer »).');
      if (!aRefrain) conseils.push('Pas de refrain : un refrain répété rend la chanson plus mémorable.');
      if (moy > 14) conseils.push(`Vers longs (${moy.toFixed(1)} syllabes en moyenne) : visez 6 à 12 syllabes pour qu'ils se chantent bien.`);
      const ecart = syl.length ? Math.max(...syl) - Math.min(...syl) : 0;
      if (ecart > 10) conseils.push('Longueurs de vers très inégales : équilibrez-les dans chaque couplet.');
      if (paires >= 3 && rimes / paires < 0.25) conseils.push('Peu de rimes : des fins de vers qui riment aident la mélodie.');
      if (vers.length > 60) conseils.push('Texte long : ACE-Step crée au plus 4 minutes ; gardez 2 couplets et le refrain.');
    }
    return { langue: vers.length ? langue(vers.join(' ')) : null, vers: vers.length, sections: sections.map((x) => ({ type: x.type, nom: SECTIONS[x.type] || (x.auto ? 'Strophe' : x.type), vers: x.lignes.length })),
      syllabesMoy: Math.round(moy * 10) / 10, rimes: paires ? Math.round((rimes / paires) * 100) : 0, aStructure, aRefrain, dureeChantee: duree, conseils };
  }
  /** Ajoute les balises : la strophe la plus répétée (ou la 2e) devient le refrain, les autres des couplets. */
  function structurer(texte) {
    const brut = String(texte || '').replace(/\r/g, '').trim();
    if (!brut) return '';
    if (/^\s*\[[^\]]+\]\s*$/m.test(brut)) return brut;
    const st = brut.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
    const cle = (x) => x.toLowerCase().replace(/\s+/g, ' ');
    const comptes = st.map((x) => st.filter((y) => cle(y) === cle(x)).length);
    const max = Math.max(...comptes);
    const refrain = max > 1 ? cle(st[comptes.indexOf(max)]) : (st.length >= 3 ? cle(st[1]) : null);
    let c = 0;
    return st.map((x) => (refrain && cle(x) === refrain ? `[Chorus]\n${x}` : `[Verse${st.length > 2 ? ' ' + (++c) : ''}]\n${x}`)).join('\n\n');
  }
  /** Messages pour faire écrire des paroles par l'IA de l'utilisateur. */
  function messagesParoles(o = {}) {
    const sc = sousCategorie(o.sous); const am = AMBIANCES.find((a) => a.id === o.ambiance);
    return [{ role: 'user', content: `Écris les paroles d'une chanson en ${LANGUES_CHANT[o.langue] || 'français'}${o.langue === 'kab' ? ' (écriture latine usuelle : ɛ ɣ ḥ č ǧ ṭ ẓ)' : ''}.
Sujet : ${String(o.sujet || '').slice(0, 600)}
Genre : ${sc ? sc.nom : 'libre'}${am ? `, ambiance ${am.nom.replace(/^\S+\s/, '')}` : ''}.
Structure obligatoire avec balises sur leur propre ligne : [Verse 1], [Chorus], [Verse 2], [Chorus], [Bridge], [Chorus]. Vers de 6 à 12 syllabes, rimes simples, refrain court et répété à l'identique.
Réponds uniquement avec les paroles, sans titre ni commentaire. Rien de choquant.` }];
  }
  return { plan, depuisDemande, estDemande, completer, proposer, chercher, CATEGORIES, VOIX, AMBIANCES, TONALITES, LANGUES_CHANT, tous, sousCategorie, voix, composer, langue, syllabes, analyserParoles, structurer, messagesParoles };
}));
