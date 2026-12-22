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
      if (r.status < 500) return r.status;
    } catch { /* délai dépassé : on réessaie */ }
  }
  return 'sans réponse';
}

const taches = champions.flatMap((c) => ['P', 'Q', 'W', 'E', 'R'].flatMap((touche) =>
  sourcesVideo(c, touche).map((s) => ({ c, touche, url: s.src, source: nomSource(s) }))));
const file = [...taches];
await Promise.all(Array.from({ length: 48 }, async () => {
  for (let t = file.pop(); t; t = file.pop()) t.statut = await statut(t.url);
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
process.exitCode = manquantes.length ? 1 : 0;
