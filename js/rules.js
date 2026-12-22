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

/**
 * Danger d'un ennemi pour le champion joué. Plus c'est haut, plus c'est grave.
 * `lane` est l'adversaire direct : on le croise plus tôt et plus souvent.
 */
export function danger(ennemi, moi, lane) {
  const p = profilDe(moi);
  const menace = menacePour(ennemi, moi);
  let score = menace.niveau;
  if (menace.antiAutos) score += p.attaque === 'autos' ? 0.5 : -menace.antiAutos;
  if (estFragile(moi)) {
    if (ennemi.profil.role === 'assassin') score = Math.max(score + 2, 4);
    else if (engage(ennemi)) score += 0.5;
  }
  if (p.role === 'tank' && ennemi.profil.role === 'assassin') score -= 1;
  if (lane && ennemi === lane) score += 1;
  return score;
}

export function classerMenaces(ennemis, moi, lane) {
  return [...ennemis].sort(
    (a, b) => danger(b, moi, lane) - danger(a, moi, lane) || b.focus - a.focus,
  );
}

/** Adversaire direct probable : celui qui joue d'habitude au même poste. */
export function devinerLane(ennemis, moi) {
  if (!moi) return undefined;
  const [poste] = moi.postes;
  return ennemis.find((c) => c.postes[0] === poste) ?? ennemis.find((c) => c.postes.includes(poste));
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
  return a.sinon ?? ACTIONS[menace.forme];
}

/**
 * Pourquoi ce sort est fort contre le champion joué. Renvoie un motif et la touche
 * concernée ; la phrase est écrite dans i18n.js. `null` : rien de plus à dire.
 */
export function motifPour(ennemi, moi) {
  if (!moi) return null;
  const p = moi.profil;
  const menace = menacePour(ennemi, moi);
  if (menace.antiAutos && p.attaque === 'autos') return { motif: 'autos' };

  const assassin = estFragile(moi) && ennemi.profil.role === 'assassin';
  if (!menace.effets.length) return assassin ? { motif: 'fragile' } : null;

  const vise = menace.forme === 'cible';
  const esquive = esquiveUtile(moi, menace);
  if (esquive) {
    const seule = vise || menace.forme === 'saut';
    return { motif: seule ? 'garder' : 'aussi', sort: esquive.sort };
  }
  if (assassin) return { motif: 'fragile' };
  if (vise) {
    const dash = p.esquives.find((e) => e.type === 'dash' && e.sort !== 'P');
    return dash ? { motif: 'dashInutile', sort: dash.sort } : { motif: 'cible' };
  }
  if (p.role === 'tank') return { motif: 'engage' };
  if (p.portee === 'melee') return { motif: ['ligne', 'saut'].includes(menace.forme) ? 'approche' : 'contact' };
  return { motif: 'sansIssue' };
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
    return { type: 'proteger', cible };
  }
  if (p.role === 'tank' || p.role === 'support') {
    const mobile = (c) =>
      c.profil.esquives.some((e) => ['dash', 'intouchable', 'bouclier'].includes(e.type));
    const cible = meilleur(ennemis,
      (c) => c.focus - (mobile(c) ? 1.5 : 0) - danger(c, moi) * 0.01);
    return { type: 'engager', cible };
  }
  // À distance, une cible fragile mais dangereuse à approcher vaut moins.
  const prudence = estFragile(moi) ? 0.5 : 0.01;
  const cible = meilleur(ennemis, (c) => c.focus - danger(c, moi) * prudence);
  return { type: 'viser', cible };
}

/**
 * Bottes : celles qu'on prend d'habitude sur ce champion (`profil.bottes`), sauf si
 * l'équipe d'en face impose Mercury's ou Steelcaps. `ferme` : choix presque toujours
 * gardé par les joueurs, il faut donc une menace plus nette pour en changer.
 */
export function bottesPour(ennemis, moi) {
  const habitude = profilDe(moi).bottes ?? { nom: 'defense' };
  const ap = ennemis.filter((c) => c.degats === 'AP').length;
  const ad = ennemis.filter((c) => c.degats === 'AD').length;
  const cc = ennemis.filter((c) => {
    const m = menacePour(c, moi);
    return m.niveau >= 4 && aDesCC(m);
  }).length;
  const seuil = habitude.ferme ? { cc: 4, ap: 5, ad: 5 } : { cc: 2, ap: 3, ad: 4 };

  if (cc >= seuil.cc || ap >= seuil.ap) return { nom: "Mercury's" };
  if (ad >= seuil.ad) return { nom: 'Steelcaps' };
  if (habitude.nom !== 'defense') return { nom: habitude.nom };
  return { nom: ap + cc >= ad ? "Mercury's" : 'Steelcaps' };
}

// Seuils tirés de parties au hasard (300 par champion) : environ 10 % sont au niveau 1
// et 10 % au niveau 5. C'est une estimation, pas un taux de victoire.
const SEUILS = [2.2, 2.65, 3.15, 3.6];

/** Difficulté de 1 à 5 : danger moyen d'en face, plus les gros sorts qu'on ne peut pas éviter. */
export function difficultePour(ennemis, moi, lane) {
  const sansReponse = ennemis.filter((c) => {
    const menace = menacePour(c, moi);
    return danger(c, moi) >= 3 && ['cible', 'saut'].includes(menace.forme)
      && !esquiveUtile(moi, menace);
  });
  let total = 0;
  let poids = 0;
  for (const c of ennemis) {
    const p = c === lane ? 2 : 1; // l'adversaire direct compte double
    total += p * (Math.max(0, danger(c, moi)) + (sansReponse.includes(c) ? 0.75 : 0));
    poids += p;
  }
  const score = total / poids;
  return { niveau: 1 + SEUILS.filter((s) => score >= s).length, score, sansReponse };
}

/**
 * Tout le briefing. `moi` peut être absent : on prend alors un profil neutre.
 * `lane` peut être un ennemi, ou absent.
 */
export function briefing(ennemis, moi, lane) {
  if (!ennemis.length) return null;
  const menaces = classerMenaces(ennemis, moi, lane).map((champion) => ({
    champion,
    sort: menacePour(champion, moi),
    action: actionPour(champion, moi),
    motif: motifPour(champion, moi),
  }));
  const cartes = menaces.slice(0, 3);
  // Le même motif sur deux cartes : `rang` fait choisir une autre phrase.
  cartes.forEach((carte, i) => {
    const deja = cartes.slice(0, i).filter((c) => c.motif?.motif === carte.motif?.motif);
    if (carte.motif) carte.motif = { ...carte.motif, rang: deja.length };
  });
  return {
    menaces,
    cartes,
    focus: focusPour(ennemis, moi),
    bottes: bottesPour(ennemis, moi),
    difficulte: moi ? difficultePour(ennemis, moi, lane) : null,
  };
}
