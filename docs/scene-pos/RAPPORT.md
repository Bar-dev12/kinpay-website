# Scène POS dans le hero

Branche `scene-pos`, créée depuis `chiffres-visibles` (v0.13). Demande de Patrick :
après l'animation du téléphone, faire passer au même endroit une seconde scène qui
présente l'application marchande sur terminal de paiement (POS).

## Ajouté

- **Scène POS** dans le cadre du hero (même emplacement, mêmes dimensions) :
  - un terminal portatif blanc, dessiné en CSS, vu de face puis mis en perspective
    (`rotateX`, `rotateZ`), avec une ombre portée douce ;
  - le terminal monte depuis le bas en grossissant légèrement, puis flotte ;
  - son écran est en HTML : solde « 1 250,00 USD » avec un bouton Retrait, tuiles
    Puce NFC (bleu), Mobile Money (orange), Carte bancaire (violet), et une barre
    Accueil / Historique / Rapports ;
  - clavier blanc avec touches annuler (rouge), correction (orange), valider (vert) ;
  - le logo du site (`config/vitrine.php`, ancien logo blanc) et le bandeau bleu
    « Application Marchand sur POS » glissent en haut à gauche ;
  - un reçu sort de la fente : le papier monte, les lignes s'impriment une à une,
    puis la coche verte de « Transaction réussie » se dessine ;
  - les cinq fonctions apparaissent à gauche, une par une, avec une coche. À chaque
    ligne, la tuile ou le bouton correspondant de l'écran s'entoure d'un anneau de
    lueur bleu vif, puis revient au repos ;
  - les trois caractéristiques apparaissent en bas à droite, avec une icône.
