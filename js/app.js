import { creerRecherche } from './search.js';
import { briefing } from './rules.js';
import { planPour, posteConnu } from './plan.js';
import { POSTES, repartir, adversaire, posteDe } from './postes.js';
import {
  sourcesVideo, pageChampion, imageFond, imagePortrait, imageBottes,
} from './videos.js';
import { schema } from './schema.js';
import { traducteur } from './i18n.js';

// Première visite : une game classique, un champion par poste.
const EXEMPLE = { moi: 'Jinx', foe: ['Darius', 'LeeSin', 'Ahri', 'Ezreal', 'Thresh'] };
const $ = (id) => document.getElementById(id);
const champMoi = $('moi');
const champFoe = $('foe');

// Le stockage peut être bloqué (navigation privée) : le site marche quand même.
const memoire = {
  lire(cle) { try { return localStorage.getItem(`dodge-this:${cle}`); } catch { return null; } },
  ecrire(cle, v) { try { localStorage.setItem(`dodge-this:${cle}`, v); } catch { /* tant pis */ } },
};

// Sans les statistiques, le reste du briefing marche quand même.
const demandeStats = fetch('data/duels.json').then((r) => (r.ok ? r.json() : null)).catch(() => null);
const champions = await (await fetch('data/champions.json')).json();
let stats = null;
const recherche = creerRecherche(champions);
const parId = (id) => champions.find((c) => c.id === id);

let moi = parId(memoire.lire('champion'));
let i18n = traducteur(memoire.lire('langue'));
let ennemis = [];
let laneChoisie; // undefined : d'après les postes ; null : aucun ; sinon un champion
let rolePrefere = memoire.lire('role'); // gardé d'une partie à l'autre
let roleForce; // choisi pour ce champion, même s'il n'y joue pas d'habitude
let exemple = true;
let moiExemple = false; // vrai tant que « Mon champion » est celui de l'exemple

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
  const recharge = el('small');
  const action = el('b');
  const raison = el('p');
  media.append(video, touche, page);
  const carte = el('section', { className: 't' }, media, el('div', { className: 'x' }, el('div', { className: 'n' }, nom, recharge), action, raison));
  return { carte, video, touche, page, nom, recharge, action, raison };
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
    c.raison.textContent = i18n.pourquoi(sort, motif, moi);
    const recharge = i18n.recharge(sort);
    c.recharge.replaceChildren(...(recharge ? [el('span', { textContent: `${i18n.t.recharge} ` }), recharge] : []));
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

/** Mon poste, celui de chaque ennemi et mon adversaire direct. */
function situation() {
  const poste = moi && (roleForce ?? posteDe(moi, rolePrefere));
  const postes = repartir(ennemis, stats, laneChoisie && { champion: laneChoisie, poste });
  const lane = laneChoisie === undefined && poste ? adversaire(postes, poste) : laneChoisie;
  return { poste, postes, lane: lane ?? undefined };
}

function afficherRole(poste) {
  $('role').hidden = !moi || moiExemple;
  $('role-choix').replaceChildren(...POSTES.map((p, i) => {
    const bouton = el('button', { type: 'button', textContent: i18n.t.postes[p] });
    bouton.setAttribute('aria-pressed', p === poste);
    bouton.addEventListener('click', () => {
      roleForce = p;
      rolePrefere = p;
      memoire.ecrire('role', p);
      laneChoisie = undefined;
      afficherMaintenant();
      $('role-choix').children[i].focus();
    });
    return bouton;
  }));
}

/** Les ennemis dans l'ordre des postes : un clic désigne l'adversaire direct, un autre l'enlève. */
function afficherLane({ lane, postes }) {
  $('lane').hidden = exemple || !moi || !ennemis.length;
  const ordre = [...ennemis].sort((a, b) => POSTES.indexOf(postes.get(a)) - POSTES.indexOf(postes.get(b)));
  $('lane-choix').replaceChildren(...ordre.map((c) => {
    const nom = i18n.nom(c);
    const role = i18n.t.postes[postes.get(c)];
    const bouton = el('button', { type: 'button', title: `${nom}, ${role}` },
      el('img', { src: imagePortrait(c), alt: '' }), el('span', { textContent: nom }), el('small', { textContent: role }));
    bouton.setAttribute('aria-label', `${nom}, ${role}`);
    bouton.setAttribute('aria-pressed', c === lane);
    bouton.addEventListener('click', () => {
      laneChoisie = c === lane ? null : c;
      afficher();
      // Les ennemis ont pu changer de place : on suit celui qui vient d'être cliqué.
      [...$('lane-choix').children].find((b) => b.title.startsWith(`${nom},`))?.focus();
    });
    return bouton;
  }));
}

