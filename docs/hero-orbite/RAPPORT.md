# Hero : les logos des quatre chapitres tournent en orbite autour du téléphone

Branche `hero-orbite`, créée depuis le tag `v0.24-hero-logos` (81257da).

## Ce qui change

Dans la v0.24, les tuiles de chaque chapitre flottaient à des places fixes autour du
téléphone. Elles tournent maintenant sur **l'orbite de la v0.23** :

- même ellipse, même inclinaison, même sens, même vitesse ;
- devant le téléphone, les tuiles sont nettes et plus grandes ;
- derrière, elles sont plus petites, légèrement floues et cachées par le téléphone.

Les tuiles restent droites : seule leur position tourne.

Ce qui ne change pas :

- les quatre chapitres, avec leurs titres, leurs phrases et leurs instants ;
- l'introduction et la grille finale ;
- la scène POS ;
- la boucle de 33 s : aucun instant n'a bougé ;
- le mouvement réduit (image fixe du téléphone) ;
- la pause hors de l'écran, quand l'onglet est masqué, et le bouton pause.

Le code de l'orbite est repris de la v0.23 (`git show v0.23-services-ajouts:…`).
- **Repris tels quels :**
  - le calcul de la position sur l'ellipse inclinée ;
  - la taille et l'opacité selon la profondeur ;
  - la bascule entre le plan avant et le plan arrière ;
  - le flou ;
  - l'ordre des calques ;
  - la parallaxe du centre au survol.
- **Ce qui diffère :** l'angle. En v0.23, chaque groupe de logos avait sa propre
  rotation, avec une accélération à son arrivée et un freinage à son départ. Ici, une
  seule rotation tourne à vitesse constante pendant toute la scène téléphone.

Toutes les valeurs sont dans `resources/js/config/hero-animation.ts`, bloc `orbite`.

## Valeurs d'orbite : v0.23 et hero-orbite

Les positions et tailles sont en pixels de la photo d'origine (1254 × 1254), comme en
v0.23. Les logos sont dessinés dans le repère de la photo : ils suivent la place du
téléphone pendant les chapitres (posture de la v0.24, échelle 0,85).

| Valeur | v0.23 | hero-orbite |
|---|---|---|
| Centre | (400, 640) | (400, 640), décalé seulement en mobile compact (voir plus bas) |
| Demi-axes | 560 × 150 | 560 × 150 |
| Inclinaison | −10° | −10° |
| Demi-axes, version compacte | 520 × 140 | 520 × 140, réduits de 8 % à 360 px seulement (voir plus bas) |
| Taille des logos | pastilles rondes de 190 (compact 230) | tuiles carrées et rondes de 190 (compact 230) ; tuiles rectangulaires de 270 × 162 (compact 320 × 192) |
| Sens et vitesse | 1/7 de tour par seconde, sens de la v0.23 | 1/7 de tour par seconde, même sens |
| Accélération | 1,2 s au départ et à l'arrêt de chaque groupe | aucune : vitesse constante de 0 à 20 s, sans arrêt ni remise à zéro entre les chapitres |
| Taille selon la profondeur | 0,74 derrière → 1,08 devant | identique |
| Opacité derrière | 0,55 (compact 0,5) → 1 devant | identique |
| Bascule devant / derrière | fondu entre les deux plans, sur ±0,14 de profondeur | identique |
| Flou derrière | 2 px de la photo (compact 3) | identique |
| Ordre des calques | portefeuille → logos de derrière → téléphone → logos de devant | identique |
| Parallaxe au survol | centre déplacé de 1,2 × et 0,7 × l'amplitude (14) | identique |
| Répartition des logos | 4 logos à 90° ; crypto décalée de 45° | `n` logos à 360°/`n` (72° pour 5, 120° pour 3) |
| Angle d'entrée | premier logo au plus près, devant | premier logo du premier chapitre devant (π/2) ; ensuite, chaque chapitre prend l'orbite là où elle en est |
| Entrée | logos écartés du téléphone (0,72 → 1) et grossis (0,35 → 1) en 0,9 s | entrée de la v0.24, demandée par la mission : fondu et léger zoom (0,86 → 1) en 0,55 s, 200 ms d'écart entre logos |
| Sortie | descente sous le téléphone (grand écran) ou glissement vers l'extérieur (compact) | fondu en 0,45 s, 60 ms d'écart, l'orbite continuant de tourner |
| Reflet sur les pastilles | quand elles étaient alignées sous le téléphone | sans objet : les logos ne s'alignent plus. Le reflet de la vitre est inchangé. |

