import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { briefing, actionPour, danger, bottesPour, focusPour, difficultePour, devinerLane, motifPour } from '../js/rules.js';

const champions = JSON.parse(readFileSync(new URL('../data/champions.json', import.meta.url)));
const c = (id) => champions.find((x) => x.id === id) ?? assert.fail(id);
const equipe = (...ids) => ids.map(c);

// Même équipe pour tous : un anti-autos, un assassin, un engage, un CC ciblé, un carry.
const EN_FACE = equipe('Jax', 'Zed', 'Leona', 'TwistedFate', 'Jinx');
const resume = (moi) => {
  const b = briefing(EN_FACE, c(moi));
  return {
    cartes: b.cartes.map((k) => `${k.champion.id} ${k.sort.sorts[0]} : ${k.action}`),
    focus: `${b.focus.type} ${b.focus.cible.id}`,
    bottes: b.bottes.nom,
  };
};

const ATTENDU = {
  MasterYi: {
    cartes: ['Jax E : Back off', 'TwistedFate W : Save your Q', 'Leona E : Sidestep it'],
    focus: 'viser Jinx', bottes: "Mercury's",
  },
  Jinx: {
    cartes: ['Jax E : Back off', 'Leona E : Sidestep it', 'TwistedFate W : Back off if yellow'],
    focus: 'viser Jinx', bottes: "Berserker's",
  },
  Ahri: {
    cartes: ['Leona E : Sidestep it', 'TwistedFate W : Back off if yellow', 'Zed R : Stay near allies'],
    focus: 'viser Jinx', bottes: "Sorcerer's",
  },
  Leona: {
    cartes: ['TwistedFate W : Back off if yellow', 'Leona E : Sidestep it', 'Jax E : Stay away'],
    focus: 'engager Jinx', bottes: "Mercury's",
  },
  Zed: {
    cartes: ['TwistedFate W : Save your R', 'Leona E : Sidestep it', 'Jax E : Stay away'],
    focus: 'viser Jinx', bottes: 'Ionian',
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
  assert.equal(actionPour(c('Vi'), c('MasterYi')), 'Save your Q');
  assert.equal(actionPour(c('Vi'), c('Sivir')), 'Save your E');
  assert.equal(actionPour(c('Vi'), c('Ezreal')), 'Stay near allies'); // un dash n'évite pas un sort ciblé
  assert.equal(actionPour(c('Malphite'), c('Ezreal')), 'Save your E'); // mais évite une charge
  assert.equal(actionPour(c('Vi'), c('Gangplank')), 'Stay near allies'); // une projection ne se retire pas
  assert.equal(actionPour(c('Pantheon'), c('Olaf')), 'Save your R');
  assert.equal(actionPour(c('Tristana'), c('Yasuo')), 'Save your W'); // projectile
  assert.equal(actionPour(c('Vi'), c('Yasuo')), 'Stay near allies');
  assert.equal(actionPour(c('Pantheon'), c('Kayle')), 'Stay away'); // invulnérable, mais stun quand même
});

test('un support protège, un tank ou un support à engage engage', () => {
  assert.equal(focusPour(EN_FACE, c('Lulu')).type, 'proteger');
  assert.equal(focusPour(EN_FACE, c('Lulu')).cible.id, 'Zed');
  assert.equal(focusPour(EN_FACE, c('Thresh')).type, 'engager');
  assert.equal(focusPour(EN_FACE, c('Ornn')).type, 'engager');
});

test("Berserker's seulement pour les champions à autos, Sorcerer's jamais en AD", () => {
  const equipes = [EN_FACE, equipe('Garen', 'LeeSin', 'Ahri', 'Lucian', 'Karma'), equipe('Teemo')];
  for (const moi of champions) {
    for (const e of equipes) {
      const { nom } = bottesPour(e, moi);
      // Garen : ses autos comptent peu, mais son E frappe plus vite avec la vitesse d'attaque.
      if (nom === "Berserker's" && moi.id !== 'Garen') assert.equal(moi.profil.attaque, 'autos', moi.id);
      if (nom === "Sorcerer's") assert.equal(moi.profil.degats, 'AP', moi.id);
    }
  }
  assert.equal(bottesPour(equipe('Garen', 'LeeSin', 'Zed', 'Lucian', 'Ashe'), c('Jinx')).nom, 'Steelcaps');
});

test('marche sans champion choisi et sans ennemi', () => {
  assert.equal(briefing([], c('Jinx')), null);
  assert.equal(briefing(EN_FACE).cartes.length, 3);
});

