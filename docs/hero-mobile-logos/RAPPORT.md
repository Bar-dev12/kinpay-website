# Hero : tous les logos Mobile Money sur mobile

Branche `hero-mobile-logos`, créée depuis le tag `v0.25-hero-orbite` (495ce10).

## Ce qui change

Sur mobile compact (360, 390 et 412 px, scène de 240 px), le chapitre Mobile Money
montrait 3 logos sur 5 : Afrimoney et MTN MoMo étaient retirés. La cause était la liste
`logos.compact` du chapitre, dans `hero-animation.ts`. Elle ne gardait que M-Pesa, Airtel
Money et Orange Money.

Maintenant :

- **Chapitre Mobile Money :** les 5 logos sont sur mobile (M-Pesa, Airtel Money, Orange
  Money, Afrimoney, MTN MoMo). Ils sont répartis à 72° les uns des autres sur l'orbite.
- **Autres chapitres :** ils montraient déjà tous leurs logos sur mobile. Banques et
  Transferts en ont 3 chacun.
  - Crypto en a aussi 3 : seuls Tether, Ethereum et Bitcoin existent en fichier. USDC, BNB
    et Solana restent à fournir.
  - Aucun logo n'a été retiré.
- **Grille finale compacte :** elle passe de 9 à 11 logos. Afrimoney et MTN MoMo s'y
  ajoutent, en trois rangées, avec des tuiles de la même taille qu'avant.

Ordinateur et tablette (768 px et plus) : rien ne change, ni l'orbite, ni les tuiles, ni la
grille. Une comparaison exacte avec la v0.25 le vérifie (voir « Hero identique »).

## Nombre de logos, par chapitre et par largeur

| Largeur | Mobile Money | Banques | Transferts | Crypto | Grille finale |
|---|---|---|---|---|---|
| 360, 390, 412 px, v0.25 | 3 | 3 | 3 | 3 | 9 |
| 360, 390, 412 px, **maintenant** | **5** | 3 | 3 | 3 | **11** |
| 768, 1280, 1440 px (inchangé) | 5 | 3 | 3 | 3 | 14 |

## Comment 5 logos tiennent sur l'orbite compacte

**Le problème.** Avec l'orbite compacte de la v0.25, 5 tuiles se rapprochaient trop
devant le téléphone :
- à 390 et 412 px, il restait 1,7 px entre deux tuiles voisines ;
- à 360 px, deux tuiles se recouvraient de 2 px.

Ce sont les trois logos rectangulaires (Orange Money, Afrimoney, MTN MoMo) qui se
touchaient.

**La taille des tuiles ne pouvait pas baisser.** À l'échelle 1, les tuiles rectangulaires
font déjà 40,5 × 24,3 px, juste au-dessus du minimum de 24 px. Réduire les tuiles carrées
n'aurait rien changé aux rectangles.

**La solution :** une orbite compacte un peu plus haute. Le demi-axe vertical passe de 140 à
200 pixels de la photo, soit de 17,7 à 25,3 px à l'écran. Les tuiles voisines s'écartent
alors en hauteur. Le demi-axe horizontal (520), l'inclinaison, le sens, la vitesse et les
plans avant et arrière ne changent pas.

| Valeur (mobile compact) | v0.25 | Maintenant |
|---|---|---|
| Demi-axes de l'orbite (pixels de la photo) | 520 × 140 | 520 × 200 |
| Tuile carrée, à l'échelle 1 | 29,1 px de côté | 29,1 px (inchangée) |
| Tuile rectangulaire, à l'échelle 1 | 40,5 × 24,3 px | 40,5 × 24,3 px (inchangée) |
| Devant le téléphone (×1,08) | 31,4 px ; 43,7 × 26,2 px | identique |
| Derrière le téléphone (×0,74) | 21,5 px ; 30,0 × 18,0 px | identique |
| Plus petit côté à l'échelle 1 | 24,3 px | 24,3 px (minimum : 24) |

**Deux règles nouvelles,** dans `hero-animation.ts` (bloc `orbite`) :
- `tuileMin: 24` : plus petit côté d'une tuile de l'orbite, à l'échelle 1, en px. Le code
  agrandit une tuile qui descendrait en dessous. Aucune ne le fait aujourd'hui.
- `ecartTuiles: 2` : écart minimal entre deux tuiles voisines devant le téléphone, en px.
  - Le calcul de la place de l'orbite vérifie cet écart degré par degré, sur tout le tour
    et pour chaque chapitre.
  - Il s'ajoute aux règles déjà en place : partie visible de l'écran, titre et phrase,
    textes du hero et boîte entière de leurs paragraphes.