/** Early, mid et late : quoi faire, et qui y est plus fort ou moins fort que toi. */
function afficherPlan(jeu) {
  const { t, nom } = i18n;
  const plan = planPour(ennemis, moi, jeu, stats);
  $('plan').hidden = !plan;
  const groupe = (titre, liste) => el('div', { className: 'qui' },
    el('span', { textContent: titre }),
    liste.length
      ? el('div', {}, ...liste.map((c) => el('img', {
        src: imagePortrait(c), alt: nom(c), title: nom(c), className: c === jeu.lane ? 'face' : '',
      })))
      : el('em', { textContent: t.personne }));
  $('plan').replaceChildren(...(plan ?? []).map(({ phase, etat, conseil, plusForts, moinsForts }) => {
    const bloc = el('section', { className: 'phase' },
      el('h2', {}, t.phases[phase], el('small', { textContent: t.durees[phase] })),
      el('strong', { textContent: t.etats[etat] }),
      el('p', { textContent: i18n.conseil(conseil) }),
      groupe(t.plusForts, plusForts), groupe(t.moinsForts, moinsForts));
    bloc.dataset.etat = etat;
    return bloc;
  }));
}

function afficher() {
  const { t, nom } = i18n;
  const { trouves, inconnus } = recherche.analyser(champFoe.value);
  ennemis = trouves;
  if (laneChoisie && !ennemis.includes(laneChoisie)) laneChoisie = undefined;
  const jeu = situation();
  const lane = exemple ? undefined : jeu.lane;

  const aides = [];
  if (!moi) aides.push(t.aideMoi);
  if (exemple) aides.push(t.aideExemple);
  else if (inconnus.length) aides.push(t.inconnus(inconnus.join(', ')));
  else if (trouves.length && trouves.length < 5) aides.push(t.compte(trouves.length));
  if (!exemple && trouves.length && moi && stats && !posteConnu(stats, moi, jeu.poste)) {
    aides.push(t.rare(nom(moi), t.postes[jeu.poste]));
  }
  $('msg').textContent = aides.join(' ');
  afficherRole(jeu.poste);
  afficherLane(jeu);

  // Le lien garde l'équipe d'en face, pas mon champion : chacun met le sien.
  $('copier').hidden = exemple || !trouves.length;
  const url = new URL(location.href);
  url.search = exemple || !trouves.length ? '' : `?vs=${trouves.map((c) => c.id).join(',')}`;
  if (url.href !== location.href) history.replaceState(null, '', url);

  const b = briefing(trouves, moi, lane, jeu.poste);
  $('sortie').hidden = !b;
  afficherCartes(b?.cartes ?? []);
  if (!b) return;
  afficherPlan(jeu);
  $('focus-titre').textContent = t.focus[b.focus.type];
  $('focus').textContent = b.focus.type === 'proteger' ? t.carry(nom(b.focus.cible)) : nom(b.focus.cible);
  $('bottes').textContent = i18n.bottes(b.bottes.nom);
  image($('focus-img'), imagePortrait(b.focus.cible));
  image($('bottes-img'), imageBottes(b.bottes.nom));
  $('difficulte').textContent = b.difficulte ? t.niveaux[b.difficulte.niveau - 1] : t.choisir;
  $('jauge').dataset.niveau = b.difficulte?.niveau ?? 0;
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
  if (champion !== moi) {
    laneChoisie = undefined;
    roleForce = undefined;
  }
  moi = champion;
  moiExemple = false;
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

champMoi.addEventListener('focus', () => {
  if (moiExemple) champMoi.value = '';
  else champMoi.select();
});
champMoi.addEventListener('input', () => suggestions(champMoi));
champMoi.addEventListener('blur', () => { validerMoi(); cacherSuggestions(); });
champMoi.addEventListener('keydown', (e) => surEntree(e, () => champFoe.focus()));

champFoe.addEventListener('focus', () => {
  cacherSuggestions();
  if (!exemple) return;
  exemple = false;
  champFoe.value = '';
  if (moiExemple) { // ne pas donner les conseils de Jinx à quelqu'un d'autre
    moiExemple = false;
    moi = undefined;
    champMoi.value = '';
    afficherFond();
  }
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
else if (!moi) {
  moi = parId(EXEMPLE.moi);
  moiExemple = true;
}
champFoe.value = (partages.length ? partages : EXEMPLE.foe.map(parId)).map(i18n.nom).join(', ');
appliquerLangue();
afficherFond();
afficher();
demandeStats.then((s) => { stats = s; if (s) afficher(); });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
