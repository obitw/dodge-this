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
  'Kill her host': 'Tue son allié',
};

const TEXTES = {
  en: {
    moi: 'My champion', foe: 'Enemy team', bottes: 'Boots', difficulte: 'Difficulty',
    details: 'More details', lane: 'Your lane', copier: 'Copy link', copie: 'Copied!',
    langue: 'Français', passif: 'Passive', voir: 'See the spell', sorts: 'All spells',
    choisir: 'Pick yours',
    aideMoi: 'Pick your champion to get tips made for you.',
    aideExemple: 'This is an example: click “Enemy team” to enter your game.',
    inconnus: (mots) => `Not recognized: ${mots}`,
    compte: (n) => `${n} of 5`,
    focus: { viser: 'Focus', engager: 'Engage', proteger: 'Protect' },
    carry: (nom) => `Your carry from ${nom}`,
    niveaux: ['Very easy', 'Easy', 'Medium', 'Hard', 'Very hard'],
    raisonBottes: ({ ap, ad, cc, defensif }) =>
      `${ap} AP, ${ad} AD and ${cc} heavy CC on the enemy team${defensif ? '' : ': not enough to change your usual boots'}.`,
    dangers: (moi, liste) => `Main dangers for ${moi}: ${liste}.`,
    sansReponse: (liste) => `Nothing in your kit reliably avoids ${liste}.`,
    compteDouble: (nom) => `${nom} counts double as your lane opponent.`,
    estimation: 'This is an estimate based on champion kits, not on win rates.',
    deuxPoints: ':',
    effets: {
      stun: "Stuns you: you can't do anything.", root: 'Roots you in place.', charme: 'Charms you: you lose control.',
      projection: 'Knocks you up: you can do nothing.', poussee: 'Throws you out of position.',
      mur: 'Knocks you back, and stuns you near a wall.', attraction: 'Drags you into their team.',
      suppression: 'Locks you down completely.', peur: 'Fears you: you lose control.',
      provocation: 'Forces you to attack them.', silence: "Silences you: you can't cast.",
      sommeil: 'Puts you to sleep: the next hit hurts more.', polymorphe: 'No attacks and no spells for you.',
      folie: 'Makes you attack your allies.', aveuglement: 'Your auto attacks miss.',
      ralentissement: 'Slows you a lot.',
    },
    motifs: {
      autos: () => 'Your damage comes from autos.',
      fragile: () => 'You are fragile: one combo can kill you.',
      garder: (s) => `Your ${s} avoids it, so don't waste it.`,
      aussi: (s) => `Your ${s} avoids it too.`,
      dashInutile: (s) => `It's targeted: your ${s} won't avoid it.`,
      cible: () => "It's targeted: your kit can't avoid it.",
      engage: () => 'It stops your engage.',
      approche: () => 'You have to walk up, with nothing to dodge it.',
      contact: () => 'You fight up close, right where it hits.',
      sansIssue: () => 'If it lands, you have no way out.',
    },
  },
  fr: {
    moi: 'Mon champion', foe: 'En face', bottes: 'Bottes', difficulte: 'Difficulté',
    details: 'Plus de détails', lane: 'Ta lane', copier: 'Copier le lien', copie: 'Copié !',
    langue: 'English', passif: 'Passif', voir: 'Voir le sort', sorts: 'Ses sorts',
    choisir: 'Choisis le tien',
    aideMoi: 'Choisis ton champion pour des conseils adaptés.',
    aideExemple: 'Exemple : clique dans « En face » pour mettre ta game.',
    inconnus: (mots) => `Pas reconnu : ${mots}`,
    compte: (n) => `${n} sur 5`,
    focus: { viser: 'Focus', engager: 'Engage', proteger: 'Protège' },
    carry: (nom) => `Ton carry de ${nom}`,
    niveaux: ['Très facile', 'Facile', 'Moyenne', 'Difficile', 'Très difficile'],
    raisonBottes: ({ ap, ad, cc, defensif }) =>
      `${ap} AP, ${ad} AD et ${cc} gros CC en face${defensif ? '' : ' : pas assez pour changer tes bottes habituelles'}.`,
    dangers: (moi, liste) => `Dangers principaux pour ${moi} : ${liste}.`,
    sansReponse: (liste) => `Rien dans ton kit n'évite à coup sûr ${liste}.`,
    compteDouble: (nom) => `${nom} compte double : c'est ton adversaire de lane.`,
    estimation: "C'est une estimation à partir des kits, pas un taux de victoire.",
    deuxPoints: ' :',
    effets: {
      stun: 'Te stun : tu ne peux plus rien faire.', root: "T'immobilise sur place.", charme: 'Te charme : tu perds le contrôle.',
      projection: 'Te projette : tu ne peux rien faire.', poussee: "T'éjecte loin de ta position.",
      mur: 'Te repousse, et te stun près d\'un mur.', attraction: "T'attire dans leur équipe.",
      suppression: 'Te bloque complètement.', peur: 'Te fait fuir : tu perds le contrôle.',
      provocation: 'Te force à attaquer.', silence: 'Te réduit au silence : plus de sorts.',
      sommeil: "T'endort : le coup suivant fait plus mal.", polymorphe: 'Plus d\'autos ni de sorts pour toi.',
      folie: 'Te fait taper tes alliés.', aveuglement: 'Tes autos ratent.',
      ralentissement: 'Te ralentit beaucoup.',
    },
    motifs: {
      autos: () => 'Tes dégâts viennent des autos.',
      fragile: () => 'Tu es fragile : un combo peut te tuer.',
      garder: (s) => `Ton ${s} l'évite : ne le gâche pas.`,
      aussi: (s) => `Ton ${s} l'évite aussi.`,
      dashInutile: (s) => `C'est ciblé : ton ${s} ne l'évite pas.`,
      cible: () => "C'est ciblé : ton kit ne peut pas l'éviter.",
      engage: () => 'Ça coupe ton engage.',
      approche: () => "Tu dois t'approcher, sans rien pour l'esquiver.",
      contact: () => 'Tu te bats au contact, pile dans sa zone.',
      sansIssue: () => "S'il te touche, tu n'as aucune issue.",
    },
  },
};

export const LANGUES = Object.keys(TEXTES);

export function traducteur(langue) {
  const t = TEXTES[langue] ?? TEXTES.en;
  const fr = t === TEXTES.fr;
  const texte = (v) => (typeof v === 'string' ? v : v[fr ? 'fr' : 'en']);
  return {
    langue: fr ? 'fr' : 'en',
    t,
    nom: (champion) => (fr && champion.nomFr) || champion.nom,
    /** Texte de la base : une chaîne commune, ou { en, fr }. */
    texte,
    /** Ce que fait le sort, puis pourquoi c'est grave pour le champion joué. */
    pourquoi: (sort, motif) => {
      const effet = sort.raison ? texte(sort.raison) : t.effets[sort.effet];
      const touche = motif?.sort === 'P' ? t.passif.toLowerCase() : motif?.sort;
      return motif ? `${effet} ${t.motifs[motif.motif](touche)}` : effet;
    },
    action: (a) => {
      if (!fr) return a;
      const garde = a.match(/^Save your (.*)$/);
      if (garde) return `Garde ton ${garde[1] === 'passive' ? 'passif' : garde[1]}`;
      return ACTIONS_FR[a] ?? a;
    },
    liste: (noms) => new Intl.ListFormat(fr ? 'fr' : 'en').format(noms),
  };
}
