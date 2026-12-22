import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { actionPour } from '../js/rules.js';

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
    parmi(c.degats, ['AD', 'AP'], c.id);
    if (c.style) parmi(c.style, ['engage', 'protection'], c.id);
    assert.ok(c.focus >= 0 && c.focus <= 5, c.id);
    for (const m of [c.menace, c.menace.sansAutos].filter(Boolean)) {
      assert.ok(m.niveau >= 0 && m.niveau <= 4, c.id);
      assert.ok(m.sorts.length, c.id);
      m.sorts.forEach((s) => parmi(s, ['P', 'Q', 'W', 'E', 'R'], c.id));
      parmi(m.forme, ['ligne', 'zone', 'cible', 'saut', 'autour'], c.id);
      parmi(m.couleur, ['rouge', 'rose', 'orange', 'jaune', 'vert', 'bleu', 'violet', 'gris', 'blanc'], c.id);
      assert.ok(m.libelle && m.visuel && m.conseil && Array.isArray(m.effets), c.id);
    }
    const p = c.profil;
    parmi(p.role, ['tireur', 'assassin', 'combattant', 'mage', 'support', 'tank'], c.id);
    parmi(p.portee, ['melee', 'distance'], c.id);
    parmi(p.attaque, ['autos', 'sorts'], c.id);
    parmi(p.degats, ['AD', 'AP'], c.id);
    for (const e of p.esquives) {
      parmi(e.type, ['dash', 'intouchable', 'bouclier', 'parade', 'immunite'], c.id);
      if (e.type === 'parade') assert.ok(e.contre, `${c.id} : parade sans « contre »`);
    }
  }
});

test('toutes les actions font 2 à 4 mots, pour tous les duels', () => {
  for (const moi of [undefined, ...champions]) {
    for (const ennemi of champions) {
      const action = actionPour(ennemi, moi);
      const mots = action.split(' ').length;
      assert.ok(mots >= 2 && mots <= 4, `${moi?.id} contre ${ennemi.id} : ${action}`);
    }
  }
});
