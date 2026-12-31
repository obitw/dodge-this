// Comment jouer chaque phase de la partie, et qui y est plus fort que toi.
// Fonctions pures. `stats` vient de data/duels.json (relevé par scripts/maj-duels.mjs).
import { focusPour, menacePour } from './rules.js';

// Tranches de `courbes` : moins de 25 min, 25-30, 30-35, 35-40, 40 et plus.
export const PHASES = { early: [0], mid: [1, 2], late: [3, 4] };
// Part des parties dans chaque tranche, environ : sert à retrouver le taux moyen d'un champion.
const POIDS = [0.25, 0.25, 0.27, 0.15, 0.08];
// Écart en points à partir duquel on ne dit plus « équilibré ».
const SEUIL = 1.5;

const moyenne = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const tauxMoyen = (courbe) => courbe.reduce((s, x, i) => s + x * POIDS[i], 0);
const auMoment = (courbe, phase) => moyenne(PHASES[phase].map((i) => courbe[i]));

/** A-t-on des statistiques pour ce champion à ce poste ? Sinon on prend son poste habituel. */
export const posteConnu = (stats, champion, poste) => Boolean(stats.courbes[champion.id]?.[poste]);

function courbeDe(stats, champion, poste) {
  const c = stats.courbes[champion.id];
  return c?.[poste] ?? c?.[champion.postes[0]];
}

/** Taux de victoire de `a` contre `b` au même poste, ou `undefined` s'il y a trop peu de parties. */
export function duel(stats, a, b, poste) {
  const d = stats.duels[poste];
  const direct = d?.[a.id]?.[b.id];
  if (direct !== undefined) return direct;
  const inverse = d?.[b.id]?.[a.id];
  return inverse === undefined ? undefined : 100 - inverse;
}

/**
 * Avantage de `moi` sur `ennemi` pendant une phase, en points (0 : équilibré).
 * Adversaire de lane : le vrai taux du duel, décalé selon le moment où chacun est fort.
 * Les autres : on compare seulement leurs taux dans les parties de cette durée.
 * `jeu` : { poste, lane, postes }, ton poste, ton adversaire et le poste de chaque ennemi.
 */
export function avantage(stats, moi, ennemi, phase, { poste, lane, postes }) {
  const a = courbeDe(stats, moi, poste);
  const b = courbeDe(stats, ennemi, ennemi === lane ? poste : postes?.get(ennemi));
  if (!a || !b) return undefined;
  const ecart = auMoment(a, phase) - auMoment(b, phase);
  const taux = ennemi === lane ? duel(stats, moi, ennemi, poste) : undefined;
  if (taux === undefined) return ecart;
  return taux - 50 + ecart - (tauxMoyen(a) - tauxMoyen(b));
}

const verdict = (x) => (x >= SEUIL ? 'gagne' : x <= -SEUIL ? 'perd' : 'egal');

/** Les conseils à suivre : ceux du champion, adaptés au poste joué. */
function roleDe({ profil: { role, attaque } }, poste, phase) {
  if (poste === 'support') return role === 'tank' ? 'tank' : 'support';
  // Dans la jungle, pas de lane à pousser ni de première tour à prendre.
  if (poste === 'jungle' && (role === 'combattant' || (role === 'tireur' && phase === 'mid'))) return 'jungle';
  if (role === 'support' && poste !== 'jungle') return attaque === 'autos' ? 'tireur' : 'mage';
  return role;
}

function conseilEarly(moi, lane, poste, etat) {
  if (!lane) return { cle: `early.equipe.${etat}` };
  if (poste === 'jungle') return { cle: `early.jungle.${etat}`, cible: lane };
  // Le sort à attendre avant de se battre. Le R n'existe pas avant le niveau 6.
  const touche = menacePour(lane, moi).sorts[0];
  const genre = { P: 'passif', R: 'ultime' }[touche] ?? 'sort';
  return { cle: `early.${poste === 'support' ? 'support' : 'lane'}.${etat}.${genre}`, cible: lane, touche };
}

/**
 * Les trois phases : qui a l'avantage, quoi faire, qui est plus fort ou moins fort que toi.
 * `null` s'il manque ton champion, les ennemis ou les statistiques.
 */
export function planPour(ennemis, moi, jeu, stats) {
  if (!moi || !ennemis.length || !stats) return null;
  const { poste, lane } = jeu;
  const { cible } = focusPour(ennemis, moi, poste);
  return Object.keys(PHASES).map((phase) => {
    const notes = ennemis
      .map((champion) => ({ champion, points: avantage(stats, moi, champion, phase, jeu) }))
      .filter((n) => n.points !== undefined)
      .sort((a, b) => a.points - b.points);
    const face = phase === 'early' && notes.find((n) => n.champion === lane);
    const points = face ? face.points : notes.length ? moyenne(notes.map((n) => n.points)) : 0;
    const etat = verdict(points);
    return {
      phase,
      etat,
      plusForts: notes.filter((n) => verdict(n.points) === 'perd').map((n) => n.champion),
      moinsForts: notes.filter((n) => verdict(n.points) === 'gagne').map((n) => n.champion).reverse(),
      conseil: phase === 'early'
        ? conseilEarly(moi, lane, poste, etat)
        : { cle: `${phase}.${roleDe(moi, poste, phase)}.${points >= 0 ? 'fort' : 'faible'}`, cible },
    };
  });
}
