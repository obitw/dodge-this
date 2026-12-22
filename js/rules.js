// Règles du briefing. Fonctions pures : des champions en entrée, des conseils en sortie.

const PAR_DEFAUT = {
  role: 'combattant', portee: 'melee', attaque: 'sorts', degats: 'AD', esquives: [],
};
const profilDe = (moi) => moi?.profil ?? PAR_DEFAUT;

const ACTIONS = {
  ligne: 'Sidestep it',
  zone: 'Leave the area',
  cible: 'Stay away',
  saut: 'Back off',
  autour: 'Wait it out',
};

// CC qu'on peut annuler ou ignorer. Une projection ou une suppression ne se retire pas.
const CC_ANNULABLES = new Set([
  'stun', 'root', 'charme', 'peur', 'silence', 'provocation', 'sommeil', 'polymorphe', 'folie',
  'ralentissement', 'aveuglement',
]);
const PAS_DES_CC_DURS = new Set(['ralentissement', 'aveuglement']);

const aDesCC = (menace) => menace.effets.some((e) => !PAS_DES_CC_DURS.has(e));
const engage = (c) => c.style === 'engage';

/** Tireurs, mages et supports à distance : ceux que les assassins cherchent. */
export function estFragile(moi) {
  const p = profilDe(moi);
  if (p.role === 'tireur' || p.role === 'mage') return true;
  return p.role === 'support' && p.portee === 'distance' && !engage(moi);
}

/** Va au contact des cibles fragiles. */
const estPlongeur = (p) =>
  p.portee === 'melee' && ['assassin', 'combattant'].includes(p.role);

/** Le sort à montrer : certains ennemis ont un autre sort dangereux si on ne joue pas à autos. */
export function menacePour(ennemi, moi) {
  const { menace } = ennemi;
  return menace.sansAutos && profilDe(moi).attaque !== 'autos' ? menace.sansAutos : menace;
}

/** Danger d'un ennemi pour le champion joué. Plus c'est haut, plus c'est grave. */
export function danger(ennemi, moi) {
  const p = profilDe(moi);
  const menace = menacePour(ennemi, moi);
  let score = menace.niveau;
  if (menace.antiAutos) score += p.attaque === 'autos' ? 0.5 : -menace.antiAutos;
  if (estFragile(moi)) {
    if (ennemi.profil.role === 'assassin') score = Math.max(score + 2, 4);
    else if (engage(ennemi)) score += 0.5;
  }
  if (p.role === 'tank' && ennemi.profil.role === 'assassin') score -= 1;
  return score;
}

export function classerMenaces(ennemis, moi) {
  return [...ennemis].sort((a, b) => danger(b, moi) - danger(a, moi) || b.focus - a.focus);
}

/** Une esquive marche-t-elle contre ce sort ? */
export function esquiveMarche(esquive, menace) {
  switch (esquive.type) {
    case 'intouchable':
      return esquive.contre === 'degats' ? !aDesCC(menace) : true;
    case 'bouclier':
      return true;
    case 'parade':
      if (esquive.contre === 'autos') return Boolean(menace.parAuto);
      if (esquive.contre === 'projectiles') return Boolean(menace.projectile);
      return esquive.contre === 'degats' ? !aDesCC(menace) : true;
    case 'immunite':
      return menace.effets.length > 0 && menace.effets.every((e) => CC_ANNULABLES.has(e));
    case 'dash':
      // Un dash sort d'une trajectoire, pas d'un sort ciblé. Un dash passif ne se garde pas.
      return menace.forme !== 'cible' && esquive.sort !== 'P';
    default:
      return false;
  }
}

export const esquiveUtile = (moi, menace) =>
  profilDe(moi).esquives.find((e) => esquiveMarche(e, menace));

/** L'action de 2 à 4 mots affichée en gros sur la carte. */
export function actionPour(ennemi, moi) {
  const p = profilDe(moi);
  const menace = menacePour(ennemi, moi);
  const a = menace.action ?? {};
  if (a.plongeur && estPlongeur(p)) return a.plongeur;
  if (a.autos && p.attaque === 'autos') return a.autos;
  if (a.melee && p.portee === 'melee') return a.melee;
  if (a.defaut) return a.defaut;
  // « Sidestep it » et « Leave the area » suffisent pour le reste : on garde l'esquive pour
  // ce qui ne s'évite pas à pied.
  if (menace.forme === 'cible' || menace.forme === 'saut') {
    const esquive = esquiveUtile(moi, menace);
    if (esquive) return `Save your ${esquive.sort === 'P' ? 'passive' : esquive.sort}`;
  }
  return ACTIONS[menace.forme];
}

const meilleur = (liste, note) =>
  liste.reduce((a, b) => (note(b) > note(a) ? b : a));

