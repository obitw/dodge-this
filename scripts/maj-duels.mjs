// Relève sur op.gg les taux de victoire par durée de partie et par adversaire de lane,
// puis écrit data/duels.json. À relancer après un patch, quand op.gg a assez de parties.
// Usage : node scripts/maj-duels.mjs (environ 30 secondes)
import { readFile, writeFile } from 'node:fs/promises';

const EN_PARALLELE = 8; // assez pour finir vite, assez peu pour ne pas gêner op.gg
const PARTIES_MIN = 300; // en dessous, le taux d'un duel dit surtout le hasard
const DUREES = [0, 25, 30, 35, 40]; // début de chaque tranche, en minutes

const champions = JSON.parse(await readFile(new URL('../data/champions.json', import.meta.url)));
const parCle = new Map(champions.map((c) => [c.id.toLowerCase(), c.id]));

let trop = false;
async function page(c, poste, nom) {
  const url = `https://op.gg/lol/champions/${c.id.toLowerCase()}/${nom}/${poste}`;
  let erreur;
  for (let essai = 0; essai < 3 && !trop; essai++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (r.status === 429 || r.status === 403) { trop = true; throw new Error(`op.gg refuse (${r.status})`); }
      if (r.ok) return (await r.text()).replaceAll('\\"', '"');
      erreur = r.status;
    } catch (e) { erreur = e.message; }
  }
  throw new Error(`${url} : ${erreur ?? 'arrêté'}`);
}

/** Lit la liste JSON qui commence par `debut` dans la page. */
function liste(texte, debut) {
  const i = texte.indexOf(`"data":[{"${debut}":`);
  if (i < 0) return [];
  const d = i + '"data":'.length;
  let niveau = 0;
  for (let j = d; j < texte.length; j++) {
    if (texte[j] === '[') niveau++;
    else if (texte[j] === ']' && --niveau === 0) return JSON.parse(texte.slice(d, j + 1));
  }
  return [];
}

const courbes = {};
const duels = {};
const inconnus = new Set();
const soucis = [];
let patch;

async function relever(c, poste) {
  const [tendances, adversaires] = await Promise.all([page(c, poste, 'trends'), page(c, poste, 'counters')]);
  patch ??= tendances.match(/Patch (\d+\.\d+)/)?.[1];
  const tranches = liste(tendances, 'game_length');
  const courbe = DUREES.map((d) => tranches.find((t) => t.game_length === d)?.rate);
  if (courbe.every(Number.isFinite)) (courbes[c.id] ??= {})[poste] = courbe.map((x) => Math.round(10 * x) / 10);
  else soucis.push(`${c.id} ${poste} : courbe incomplète`);
  const lignes = liste(adversaires, 'play');
  if (!lignes.length) soucis.push(`${c.id} ${poste} : aucun adversaire`);
  for (const { play, win, champion } of lignes) {
    const autre = parCle.get(champion.key);
    if (!autre) inconnus.add(champion.key);
    else if (play >= PARTIES_MIN && autre !== c.id) {
      // Un seul sens par duel : l'autre se déduit (100 - x).
      const [a, b] = [c.id, autre].sort();
      const taux = (100 * win) / play;
      ((duels[poste] ??= {})[a] ??= {})[b] ??= Math.round(10 * (a === c.id ? taux : 100 - taux)) / 10;
    }
  }
}

const file = champions.flatMap((c) => c.postes.map((p) => [c, p]));
await Promise.all(Array.from({ length: EN_PARALLELE / 2 }, async () => {
  for (let t = file.shift(); t; t = file.shift()) {
    try { await relever(...t); } catch (e) { soucis.push(e.message); }
  }
}));

if (inconnus.size) soucis.push(`champions inconnus : ${[...inconnus].join(', ')}`);
if (soucis.length) console.log(soucis.map((s) => `- ${s}`).join('\n'));
const total = Object.values(duels).flatMap(Object.values).flatMap(Object.keys).length;
console.log(`Patch ${patch} : ${Object.keys(courbes).length} champions, ${total} duels, ${soucis.length} souci(s).`);
if (trop || Object.keys(courbes).length < champions.length * 0.95) {
  console.log('Relevé trop incomplet : data/duels.json n\'est pas modifié.');
  process.exit(1);
}

// Un ordre fixe et une ligne par champion : les différences restent lisibles dans git.
const trier = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
const lignes = (o) => `{\n${Object.entries(trier(o)).map(([k, v]) =>
  `  ${JSON.stringify(k)}: ${JSON.stringify(trier(v))}`).join(',\n')}\n }`;
await writeFile(new URL('../data/duels.json', import.meta.url), `{
 "patch": ${JSON.stringify(patch)},
 "courbes": ${lignes(courbes)},
 "duels": {
${Object.entries(trier(duels)).map(([p, d]) => ` ${JSON.stringify(p)}: ${lignes(d)}`).join(',\n')}
 }
}
`);
