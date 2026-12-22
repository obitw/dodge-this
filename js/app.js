import { creerRecherche } from './search.js';
import { briefing, devinerLane } from './rules.js';
import {
  sourcesVideo, pageChampion, imageFond, imagePortrait, imageBottes,
} from './videos.js';
import { schema } from './schema.js';
import { traducteur } from './i18n.js';

const EXEMPLE = 'Leona, Jinx, Twisted Fate, Jax, Amumu';
const $ = (id) => document.getElementById(id);
const champMoi = $('moi');
const champFoe = $('foe');

// Le stockage peut être bloqué (navigation privée) : le site marche quand même.
const memoire = {
  lire(cle) { try { return localStorage.getItem(`dodge-this:${cle}`); } catch { return null; } },
  ecrire(cle, v) { try { localStorage.setItem(`dodge-this:${cle}`, v); } catch { /* tant pis */ } },
};

const champions = await (await fetch('data/champions.json')).json();
const recherche = creerRecherche(champions);
const parId = (id) => champions.find((c) => c.id === id);

let moi = parId(memoire.lire('champion'));
let i18n = traducteur(memoire.lire('langue'));
let ennemis = [];
let laneChoisie; // undefined : on devine ; null : aucune ; sinon un champion
let exemple = true;

function el(balise, props = {}, ...enfants) {
  const e = Object.assign(document.createElement(balise), props);
  e.append(...enfants);
  return e;
}
const lien = (champion, texte) => el('a', {
  href: pageChampion(champion, i18n.langue), target: '_blank', rel: 'noopener', textContent: texte,
});
const nomTouche = (t) => (t === 'P' ? i18n.t.passif : t);

// ---- Cartes : une par champion et par sort, gardée tant qu'elle reste à l'écran.
// L'ordre passe par CSS : déplacer une <video> dans le DOM la mettrait en pause.
const cartes = new Map();

function creerCarte(champion, sort) {
  const media = el('div', { className: 'm' });
  media.innerHTML = schema(sort);
  const page = lien(champion, '');
  page.hidden = true;

  const video = el('video', { autoplay: true, muted: true, loop: true, playsInline: true, preload: 'auto' });
  const sources = sourcesVideo(champion, sort.sorts[0], sort.format).map((s) => el('source', s));
  // Plus aucune source : on garde le schéma et on propose la page officielle.
  sources.at(-1).addEventListener('error', () => { video.remove(); page.hidden = false; });
  video.append(...sources);

  const touche = el('i');
  const nom = el('span');
  const action = el('b');
  const raison = el('p');
  media.append(video, touche, page);
  const carte = el('section', { className: 't' }, media, el('div', { className: 'x' }, nom, action, raison));
  return { carte, video, touche, page, nom, action, raison };
}

