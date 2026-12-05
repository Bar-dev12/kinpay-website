# Chiffres clés visibles dès l'ouverture sur mobile

Branche `chiffres-visibles`, créée depuis `mobile-retour` (v0.12). Demande de Patrick :
sur mobile, l'accueil doit montrer la section « Chiffres clés » (titre et quatre cartes)
dès l'ouverture, sans défiler.

## Ce qui est visible sans défiler

Bas des éléments, en pixels depuis le haut de l'écran, page ouverte sans défilement.

| Taille de l'écran | Avant : titre / chiffres / cartes | Après : titre / chiffres / cartes | Résultat |
|---|---|---|---|
| 360 × 700 | 753 / 833 / 865 | 638 / 682 / 711 | titre et chiffres visibles ; libellés des cartes coupés de 11 px |
| 390 × 750 | 720 / 800 / 832 | 622 / 666 / 694 | titre et quatre cartes entières |
| 412 × 780 | 720 / 800 / 832 | 605 / 649 / 678 | titre et quatre cartes entières |

Avant, à 360 × 700, rien de la section n'était visible ; à 390 et 412 px, seul le titre
l'était, en bas de l'écran. Sur l'écran de la capture de Patrick (360 × 773), les quatre
cartes sont maintenant entières (bas à 711 px).

**Ce qui n'a pas pu l'être : les libellés des cartes à 360 × 700.** Ils passent sous le
bas de l'écran de 11 px. Les gagner demanderait de réduire encore des écarts déjà
ramenés à 8 à 10 px, et la page paraîtrait écrasée, ou de toucher au hero. Celui-ci
mesure 294 px à cette largeur. Sa hauteur est fixée par la colonne de textes (titre,
chapeau, avantages, boutons de téléchargement), dont les tailles sont celles de
l'affichage compact validé. Aucun resserrement du hero n'était neutre à l'œil : il
n'est pas modifié.

## Espacements, sous 768 px (avant → après)

| Élément | Avant | Après |
|---|---|---|
| Hero → titre « Nos services » | 24 px | 10 px |
| Hauteur de ligne des titres de section | 28 px | 24 px (taille de police inchangée) |
| Titre « Nos services » → grille | 24 px | 10 px |
| Cartes de services : marges intérieures (verticale / horizontale) | 12 / 12 px | 8 / 4 px |
| Cartes de services : pictogramme → titre | 12 px | 6 px |
| Cartes de services : écart entre rangées / entre colonnes | 8 / 8 px | 6 / 8 px |
| Cartes de services : hauteur à 360 px (1re / 2e rangée) | 128 / 111 px | 97 / 97 px |
| Grille de services → titre « Chiffres clés » | 48 px (24 + 24) | 16 px (8 + 8) |
| Titre « Chiffres clés » → cartes | 24 px | 8 px |
| Cartes de chiffres : marges intérieures (verticale / horizontale) | 12 / 12 px | 8 / 12 px |
| Bas de la section Chiffres clés | 24 px | 24 px |

Les cartes de services ne montrent que le pictogramme et le titre. Leur contenu est
maintenant centré dans la hauteur de la rangée : l'espace vide sous les titres d'une
ligne disparaît, la rangée garde la hauteur des titres de deux lignes. Avec des marges
latérales de 4 px, « Carte Visa » tient sur une ligne et « Alibaba & AliExpress » sur
deux, au lieu de deux et trois. Les cartes restent des cibles d'au moins 76 × 97 px.

Les textes, l'ordre des sections, les tailles de police, les images, les couleurs et les
animations sont inchangés.

## Animations à l'ouverture

- **Entrée de ce qui est déjà visible** :
  - Les blocs entrent quand ils passent au-dessus d'une bande basse de 8 % de l'écran.
  - À 360 × 700, les cartes de chiffres tombaient dans cette bande : elles restaient
    invisibles, compteurs à l'arrêt, jusqu'au premier défilement.
  - Sous 768 px seulement, ce qui est déjà à l'écran à l'ouverture (au moins 8 % de sa
    hauteur) entre maintenant aussitôt.
  - Les animations elles-mêmes sont inchangées, et l'ordinateur garde son déclenchement.