**Une seule rotation.** L'angle d'un logo vaut
`angleDepart + sa place sur le tour + vitesse × temps`.
- `angleDepart` est réglé pour que le premier logo du premier chapitre entre devant le
  téléphone.
- Les logos d'un chapitre se placent sur l'orbite là où elle en est. La rotation ne
  s'arrête jamais et ne repart jamais de zéro.
- Une version volontairement fautive, avec une rotation qui repart à chaque chapitre, a
  été construite pour vérifier le test : `hero-animation.mjs` la rejette (écarts
  d'angle de 2,6 à 3 rad).

**Finale.** Les logos du chapitre Crypto sortent en fondu de 16,55 à 17,0 s, pendant que
l'orbite tourne. La finale commence à 17,2 s : aucun instant n'a donc dû changer.
La sortie retenue est le fondu, plus sobre qu'un glissement des logos vers les cases de la
grille. La grille entre comme dans la v0.24.

## Place de l'orbite selon l'écran

Les tuiles parcourent tout le tour. À la mise en page, l'animation vérifie donc, angle par
angle, la place de chaque taille de tuile, à sa taille selon la profondeur et avec la
parallaxe. Chaque tuile doit rester :
- dans la partie visible du cadre (le cadre compact déborde du bord droit de l'écran) ;
- à 8 px au moins des lignes du titre et de la phrase ;
- à 8 px au moins des textes, icônes et boutons du hero qui avancent dans le cadre ;
- à 8 px au moins de la boîte entière du titre et des paragraphes du hero, même là où
  la ligne de texte s'arrête avant.

Si l'orbite de la v0.23 ne passe pas, on cherche d'abord le plus petit décalage du centre,
puis seulement une réduction des demi-axes. Résultat :

| Largeur | Disposition | Réduction | Décalage du centre (pixels de la photo) |
|---|---|---|---|
| 1440, 1280 | carré de 450 px | aucune | aucun |
| 768 | cadre de 360 × 488 px | aucune | aucun |
| 412 | compact, 240 px | aucune | 30 vers la gauche, 10 vers le haut |
| 390 | compact, 240 px | aucune | 50 vers la gauche, 30 vers le haut |
| 360 | compact, 240 px | 10 % (0,9) | 30 vers la gauche, 20 vers le haut |

En mobile compact, il y a 3 logos par chapitre, comme dans la v0.24. Ils restent sur
l'orbite, comme les logos compacts de la v0.23. À 360 px, le paragraphe du hero avance
dans le cadre à gauche : l'orbite est réduite de 10 % pour l'éviter. Les décalages restent
petits à l'écran : 30 pixels de la photo font moins de 4 px dans le cadre compact.

## Hero identique

`hero-identique.mjs` suit la même méthode que pour hero-logos : trois relevés, aux six
largeurs, à l'instant 0 et en mouvement réduit.

1. **Hero hors du cadre de l'animation, comparé à la v0.16** : identique.
2. **Hero sans l'animation, comparé à la v0.23** : identique.
3. **Zone de l'animation, comparée à sa référence** :
   - 10 références sur 12 sont restées celles de la v0.24, identiques au pixel près ;
   - en mouvement réduit, les 6 largeurs sont identiques ;
   - à l'instant 0, 360, 390, 412 et 768 px sont identiques ;
   - à **1280 et 1440 px**, 30 et 22 pixels diffèrent, de quelques niveaux sur 255
     (6 au plus). Ils sont dispersés sur l'écran du téléphone, et rien n'est
     visible à l'œil.

**Ce qui a été vérifié pour ces deux largeurs :**
- La v0.24, servie à nouveau, reste identique à sa référence.
- L'écart demeure quand les tuiles sont masquées, et même quand le code ne les crée pas
  du tout.
- C'est donc une variation du tramage de l'image de l'écran par le navigateur, liée au
  reste du code de la scène, pas une tuile visible.

Ces deux références (`animation-instant0-1280.png` et `-1440.png`) ont été réenregistrées
sur cette branche, comme le prévoit la méthode pour la zone de l'animation. Les 10 autres
n'ont pas changé d'un octet.

## Captures

Ce sont des captures prises par `hero-animation.mjs` (Chromium sans interface). Ce sont
des PNG sans métadonnées d'outil, vérifié bloc par bloc.

**Séquence d'un chapitre (Mobile Money, de 2,7 à 5,7 s, toutes les 0,5 s)** : on y voit
les logos entrer un à un, puis tourner sans s'arrêter, passer devant puis derrière le téléphone.

| Instant | 1280 px | 390 px |
|---|---|---|
| 2,7 s | `boucle-1280-02700-orbite-1.png` | `boucle-390-02700-orbite-1.png` |
| 3,2 s | `boucle-1280-03200-orbite-2.png` | `boucle-390-03200-orbite-2.png` |
| 3,7 s | `boucle-1280-03700-orbite-3.png` | `boucle-390-03700-orbite-3.png` |
| 4,2 s | `boucle-1280-04200-orbite-4.png` | `boucle-390-04200-orbite-4.png` |
| 4,7 s | `boucle-1280-04700-orbite-5.png` | `boucle-390-04700-orbite-5.png` |
| 5,2 s | `boucle-1280-05200-orbite-6.png` | `boucle-390-05200-orbite-6.png` |
| 5,7 s | `boucle-1280-05700-orbite-7.png` | `boucle-390-05700-orbite-7.png` |

**Autres moments de la boucle, aux deux largeurs** :
- `…-00000-instant-0.png` : l'instant 0 ;
- `…-04300-chapitre-1-mobile-money.png` à `…-15400-chapitre-4-crypto.png` : un instant
  par chapitre ;
- `…-19600-finale-grille.png` : la grille finale ;
- `…-32500-retour.png` : le retour vers l'instant 0.

`mouvement-reduit.png` montre l'image fixe du téléphone.

## Tests

Tous les tests passent.

**Première passe : la suite complète.** Le PC tournait d'abord sur batterie (46 %), puis
sur secteur à partir du milieu de la passe (61 % en charge à la fin).

| Test | Résultat |
|---|---|
| `php artisan test` | réussi |
| hero-identique | 36 ok |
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
| logos | 82 ok |
| scene-pos | 106 ok |
| hero-animation | 490 ✓ |
| animations-site | 277 ok, **1 échec** |

**L'échec et sa correction.**
- À 360 px, la tuile M-Pesa entrait dans la boîte du paragraphe du hero
  (« Téléchargez KinPay… »), à côté de la fin des lignes. Elle ne couvrait aucun texte
  visible.
- `animations-site` mesure la boîte entière du paragraphe ; l'orbite n'évitait que les
  lignes de texte.
- **Correction dans le code, pas dans le test.** L'orbite évite maintenant aussi la boîte
  entière du titre et des paragraphes du hero. La grille finale ne tient pas compte de
  ces boîtes et reste donc identique.
- Seule l'orbite compacte a bougé (360, 390 et 412 px ; tableau plus haut).

**Seconde passe, sur secteur (65 % → 77 %), après la correction.** Les huit tests qui
regardent l'accueil et son hero ont été relancés :

| Test | Résultat |
|---|---|
| hero-identique | 36 ok |
| contenu-conserve | 16 ok |
| correctifs-accueil | 42 ok |
| hero-sans-boutons | 13 ok |
| logos | 82 ok |
| scene-pos | 106 ok |
| hero-animation | 490 ✓ |
| animations-site | 278 ok, 0 échec |

Les huit autres tests ne touchent pas au cadre de l'animation. Ils n'ont pas été relancés
après cette correction, qui ne change que la place de l'orbite compacte.

**Chiffres relevés par `hero-animation.mjs` (seconde passe)** :

| Contrôle | Résultat | Seuil |
|---|---|---|
| Rotation continue, de 2,4 à 17,2 s, sans redémarrage | écart à l'angle attendu de 0,015 à 0,018 rad selon la largeur | 0,035 rad |
| Logos d'un chapitre répartis à 360°/n | écart de 0,0005 rad au plus | 0,01 rad |
| Logos devant le téléphone | grands (échelle > 0,95) et nets | — |
| Logos derrière le téléphone | petits (échelle < 0,86) et flous | — |
| Titres et phrases jamais couverts par une tuile | à chaque relevé (toutes les 0,25 s), aux 6 largeurs | — |
| Tuiles dans la partie visible de l'écran | à chaque relevé | — |
| Fluidité à 360 px, processeur ralenti ×4, boucle complète | 59,9 images/s, aucune image au-delà de 34 ms | 60 images/s |
| Fluidité sur ordinateur | 60,0 images/s | 60 images/s |
| CLS | 0,0000 aux 6 largeurs | 0 |
| Poids de l'accueil à 1440 px | +0,5 Ko par rapport à la v0.24 | +10 Ko |
| Poids de l'accueil à 390 px | 0,0 Ko par rapport à la v0.24 | +10 Ko |
| Fuites après avoir quitté l'accueil | aucun minuteur, aucun observateur, aucun rappel d'image | aucune |

Le mouvement réduit, la pause hors de l'écran, la pause quand l'onglet est masqué et le
bouton pause passent. La grille finale et le retour propre à l'instant 0 aussi.

**Vérification du test de rotation.** Une version volontairement fautive a été construite :
la rotation y repartait à chaque chapitre. `hero-animation.mjs` l'a rejetée (5 échecs à
1280 px, écarts de 2,6 à 3 rad). Le vrai code a ensuite été remis et reconstruit.

**Build.**
- Build sous Docker, avec `node:22-bookworm-slim` (Node 22.23).
- Un build témoin a été fait depuis le commit, dans un dossier vide. Il est identique au
  build commité : `diff -r` ne trouve aucune différence.

### Tests modifiés

- **`hero-animation.mjs`.** Nouveaux contrôles :
  - vitesse, inclinaison et angle de départ de l'orbite ;
  - angle de chaque logo et écart entre logos, toutes les 0,25 s ;
  - rotation continue sur toute la scène du téléphone ;
  - taille et flou des plans avant et arrière ;
  - tuiles dans la partie visible de l'écran, jamais sur un titre, une phrase ou le hero ;
  - poids comparé à la v0.24 (limite +10 Ko) ;
  - séquence de captures d'un chapitre.

  `allerA` s'arrête maintenant sur l'image exacte voulue, pour mesurer les angles au
  centième de radian près.
- **`logos.mjs`.** Les sélecteurs suivent les tuiles, qui sont maintenant dans la photo. Un
  contrôle de poids par rapport à la v0.24 (+10 Ko) est ajouté.
- **`animations-site.mjs`.** Chaque logo existe dans deux plans (devant et derrière). Sa
  présence est donc la somme des deux opacités. Le contrôle « aucune tuile sur le texte du
  hero » est gardé tel quel, avec la boîte entière des paragraphes.
- **`reference/hero/animation-instant0-1280.png` et `-1440.png`.** Réenregistrées (voir
  « Hero identique »).

Vérifiés, et laissés sans changement : `scene-pos.mjs`, `contenu-conserve.mjs`,
`pages.mjs`, `correctifs-accueil.mjs` et `FinitionContenuTest.php`. Ce dernier vérifie
toujours la liste `LOGOS_MANQUANTS`.

### Écarts

- **Références de l'instant 0 à 1280 et 1440 px.** 30 et 22 pixels diffèrent, de 6
  niveaux sur 255 au plus. Les deux références ont été réenregistrées (voir plus haut).
- **Taille des logos.** Les tuiles ont la taille des pastilles de la v0.23 (voir
  « À confirmer », point 5).
- **Instants.** Aucun n'a changé. La sortie des logos tient avant la finale : ils ont
  disparu à 17,0 s et la finale commence à 17,2 s.

## À CONFIRMER PAR PATRICK

1. **Logos manquants : USDC, BNB, Solana.** Ils sont toujours listés « logo à fournir »
   (`LOGOS_MANQUANTS`). Aucun n'est dessiné ni remplacé.
2. **Droits sur les logos de tiers.** Il faut confirmer l'autorisation de montrer :
   - M-Pesa, Airtel Money, Orange Money, Afrimoney, MTN MoMo ;
   - Equity BCDC, Rawbank, PayPal ;
   - Ria, Western Union, MoneyGram ;
   - Tether, Ethereum, Bitcoin.
3. **Textes qui promettent des fonctions.**
   - « Reliez votre banque à votre application » : la liaison d'un compte bancaire.
   - « Monnaie classique et crypto au même endroit » : la gestion des crypto-monnaies.

   Il faut aussi confirmer la disponibilité de la crypto, de MoneyGram, d'Equity BCDC, de
   Rawbank et de PayPal, que l'animation montre comme disponibles.
4. **Validation juridique de la crypto.** Avant de mettre la crypto en avant, il faut
   vérifier auprès de la Banque Centrale du Congo (BCC) le cadre légal des crypto-actifs.
5. **Taille des logos.** Les tuiles reprennent le diamètre des pastilles de la v0.23. Elles
   font environ 45 px de large sur ordinateur et 30 px en mobile compact, plus petites que
   les tuiles fixes de la v0.24.
   - Pour les agrandir, il suffit de changer `orbite.tuile` dans `hero-animation.ts`.
   - L'orbite est alors réduite automatiquement si la place manque.
6. **Écarts déjà signalés en v0.24, inchangés :**
   - le logo MTN porte « GNF » ;
   - l'icône Western Union est tirée de `IMG-20261205-WA0040.jpg` ;
   - les phrases sont en #344054 au lieu de #667085 ;
   - les tuiles d'Equity BCDC et de Ria sont noires.
