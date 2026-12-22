import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { creerRecherche } from '../js/search.js';

const champions = JSON.parse(readFileSync(new URL('../data/champions.json', import.meta.url)));
const { analyser, suggerer } = creerRecherche(champions);
const ids = (texte) => analyser(texte).trouves.map((c) => c.id);

test('surnoms, fautes et noms en deux mots', () => {
  const cas = {
    tf: 'TwistedFate', j4: 'JarvanIV', mf: 'MissFortune', ww: 'Warwick', leonna: 'Leona',
    'xin zhao': 'XinZhao', yi: 'MasterYi', 'maître yi': 'MasterYi', 'master yi': 'MasterYi',
    wukong: 'MonkeyKing', "k'sante": 'KSante', 'nunu et willump': 'Nunu', zoe: 'Zoe', mundo: 'DrMundo',
  };
  for (const [texte, id] of Object.entries(cas)) assert.deepEqual(ids(texte), [id], texte);
});

test('chaque champion est trouvé par son nom et ses surnoms', () => {
  for (const c of champions) {
    for (const nom of [c.nom, c.id, ...c.surnoms]) assert.deepEqual(ids(nom), [c.id], nom);
  }
});

test('une équipe entière, avec ou sans virgules', () => {
  const equipe = ['Leona', 'Jinx', 'TwistedFate', 'Jax', 'Amumu'];
  assert.deepEqual(ids('leona jinx tf jax amumu'), equipe);
  assert.deepEqual(ids('Leona, jinx, twisted fate / jax, amumu'), equipe);
});

test('doublons ignorés, 5 au maximum, inconnus signalés', () => {
  assert.deepEqual(ids('jinx jinx'), ['Jinx']);
  assert.equal(ids('leona jinx tf jax amumu zed').length, 5);
  assert.deepEqual(analyser('jinx qwzzy').inconnus, ['qwzzy']);
});

test('suggestions sur la fin de la saisie', () => {
  assert.deepEqual(suggerer('leona, twis').champions.map((c) => c.id), ['TwistedFate']);
  const xin = suggerer('leona xin z');
  assert.equal(xin.fin, 'xin z');
  assert.equal(xin.champions[0].id, 'XinZhao');
  assert.equal(suggerer('jinx').champions.length, 0);
});
