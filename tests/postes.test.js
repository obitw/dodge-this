import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { POSTES, repartir, adversaire, posteDe } from '../js/postes.js';

const lire = (nom) => JSON.parse(readFileSync(new URL(`../data/${nom}`, import.meta.url)));
const champions = lire('champions.json');
const stats = lire('duels.json');
const c = (id) => champions.find((x) => x.id === id) ?? assert.fail(id);
const equipe = (...ids) => ids.map(c);
const parPoste = (r) => Object.fromEntries([...r].map(([x, p]) => [p, x.id]));

test('une équipe classique, dans le désordre', () => {
  assert.deepEqual(parPoste(repartir(equipe('Thresh', 'Ahri', 'Darius', 'Ezreal', 'LeeSin'), stats)),
    { support: 'Thresh', mid: 'Ahri', top: 'Darius', adc: 'Ezreal', jungle: 'LeeSin' });
});

test('deux champions du même poste : celui qui peut jouer ailleurs se décale', () => {
  const r = repartir(equipe('Jax', 'Zed', 'Leona', 'TwistedFate', 'Jinx'), stats);
  assert.deepEqual(parPoste(r), { top: 'Jax', jungle: 'Zed', support: 'Leona', mid: 'TwistedFate', adc: 'Jinx' });
});

test("l'adversaire désigné prend mon poste, les autres se replacent", () => {
  const e = equipe('Jax', 'Zed', 'Leona', 'TwistedFate', 'Jinx');
  const r = repartir(e, stats, { champion: c('Zed'), poste: 'mid' });
  assert.equal(r.get(c('Zed')), 'mid');
  assert.equal(new Set(r.values()).size, 5);
});

test("équipe incomplète : pas d'adversaire inventé, équipe complète : toujours un", () => {
  assert.equal(adversaire(repartir(equipe('Jinx', 'Leona'), stats), 'jungle'), undefined);
  assert.equal(adversaire(repartir(equipe('Jinx', 'Leona'), stats), 'adc').id, 'Jinx');
  const mids = repartir(equipe('Ahri', 'Syndra', 'Viktor', 'Orianna', 'Azir'), stats);
  for (const p of POSTES) assert.ok(adversaire(mids, p), p);
});

test('marche sans statistiques et sans ennemi', () => {
  assert.equal(repartir(equipe('Darius', 'Jinx'), null).get(c('Darius')), 'top');
  assert.equal(repartir([], null).size, 0);
});

test('mon poste : ma préférence si le champion y joue, sinon son poste habituel', () => {
  assert.equal(posteDe(c('Lux'), 'mid'), 'mid');
  assert.equal(posteDe(c('Lux'), null), 'support');
  assert.equal(posteDe(c('Jinx'), 'jungle'), 'adc');
});