**Ce que veut dire « devant le téléphone ».** Une tuile est devant quand elle est dessinée
surtout dans le plan avant (la moitié avant de l'orbite). Au moment où elle passe d'un plan
à l'autre, elle croise brièvement sa voisine en fondu : c'est l'effet de profondeur voulu,
qui existait déjà en v0.25.

**Place de l'orbite selon la largeur** (réduction et décalage du centre, cherchés à la mise
en page) :

| Largeur | v0.25 | Maintenant |
|---|---|---|
| 360 px | réduction 0,9 ; décalage −30, −20 | réduction 0,9 ; décalage −30, −50 |
| 390 px | aucune réduction ; décalage −50, −30 | aucune réduction ; décalage −50, −70 |
| 412 px | aucune réduction ; décalage −30, −10 | aucune réduction ; décalage −30, −30 |
| 768, 1280, 1440 px | aucune réduction ni décalage | identique |

Les décalages sont en pixels de la photo : 10 pixels de la photo font 1,3 px à l'écran en
mobile compact. L'orbite plus haute est donc remontée d'environ 4 px.

## Grille finale compacte

**Place disponible.** À 360 px, la grille dispose de 135 px de large, entre la ligne de
téléchargement du hero et le bord de l'écran. En hauteur, ses 3 rangées occupent déjà le
bas du cadre.

**Les dispositions possibles :**
- une 4ᵉ rangée ne tient qu'avec des tuiles de 19 px : illisible ;
- une rangée de 5 logos fait 186 px : trop large ;
- 11 logos tiennent en 3 rangées, sans réduire les tuiles, d'une seule façon : une rangée
  de 3 rectangles, puis deux rangées d'1 rectangle et 3 carrés. Chaque rangée fait 127 px.

| Rangée | v0.25 | Maintenant |
|---|---|---|
| 1 | M-Pesa, Airtel Money, Orange Money | Orange Money, Afrimoney, MTN MoMo |
| 2 | Rawbank, PayPal, Western Union | M-Pesa, Airtel Money, Rawbank, Western Union |
| 3 | Bitcoin, Ethereum, Tether | PayPal, Bitcoin, Ethereum, Tether |

- **Ordre :** les cinq Mobile Money viennent d'abord, groupés en haut. Suivent Rawbank,
  Western Union et PayPal, puis la crypto.
- **Taille :** les tuiles sont inchangées (25 px de côté ; 39,6 × 23,8 px pour les
  rectangles), de même que l'écart entre elles. Les rectangles font donc 23,8 px de haut,
  comme en v0.25 : la règle des 24 px porte sur les tuiles de l'orbite, et les agrandir
  ferait déborder les rangées de quatre.
- **Écart :** les rangées ne suivent plus exactement les catégories (Mobile Money ;
  banques et transferts ; crypto) : c'est le prix des onze logos sans réduction.
- **Logos absents :** Equity BCDC, Ria et MoneyGram restent hors de la grille compacte,
  comme en v0.25 ; ils sont dans leurs chapitres.

## Hero identique

`hero-identique.mjs` garde ses trois comparaisons au pixel près, aux six largeurs, à
l'instant 0 et en mouvement réduit :
1. le hero hors du cadre de l'animation, comparé à la v0.16 ;
2. le hero sans l'animation, comparé à la v0.23 ;
3. la zone de l'animation, comparée à sa référence.

**Quatrième comparaison, nouvelle :** à 768, 1280 et 1440 px, le plan de l'animation est
comparé exactement à celui de la v0.25. Il comprend :
- l'orbite publiée (centre, demi-axes, réduction, décalage) ;
- pour chacun des 53 éléments (tuiles des deux plans, grille, titres, phrases, tuile du
  logo, légende) : ses attributs, son style et celui de ses enfants (flou compris), son
  image et son attribut `sizes`.

Seules la transformation et l'opacité, qui changent avec le temps, sont laissées de côté.
Les références (`animation-v025-plan-<largeur>.json`) ont été enregistrées sur le build de
la v0.25, servi pour l'occasion.

**Pourquoi pas une comparaison d'images en mouvement.** Elle a été essayée d'abord :
- deux enregistrements du même build différaient de 400 à 13 000 pixels ;
- la scène démarre à un instant qui varie d'une fraction d'image d'un chargement à
  l'autre, même avec l'horloge simulée de Playwright arrêtée.

