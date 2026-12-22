// Petit dessin du sort, visible pendant le chargement de la vidéo ou à sa place.

const COULEURS = {
  rouge: '#ff6a5a', rose: '#ff8fd0', orange: '#ff9d3d', jaune: '#ffd84a', vert: '#7fe08a',
  bleu: '#7cc8ff', violet: '#b99bff', gris: '#93a59f', blanc: '#ffffff',
};
const TITRES = {
  ligne: 'Skillshot in a line', zone: 'Area on the ground', cible: 'Targeted spell',
  saut: 'Dash or leap', autour: 'Around the enemy',
};
const LUI = '<circle cx="16" cy="24" r="7" fill="#f3efdc"/>';
const TOI = '<path d="M88 16l8 8-8 8-8-8z" fill="none" stroke="#f3efdc" stroke-width="2"/>';

const DESSINS = {
  ligne: (h) => `${LUI}${TOI}<path d="M27 24h44" stroke="${h}" stroke-width="7"/><path d="M69 14l12 10-12 10z" fill="${h}"/>`,
  zone: (h) => `${LUI}<ellipse cx="80" cy="25" rx="25" ry="17" fill="${h}" fill-opacity=".35" stroke="${h}" stroke-width="3"/>${TOI}`,
  cible: (h) => `${LUI}${TOI}<path d="M27 24h42" stroke="${h}" stroke-width="3" stroke-dasharray="5 5"/><circle cx="88" cy="24" r="16" fill="none" stroke="${h}" stroke-width="3"/>`,
  saut: (h) => `<circle cx="16" cy="32" r="7" fill="#f3efdc" opacity=".4"/><path d="M20 24Q48-6 74 16" fill="none" stroke="${h}" stroke-width="4"/><path d="M66 18l15 5-3-16z" fill="${h}"/>${TOI}`,
  autour: (h) => `<circle cx="54" cy="24" r="19" fill="${h}" fill-opacity=".3" stroke="${h}" stroke-width="3"/><circle cx="54" cy="24" r="7" fill="#f3efdc"/>`,
};

export const schema = ({ forme, couleur }) =>
  `<svg viewBox="0 0 108 48" role="img" aria-label="${TITRES[forme]}">${DESSINS[forme](COULEURS[couleur])}</svg>`;
