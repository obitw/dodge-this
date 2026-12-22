# Dodge This

Pendant l'écran de chargement de League of Legends, tape ton champion et les 5 d'en face. En moins de 5 secondes, tu sais quels sorts surveiller, qui viser, quelles bottes prendre et si la partie s'annonce difficile pour toi. Le site est en anglais.

**Le site : https://obitw.github.io/dodge-this/**

![Trois cartes avec le sort à surveiller et l'action à faire, puis le focus, les bottes et la difficulté](docs/capture.png)

Sur le site, chaque carte montre la vidéo du sort en boucle. La capture montre le schéma affiché quand une vidéo manque : ce dépôt n'héberge aucune image ni vidéo de Riot, seulement des liens.

La difficulté (de 1 à 5) est une estimation : le danger des sorts d'en face pour ton champion, plus les gros sorts que son kit ne peut pas éviter. Ce n'est pas un taux de victoire.

## Lancer en local

Il faut Node 22 et Python 3 (ou n'importe quel serveur de fichiers). Rien à installer.

```sh
python3 -m http.server 8000   # puis ouvre http://localhost:8000
node --test                   # les tests
node scripts/check-videos.mjs # liste les vidéos manquantes (environ 1 minute)
```

## Corriger un champion

Tout est dans [`data/champions.json`](data/champions.json), un objet par champion :

- `surnoms` : les noms acceptés dans la recherche ;
- `degats`, `style` (`engage` ou `protection`), `focus` (0 à 5) : ce qu'il est quand il est **en face** ;
- `menace` : son sort à surveiller, avec des textes en anglais. `niveau` va de 0 à 4, `sorts` commence par la touche montrée en vidéo, `forme` vaut `ligne`, `zone`, `cible`, `saut` ou `autour`, et `action` remplace l'action automatique ;
- `profil` : ce qu'il est quand c'est **toi** qui le joues (rôle, portée, autos ou sorts, AD ou AP, sorts d'esquive, exception de bottes).

Modifie, lance `node --test`, puis ouvre une pull request. Les règles sont dans [`js/rules.js`](js/rules.js).

## Licence

Code sous licence [MIT](LICENSE).

Dodge This was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.