Le plan, lui, ne dépend pas de l'instant : deux relevés du même build sont identiques à
l'octet. Les images de chaque instant sont calculées à partir de ce plan, par un code qui
n'a pas changé pour ces largeurs.

## Captures

Les captures montrent le cadre de l'animation, dans sa partie visible à l'écran (densité
×2). Ce sont des PNG sans métadonnées d'outil, vérifié bloc par bloc (IHDR, IDAT, IEND
seulement).

**Chapitre Mobile Money, de 2,7 à 5,7 s, toutes les 0,5 s** : les cinq logos entrent un à
un, puis tournent devant et derrière le téléphone.

| Instant | 360 px | 390 px | 412 px |
|---|---|---|---|
| 2,7 s | `mobile-money-360-02700.png` | `mobile-money-390-02700.png` | `mobile-money-412-02700.png` |
| 3,2 s | `mobile-money-360-03200.png` | `mobile-money-390-03200.png` | `mobile-money-412-03200.png` |
| 3,7 s | `mobile-money-360-03700.png` | `mobile-money-390-03700.png` | `mobile-money-412-03700.png` |
| 4,2 s | `mobile-money-360-04200.png` | `mobile-money-390-04200.png` | `mobile-money-412-04200.png` |
| 4,7 s | `mobile-money-360-04700.png` | `mobile-money-390-04700.png` | `mobile-money-412-04700.png` |
| 5,2 s | `mobile-money-360-05200.png` | `mobile-money-390-05200.png` | `mobile-money-412-05200.png` |
| 5,7 s | `mobile-money-360-05700.png` | `mobile-money-390-05700.png` | `mobile-money-412-05700.png` |

**Grille finale à 19,6 s** : `finale-grille-360-19600.png`, `finale-grille-390-19600.png` et
`finale-grille-412-19600.png`.

## Tests

Tous les tests passent.

**Alimentation : sur batterie.** Le PC n'a pas été branché sur secteur pendant cette
mission : 97 % au départ, 93 % à la fin de la suite. Les tests de fluidité passent quand
même. Ils sont à relancer sur secteur dès que possible :

    node tests/browser/hero-animation.mjs

**Une première passe a été écartée.** Le build servi était incomplet : le manifeste de la
v0.25 pointait vers des fichiers absents. Cela venait d'une erreur dans la remise en place
du build après l'enregistrement des références v0.25, pas du code. Le build a été remis
en place et vérifié (aucun fichier manquant), puis toute la suite a été relancée. Les
résultats ci-dessous sont ceux de cette seconde passe.

| Test | Résultat |
|---|---|
| `php artisan test` | réussi |
| hero-identique | 39 ok (36 + 3 comparaisons à la v0.25) |
| style-sections | 290 ok |
| couverture | 112 ok |
| couverture-defilement | 43 ok |
| pages | 214 ok |
| contenu-conserve | 16 ok |
| correctifs-accueil | 42 ok |
| finitions-pro | 191 ok |
| hero-sans-boutons | 13 ok |
| chiffres-visibles | 32 ok |
| pied-de-page | 181 ok |
| logos | 84 ok |
| scene-pos | 106 ok |
| hero-animation | 564 ✓ |
| animations-site | 278 ok |

**Chiffres relevés** :

