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
    role: 'Your role:', lane: 'Your opponent:', laneAide: '(click to change)',
    postes: { top: 'Top', jungle: 'Jungle', mid: 'Mid', adc: 'ADC', support: 'Support' },
    rare: (nom, poste) => `${nom} is rarely played ${poste}: these stats come from the usual role.`, copier: 'Copy link', copie: 'Copied!',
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
    phases: { early: 'Early', mid: 'Mid', late: 'Late' },
    durees: { early: 'under 25 min', mid: '25 to 35 min', late: 'over 35 min' },
    etats: { gagne: 'You have the edge', egal: 'Even', perd: 'They have the edge' },
    plusForts: 'Stronger than you', moinsForts: 'Weaker than you', personne: 'Nobody',
    plan: {
      early: {
        lane: {
          gagne: {
            sort: (n, s) => `Pressure ${n}: fight as soon as the ${s} is used.`,
            ultime: (n) => `Pressure ${n} before level 6, while there is no R.`,
            passif: (n) => `Pressure ${n} from the first waves: you win the trades.`,
          },
          egal: {
            sort: (n, s) => `Trade with ${n} only once the ${s} is used.`,
            ultime: (n) => `Look for your lead on ${n} before level 6, while there is no R.`,
            passif: (n) => `Keep trades with ${n} short, and stay close to your minions.`,
          },
          perd: {
            sort: (n, s) => `Farm near your tower: don't fight ${n} while the ${s} is up.`,
            ultime: (n) => `Farm near your tower, and be extra careful once ${n} has R.`,
            passif: (n) => `Farm near your tower: ${n} wins the trades.`,
          },
        },
        support: {
          gagne: {
            sort: (n, s) => `Harass ${n} and step up with your carry once the ${s} is used.`,
            ultime: (n) => `Harass ${n} and step up with your carry before level 6.`,
            passif: (n) => `Harass ${n} and step up with your carry from the first waves.`,
          },
          egal: {
            sort: (n, s) => `Against ${n}, step up with your carry only once the ${s} is used.`,
            ultime: (n) => `Against ${n}, look for your fight before level 6.`,
            passif: (n) => `Against ${n}, take short fights, together with your carry.`,
          },
          perd: {
            sort: (n, s) => `Stay near your tower with your carry while ${n} has the ${s}.`,
            ultime: (n) => `Stay near your tower with your carry, above all once ${n} has R.`,
            passif: (n) => `Stay near your tower with your carry: ${n} wins the trades.`,
          },
        },
        jungle: {
          gagne: (n) => `Invade and take the first objectives: ${n} is weaker early.`,
          egal: (n) => `Gank first. Only fight ${n} if a lane can come and help.`,
          perd: (n) => `Farm and avoid ${n}: no duel in the river.`,
        },
        equipe: {
          gagne: () => 'Play aggressive: the enemy team is weaker than you early.',
          egal: () => 'Only take safe fights and wait for a mistake.',
          perd: () => "Play safe and don't force anything: they are stronger early.",
        },
      },
      mid: {
        tireur: {
          fort: () => 'Take the first tower, then go to the dragons with your team.',
          faible: () => 'Farm the safe waves and only fight with your team.',
        },
        mage: {
          fort: () => 'Get to the dragons first and hold the area with your spells.',
          faible: () => 'Clear waves from afar and keep your spells to defend.',
        },
        assassin: {
          fort: (n) => `Look for ${n} on the sides, away from the team.`,
          faible: (n) => `Only attack isolated targets, starting with ${n}.`,
        },
        combattant: {
          fort: () => 'Push a side lane, then join your team at the dragon.',
          faible: () => 'Push a side lane and avoid 5v5 fights.',
        },
        jungle: {
          fort: () => 'Force the dragons with your team and punish every mistake.',
          faible: () => 'Take the free camps and only fight with your team.',
        },
        tank: {
          fort: (n) => `Start the fights around the dragon, on ${n} first.`,
          faible: () => 'Wait for your team before engaging, and ward the dragon.',
        },
        support: {
          fort: () => 'Ward the dragon early, then fight there with your team.',
          faible: () => 'Stay with your carry and never go warding alone.',
        },
      },
      late: {
        tireur: {
          fort: () => 'Stay behind your tank and hit the closest target.',
          faible: () => 'Try to end fast: group for Baron and never walk alone.',
        },
        mage: {
          fort: (n) => `Wait for the first engage, then land your combo on ${n}.`,
          faible: () => 'Defend the towers with your spells and wait for a mistake.',
        },
        assassin: {
          fort: (n) => `Come from the side and kill ${n} before the fight.`,
          faible: (n) => `Wait until the crowd control is used, then go for ${n}.`,
        },
        combattant: {
          fort: () => 'Push a side lane until two enemies come to stop you.',
          faible: () => 'Stay grouped and protect your carry instead of pushing.',
        },
        jungle: {
          fort: (n) => `Dive ${n} as soon as your team engages.`,
          faible: () => 'Stay in front of your carry and keep Smite for Baron.',
        },
        tank: {
          fort: (n) => `Engage ${n} as soon as your team can follow.`,
          faible: () => 'Stay in front of your carry and only engage near an objective.',
        },
        support: {
          fort: () => 'Keep your spells for your carry, and vision on Baron.',
          faible: () => 'Stay near your carry: one lost fight can end the game.',
        },
      },
    },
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
    role: 'Ton rôle :', lane: 'Ton adversaire :', laneAide: '(clique pour changer)',
    postes: { top: 'Top', jungle: 'Jungle', mid: 'Mid', adc: 'ADC', support: 'Support' },
    rare: (nom, poste) => `${nom} se joue rarement ${poste} : ses stats viennent de son poste habituel.`, copier: 'Copier le lien', copie: 'Copié !',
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
    phases: { early: 'Early', mid: 'Mid', late: 'Late' },
    durees: { early: 'moins de 25 min', mid: '25 à 35 min', late: 'plus de 35 min' },
    etats: { gagne: 'Avantage à toi', egal: 'Équilibré', perd: 'Avantage à eux' },
    plusForts: 'Plus forts que toi', moinsForts: 'Moins forts que toi', personne: 'Personne',
    plan: {
      early: {
        lane: {
          gagne: {
            sort: (n, s) => `Mets la pression sur ${n} : bats-toi dès que son ${s} est parti.`,
            ultime: (n) => `Mets la pression sur ${n} avant le niveau 6, tant que son R n'existe pas.`,
            passif: (n) => `Mets la pression sur ${n} dès les premières vagues : tu gagnes les échanges.`,
          },
          egal: {
            sort: (n, s) => `Échange avec ${n} seulement une fois que son ${s} est parti.`,
            ultime: (n) => `Prends l'avantage sur ${n} avant le niveau 6, tant que son R n'existe pas.`,
            passif: (n) => `Fais des échanges courts avec ${n}, près de tes sbires.`,
          },
          perd: {
            sort: (n, s) => `Farme près de ta tour : pas de combat contre ${n} tant que son ${s} est prêt.`,
            ultime: (n) => `Farme près de ta tour, et méfie-toi encore plus quand ${n} a son R.`,
            passif: (n) => `Farme près de ta tour : ${n} gagne les échanges.`,
          },
        },
        support: {
          gagne: {
            sort: (n, s) => `Harcèle ${n} et avance avec ton carry dès que son ${s} est parti.`,
            ultime: (n) => `Harcèle ${n} et avance avec ton carry avant le niveau 6.`,
            passif: (n) => `Harcèle ${n} et avance avec ton carry dès les premières vagues.`,
          },
          egal: {
            sort: (n, s) => `Contre ${n}, avance avec ton carry seulement quand son ${s} est parti.`,
            ultime: (n) => `Contre ${n}, cherche le combat avant le niveau 6.`,
            passif: (n) => `Contre ${n}, fais des combats courts, avec ton carry.`,
          },
          perd: {
            sort: (n, s) => `Reste près de ta tour avec ton carry tant que ${n} a son ${s}.`,
            ultime: (n) => `Reste près de ta tour avec ton carry, surtout quand ${n} a son R.`,
            passif: (n) => `Reste près de ta tour avec ton carry : ${n} gagne les échanges.`,
          },
        },
        jungle: {
          gagne: (n) => `Envahis et prends les premiers objectifs : ${n} est moins fort que toi tôt.`,
          egal: (n) => `Gank d'abord. N'affronte ${n} que si une lane peut venir t'aider.`,
          perd: (n) => `Farme et évite ${n} : pas de duel dans la rivière.`,
        },
        equipe: {
          gagne: () => "Joue agressif : l'équipe d'en face est moins forte que toi tôt.",
          egal: () => 'Ne prends que les combats sûrs et attends une erreur.',
          perd: () => 'Joue prudemment et ne force rien : ils sont plus forts tôt.',
        },
      },
      mid: {
        tireur: {
          fort: () => 'Prends la première tour, puis va aux dragons avec ton équipe.',
          faible: () => "Farme les vagues sûres et ne te bats qu'avec ton équipe.",
        },
        mage: {
          fort: () => 'Arrive en premier aux dragons et tiens la zone avec tes sorts.',
          faible: () => 'Nettoie les vagues de loin et garde tes sorts pour défendre.',
        },
        assassin: {
          fort: (n) => `Cherche ${n} sur les côtés, loin de son équipe.`,
          faible: (n) => `N'attaque que les cibles isolées, ${n} en premier.`,
        },
        combattant: {
          fort: () => 'Pousse une lane de côté, puis rejoins ton équipe au dragon.',
          faible: () => 'Pousse une lane de côté et évite les combats à 5 contre 5.',
        },
        jungle: {
          fort: () => 'Force les dragons avec ton équipe et punis chaque erreur.',
          faible: () => "Prends les camps libres et ne te bats qu'avec ton équipe.",
        },
        tank: {
          fort: (n) => `Lance les combats autour du dragon, sur ${n} en premier.`,
          faible: () => "Attends ton équipe avant d'engager, et garde la vision du dragon.",
        },
        support: {
          fort: () => 'Pose la vision au dragon en avance, puis bats-toi là avec ton équipe.',
          faible: () => 'Reste avec ton carry et ne va jamais poser de vision en solo.',
        },
      },
      late: {
        tireur: {
          fort: () => 'Reste derrière ton tank et tape la cible la plus proche.',
          faible: () => 'Essaie de finir vite : groupe au Baron et ne marche jamais en solo.',
        },
        mage: {
          fort: (n) => `Attends le premier engage, puis place ton combo sur ${n}.`,
          faible: () => 'Défends les tours avec tes sorts et attends une erreur.',
        },
        assassin: {
          fort: (n) => `Passe par le côté et tue ${n} avant le combat.`,
          faible: (n) => `Attends que les contrôles soient partis, puis va sur ${n}.`,
        },
        combattant: {
          fort: () => "Pousse une lane de côté jusqu'à attirer deux ennemis.",
          faible: () => 'Reste en groupe et protège ton carry au lieu de pousser.',
        },
        jungle: {
          fort: (n) => `Plonge sur ${n} dès que ton équipe engage.`,
          faible: () => 'Reste devant ton carry et garde ton Châtiment pour le Baron.',
        },
        tank: {
          fort: (n) => `Engage ${n} dès que ton équipe peut suivre.`,
          faible: () => "Reste devant ton carry et n'engage que près d'un objectif.",
        },
        support: {
          fort: () => 'Garde tes sorts pour ton carry et la vision sur le Baron.',
          faible: () => 'Reste près de ton carry : un combat perdu peut finir la partie.',
        },
      },
    },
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
    /** Le conseil d'une phase : `cle` est un chemin dans `plan`, par exemple « mid.tank.fort ». */
    conseil: ({ cle, cible, touche }) =>
      cle.split('.').reduce((o, k) => o[k], t.plan)(cible && nom(cible), touche),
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
