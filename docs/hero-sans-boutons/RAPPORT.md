# Hero sans boutons de compte

Branche `hero-sans-boutons`, créée depuis `finitions-pro` (v0.10). Demande de Patrick :
les boutons « Créer un compte » et « Se connecter » du hero doublaient ceux de la barre.

## Modifié

- **Hero de l'accueil** : les deux boutons sont retirés à toutes les largeurs (balisage
  supprimé ; ils n'avaient pas de style propre). Titre, chapeau, trois avantages,
  boutons de téléchargement et scène animée sont inchangés.
- **Accès au compte conservé**, avec les liens de `config/vitrine.php`
  (`APP_LOGIN_URL`, `APP_REGISTER_URL`) :
  - dans la barre à partir de 1280 px ;
  - dans le menu Compte, sur ordinateur et tablette ;
  - dans le menu mobile, en boutons de 48 px de haut.
- **Espacement recalé** :
  - ordinateur : 32 px entre le chapeau et les avantages, comme entre les avantages et
    les boutons de téléchargement (104 px auparavant, boutons compris). Le hero perd
    72 px de haut ; la scène reste centrée sur le bloc de texte (centres alignés au
    pixel de 768 à 1440 px) ;
  - mobile : la grille passe de trois à deux rangées à côté de la scène ; les avantages
    sont à 60 px sous la scène (64 px auparavant). Cet écart est le minimum qui garde
    libre la place de la commande de pause du hero (44 px, affichée 6 px sous la scène
    au seul focus clavier), avec 10 px de marge. Le hero perd 4 px.

Aucun décalage de mise en page (CLS nul) : le hero est simplement moins haut dès le
premier affichage.

## Tests

`contenu-inchange.mjs` consigne explicitement le nouvel écart : les boutons ne figurent
plus qu'une fois, dans la barre à partir de 1280 px, et leurs liens qu'une fois par page.
Un bouton resté dans le hero ferait échouer la comparaison. Les autres écarts autorisés
sont inchangés.

Nouveau test `hero-sans-boutons.mjs` :
- boutons absents du hero à 360, 390, 768, 1280 et 1440 px ;
- présents dans la barre à 1280 et 1440 px ;
- présents dans le menu mobile, en 48 px de haut, à 360 et 390 px ;
- présents dans le menu Compte de 768 à 1440 px ;
- partout, les liens sont comparés à ceux que le serveur transmet depuis
  `config/vitrine.php`.

À 768 px, la barre n'a pas de menu mobile : son bouton n'apparaît que sous 640 px. À
cette largeur, l'accès au compte passe par le menu Compte, que le test contrôle à la
place du menu mobile. La barre n'a pas été modifiée.

Les tests `finitions-pro`, `correctifs-accueil` et `animations-site` ne supposaient pas
la présence des boutons du hero : ils n'ont pas été modifiés.

### Écart trouvé et corrigé

Un premier passage d'`animations-site` a échoué sur un seul contrôle : à 360 px, à
10,6 s, le logo M-Pesa n'était qu'à 88 % d'opacité, et trois logos étaient décalés
de 11 à 23 px. La scène mesure les textes du hero pour placer ses logos à côté
d'eux. Sans les boutons, le chapeau s'étirait sur toute la hauteur de sa rangée et
descendait jusqu'aux logos. Le chapeau est maintenant calé en haut de sa rangée
(classe de mise en page seulement ; la scène n'est pas touchée). Les logos ont
retrouvé, au pixel près, leur position et leur opacité d'avant.

## Vérifications

Serveur Linux `php:8.4-cli` servant une copie du dépôt, navigateur Chromium, sur le
build final.

| Contrôle | Résultat |
|---|---|
| `hero-sans-boutons.mjs` (nouveau) | 13/13 |
| `contenu-inchange.mjs` | 16/16 |
| `finitions-pro.mjs` | 154/154 |
| `correctifs-accueil.mjs` | 40/40 |
| `hero-animation.mjs` | 39/39 ; 60 images/s à 360 px, processeur ralenti ×4 |
| `animations-site.mjs` | 243/243 ; aucun débordement à 360, 768, 1280 et 1440 px ; CLS nul ; 60 images/s à 360 px, processeur ralenti ×4, au repos et en défilant |
| `php artisan test` | 4 tests, 10 assertions réussis |
| Build | vues compilées supprimées ; `npm run build` dans une copie propre ; second build témoin identique à l'octet près |

Une recherche de traces, insensible à la casse, sur les fichiers modifiés hors build
et dans les captures ne donne aucun résultat. Les captures du hero, avant et après, à
1440 et 390 px, sont dans ce dossier. Exiftool les a vidées de leurs métadonnées.

## Limites

- Sur mobile, la scène (300 px de haut) est plus haute que le titre et le chapeau :
  à côté de sa partie basse (logos Mobile Money), l'espace reste libre, comme il
  l'était déjà sous les anciens boutons. Le combler demanderait de déplacer les
  avantages ou les boutons de téléchargement, ce que la demande exclut.

## Commandes pour Patrick

```sh
git tag -a v0.11-hero-sans-boutons hero-sans-boutons -m "Hero sans boutons de compte"
git push origin hero-sans-boutons
git push origin v0.11-hero-sans-boutons
```

Déploiement sur le serveur (en root) :

```sh
git fetch origin --tags
git checkout -B deploy v0.11-hero-sans-boutons
php8.4 artisan optimize:clear
systemctl reload php8.4-fpm
```
