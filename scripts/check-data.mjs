// Compare la base à la dernière version de Data Dragon et sort un rapport en Markdown.
//   node scripts/check-data.mjs         signale les écarts (code 2 s'il y en a)
//   node scripts/check-data.mjs --maj   enregistre les sorts actuels, une fois la base relue
// Le dépôt ne garde qu'une empreinte de chaque sort, pas les textes de Riot.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const DDRAGON = 'https://ddragon.leagueoflegends.com';
const fichier = (nom) => new URL(`../data/${nom}`, import.meta.url);
const lire = async (nom) => JSON.parse(await readFile(fichier(nom)));
async function telecharger(chemin) {
  const r = await fetch(`${DDRAGON}/${chemin}`, { signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`${chemin} : ${r.status}`);
  return r.json();
}
const empreinte = ({ name, description }) =>
  createHash('sha256').update(`${name}\n${description}`).digest('hex').slice(0, 12);

const [version] = await telecharger('api/versions.json');
const officiels = Object.values((await telecharger(`cdn/${version}/data/en_US/championFull.json`)).data);
const actuelles = Object.fromEntries(officiels.map((c) => [c.id, Object.fromEntries(
  [['P', c.passive], ...c.spells.map((s, i) => ['QWER'[i], s])].map(([t, s]) => [t, empreinte(s)]),
)]));

if (process.argv.includes('--maj')) {
  await writeFile(fichier('empreintes.json'), `${JSON.stringify({ version, sorts: actuelles }, null, 1)}\n`);
  console.log(`Empreintes enregistrées pour la version ${version}.`);
  process.exit();
}

const base = await lire('champions.json');
const { version: ancienne, sorts: connues } = await lire('empreintes.json');
const ecarts = [];
for (const o of officiels) {
  const c = base.find((x) => x.id === o.id);
  if (!c) { ecarts.push(`**${o.name}** manque dans la base (id \`${o.id}\`, key ${o.key}).`); continue; }
  if (c.key !== Number(o.key)) ecarts.push(`**${o.name}** : key ${c.key} dans la base, ${o.key} chez Riot.`);
  if (c.nom !== o.name) ecarts.push(`**${c.nom}** s'appelle maintenant « ${o.name} ».`);
  for (const m of [c.menace, c.menace.sansAutos]) {
    if (!m?.recharge) continue;
    const durees = o.spells['QWER'.indexOf(m.sorts[0])].cooldown;
    const [debut, fin = debut] = m.recharge;
    if (debut !== durees[0] || fin !== durees.at(-1)) {
      ecarts.push(`**${o.name}** : recharge du ${m.sorts[0]} ${m.recharge.join(' → ')} s dans la base, ${durees.join('/')} s chez Riot.`);
    }
  }
  // Seuls les sorts cités par la base nous intéressent.
  const cites = new Set([c.menace, c.menace.sansAutos].filter(Boolean).flatMap((m) => m.sorts)
    .concat(c.profil.esquives.flatMap((e) => e.sort.split('+'))));
  const changes = [...cites].filter((t) => connues[o.id]?.[t] !== actuelles[o.id][t]);
  if (changes.length) ecarts.push(`**${o.name}** : description changée pour ${changes.join(', ')}. À relire.`);
}
for (const c of base) {
  if (!actuelles[c.id]) ecarts.push(`**${c.nom}** n'existe plus dans Data Dragon.`);
}

console.log(`Data Dragon ${version}, base relue en ${ancienne} : ${ecarts.length} écart(s).`);
if (ecarts.length) {
  console.log(`\n${ecarts.map((e) => `- ${e}`).join('\n')}`);
  console.log('\nCorrige `data/champions.json`, puis lance `node scripts/check-data.mjs --maj`.');
  process.exitCode = 2;
}
