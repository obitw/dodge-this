// Teste toutes les vidéos (173 champions x 5 touches) et liste les manquantes.
// Usage : node scripts/check-videos.mjs
import { readFile } from 'node:fs/promises';
import { sourcesVideo } from '../js/videos.js';

const champions = JSON.parse(await readFile(new URL('../data/champions.json', import.meta.url)));
const nomSource = ({ src }) => (src.includes('riotcdn') ? `riot ${src.split('.').pop()}` : 'ancien mp4');

async function statut(url) {
  for (let essai = 0; essai < 3; essai++) {
    try {
      const r = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(6000 * (essai + 1)) });
      if (r.status < 500) return { statut: r.status, taille: Number(r.headers.get('content-length')) };
    } catch { /* délai dépassé : on réessaie */ }
  }
  return { statut: 'sans réponse' };
}

const taches = champions.flatMap((c) => ['P', 'Q', 'W', 'E', 'R'].flatMap((touche) =>
  sourcesVideo(c, touche).map((s) => ({ c, touche, url: s.src, source: nomSource(s) }))));
const file = [...taches];
await Promise.all(Array.from({ length: 48 }, async () => {
  for (let t = file.pop(); t; t = file.pop()) Object.assign(t, await statut(t.url));
}));

const ok = (t) => t.statut === 200;
for (const source of new Set(taches.map((t) => t.source))) {
  const ko = taches.filter((t) => t.source === source && !ok(t));
  console.log(`\n${source} : ${ko.length} manquante(s)`);
  if (ko.length) console.log(ko.map((t) => `  ${t.c.nom} ${t.touche} (${t.statut})`).join('\n'));
}

const sansVideo = (c, touche) => !taches.some((t) => t.c === c && t.touche === touche && ok(t));
const affichees = champions.flatMap((c) => [c.menace, c.menace.sansAutos].filter(Boolean)
  .map((m) => ({ c, touche: m.sorts[0] })));
const manquantes = affichees.filter(({ c, touche }) => sansVideo(c, touche));
console.log(`\nSorts affichés sur les cartes sans aucune vidéo : ${manquantes.length}`);
for (const { c, touche } of manquantes) console.log(`  ${c.nom} ${touche}`);

// Le format choisi (`format` dans la base) doit rester le plus léger.
const taille = (c, touche, source) => taches.find((t) =>
  t.c === c && t.touche === touche && t.source === source && ok(t))?.taille ?? Infinity;
for (const c of champions) {
  const webm = taille(c, c.menace.sorts[0], 'riot webm');
  const mp4 = taille(c, c.menace.sorts[0], 'riot mp4');
  const mieux = mp4 < webm * 0.85 ? 'mp4' : 'webm';
  const actuel = c.menace.format ?? 'webm';
  if (actuel !== mieux && Math.abs(mp4 - webm) > 1e6) {
    console.log(`Format plus léger pour ${c.nom} : ${mieux} (${(webm / 1e6).toFixed(1)} Mo en webm, ${(mp4 / 1e6).toFixed(1)} Mo en mp4)`);
  }
}
process.exitCode = manquantes.length ? 2 : 0;
