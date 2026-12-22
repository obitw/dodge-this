// Recherche de champions : noms, surnoms et fautes de frappe. Aucun accès au DOM.

export const normaliser = (s) =>
  String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');

const MOTS_IGNORES = new Set(['et', 'vs', 'and', 'the']);

/** Distance de Levenshtein : nombre de fautes entre deux mots. */
export function distance(a, b) {
  let prec = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const ligne = [i];
    for (let j = 1; j <= b.length; j++) {
      ligne[j] = Math.min(prec[j] + 1, ligne[j - 1] + 1, prec[j - 1] + (a[i - 1] !== b[j - 1]));
    }
    prec = ligne;
  }
  return prec[b.length];
}

export function creerRecherche(champions) {
  const index = new Map();
  for (const c of champions) {
    for (const nom of [c.nom, c.id, ...c.surnoms]) index.set(normaliser(nom), c);
  }
  const cles = [...index.keys()];
  const uniques = (liste) => [...new Set(liste.map((k) => index.get(k)))];

  function approcher(mot) {
    if (mot.length < 3) return undefined;
    const debuts = uniques(cles.filter((k) => k.startsWith(mot)));
    if (debuts.length === 1) return debuts[0];
    if (debuts.length || mot.length < 4) return undefined;
    const max = mot.length > 6 ? 2 : 1;
    const proches = uniques(cles.filter((k) => k.length > 3 && distance(k, mot) <= max));
    return proches.length === 1 ? proches[0] : undefined;
  }

  // Essaie 3 mots collés, puis 2, puis 1 : « xin zhao », « miss fortune »…
  function lire(mots, i, chercher) {
    for (let n = Math.min(3, mots.length - i); n; n--) {
      const champion = chercher(mots.slice(i, i + n).join(''));
      if (champion) return { champion, n };
    }
    return undefined;
  }

  /** Lit une saisie libre. Renvoie les champions reconnus et les mots inconnus. */
  function analyser(texte, max = 5) {
    const trouves = [];
    const inconnus = [];
    for (const segment of texte.split(/[,;\n/+|]+/)) {
      const mots = segment.trim().split(/\s+/).map(normaliser)
        .filter((m) => m && !MOTS_IGNORES.has(m));
      for (let i = 0; i < mots.length;) {
        const r = lire(mots, i, (m) => index.get(m)) ?? lire(mots, i, approcher);
        if (!r) { inconnus.push(mots[i++]); continue; }
        if (!trouves.includes(r.champion)) trouves.push(r.champion);
        i += r.n;
      }
    }
    return { trouves: trouves.slice(0, max), inconnus };
  }

  /** Propose des champions pour la fin de la saisie, et le texte à remplacer. */
  function suggerer(texte, max = 5) {
    const segment = texte.match(/[^,;]*$/)[0].trimStart();
    const mots = segment.split(/\s+/);
    for (let n = Math.min(3, mots.length); n; n--) {
      const fin = mots.slice(-n).join(' ');
      const mot = normaliser(fin);
      if (mot.length < 2) continue;
      if (index.has(mot)) return { fin, champions: [] };
      const noms = champions.map((c) => [normaliser(c.nom), c]);
      const debut = noms.filter(([k]) => k.startsWith(mot));
      const milieu = n === 1 ? noms.filter(([k]) => k.indexOf(mot) > 0) : [];
      const liste = [...debut, ...milieu].map(([, c]) => c).slice(0, max);
      if (liste.length) return { fin, champions: liste };
    }
    return { fin: '', champions: [] };
  }

  return { analyser, suggerer };
}
