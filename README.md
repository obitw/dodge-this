# Dodge This

Pendant l'écran de chargement de League of Legends, tape ton champion et les 5 d'en face. En moins de 5 secondes, tu sais quels sorts surveiller, qui viser, quelles bottes prendre et si la partie s'annonce difficile pour toi. Le site est en anglais, avec un bouton pour passer en français.

**Le site : https://obitw.github.io/dodge-this/**

![Trois cartes avec le sort à surveiller et l'action à faire, puis le focus, les bottes et la difficulté](docs/capture.png)

Sur le site, chaque carte montre la vidéo du sort en boucle. La capture montre le schéma affiché quand une vidéo manque : ce dépôt n'héberge aucune image ni vidéo de Riot, seulement des liens.

La difficulté (de 1 à 5) est une estimation : le danger des sorts d'en face pour ton champion, plus les gros sorts que son kit ne peut pas éviter. Ton adversaire de lane compte double : le site le devine, et tu peux en choisir un autre. Ce n'est pas un taux de victoire.

« Copy link » copie un lien avec l'équipe d'en face déjà remplie, à envoyer à tes potes. Le site s'installe aussi comme une app depuis le menu du navigateur.

## Lancer en local

Il faut Node 22 et Python 3 (ou n'importe quel serveur de fichiers). Rien à installer.

```sh
python3 -m http.server 8000   # puis ouvre http://localhost:8000
node --test                   # les tests
node scripts/check-videos.mjs # liste les vidéos manquantes (environ 1 minute)
node scripts/check-data.mjs   # compare la base à la dernière version de Data Dragon
```

## Corriger un champion

Tout est dans [`data/champions.json`](data/champions.json), un objet par champion :

- `surnoms` : les noms acceptés dans la recherche ;
- `postes` : ses postes habituels, le principal en premier ;
- `degats`, `style` (`engage` ou `protection`), `focus` (0 à 5) : ce qu'il est quand il est **en face** ;
- `menace` : son sort à surveiller, avec des textes en anglais (`en`) et en français (`fr`). `niveau` va de 0 à 4, `sorts` commence par la touche montrée en vidéo, `forme` vaut `ligne`, `zone`, `cible`, `saut` ou `autour`, et `raison` dit ce que le sort te fait, `recharge` donne ses secondes au premier et au dernier niveau (absent pour les sorts à charges). `action` précise l'action : `defaut` la remplace toujours, `sinon` seulement si le champion joué n'a pas de sort pour l'éviter ;
- `profil` : ce qu'il est quand c'est **toi** qui le joues (rôle, portée, autos ou sorts, AD ou AP, sorts d'esquive, bottes habituelles).

Modifie, lance `node --test`, puis ouvre une pull request. Les règles sont dans [`js/rules.js`](js/rules.js).

## Après un patch

Chaque lundi, GitHub Actions compare la base à Data Dragon et teste les vidéos. S'il y a un nouveau champion, un sort modifié, une recharge changée ou une vidéo manquante, une issue s'ouvre. Relis les champions cités, corrige la base, puis lance `node scripts/check-data.mjs --maj` pour noter les sorts comme relus.

Les postes et les bottes habituelles ont été relevés sur [op.gg](https://op.gg) au patch 16.24 ; ils ne se mettent pas à jour tout seuls.

## Licence

Code sous licence [MIT](LICENSE).

Dodge This was created under Riot Games' "Legal Jibber Jabber" policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this project.
