import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { briefing, actionPour, danger, bottesPour, focusPour } from '../js/rules.js';

const champions = JSON.parse(readFileSync(new URL('../data/champions.json', import.meta.url)));
const c = (id) => champions.find((x) => x.id === id) ?? assert.fail(id);
const equipe = (...ids) => ids.map(c);

// Même équipe pour tous : un anti-autos, un assassin, un engage, un CC ciblé, un carry.
const EN_FACE = equipe('Jax', 'Zed', 'Leona', 'TwistedFate', 'Jinx');
const resume = (moi) => {
  const b = briefing(EN_FACE, c(moi));
  return {
    cartes: b.cartes.map((k) => `${k.champion.id} ${k.sort.sorts[0]} : ${k.action}`),
    focus: `${b.focus.titre} ${b.focus.texte}`,
    bottes: b.bottes.nom,
  };
};

const ATTENDU = {
  MasterYi: {
    cartes: ['Jax E : Recule vite', 'TwistedFate W : Garde ton Q', 'Leona E : Pas de côté'],
    focus: 'Focus Jinx', bottes: "Mercury's",
  },
  Jinx: {
    cartes: ['Jax E : Recule vite', 'Leona E : Pas de côté', 'TwistedFate W : Reste loin'],
    focus: 'Focus Jinx', bottes: "Berserker's",
  },
  Ahri: {
    cartes: ['Leona E : Pas de côté', 'TwistedFate W : Reste loin', 'Zed R : Reste loin'],
    focus: 'Focus Jinx', bottes: "Sorcerer's",
  },
  Leona: {
    cartes: ['TwistedFate W : Reste loin', 'Leona E : Pas de côté', 'Jax E : Reste loin'],
    focus: 'Engage Jinx', bottes: "Mercury's",
  },
  Zed: {
    cartes: ['TwistedFate W : Garde ton R', 'Leona E : Pas de côté', 'Jax E : Reste loin'],
    focus: 'Focus Jinx', bottes: "Mercury's",
  },
};
for (const [moi, attendu] of Object.entries(ATTENDU)) {
  test(`${moi} contre Jax, Zed, Leona, Twisted Fate, Jinx`, () => {
    assert.deepEqual(resume(moi), attendu);
  });
}

test('les anti-autos sont graves à autos, beaucoup moins pour un mage', () => {
  for (const id of ['Jax', 'Shen', 'Teemo']) {
    assert.ok(danger(c(id), c('MasterYi')) > danger(c(id), c('Ahri')), id);
  }
  assert.equal(briefing(equipe('Shen'), c('MasterYi')).cartes[0].sort.sorts[0], 'W');
  assert.equal(briefing(equipe('Shen'), c('Zed')).cartes[0].sort.sorts[0], 'E');
});

test('les assassins font peur aux carrys, pas aux tanks', () => {
  assert.ok(danger(c('Zed'), c('Jinx')) > danger(c('Zed'), c('MasterYi')));
  assert.ok(danger(c('Zed'), c('Leona')) < danger(c('Zed'), c('MasterYi')));
});

test("l'esquive affichée marche vraiment contre le sort", () => {
  assert.equal(actionPour(c('Vi'), c('MasterYi')), 'Garde ton Q');
  assert.equal(actionPour(c('Vi'), c('Sivir')), 'Garde ton E');
  assert.equal(actionPour(c('Vi'), c('Ezreal')), 'Reste loin'); // un dash n'évite pas un sort ciblé
  assert.equal(actionPour(c('Malphite'), c('Ezreal')), 'Garde ton E'); // mais évite une charge
  assert.equal(actionPour(c('Vi'), c('Gangplank')), 'Reste loin'); // une projection ne se retire pas
  assert.equal(actionPour(c('Pantheon'), c('Olaf')), 'Garde ton R');
  assert.equal(actionPour(c('Tristana'), c('Yasuo')), 'Garde ton W'); // projectile
  assert.equal(actionPour(c('Vi'), c('Yasuo')), 'Reste loin');
  assert.equal(actionPour(c('Pantheon'), c('Kayle')), 'Reste loin'); // invulnérable, mais stun quand même
});

test('un support protège, un tank ou un support à engage engage', () => {
  assert.equal(focusPour(EN_FACE, c('Lulu')).texte, 'Ton carry de Zed');
  assert.equal(focusPour(EN_FACE, c('Thresh')).type, 'engager');
  assert.equal(focusPour(EN_FACE, c('Ornn')).type, 'engager');
});

test("Berserker's seulement pour les champions à autos, Sorcerer's jamais en AD", () => {
  const equipes = [EN_FACE, equipe('Garen', 'LeeSin', 'Ahri', 'Lucian', 'Karma'), equipe('Teemo')];
  for (const moi of champions) {
    for (const e of equipes) {
      const { nom } = bottesPour(e, moi);
      if (nom === "Berserker's") assert.equal(moi.profil.attaque, 'autos', moi.id);
      if (nom === "Sorcerer's") assert.equal(moi.profil.degats, 'AP', moi.id);
    }
  }
  assert.equal(bottesPour(equipe('Garen', 'LeeSin', 'Zed', 'Lucian', 'Ashe'), c('Jinx')).nom, 'Steelcaps');
});

test('marche sans champion choisi et sans ennemi', () => {
  assert.equal(briefing([], c('Jinx')), null);
  assert.equal(briefing(EN_FACE).cartes.length, 3);
});