function afficherCartes(liste) {
  const gardees = new Set();
  liste.forEach(({ champion, sort, action, motif }, i) => {
    const cle = `${champion.id}:${sort.sorts[0]}`;
    gardees.add(cle);
    if (!cartes.has(cle)) {
      cartes.set(cle, creerCarte(champion, sort));
      $('cartes').append(cartes.get(cle).carte);
    }
    const c = cartes.get(cle);
    c.carte.style.order = i;
    c.carte.classList.toggle('one', i === 0);
    c.video.setAttribute('aria-label', `${i18n.nom(champion)}, ${i18n.texte(sort.libelle)}`);
    c.touche.textContent = nomTouche(sort.sorts[0]);
    c.page.textContent = i18n.t.voir;
    c.page.href = pageChampion(champion, i18n.langue);
    c.nom.textContent = i18n.nom(champion);
    if (c.action.textContent !== i18n.action(action)) c.action.textContent = i18n.action(action);
    c.raison.textContent = i18n.pourquoi(sort, motif);
  });
  for (const [cle, { carte }] of cartes) {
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

const laneActuelle = () => (laneChoisie === undefined ? devinerLane(ennemis, moi) : laneChoisie) ?? undefined;

/** Les ennemis reconnus : un clic désigne l'adversaire de lane, un autre l'enlève. */
function afficherLane(lane) {
  $('lane').hidden = exemple || !moi || !ennemis.length;
  $('lane-choix').replaceChildren(...ennemis.map((c) => {
    const nom = i18n.nom(c);
    const bouton = el('button', { type: 'button', title: nom },
      el('img', { src: imagePortrait(c), alt: '' }), el('span', { textContent: nom }));
    bouton.setAttribute('aria-label', nom);
    bouton.setAttribute('aria-pressed', c === lane);
    bouton.addEventListener('click', () => {
      const place = ennemis.indexOf(c);
      laneChoisie = c === lane ? null : c;
      afficher();
      $('lane-choix').children[place]?.focus();
    });
    return bouton;
  }));
}

function raisonDifficulte({ difficulte, menaces }, lane) {
  const { t, nom, liste } = i18n;
  const sorts = difficulte.sansReponse.map((c) => {
    const { sort } = menaces.find((m) => m.champion === c);
    return `${nom(c)} ${nomTouche(sort.sorts[0])}`;
  });
  return [
    t.dangers(nom(moi), liste(menaces.slice(0, 3).map((m) => nom(m.champion)))),
    sorts.length && t.sansReponse(liste(sorts)),
    lane && t.compteDouble(nom(lane)),
    t.estimation,
  ].filter(Boolean).join(' ');
}

function afficher() {
  const { t, nom, texte } = i18n;
  const { trouves, inconnus } = recherche.analyser(champFoe.value);
  ennemis = trouves;
  if (laneChoisie && !ennemis.includes(laneChoisie)) laneChoisie = undefined;
  const lane = exemple ? undefined : laneActuelle();

  const aides = [];
  if (!moi) aides.push(t.aideMoi);
  if (exemple) aides.push(t.aideExemple);
  else if (inconnus.length) aides.push(t.inconnus(inconnus.join(', ')));
  else if (trouves.length && trouves.length < 5) aides.push(t.compte(trouves.length));
  $('msg').textContent = aides.join(' ');
  afficherLane(lane);

  // Le lien garde l'équipe d'en face, pas mon champion : chacun met le sien.
  $('copier').hidden = exemple || !trouves.length;
  const url = new URL(location.href);
  url.search = exemple || !trouves.length ? '' : `?vs=${trouves.map((c) => c.id).join(',')}`;
  if (url.href !== location.href) history.replaceState(null, '', url);

  const b = briefing(trouves, moi, lane);
  $('sortie').hidden = !b;
  afficherCartes(b?.cartes ?? []);
  if (!b) return;
  $('focus-titre').textContent = t.focus[b.focus.type];
  $('focus').textContent = b.focus.type === 'proteger' ? t.carry(nom(b.focus.cible)) : nom(b.focus.cible);
  $('bottes').textContent = b.bottes.nom;
  image($('focus-img'), imagePortrait(b.focus.cible));
  image($('bottes-img'), imageBottes(b.bottes.nom));
  const niveau = b.difficulte ? t.niveaux[b.difficulte.niveau - 1] : t.choisir;
  $('difficulte').textContent = niveau;
  $('jauge').dataset.niveau = b.difficulte?.niveau ?? 0;

  const ligne = (titre, ...suite) => el('p', {}, el('strong', { textContent: titre }), ' ', ...suite);
  $('details').replaceChildren(
    ...b.menaces.map(({ champion, sort, action, motif }) => ligne(
      `${nom(champion)}, ${texte(sort.libelle)}${t.deuxPoints} ${i18n.action(action)}.`,
      `${i18n.pourquoi(sort, motif)} ${texte(sort.visuel)} ${texte(sort.conseil)} `, lien(champion, t.sorts),
    )),
    ligne(`${t.bottes}${t.deuxPoints} ${b.bottes.nom}.`, t.raisonBottes(b.bottes)),
    ...(b.difficulte
      ? [ligne(`${t.difficulte}${t.deuxPoints} ${niveau}.`, raisonDifficulte(b, lane))] : []),
  );
}

// ---- Langue et partage
function appliquerLangue() {
  document.documentElement.lang = i18n.langue;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = i18n.t[e.dataset.t];
  champMoi.value = moi ? i18n.nom(moi) : '';
}
$('langue').addEventListener('click', () => {
  i18n = traducteur(i18n.langue === 'fr' ? 'en' : 'fr');
  memoire.ecrire('langue', i18n.langue);
  appliquerLangue();
  afficherMaintenant();
});
$('copier').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    $('copier').textContent = i18n.t.copie;
    setTimeout(() => { $('copier').textContent = i18n.t.copier; }, 1500);
  } catch {
    prompt(i18n.t.copier, location.href);
  }
});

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
    const bouton = el('button', { type: 'button', textContent: i18n.nom(c) });
    bouton.addEventListener('pointerdown', (e) => e.preventDefault()); // garde le focus
    bouton.addEventListener('click', () => {
      if (champ === champMoi) choisirMoi(c);
      else {
        champ.value = `${champ.value.slice(0, champ.value.length - fin.length)}${i18n.nom(c)}, `;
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
  if (champion !== moi) laneChoisie = undefined;
  moi = champion;
  champMoi.value = i18n.nom(champion);
  memoire.ecrire('champion', champion.id);
  afficherFond();
  afficherMaintenant();
}
/** Lit « Mon champion » ; si la saisie est illisible, revient au précédent. */
function validerMoi() {
  const [champion] = recherche.analyser(champMoi.value, 1).trouves;
  if (champion) choisirMoi(champion);
  else champMoi.value = moi ? i18n.nom(moi) : '';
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
champMoi.addEventListener('blur', () => { validerMoi(); cacherSuggestions(); });
champMoi.addEventListener('keydown', (e) => surEntree(e, () => champFoe.focus()));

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

// ---- Démarrage : l'équipe du lien partagé, sinon l'exemple
const partages = (new URLSearchParams(location.search).get('vs') ?? '')
  .split(',').map(parId).filter(Boolean).slice(0, 5);
if (partages.length) exemple = false;
champFoe.value = partages.length ? partages.map(i18n.nom).join(', ') : EXEMPLE;
appliquerLangue();
afficherFond();
afficher();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