/** Qui viser, engager ou de qui protéger son carry, selon le rôle joué. */
export function focusPour(ennemis, moi) {
  const p = profilDe(moi);
  if (p.role === 'support' && !engage(moi)) {
    const assassins = ennemis.filter((c) => c.profil.role === 'assassin');
    const tireur = { profil: { ...PAR_DEFAUT, role: 'tireur', portee: 'distance', attaque: 'autos' } };
    const cible = classerMenaces(assassins.length ? assassins : ennemis, tireur)[0];
    return { type: 'proteger', titre: 'Protect', texte: `Your carry from ${cible.nom}`, cible };
  }
  if (p.role === 'tank' || p.role === 'support') {
    const mobile = (c) =>
      c.profil.esquives.some((e) => ['dash', 'intouchable', 'bouclier'].includes(e.type));
    const cible = meilleur(ennemis,
      (c) => c.focus - (mobile(c) ? 1.5 : 0) - danger(c, moi) * 0.01);
    return { type: 'engager', titre: 'Engage', texte: cible.nom, cible };
  }
  // À distance, une cible fragile mais dangereuse à approcher vaut moins.
  const prudence = estFragile(moi) ? 0.5 : 0.01;
  const cible = meilleur(ennemis, (c) => c.focus - danger(c, moi) * prudence);
  return { type: 'viser', titre: 'Focus', texte: cible.nom, cible };
}

/** Bottes, avec la raison affichée dans « Plus de détails ». */
export function bottesPour(ennemis, moi) {
  const p = profilDe(moi);
  const ap = ennemis.filter((c) => c.degats === 'AP').length;
  const ad = ennemis.length - ap;
  const cc = ennemis.filter((c) => {
    const m = menacePour(c, moi);
    return m.niveau >= 4 && aDesCC(m);
  }).length;
  const compte = `${ap} AP, ${ad} AD and ${cc} heavy CC on the enemy team.`;
  // Les carrys perdent plus à changer de bottes : il leur faut une menace plus nette.
  const seuil = estFragile(moi) ? { cc: 4, type: 5 } : { cc: 2, type: 3 };

  if (cc >= seuil.cc || ap >= seuil.type) return { nom: "Mercury's", raison: compte };
  if (ad >= seuil.type + (seuil.type < 5 ? 1 : 0)) return { nom: 'Steelcaps', raison: compte };

  const calme = `Not enough CC or one damage type to need defensive boots (${compte.slice(0, -1)}).`;
  if (p.bottes && p.bottes !== 'defense') return { nom: p.bottes, raison: calme };
  if (!p.bottes && ['tireur', 'assassin', 'combattant', 'mage', 'support'].includes(p.role)) {
    if (p.attaque === 'autos') return { nom: "Berserker's", raison: calme };
    if (p.degats === 'AP' && p.role !== 'support') return { nom: "Sorcerer's", raison: calme };
  }
  return { nom: ap + cc >= ad ? "Mercury's" : 'Steelcaps', raison: compte };
}

// Seuils tirés de 51 900 parties au hasard (300 par champion) : environ 10 % sont
// « Very easy » et 10 % « Very hard ». C'est une estimation, pas un taux de victoire.
const NIVEAUX = [
  { max: 2.2, nom: 'Very easy' },
  { max: 2.7, nom: 'Easy' },
  { max: 3.2, nom: 'Medium' },
  { max: 3.7, nom: 'Hard' },
  { max: Infinity, nom: 'Very hard' },
];

/** Difficulté de 1 à 5 : danger moyen d'en face, plus les gros sorts qu'on ne peut pas éviter. */
export function difficultePour(ennemis, moi) {
  const sansReponse = ennemis.filter((c) => {
    const menace = menacePour(c, moi);
    return danger(c, moi) >= 3 && ['cible', 'saut'].includes(menace.forme)
      && !esquiveUtile(moi, menace);
  });
  const total = ennemis.reduce((somme, c) => somme + Math.max(0, danger(c, moi)), 0);
  const score = (total + sansReponse.length * 0.75) / ennemis.length;
  const niveau = NIVEAUX.findIndex((n) => score < n.max) + 1;
  return { niveau, nom: NIVEAUX[niveau - 1].nom, score, sansReponse };
}

/** Tout le briefing. `moi` peut être absent : on prend alors un profil neutre. */
export function briefing(ennemis, moi) {
  if (!ennemis.length) return null;
  const menaces = classerMenaces(ennemis, moi).map((champion) => ({
    champion,
    sort: menacePour(champion, moi),
    action: actionPour(champion, moi),
  }));
  return {
    menaces,
    cartes: menaces.slice(0, 3),
    focus: focusPour(ennemis, moi),
    bottes: bottesPour(ennemis, moi),
    difficulte: moi ? difficultePour(ennemis, moi) : null,
  };
}
