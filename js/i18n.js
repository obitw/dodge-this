// Textes de l'interface, en anglais et en français. Fonctions pures.

const ACTIONS_FR = {
  'Sidestep it': 'Pas de côté', 'Leave the area': 'Évite la zone', 'Stay away': 'Reste loin',
  'Back off': 'Recule vite', 'Wait it out': 'Attends la fin', 'Bait the escape': 'Attends sa fuite',
  'Avoid his hits': 'Évite ses coups', 'Turn around': 'Tourne le dos', 'Hit him last': 'Tape-le en dernier',
  'Get away': 'Éloigne-toi vite', 'Bait her parry': 'Attends sa parade', 'Stop attacking': 'Arrête de taper',
  'Avoid walls': 'Loin des murs', 'Step inside': 'Entre dedans', 'Break the tether': 'Casse le lien',
  'Interrupt her': 'Interromps-la vite', 'Switch target': 'Change de cible', 'Avoid the slime': 'Évite la traînée',
  'Jump on them': 'Saute dessus', 'Leave the cone': 'Sors du cône', 'Avoid the 1v1': 'Évite le 1v1',
  'Avoid her ball': 'Évite sa boule', 'Leave the dome': 'Sors du dôme', 'Go around it': 'Contourne le pilier',
  'Avoid the edge': 'Évite le bord', 'Bait her fear': 'Attends sa peur', 'Break the wall': 'Casse le mur',
  'Kill her host': 'Tue son allié', 'Stay behind minions': 'Derrière tes sbires',
  'Away from minions': 'Loin des sbires', 'Leave the circle': 'Sors du cercle', 'Back off if charged': 'Recule si chargée',
  'Stay in the open': 'Reste à découvert', 'Avoid the traps': 'Évite ses pièges', 'Keep moving': 'Bouge sans arrêt',
  'Stay out of reach': 'Reste hors de portée', 'Spread out': 'Ne vous groupez pas', 'Avoid the middle': 'Évite le milieu',
  'Avoid his flag': 'Évite son drapeau', 'Avoid hammer form': 'Évite sa forme marteau', 'Watch her support': 'Surveille son support',
  'Keep him in front': 'Garde-le devant toi', 'Dodge her spells first': "Esquive ses sorts d'abord",
  'Bait the polymorph': 'Attends son polymorphe', 'Stay near allies': 'Reste en groupe', 'Avoid the ghost': 'Évite son fantôme',
  'Leave the fire': 'Sors du feu', 'Avoid the box': 'Évite sa boîte', "Don't chase him": 'Ne le poursuis pas',
  'Watch it return': 'Évite le retour', 'Leave the beam': 'Sors du rayon', 'Back off if yellow': 'Recule si jaune',
  'Avoid the third hit': 'Évite le 3e coup', 'Dodge the third Q': 'Esquive le 3e Q', 'Avoid the second bomb': 'Évite la 2e bombe',
  'Wait for his E': 'Attends son E', 'Wait for his Q': 'Attends son Q', 'Avoid the kegs': 'Évite ses barils',
  'Leave the smoke': 'Sors de la fumée', 'Pop her shield': 'Casse son bouclier', 'Watch your flanks': 'Surveille les côtés',
};

// Noms courts, tirés des noms officiels du jeu en français.
const BOTTES_FR = {
  "Mercury's": 'Mercure', Steelcaps: 'Coques en acier', "Berserker's": 'Berzerker',
  "Sorcerer's": 'Sorcier', Swiftness: 'Célérité', Ionian: 'Lucidité', Gluttonous: 'Gloutonnes',
};