- **Mobile** (cadre de 240 px, dont 180 à 187 px sont à l'écran) :
  - le bandeau et le logo sont en haut ;
  - le terminal est agrandi et centré dans la partie visible ;
  - une ligne en bas montre une fonction à la fois (pastille et coche), puis une
    caractéristique à la fois ;
  - aucun texte n'y fait moins de 10 px : l'écran et le reçu du terminal y sont
    dessinés sans texte (barres et pictogrammes).
- **Libellés** dans `lang/fr/vitrine.php`, transmis à l'accueil par la route `/`.
  Ils sont décoratifs et en `aria-hidden`.
- **Légende pour lecteur d'écran** : une seule, fixe, qui décrit les deux scènes.
  Tout le décor du cadre est en `aria-hidden`.

Aucune vidéo, aucun GIF, aucune image ajoutée ; aucune dépendance ni script externe.
La vidéo de Patrick a servi pour le rythme seulement : rien n'en est repris, elle
n'est dans aucun dossier suivi ni dans l'historique de cette branche.

## Nouvelle boucle : 29 s, une seule horloge

| Temps | Durée | Contenu |
|---|---|---|
| 0 à 16 s | 16 s | scène téléphone, temps 1 à 3, inchangés |
| 16 à 17,2 s | 1,2 s | téléphone et portefeuille glissent vers le bas et s'effacent ; le terminal entre |
| 17,2 à 27,8 s | 10,6 s | scène POS : logo et bandeau (17,2 s), reçu (18 à 20 s), cinq fonctions (20 à 24,8 s, une toutes les 0,96 s), caractéristiques (25 à 25,6 s ; sur mobile, une toutes les 0,93 s) |
| 27,8 à 29 s | 1,2 s | la scène POS s'efface, le téléphone revient dans l'état du début de la boucle |

Le retour se fait sans saut : le contenu du téléphone reste figé sur son état final,
qui est celui du début de la boucle, et ses mouvements périodiques reprennent en
continuité. Pause hors écran, onglet masqué et commande de pause au clavier valent
pour toute la boucle. En mouvement réduit, l'image fixe est celle de la v0.13
(identique au pixel près) et la scène POS n'est pas jouée.

## Libellés à confirmer côté produit

Repris tels quels de la vidéo de Patrick, à confirmer :
- les trois caractéristiques techniques : « Vitesse d'impression 80 mm/s »,
  « Rouleau papier 40 mm », « Découpe papier bidirectionnelle » ;
- les fonctions : paiement par puce NFC, Mobile Money, Carte bancaire, historique
  des transactions, retrait des fonds ;
- les valeurs d'exemple ajoutées pour l'écran et le reçu : « Boutique Gombe »,
  « 1 250,00 USD », « 25,00 USD », « Aujourd'hui, 14:32 ».

## Résultats

Serveur Linux `php:8.4-cli` servant une copie du dépôt, Chromium, build final, Mac
sur secteur. Fréquence de base vérifiée avant les mesures : 60 images/s.

| Contrôle | Résultat |
|---|---|
| `scene-pos.mjs` (nouveau, horloge simulée) | 106/106 |
| `hero-animation.mjs` | 41/41 |
| `animations-site.mjs` | 232/232 |
| `contenu-inchange.mjs` | 16/16 |
| `correctifs-accueil.mjs` | 42/42 |
| `finitions-pro.mjs` | 154/154 |
| `hero-sans-boutons.mjs` | 13/13 |
| `chiffres-visibles.mjs` | 32/32 |
| `php artisan test` | 4 tests, 10 assertions réussis |
| Fluidité, boucle complète de 29,5 s | 60 images/s à 1440 px et à 360 px avec processeur ralenti ×4, sur le téléphone, les transitions et la scène POS ; pire image 16,8 ms, aucune au-delà de 34 ms |
| Build | vues compilées supprimées ; `npm run build` dans une copie propre ; build témoin identique au build commité, à l'octet près |

`scene-pos.mjs` contrôle à 360, 390, 412, 768, 1280 et 1440 px :
- transition sans élément coupé ;
- terminal et reçu dans le cadre, et dans l'écran sur mobile ;
- reçu avant la liste ;
- cinq fonctions dans l'ordre, chacune avec sa cible illuminée, et elle seule ;
- caractéristiques à la fin ;
- retour au téléphone sans saut (moins de 0,4 px par 50 ms à la reprise) ;
- textes de 10 px au moins, jamais sur les textes du hero ;
- aucun débordement horizontal, CLS nul ;
- aucune requête vers une vidéo ou un GIF, aucune erreur de console ;
- mouvement réduit inchangé, légende unique.

Exceptions consignées dans les tests existants :
- `hero-animation.mjs` : boucle de 29 s (relevé de 32 s), fluidité sur la boucle
  complète, légende des deux scènes ;
- `animations-site.mjs` : durée de la boucle du hero portée à 29 s ;
- `contenu-inchange.mjs` : la légende des deux scènes est ramenée à l'ancienne, et
  le logo de la scène est retiré des images. En mouvement réduit, l'ancienne légende
  seule et aucun logo sont attendus.

Une recherche de traces, insensible à la casse, sur les fichiers ajoutés ou modifiés
hors build ne donne aucun résultat. Les 22 captures ont été vidées de leurs
métadonnées par exiftool. La vidéo de référence n'est dans aucun commit de cette
branche. L'ancienne branche `animations` (commit 1ab9849, tag v0.4-animations)
contient deux vidéos, `public/videos/pos-marchand.*`, sans rapport avec ce travail ;
elles ne sont pas touchées, car aucun commit ni tag existant n'est modifié.

## Captures (densité 2, cadre seul)

- `ordinateur-*` (1440 px) et `mobile-360-*` : huit instants, de la transition (1)
  au retour du téléphone (8) ;
- `mobile-390-*` et `mobile-412-*` : reçu, fonction, caractéristique, pour la
  lisibilité.

## Limites

- Sur mobile, le cadre ne montre que 180 à 187 px. Le terminal y mesure environ
  140 px de haut, et l'écran et le reçu y sont dessinés sans texte.
- Sur ordinateur, les textes de l'écran et du reçu du terminal sont petits
  (environ 4 à 9 px). Ils font partie du dessin, comme l'écran du téléphone.

## Commandes pour Patrick

```sh
git tag -a v0.14-scene-pos scene-pos -m "Scène POS dans le hero"
git push origin scene-pos
git push origin v0.14-scene-pos
```

Déploiement sur le serveur (en root) :

```sh
git fetch origin --tags
git checkout -B deploy v0.14-scene-pos
php8.4 artisan optimize:clear
systemctl reload php8.4-fpm
```