- **Compteurs** : « 25K+ » et « 99,9% » montent à l'ouverture, de 0 à leur valeur, une
  seule fois. « 1M+ » et « 24/7 » restent fixes, comme avant et comme sur ordinateur (la
  règle existante n'anime ni un nombre de moins de 10 sans décimale, ni une fréquence).
- **Deux défauts du compteur**, invisibles tant qu'il tournait hors de l'écran, sont
  apparus avec les chiffres visibles dès l'ouverture :
  - **Valeur négative.** La première image pouvait afficher « -0,3% » : l'instant de
    départ précède parfois l'image d'une fraction de milliseconde. La progression ne
    descend plus sous 0. Cette correction vaut à toutes les largeurs : elle retire une
    image fausse et ne change rien d'autre.
  - **Décalage du texte.** Au passage de « 9K+ » à « 10K+ », le texte centré se
    déplaçait d'un demi-chiffre, compté comme décalage de mise en page (CLS de
    0,0001). Sous 768 px, le chiffre garde pendant la montée le point de départ de sa
    valeur finale. Le texte d'origine et son centrage sont rétablis à la fin. CLS nul.

## Ordinateur

Accueil capturé avant et après, pleine page, à 768, 1024, 1280 et 1440 px : identique
pixel à pixel. Un premier écart, à 1440 px, se trouvait dans le fond du hero d'une
capture « avant » prise trop tôt : deux nouvelles captures sont identiques.

## Tests

- **Nouveau : `chiffres-visibles.mjs`.** Aux trois tailles, sans défiler, il contrôle :
  - le titre et les chiffres visibles, plus les cartes entières à 390 et 412 px ;
  - les compteurs démarrés à l'ouverture, montée de 0 à la valeur finale sans recul,
    une seule fois ; « 1M+ » et « 24/7 » fixes ;
  - aucun débordement horizontal, CLS nul.

  Sur v0.12, ce test échoue à toutes les tailles.
- **Aucun test existant ne mesurait les positions ou hauteurs modifiées** : aucun n'a
  dû être changé.

## Résultats

Serveur Linux `php:8.4-cli` servant une copie du dépôt, navigateur Chromium, build final,
Mac sur secteur (60 images/s mesurées sur une page vide avant les mesures).

| Contrôle | Résultat |
|---|---|
| `chiffres-visibles.mjs` (nouveau) | 32/32 |
| `contenu-inchange.mjs` | 16/16 |
| `correctifs-accueil.mjs` | 42/42 |
| `finitions-pro.mjs` | 154/154 |
| `hero-sans-boutons.mjs` | 13/13 |
| `hero-animation.mjs` | 39/39 ; 60 images/s à 1440 px et à 360 px processeur ralenti ×4 (95e centile 16,8 ms, aucune image au-delà de 34 ms) |
| `animations-site.mjs` | 232/232 ; débordement nul à 360, 768, 1280 et 1440 px ; CLS nul ; 60 images/s à 1440 px et à 360 px processeur ralenti ×4, au repos et en défilant (pire image 16,8 ms) |
| `php artisan test` | 4 tests, 10 assertions réussis |
| Build | vues compilées supprimées ; `npm run build` dans une copie propre ; second build témoin identique au build commité, à l'octet près |

Une recherche de traces, insensible à la casse, sur les fichiers modifiés hors build ne
donne aucun résultat. Les captures ont été vidées de leurs métadonnées par exiftool.

## Captures (densité 2, mouvement réduit, sans métadonnées)

À 360 × 700, 390 × 750 et 412 × 780, avant (`avant-…`) et après (`apres-…`) :
- `…-premiere-page-…` : ce qui est visible sans défiler ;
- `…-accueil-…` : l'accueil complet.

## Commandes pour Patrick

```sh
git tag -a v0.13-chiffres-visibles chiffres-visibles -m "Chiffres clés visibles dès l'ouverture sur mobile"
git push origin chiffres-visibles
git push origin v0.13-chiffres-visibles
```

Déploiement sur le serveur (en root) :

```sh
git fetch origin --tags
git checkout -B deploy v0.13-chiffres-visibles
php8.4 artisan optimize:clear
systemctl reload php8.4-fpm
```
