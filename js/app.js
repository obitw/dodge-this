import { creerRecherche } from './search.js';
import { briefing } from './rules.js';
import {
  sourcesVideo, pageChampion, imageFond, imagePortrait, imageBottes,
} from './videos.js';
import { schema } from './schema.js';

const CLE = 'dodge-this:champion';
const EXEMPLE = 'Leona, Jinx, Twisted Fate, Jax, Amumu';
const $ = (id) => document.getElementById(id);
const champMoi = $('moi');
const champFoe = $('foe');

const champions = await (await fetch('data/champions.json')).json();
const recherche = creerRecherche(champions);

// Le stockage peut être bloqué (navigation privée) : le site marche quand même.
const memoire = {
  lire() { try { return localStorage.getItem(CLE); } catch { return null; } },
  ecrire(id) { try { localStorage.setItem(CLE, id); } catch { /* tant pis */ } },
};

let moi = champions.find((c) => c.id === memoire.lire());
let exemple = true;

function el(balise, props = {}, ...enfants) {
  const e = Object.assign(document.createElement(balise), props);
  e.append(...enfants);
  return e;
}
const lien = (href, texte) => el('a', { href, target: '_blank', rel: 'noopener', textContent: texte });

// ---- Cartes : une par champion et par sort, gardée tant qu'elle reste à l'écran.
// L'ordre passe par CSS : déplacer une <video> dans le DOM la mettrait en pause.
const cartes = new Map();

function creerCarte(champion, sort) {
  const touche = sort.sorts[0];
  const media = el('div', { className: 'm' });
  media.innerHTML = schema(sort);
  const page = lien(pageChampion(champion), 'See the spell');
  page.hidden = true;

  const video = el('video', { autoplay: true, muted: true, loop: true, playsInline: true, preload: 'auto' });
  video.setAttribute('aria-label', `${champion.nom}, ${sort.libelle}`);
  const sources = sourcesVideo(champion, touche).map((s) => el('source', s));
  // Plus aucune source : on garde le schéma et on propose la page officielle.
  sources.at(-1).addEventListener('error', () => { video.remove(); page.hidden = false; });
  video.append(...sources);

  media.append(video, el('i', { textContent: touche === 'P' ? 'Passive' : touche }), page);
  const action = el('b');
  const carte = el('section', { className: 't' }, media,
    el('div', { className: 'x' }, el('span', { textContent: champion.nom }), action));
  carte.action = action;
  return carte;
}

function afficherCartes(liste) {
  const gardees = new Set();
  liste.forEach(({ champion, sort, action }, i) => {
    const cle = `${champion.id}:${sort.sorts[0]}`;
    gardees.add(cle);
    if (!cartes.has(cle)) {
      cartes.set(cle, creerCarte(champion, sort));
      $('cartes').append(cartes.get(cle));
    }
    const carte = cartes.get(cle);
    carte.style.order = i;
    carte.classList.toggle('one', i === 0);
    if (carte.action.textContent !== action) carte.action.textContent = action;
  });
  for (const [cle, carte] of cartes) {
    if (!gardees.has(cle)) { carte.remove(); cartes.delete(cle); }
  }
}

/** Change une image seulement si besoin, et la cache si elle ne charge pas. */
function image(img, src) {
  if (img.getAttribute('src') === src) return;
  img.hidden = false;
  img.src = src;
}
for (const id of ['focus-img', 'bottes-img']) {
  $(id).addEventListener('error', () => { $(id).hidden = true; });
}
function afficherFond() {
  $('fond').style.backgroundImage = moi ? `url("${imageFond(moi)}")` : '';
}

const enListe = new Intl.ListFormat('en');
function raison({ difficulte, menaces }) {
  const dangers = enListe.format(menaces.slice(0, 3).map((m) => m.champion.nom));
  const sorts = difficulte.sansReponse.map((c) => {
    const { sort } = menaces.find((m) => m.champion === c);
    return `${c.nom} ${sort.sorts[0] === 'P' ? 'passive' : sort.sorts[0]}`;
  });
  return `Main dangers for ${moi.nom}: ${dangers}. ${sorts.length
    ? `Nothing in your kit reliably avoids ${enListe.format(sorts)}. ` : ''
  }This is an estimate based on champion kits, not on win rates.`;
}