const TEXTES = {
  en: {
    moi: 'My champion', foe: 'Enemy team', bottes: 'Boots', difficulte: 'Difficulty',
    lane: 'Your lane opponent:', laneAide: '(click to change)', copier: 'Copy link', copie: 'Copied!',
    langue: 'Français', passif: 'Passive', voir: 'See the spell',
    choisir: 'Pick yours',
    aideMoi: 'Pick your champion to get tips made for you.',
    aideExemple: 'This is an example: enter your champion and the enemy team.',
    inconnus: (mots) => `Not recognized: ${mots}`,
    compte: (n) => `${n} of 5`,
    focus: { viser: 'Focus', engager: 'Engage', proteger: 'Protect' },
    carry: (nom) => `Your carry from ${nom}`,
    niveaux: ['Very easy', 'Easy', 'Medium', 'Hard', 'Very hard'],
    recharge: 'Cooldown',
    motifs: {
      autos: [(n) => `${n} relies on auto attacks.`],
      fragile: [
        (n) => `${n} dies in one combo.`,
        () => 'One combo is enough to kill you.',
        () => 'You are the target: stay with your team.',
      ],
      garder: [
        (n, s) => `Your ${s} avoids it: don't waste it.`,
        (n, s) => `Your ${s} works on this one too.`,
        (n, s) => `Here again, your ${s} saves you.`,
      ],
      aussi: [
        (n, s) => `Your ${s} avoids it too.`,
        (n, s) => `Your ${s} works here as well.`,
        (n, s) => `Here again, your ${s} saves you.`,
      ],
      dashInutile: [
        (n, s) => `It's targeted: your ${s} won't avoid it.`,
        (n, s) => `Targeted too: your ${s} is no help.`,
        () => 'Also targeted: only distance helps.',
      ],
      cible: [
        (n) => `It's targeted: ${n} can't dodge it.`,
        () => 'Targeted too: only distance helps.',
        () => 'Also targeted: let them waste it first.',
      ],
      engage: [
        (n) => `It stops ${n}'s engage.`,
        () => 'Go in once it has been used.',
        () => 'Your team fights without its tank.',
      ],
      approche: [
        (n) => `${n} has nothing to dodge it.`,
        () => 'Go in once it has been used.',
        () => 'You have to come close to deal damage.',
      ],
      contact: [
        (n) => `${n} fights up close, right in it.`,
        () => 'Go in once it has been used.',
        () => 'You have to come close to deal damage.',
      ],
      sansIssue: [
        (n) => `${n} has no spell to dodge it.`,
        () => 'Only your positioning saves you.',
        () => 'Keep your distance: you have no escape.',
      ],
    },
  },
  fr: {
    moi: 'Mon champion', foe: 'En face', bottes: 'Bottes', difficulte: 'Difficulté',
    lane: 'Ton adversaire de lane :', laneAide: '(clique pour changer)', copier: 'Copier le lien', copie: 'Copié !',
    langue: 'English', passif: 'Passif', voir: 'Voir le sort',
    choisir: 'Choisis le tien',
    aideMoi: 'Choisis ton champion pour des conseils adaptés.',
    aideExemple: 'Exemple : mets ton champion et l\'équipe d\'en face.',
    inconnus: (mots) => `Pas reconnu : ${mots}`,
    compte: (n) => `${n} sur 5`,
    focus: { viser: 'Focus', engager: 'Engage', proteger: 'Protège' },
    carry: (nom) => `Ton carry de ${nom}`,
    niveaux: ['Très facile', 'Facile', 'Moyenne', 'Difficile', 'Très difficile'],
    recharge: 'Recharge',
    motifs: {
      autos: [(n) => `${n} dépend de ses autos.`],
      fragile: [
        (n) => `${n} meurt en un combo.`,
        () => 'Un seul combo suffit à te tuer.',
        () => 'Tu es sa cible : reste avec ton équipe.',
      ],
      garder: [
        (n, s) => `Ton ${s} l'évite : ne le gâche pas.`,
        (n, s) => `Ton ${s} marche aussi sur celui-là.`,
        (n, s) => `Là encore, ton ${s} te sauve.`,
      ],
      aussi: [
        (n, s) => `Ton ${s} l'évite aussi.`,
        (n, s) => `Ton ${s} marche ici aussi.`,
        (n, s) => `Là encore, ton ${s} te sauve.`,
      ],
      dashInutile: [
        (n, s) => `C'est ciblé : ton ${s} ne l'évite pas.`,
        (n, s) => `Ciblé aussi : ton ${s} n'aide pas.`,
        () => 'Ciblé aussi : seule la distance aide.',
      ],
      cible: [
        (n) => `C'est ciblé : ${n} ne peut pas l'éviter.`,
        () => 'Ciblé aussi : seule la distance aide.',
        () => "Ciblé aussi : attends qu'il soit utilisé.",
      ],
      engage: [
        (n) => `Ça coupe l'engage de ${n}.`,
        () => 'Engage une fois que le sort est parti.',
        () => 'Ton équipe se bat sans son tank.',
      ],
      approche: [
        (n) => `${n} n'a rien pour l'esquiver.`,
        () => 'Vas-y une fois que le sort est parti.',
        () => "Tu dois t'approcher pour taper.",
      ],
      contact: [
        (n) => `${n} se bat au contact, en plein dedans.`,
        () => 'Vas-y une fois que le sort est parti.',
        () => "Tu dois t'approcher pour taper.",
      ],
      sansIssue: [
        (n) => `${n} n'a aucun sort pour l'esquiver.`,
        () => 'Seul ton placement te sauve.',
        () => "Garde tes distances : tu n'as pas de fuite.",
      ],
    },
  },
};

export const LANGUES = Object.keys(TEXTES);

export function traducteur(langue) {
  const t = TEXTES[langue] ?? TEXTES.en;
  const fr = t === TEXTES.fr;
  const texte = (v) => (typeof v === 'string' ? v : v[fr ? 'fr' : 'en']);
  const nom = (champion) => (fr && champion.nomFr) || champion.nom;
  return {
    langue: fr ? 'fr' : 'en',
    t,
    nom,
    /** Texte de la base : une chaîne commune, ou { en, fr }. */
    texte,
    /** Ce que fait le sort, puis pourquoi c'est grave pour le champion joué. */
    pourquoi: (sort, motif, moi) => {
      const effet = texte(sort.raison);
      if (!motif) return effet;
      const phrases = t.motifs[motif.motif];
      const touche = motif.sort === 'P' ? t.passif.toLowerCase() : motif.sort;
      return `${effet} ${phrases[(motif.rang ?? 0) % phrases.length](nom(moi), touche)}`;
    },
    /** « 19 → 9 s » : au premier niveau du sort, puis au dernier. */
    recharge: ({ recharge }) => (recharge
      ? `${recharge.map((s) => s.toLocaleString(fr ? 'fr' : 'en')).join(' → ')} s` : ''),
    bottes: (nom) => (fr && BOTTES_FR[nom]) || nom,
    action: (a) => {
      if (!fr) return a;
      const garde = a.match(/^Save your (.*)$/);
      if (garde) return `Garde ton ${garde[1] === 'passive' ? 'passif' : garde[1]}`;
      return ACTIONS_FR[a] ?? a;
    },
  };
}
