import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { actionPour, menacePour, motifPour } from '../js/rules.js';
import { traducteur, LANGUES } from '../js/i18n.js';
import { sourcesVideo, imageBottes } from '../js/videos.js';

const champions = JSON.parse(readFileSync(new URL('../data/champions.json', import.meta.url)));
const parmi = (valeur, liste, ou) => assert.ok(liste.includes(valeur), `${ou} : ${valeur}`);

test('173 champions, sans doublon', () => {
  assert.equal(champions.length, 173);
  assert.equal(new Set(champions.map((c) => c.id)).size, 173);
  assert.equal(new Set(champions.map((c) => c.key)).size, 173);
});

test('chaque champion est complet', () => {
  for (const c of champions) {
    assert.ok(Number.isInteger(c.key) && c.key > 0, c.id);
    assert.ok(c.nom && Array.isArray(c.surnoms), c.id);
    parmi(c.degats, ['AD', 'AP', 'MIXTE'], c.id);
    assert.ok(c.postes.length, c.id);
    c.postes.forEach((p) => parmi(p, ['top', 'jungle', 'mid', 'adc', 'support'], c.id));
    if (c.style) parmi(c.style, ['engage', 'protection'], c.id);
    assert.ok(c.focus >= 0 && c.focus <= 5, c.id);
    for (const m of [c.menace, c.menace.sansAutos].filter(Boolean)) {
      assert.ok(m.niveau >= 0 && m.niveau <= 4, c.id);
      assert.ok(m.sorts.length, c.id);
      m.sorts.forEach((s) => parmi(s, ['P', 'Q', 'W', 'E', 'R'], c.id));
      parmi(m.forme, ['ligne', 'zone', 'cible', 'saut', 'autour'], c.id);
      parmi(m.couleur, ['rouge', 'rose', 'orange', 'jaune', 'vert', 'bleu', 'violet', 'gris', 'blanc'], c.id);
      assert.ok(m.libelle && Array.isArray(m.effets), c.id);
      for (const l of ['en', 'fr']) assert.ok(m.visuel[l] && m.conseil[l], `${c.id} : texte ${l}`);
      assert.ok(m.raison.en && m.raison.fr && m.raison.en !== m.raison.fr, `${c.id} : raison`);
      if (m.recharge) assert.ok(m.recharge.every((s) => s > 0) && m.recharge.length <= 2, c.id);
      if (m.format) parmi(m.format, ['webm', 'mp4'], c.id);
    }
    const p = c.profil;
    parmi(p.role, ['tireur', 'assassin', 'combattant', 'mage', 'support', 'tank'], c.id);
    parmi(p.portee, ['melee', 'distance'], c.id);
    parmi(p.attaque, ['autos', 'sorts'], c.id);
    parmi(p.degats, ['AD', 'AP'], c.id);
    parmi(p.bottes.nom, ['defense', "Berserker's", "Sorcerer's", 'Swiftness', 'Ionian', 'Gluttonous'], c.id);
    assert.ok(!imageBottes(p.bottes.nom).includes('undefined') || p.bottes.nom === 'defense', c.id);
    for (const e of p.esquives) {
      parmi(e.type, ['dash', 'intouchable', 'bouclier', 'parade', 'immunite'], c.id);
      if (e.type === 'parade') assert.ok(e.contre, `${c.id} : parade sans « contre »`);
    }
  }
});

test('toutes les actions font 2 à 4 mots, pour tous les duels et dans les deux langues', () => {
  const traducteurs = LANGUES.map(traducteur);
  for (const moi of [undefined, ...champions]) {
    for (const ennemi of champions) {
      const action = actionPour(ennemi, moi);
      for (const { langue, action: traduire } of traducteurs) {
        const texte = traduire(action);
        const mots = texte.split(' ').length;
        assert.ok(mots >= 2 && mots <= 4, `${moi?.id} contre ${ennemi.id} : ${texte}`);
        if (langue === 'fr') assert.notEqual(texte, action, `pas de français pour « ${action} »`);
      }
    }
  }
});

test("les deux langues ont les mêmes textes, l'anglais par défaut", () => {
  const cles = (o) => Object.entries(o).map(([k, v]) => [k, typeof v, Array.isArray(v) ? v.length : 0]);
  assert.deepEqual(cles(traducteur('fr').t), cles(traducteur('en').t));
  assert.equal(traducteur(null).langue, 'en');
  const yi = champions.find((c) => c.id === 'MasterYi');
  assert.equal(traducteur('en').nom(yi), 'Master Yi');
  assert.equal(traducteur('fr').nom(yi), 'Maître Yi');
});

test('vidéos : le format léger en premier, trois sources', () => {
  const leona = champions.find((c) => c.id === 'Leona');
  assert.match(sourcesVideo(leona, 'E')[0].src, /0089\/ability_0089_E1\.webm$/);
  assert.match(sourcesVideo(leona, 'E', 'mp4')[0].src, /\.mp4$/);
  assert.equal(sourcesVideo(leona, 'E').length, 3);
});

test('chaque duel a une raison courte dans les deux langues', () => {
  for (const langue of LANGUES) {
    const { pourquoi } = traducteur(langue);
    for (const moi of [undefined, ...champions]) {
      for (const ennemi of champions) {
        for (const rang of [0, 1, 2]) {
          const motif = motifPour(ennemi, moi);
          const phrase = pourquoi(menacePour(ennemi, moi), motif && { ...motif, rang }, moi);
          assert.ok(!/undefined|null/.test(phrase) && phrase.length > 8 && phrase.length <= 112,
            `${langue}, ${moi?.id} contre ${ennemi.id} : ${phrase}`);
        }
      }
    }
  }
});

test('toutes les bottes ont un nom français', () => {
  const noms = new Set(["Mercury's", 'Steelcaps', ...champions.map((c) => c.profil.bottes.nom)]);
  noms.delete('defense');
  for (const nom of noms) {
    assert.notEqual(traducteur('fr').bottes(nom), nom);
    assert.equal(traducteur('en').bottes(nom), nom);
  }
});