| Contrôle | Résultat | Seuil |
|---|---|---|
| Logos Mobile Money à 360, 390 et 412 px | 5, chargés (`naturalWidth` > 0) | 5 |
| Tuiles voisines devant le téléphone | aucun recouvrement, relevé toutes les 0,25 s, 4 chapitres, 6 largeurs | aucun |
| Plus petit côté d'une tuile, à l'échelle 1 | 24,3 px (rectangles) ; 29,1 px (carrés et ronds) | 24 px |
| Tuiles sur le titre, la phrase, les textes du hero ou la boîte de leurs paragraphes | aucune | aucune |
| Tuiles hors de la partie visible de l'écran | aucune | aucune |
| Rotation continue, angles, répartition, plans avant et arrière | comme en v0.25 (écart d'angle < 0,02 rad) | 0,035 rad |
| Grille finale compacte | 11 logos (3 + 4 + 4), images chargées, dans la partie visible, hors des textes | — |
| Animation à 768, 1280 et 1440 px | identique à la v0.25 (orbite, 53 éléments) | identique |
| Fluidité à 360 px, processeur ralenti ×4, boucle complète (sur batterie) | 59,9 images/s | 60 images/s |
| Fluidité sur ordinateur (sur batterie) | 60,0 images/s | 60 images/s |
| CLS | 0,0000 aux 6 largeurs | 0 |
| Poids de l'accueil, comparé à la v0.25 | +0,7 Ko à 1440 px ; +3,9 Ko à 390 px | +5 Ko |
| Fuites, erreurs de console | aucune | aucune |

À 390 px, l'écart de poids vient des deux logos ajoutés, Afrimoney et MTN MoMo. Leurs
fichiers WebP existaient déjà.

**Build.**
- Build sous Docker, avec `node:22-bookworm-slim` (Node 22.23).
- Un build témoin a été fait depuis le commit, dans un dossier vide. Il est identique au
  build commité : `diff -r` ne trouve aucune différence.

### Tests modifiés

- **`hero-animation.mjs`.**
  - Mobile Money attend 5 logos à toutes les largeurs. La grille compacte attend les
    nouvelles rangées.
  - Trois contrôles sont ajoutés pour chaque chapitre, à toutes les largeurs :
    - deux tuiles devant le téléphone ne se recouvrent jamais, même en fondu ;
    - le plus petit côté d'une tuile, à l'échelle 1, fait 24 px au moins ;
    - aucune tuile n'entre dans la boîte des titres et paragraphes du hero.
  - Contrôle de poids ajouté : 5 Ko au plus de plus que la v0.25.
  - Aucun contrôle existant n'a été assoupli.
- **`hero-identique.mjs`.** Quatrième comparaison, avec ses trois références
  `reference/hero/animation-v025-plan-<largeur>.json`, enregistrées sur la v0.25.
- **`logos.mjs`.**
  - MTN MoMo est attendu aussi à 390 px : l'exception du mobile est retirée, ce qui rend
    le contrôle plus strict.
  - Contrôle de poids ajouté : 5 Ko au plus de plus que la v0.25.
- **`animations-site.mjs`.**
  - Le nombre de tuiles de chaque chapitre doit être exact (5, 3, 3, 3), et non plus
    « au moins 3 ».
  - La grille doit compter exactement 11 logos sur mobile et 14 au-delà, et non plus « au
    moins 9 ».
  - Ces deux contrôles deviennent plus stricts.
- **`scene-pos.mjs`.** La légende pour lecteurs d'écran attendue nomme les 5 logos Mobile
  Money à toutes les largeurs.
- **`contenu-conserve.mjs`.** La variante à 3 logos de cette légende est retirée : une seule
  légende reste admise, ce qui rend le contrôle plus strict.

Vérifiés, et laissés sans changement : `pages.mjs` et `FinitionContenuTest.php`. Ce dernier
ne porte que sur la Couverture et la liste `LOGOS_MANQUANTS`.

### Écarts

- **Ordre de la grille compacte :** les rangées ne suivent plus exactement les catégories
  (voir « Grille finale compacte »).
- **Fluidité :** mesurée sur batterie, faute de secteur. Elle est à relancer sur secteur.
- **Comparaison à la v0.25 :** faite sur le plan de l'animation, pas sur des images en
  mouvement (voir « Hero identique »).

## À CONFIRMER PAR PATRICK

1. **Logo MTN MoMo avec « GNF ».** Le fichier du dossier (`mtn.jpg`) porte « GNF », le
   franc guinéen, et pas une mention de la RD Congo.
   - Il n'a pas été modifié.
   - Il est maintenant visible aussi sur mobile : dans le chapitre Mobile Money et dans la
     grille finale.
   - Il faudrait une version pour la RD Congo.
2. **Logos manquants : USDC, BNB, Solana.**
   - Ils sont toujours listés « logo à fournir » (`LOGOS_MANQUANTS`).
   - Le chapitre Crypto montre les 3 logos disponibles, sur ordinateur comme sur mobile.
   - Aucun logo n'a été dessiné ni remplacé.
3. **Droits sur les logos des autres marques.** Il faut confirmer l'autorisation de
   montrer :
   - M-Pesa, Airtel Money, Orange Money, Afrimoney, MTN MoMo ;
   - Equity BCDC, Rawbank, PayPal ;
   - Ria, Western Union, MoneyGram ;
   - Tether, Ethereum, Bitcoin.

   Afrimoney et MTN MoMo sont désormais aussi visibles sur mobile.
4. **Ordre de la grille compacte.** Les rangées ne suivent plus tout à fait les
   catégories (voir « Grille finale compacte »). On peut garder l'ordre par catégorie avec
   9 logos, comme en v0.25 : il suffit de remettre l'ancienne liste `finale.grille.compact`
   dans `hero-animation.ts`.
