// Répartit l'équipe d'en face sur les cinq postes. Fonctions pures.

export const POSTES = ['top', 'jungle', 'mid', 'adc', 'support'];
const HORS_POSTE = 3; // à partir de ce coût, le champion ne joue pas d'habitude à ce poste

/** À combien de duels relevés à ce poste le champion participe : dit s'il y est un peu joué. */
function presence(stats, id, poste) {
  const d = stats?.duels[poste] ?? {};
  return Object.keys(d[id] ?? {}).length + Object.values(d).filter((x) => id in x).length;
}

function cout(champion, poste, stats) {
  const rang = champion.postes.indexOf(poste);
  if (rang >= 0) return rang;
  return HORS_POSTE + 3 / (1 + presence(stats, champion.id, poste));
}

/**
 * La répartition la plus plausible : un poste différent par ennemi (Map champion → poste).
 * `fixe` ({ champion, poste }) impose l'adversaire que le joueur a désigné.
 */
export function repartir(ennemis, stats, fixe) {
  const liste = ennemis.slice(0, POSTES.length);
  const couts = liste.map((c) => POSTES.map((p) => {
    if (fixe && (c === fixe.champion) !== (p === fixe.poste)) return Infinity;
    return cout(c, p, stats);
  }));
  let mieux = { total: Infinity, choix: [] };
  (function essayer(i, pris, total, choix) {
    if (total >= mieux.total) return;
    if (i === liste.length) { mieux = { total, choix }; return; }
    POSTES.forEach((p, j) => {
      if (!pris.includes(j)) essayer(i + 1, [...pris, j], total + couts[i][j], [...choix, p]);
    });
  }(0, [], 0, []));
  return new Map(liste.map((c, i) => [c, mieux.choix[i]]));
}

/**
 * L'adversaire direct à ce poste. Si l'équipe est incomplète, on ne désigne pas quelqu'un
 * qui n'y joue pas : le vrai adversaire n'est sans doute pas encore saisi.
 */
export function adversaire(repartition, poste) {
  const [champion] = [...repartition].find(([, p]) => p === poste) ?? [];
  if (!champion) return undefined;
  return repartition.size === POSTES.length || champion.postes.includes(poste) ? champion : undefined;
}

/** Le poste du joueur : celui qu'il préfère si son champion y joue, sinon le poste habituel. */
export const posteDe = (moi, prefere) =>
  (moi.postes.includes(prefere) ? prefere : moi.postes[0]);