function afficher() {
  const { trouves, inconnus } = recherche.analyser(champFoe.value);
  const aides = [];
  if (!moi) aides.push('Pick your champion to get tips made for you.');
  if (exemple) aides.push('This is an example: click “Enemy team” to enter your game.');
  else if (inconnus.length) aides.push(`Not recognized: ${inconnus.join(', ')}`);
  else if (trouves.length && trouves.length < 5) aides.push(`${trouves.length} of 5`);
  $('msg').textContent = aides.join(' ');

  const b = briefing(trouves, moi);
  $('sortie').hidden = !b;
  afficherCartes(b?.cartes ?? []);
  if (!b) return;
  $('focus-titre').textContent = b.focus.titre;
  $('focus').textContent = b.focus.texte;
  $('bottes').textContent = b.bottes.nom;
  image($('focus-img'), imagePortrait(b.focus.cible));
  image($('bottes-img'), imageBottes(b.bottes.nom));
  $('difficulte').textContent = b.difficulte?.nom ?? 'Pick yours';
  $('jauge').dataset.niveau = b.difficulte?.niveau ?? 0;
  $('details').replaceChildren(
    ...b.menaces.map(({ champion, sort, action }) => el('p', {},
      el('strong', { textContent: `${champion.nom}, ${sort.libelle}: ${action}.` }),
      ` ${sort.visuel} ${sort.conseil} `, lien(pageChampion(champion), 'All spells'))),
    el('p', {}, el('strong', { textContent: `Boots: ${b.bottes.nom}.` }), ` ${b.bottes.raison}`),
    ...(b.difficulte ? [el('p', {},
      el('strong', { textContent: `Difficulty: ${b.difficulte.nom}.` }), ` ${raison(b)}`)] : []),
  );
}

// ---- Saisie
let attente;
function afficherBientot() {
  clearTimeout(attente);
  attente = setTimeout(afficher, 250);
}
function afficherMaintenant() {
  clearTimeout(attente);
  afficher();
}

let champActif = champFoe;
function suggestions(champ) {
  champActif = champ;
  const { fin, champions: liste } = recherche.suggerer(champ.value);
  $('sug').hidden = !liste.length;
  $('sug').replaceChildren(...liste.map((c) => {
    const bouton = el('button', { type: 'button', textContent: c.nom });
    bouton.addEventListener('pointerdown', (e) => e.preventDefault()); // garde le focus
    bouton.addEventListener('click', () => {
      if (champ === champMoi) choisirMoi(c);
      else {
        champ.value = `${champ.value.slice(0, champ.value.length - fin.length)}${c.nom}, `;
        champ.focus();
        afficherMaintenant();
      }
      cacherSuggestions();
    });
    return bouton;
  }));
}
function cacherSuggestions() {
  $('sug').hidden = true;
  $('sug').replaceChildren();
}

function choisirMoi(champion) {
  moi = champion;
  champMoi.value = champion.nom;
  memoire.ecrire(champion.id);
  afficherFond();
  afficherMaintenant();
}
/** Lit « Mon champion » ; si la saisie est illisible, revient au précédent. */
function validerMoi() {
  const [champion] = recherche.analyser(champMoi.value, 1).trouves;
  if (champion) choisirMoi(champion);
  else champMoi.value = moi?.nom ?? '';
}

function surEntree(e, valider) {
  if (e.key !== 'Enter' || e.isComposing) return;
  e.preventDefault();
  const premier = $('sug').querySelector('button');
  if (premier) premier.click();
  valider(Boolean(premier));
}

champMoi.addEventListener('focus', () => champMoi.select());
champMoi.addEventListener('input', () => suggestions(champMoi));
champMoi.addEventListener('change', validerMoi);
champMoi.addEventListener('blur', () => { validerMoi(); cacherSuggestions(); });
champMoi.addEventListener('keydown', (e) => surEntree(e, (choisi) => {
  if (!choisi) validerMoi();
  champFoe.focus();
}));

champFoe.addEventListener('focus', () => {
  cacherSuggestions();
  if (!exemple) return;
  exemple = false;
  champFoe.value = '';
  afficherMaintenant();
});
champFoe.addEventListener('input', () => { suggestions(champFoe); afficherBientot(); });
champFoe.addEventListener('blur', () => { if (champActif === champFoe) cacherSuggestions(); });
champFoe.addEventListener('keydown', (e) => surEntree(e, (choisi) => {
  if (choisi) return;
  afficherMaintenant();
  champFoe.blur();
}));

champMoi.value = moi?.nom ?? '';
champFoe.value = EXEMPLE;
afficherFond();
afficher();
