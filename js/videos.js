// Liens vers les vidéos, images et pages officielles de Riot. Rien n'est hébergé ici.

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
  `https://www.leagueoflegends.com/en-us/champions/${champion.id.toLowerCase()}/`;

const DDRAGON = 'https://ddragon.leagueoflegends.com/cdn';
const VERSION = '16.24.1'; // seulement pour les icônes de bottes, qui changent très rarement
const BOTTES = {
  "Mercury's": 3111, Steelcaps: 3047, "Berserker's": 3006, "Sorcerer's": 3020, Swiftness: 3009,
};

export const imageFond = (champion) => `${DDRAGON}/img/champion/splash/${champion.id}_0.jpg`;
/** Portrait carré. Data Dragon écrit ce fichier « FiddleSticks », contrairement au reste. */
export const imagePortrait = (champion) =>
  `${DDRAGON}/img/champion/tiles/${champion.id === 'Fiddlesticks' ? 'FiddleSticks' : champion.id}_0.jpg`;
export const imageBottes = (nom) => `${DDRAGON}/${VERSION}/img/item/${BOTTES[nom]}.png`;
