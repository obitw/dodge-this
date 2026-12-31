import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { avantage, duel, planPour } from '../js/plan.js';
import { POSTES } from '../js/postes.js';
import { traducteur, LANGUES } from '../js/i18n.js';

const lire = (nom) => JSON.parse(readFileSync(new URL(`../data/${nom}`, import.meta.url)));
const champions = lire('champions.json');
const stats = lire('duels.json');
const c = (id) => champions.find((x) => x.id === id) ?? assert.fail(id);
const equipe = (...ids) => ids.map(c);
const ids = (liste) => liste.map((x) => x.id);

test('chaque champion a sa courbe à chacun de ses postes', () => {
  assert.match(stats.patch, /^\d+\.\d+$/);
  for (const champion of champions) {
    for (const poste of champion.postes) {
      const courbe = stats.courbes[champion.id]?.[poste];
      assert.equal(courbe?.length, 5, `${champion.id} ${poste}`);
      assert.ok(courbe.every((x) => x > 25 && x < 75), `${champion.id} ${poste} : ${courbe}`);
    }
  }
});

test('les duels citent des champions connus, une seule fois', () => {
  const connus = new Set(champions.map((x) => x.id));
  for (const [poste, duels] of Object.entries(stats.duels)) {
    for (const [a, autres] of Object.entries(duels)) {
      for (const [b, taux] of Object.entries(autres)) {
        assert.ok(connus.has(a) && connus.has(b) && a < b, `${poste} : ${a} ${b}`);
        assert.ok(taux > 20 && taux < 80, `${poste} : ${a} ${b} ${taux}`);
      }
    }
  }
});

test('un duel se lit dans les deux sens', () => {
  const aller = duel(stats, c('Darius'), c('Garen'), 'top');
  assert.ok(Math.abs(aller + duel(stats, c('Garen'), c('Darius'), 'top') - 100) < 1e-9);
  assert.equal(duel(stats, c('Yuumi'), c('Garen'), 'top'), undefined);
  for (const phase of ['early', 'mid', 'late']) {
    const x = avantage(stats, c('Darius'), c('Garen'), phase, { poste: 'top', lane: c('Garen') });
    assert.ok(Math.abs(x + avantage(stats, c('Garen'), c('Darius'), phase, { poste: 'top', lane: c('Darius') })) < 1e-9, phase);
  }
});

// Statistiques inventées : le calcul ne doit pas dépendre du patch.
const FAUSSES = {
  courbes: {
    Kayle: { top: [40, 50, 55, 60, 60] },
    Darius: { top: [55, 50, 50, 48, 45] },
    Ahri: { mid: [50, 50, 50, 50, 50] },
  },
  duels: { top: { Darius: { Kayle: 50 } } },
};
test('un champion tardif perd tôt et gagne tard', () => {
  const plan = planPour(equipe('Darius', 'Ahri'), c('Kayle'), { poste: 'top', lane: c('Darius') }, FAUSSES);
  assert.deepEqual(plan.map((p) => [p.phase, p.etat]), [['early', 'perd'], ['mid', 'gagne'], ['late', 'gagne']]);
  assert.deepEqual(ids(plan[0].plusForts), ['Darius', 'Ahri']); // le plus fort en premier
  assert.deepEqual(ids(plan[0].moinsForts), []);
  assert.deepEqual(ids(plan[2].moinsForts), ['Darius', 'Ahri']); // le plus faible en premier
  assert.equal(plan[0].conseil.cle, 'early.lane.perd.sort');
});

test("le taux du duel compte contre l'adversaire de lane, pas contre les autres", () => {
  const dur = { ...FAUSSES, duels: { top: { Darius: { Kayle: 60 } } } };
  const note = (s, lane) => avantage(s, c('Kayle'), c('Darius'), 'late', { poste: 'top', lane });
  assert.ok(Math.abs(note(FAUSSES, c('Darius')) - note(dur, c('Darius')) - 10) < 1e-9);
  assert.equal(note(FAUSSES), note(dur));
});

test('sans champion, sans ennemi ou sans statistiques : pas de plan', () => {
  assert.equal(planPour(equipe('Darius'), undefined, {}, stats), null);
  assert.equal(planPour([], c('Jinx'), { poste: 'adc' }, stats), null);
  assert.equal(planPour(equipe('Darius'), c('Jinx'), { poste: 'adc' }, null), null);
});

test('chaque duel, à chaque poste, donne un conseil court dans les deux langues', () => {
  const traducteurs = LANGUES.map(traducteur);
  for (const moi of champions) {
    for (const ennemi of champions) {
      const jeux = POSTES.map((poste) => ({ poste, lane: ennemi })).concat({ poste: moi.postes[0] });
      for (const jeu of jeux) {
        for (const { conseil, etat } of planPour([ennemi], moi, jeu, stats)) {
          for (const { langue, conseil: ecrire, t } of traducteurs) {
            const phrase = ecrire(conseil);
            assert.ok(t.etats[etat]);
            assert.ok(!/undefined|null|NaN/.test(phrase) && phrase.length > 20 && phrase.length <= 100,
              `${langue}, ${moi.id} contre ${ennemi.id} : ${phrase} (${phrase.length})`);
          }
        }
      }
    }
  }
});

test('tous les textes du plan existent dans les deux langues', () => {
  const chemins = (o, ici = '') => Object.entries(o).flatMap(([k, v]) =>
    (typeof v === 'function' ? [`${ici}${k}`] : chemins(v, `${ici}${k}.`)));
  assert.deepEqual(chemins(traducteur('fr').t.plan), chemins(traducteur('en').t.plan));
});

test('les conseils suivent le poste choisi', () => {
  const e = equipe('Garen', 'LeeSin', 'Ahri', 'Lucian', 'Karma');
  const cles = (moi, poste, lane) =>
    planPour(e, c(moi), { poste, lane: c(lane) }, stats).map((p) => p.conseil.cle.split('.').slice(0, 2).join('.'));
  assert.deepEqual(cles('MasterYi', 'jungle', 'LeeSin'), ['early.jungle', 'mid.assassin', 'late.assassin']);
  assert.deepEqual(cles('Lux', 'mid', 'Ahri'), ['early.lane', 'mid.mage', 'late.mage']);
  assert.deepEqual(cles('Lux', 'support', 'Karma'), ['early.support', 'mid.support', 'late.support']);
  assert.deepEqual(cles('Karma', 'mid', 'Ahri'), ['early.lane', 'mid.mage', 'late.mage']);
  assert.deepEqual(cles('Kindred', 'jungle', 'LeeSin'), ['early.jungle', 'mid.jungle', 'late.tireur']);
});
