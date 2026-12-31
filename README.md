<div align="center">

<img src="icons/icon.svg" alt="" width="110">

# Dodge This

**Pendant l'écran de chargement de League of Legends, vois en 5 secondes quels sorts éviter et comment.**

[![Tests et déploiement](https://img.shields.io/github/actions/workflow/status/obitw/dodge-this/site.yml?branch=main&label=CI&logo=githubactions&logoColor=white)](https://github.com/obitw/dodge-this/actions/workflows/site.yml)
[![Veille hebdomadaire](https://img.shields.io/github/actions/workflow/status/obitw/dodge-this/veille.yml?branch=main&label=veille&logo=githubactions&logoColor=white)](https://github.com/obitw/dodge-this/actions/workflows/veille.yml)
[![Patch](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fobitw%2Fdodge-this%2Fmain%2Fdata%2Fempreintes.json&query=%24.version&label=patch&color=C89B3C&logo=leagueoflegends&logoColor=white)](data/empreintes.json)
[![Licence : MIT](https://img.shields.io/badge/licence-MIT-3DA639?logo=opensourceinitiative&logoColor=white)](LICENSE)
![JavaScript](https://img.shields.io/badge/JavaScript-sans%20framework-F7DF1E?logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-663399?logo=css&logoColor=white)
![Node 22](https://img.shields.io/badge/tests-Node%2022-5FA04E?logo=nodedotjs&logoColor=white)
![Data Dragon](https://img.shields.io/badge/Riot-Data%20Dragon-D32936?logo=riotgames&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white)
![Langues : FR · EN](https://img.shields.io/badge/langues-FR%20%C2%B7%20EN-informational)
[![Dernier commit](https://img.shields.io/github/last-commit/obitw/dodge-this?label=dernier%20commit)](https://github.com/obitw/dodge-this/commits/main)

[![Ouvrir le site](https://img.shields.io/badge/⚔️%20Ouvrir%20le%20site-FF5D43?style=for-the-badge)](https://obitw.github.io/dodge-this/)

[Aperçu](#aperçu) · [Ce que ça fait](#ce-que-ça-fait) · [Lancer en local](#lancer-en-local) · [Corriger un champion](#corriger-un-champion) · [Après un patch](#après-un-patch)

</div>

Tape ton champion et les 5 d'en face. Le site te montre les trois sorts les plus dangereux **pour toi**, quoi faire contre chacun et pourquoi. Il fonctionne avec tous les champions, en anglais ou en français, sur ordinateur et sur téléphone.

## Aperçu

<table>
  <tr>
    <td align="center"><img src="docs/capture.jpg" alt="Jinx contre Darius, Lee Sin, Ahri, Ezreal et Thresh : trois cartes avec le sort, l'action et la raison, puis le focus, les bottes et la difficulté" width="640"><br>Sur ordinateur</td>
    <td align="center"><img src="docs/capture-mobile.jpg" alt="La même partie sur téléphone, les cartes l'une sous l'autre" width="190"><br>Sur téléphone</td>
  </tr>
</table>

<sub>Sur le site, la vidéo de chaque sort tourne en boucle. À part ces deux captures, ce dépôt n'héberge aucune image ni vidéo de Riot, seulement des liens.</sub>

## Ce que ça fait

| | |
| --- | --- |
| 🎬 **Trois sorts à surveiller** | En vidéo, le plus dangereux en rouge à gauche |
| 🏃 **Quoi faire** | Une action en 2 à 4 mots : « Derrière tes sbires », « Garde ton Q » |
| 💡 **Pourquoi** | Ce que le sort te fait, et ce que ton champion peut y faire |
| ⏱️ **Recharge** | Combien de temps tu es tranquille une fois le sort parti |
| 🧭 **Ton rôle** | Tu le choisis ; les ennemis sont répartis sur les cinq postes et tu peux corriger ton adversaire d'un clic |
| 🎯 **Focus** | Qui viser, qui engager ou qui protéger, selon ton rôle |
| 👢 **Bottes** | Celles de ton champion, sauf si l'équipe d'en face impose autre chose |
| 📈 **Difficulté** | De « Très facile » à « Très difficile », avec ton adversaire de lane compté double |
| 🕐 **Early, mid, late** | Quoi faire à chaque phase, qui y est plus fort que toi et qui l'est moins |
| 🔗 **Lien à partager** | L'équipe d'en face déjà remplie, chacun met son champion |
| 📱 **Installable** | Comme une app, depuis le menu du navigateur |

> [!NOTE]
> Le danger et la difficulté sont des estimations à partir des sorts, pas des taux de victoire.
>
> Early, mid et late partent des vrais taux de victoire d'[op.gg](https://op.gg) (Émeraude et plus) selon la durée de la partie : moins de 25 minutes, 25 à 35, plus de 35. Contre ton adversaire de lane, on y ajoute le taux du duel. Ça dit qui gagne le plus souvent la partie, pas qui gagne un 1 contre 1.

## Lancer en local

Il faut Node 22 et Python 3 (ou n'importe quel serveur de fichiers). Rien à installer.

```sh
python3 -m http.server 8000   # puis ouvre http://localhost:8000
node --test                   # les tests
node scripts/check-videos.mjs # liste les vidéos manquantes (environ 1 minute)
node scripts/check-data.mjs   # compare la base à la dernière version de Data Dragon
node scripts/maj-duels.mjs    # relève les taux de victoire sur op.gg (environ 30 secondes)
```

## Corriger un champion

Tout est dans [`data/champions.json`](data/champions.json), un objet par champion :

| Champ | Ce qu'il contient |
| --- | --- |
| `surnoms` | Les noms acceptés dans la recherche |
| `postes` | Ses postes habituels, le principal en premier |
| `degats`, `style`, `focus` | Ce qu'il est quand il est **en face** : AD, AP ou mixte, `engage` ou `protection`, intérêt à le viser de 0 à 5 |
| `menace` | Son sort à surveiller, avec des textes en anglais (`en`) et en français (`fr`) |
| `profil` | Ce qu'il est quand c'est **toi** qui le joues : rôle, portée, autos ou sorts, sorts d'esquive, bottes habituelles |

<details>
<summary>Le détail de <code>menace</code></summary>

| Champ | Ce qu'il contient |
| --- | --- |
| `niveau` | Le danger, de 0 à 4 |
| `sorts` | Les touches, en commençant par celle montrée en vidéo |
| `forme` | `ligne`, `zone`, `cible`, `saut` ou `autour` |
| `raison` | Ce que le sort te fait |
| `recharge` | Ses secondes au premier et au dernier niveau (absent pour les passifs et les sorts à charges) |
| `action` | `defaut` remplace toujours l'action automatique, `sinon` seulement si le champion joué n'a pas de sort pour l'éviter |

</details>

Modifie, lance `node --test`, puis ouvre une pull request. Les règles sont dans [`js/rules.js`](js/rules.js), celles d'early, mid et late dans [`js/plan.js`](js/plan.js), la répartition des postes dans [`js/postes.js`](js/postes.js), et tous les textes dans [`js/i18n.js`](js/i18n.js).

## Après un patch

Chaque lundi, GitHub Actions compare la base à Data Dragon et teste les vidéos. S'il y a un nouveau champion, un sort modifié, une recharge changée ou une vidéo manquante, une issue s'ouvre. Relis les champions cités, corrige la base, puis lance `node scripts/check-data.mjs --maj` pour noter les sorts comme relus.

Les postes et les bottes habituelles ont été relevés sur [op.gg](https://op.gg) au patch 16.24 ; ils ne se mettent pas à jour tout seuls. Les taux de victoire de [`data/duels.json`](data/duels.json) non plus : relance `node scripts/maj-duels.mjs` quelques jours après un patch, le temps qu'il y ait assez de parties.

## Licence

Code sous licence [MIT](LICENSE).

## Mentions légales

> [!NOTE]
> Dodge This was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.
