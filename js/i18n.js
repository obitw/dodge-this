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
  },
};

export const LANGUES = Object.keys(TEXTES);

export function traducteur(langue) {
  const t = TEXTES[langue] ?? TEXTES.en;
  const fr = t === TEXTES.fr;
  return {
    langue: fr ? 'fr' : 'en',
    t,
    nom: (champion) => (fr && champion.nomFr) || champion.nom,
    /** Texte de la base : une chaîne commune, ou { en, fr }. */
    texte: (v) => (typeof v === 'string' ? v : v[fr ? 'fr' : 'en']),
    action: (a) => {
      if (!fr) return a;
      const garde = a.match(/^Save your (.*)$/);
      if (garde) return `Garde ton ${garde[1] === 'passive' ? 'passif' : garde[1]}`;
      return ACTIONS_FR[a] ?? a;
    },
    liste: (noms) => new Intl.ListFormat(fr ? 'fr' : 'en').format(noms),
  };
}