test('la difficulté dépend du champion joué et de l\'équipe en face', () => {
  const dure = equipe('Leona', 'Vi', 'Malzahar', 'Zed', 'Nautilus');
  const facile = equipe('Ezreal', 'Sivir', 'Yuumi', 'Corki', 'DrMundo');
  for (const id of ['MasterYi', 'Jinx', 'Ahri', 'Leona', 'Zed']) {
    const d = difficultePour(dure, c(id));
    assert.ok(d.niveau >= 1 && d.niveau <= 5, id);
    assert.ok(d.niveau > difficultePour(facile, c(id)).niveau, id);
  }
  // Yi évite les sorts ciblés avec son Q, Jinx n'a rien.
  assert.ok(difficultePour(dure, c('Jinx')).score > difficultePour(dure, c('MasterYi')).score);
  assert.deepEqual(difficultePour(dure, c('MasterYi')).sansReponse, []);
  assert.equal(briefing(dure).difficulte, null);
});

test('les cinq niveaux existent, sans qu\'un seul domine', () => {
  const compte = [0, 0, 0, 0, 0];
  let n = 0;
  for (const moi of champions) {
    for (let i = 0; i < 173; i++) {
      const e = [0, 31, 67, 101, 140].map((k, j) => champions[(i * (j + 1) + k) % 173]);
      compte[difficultePour([...new Set(e)], moi).niveau - 1]++;
      n++;
    }
  }
  compte.forEach((x, i) => assert.ok(x / n > 0.03 && x / n < 0.45, `niveau ${i + 1} : ${x / n}`));
});

test("l'adversaire de lane est deviné par le poste et pèse plus lourd", () => {
  assert.equal(devinerLane(EN_FACE, c('Garen')).id, 'Jax');
  assert.equal(devinerLane(EN_FACE, c('Ahri')).id, 'Zed');
  assert.equal(devinerLane(equipe('Jinx', 'Leona'), c('MasterYi')), undefined); // pas de jungler en face
  const e = equipe('Leona', 'Yuumi', 'Sivir', 'Ezreal', 'Vi');
  assert.ok(difficultePour(e, c('Jinx'), c('Vi')).score > difficultePour(e, c('Jinx'), c('Yuumi')).score);
  assert.ok(danger(c('Vi'), c('Jinx'), c('Vi')) > danger(c('Vi'), c('Jinx')));
});

test('les bottes habituelles restent, sauf équipe extrême', () => {
  const calme = equipe('Garen', 'LeeSin', 'Ahri', 'Lucian', 'Karma');
  assert.equal(bottesPour(calme, c('Jhin')).nom, 'Swiftness');
  assert.equal(bottesPour(calme, c('Zed')).nom, 'Ionian');
  assert.equal(bottesPour(equipe('Leona', 'Amumu', 'TwistedFate', 'Malzahar', 'Jinx'), c('Jinx')).nom, "Mercury's");
});

test('la raison dépend du champion joué', () => {
  const motif = (ennemi, moi) => motifPour(c(ennemi), c(moi));
  assert.deepEqual(motif('Jax', 'MasterYi'), { motif: 'autos' });
  assert.deepEqual(motif('TwistedFate', 'MasterYi'), { motif: 'garder', sort: 'Q' });
  assert.deepEqual(motif('TwistedFate', 'Ezreal'), { motif: 'dashInutile', sort: 'E' });
  assert.deepEqual(motif('Vi', 'Jinx'), { motif: 'cible' });
  assert.deepEqual(motif('Leona', 'Jinx'), { motif: 'sansIssue' });
  assert.deepEqual(motif('Leona', 'Ezreal'), { motif: 'aussi', sort: 'E' });
  assert.deepEqual(motif('Leona', 'Malphite'), { motif: 'engage' });
  assert.deepEqual(motif('Zed', 'Jinx'), { motif: 'fragile' });
  assert.equal(motif('Zed', 'Malphite'), null);
  assert.equal(motifPour(c('Zed')), null);
});

test('deux cartes ne donnent jamais la même raison mot pour mot', () => {
  const { cartes } = briefing(equipe('Darius', 'LeeSin', 'Ahri', 'Ezreal', 'Thresh'), c('Jinx'));
  assert.deepEqual(cartes.map((x) => x.motif.rang), [0, 1, 0]);
});

test("les sbires protègent d'un hook, pas de l'épée de Leona", () => {
  assert.equal(actionPour(c('Thresh'), c('Jinx')), 'Stay behind minions');
  assert.equal(actionPour(c('Leona'), c('Jinx')), 'Sidestep it');
  assert.equal(actionPour(c('TwistedFate'), c('Jinx')), 'Back off if yellow');
  assert.equal(actionPour(c('TwistedFate'), c('MasterYi')), 'Save your Q');
});
