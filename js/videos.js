// Liens vers les vidéos et les pages officielles de Riot. Rien n'est hébergé ici.

const RIOT = 'https://lol.dyn.riotcdn.net/x/videos/champion-abilities';
const ANCIEN = 'https://d28xe8vt774jo5.cloudfront.net/champion-abilities';

/** Sources d'une vidéo, de la meilleure au dernier secours. */
export function sourcesVideo(champion, touche) {
  const n = String(champion.key).padStart(4, '0');
  const fichier = `${n}/ability_${n}_${touche}1`;
  return [
    { src: `${RIOT}/${fichier}.webm`, type: 'video/webm' },
    { src: `${RIOT}/${fichier}.mp4`, type: 'video/mp4' },
    { src: `${ANCIEN}/${fichier}.mp4`, type: 'video/mp4' },
  ];
}

export const pageChampion = (champion) =>
  `https://www.leagueoflegends.com/fr-fr/champions/${champion.id.toLowerCase()}/`;
