# Hero : animation du téléphone en quatre chapitres, avec les logos

Branche `hero-logos`, créée depuis `v0.23-services-ajouts`. La branche
`hero-sans-bientot` n'existe ni en local ni sur `origin` : `services-ajouts` était
donc la plus récente des deux.

## Point de départ

- **Vidéo de référence.** Elle a été regardée image par image, pour l'étude
  seulement. Elle n'est pas sur le site, aucune image n'en est tirée comme
  ressource, et elle n'est pas dans le dépôt. L'animation est entièrement en code
  (React, transformations et opacités calculées à chaque image). Le hero ne contient
  ni vidéo ni GIF.
- **Ce qui est refait.** Seulement la première partie de la boucle : le téléphone.
  L'ancienne orbite de logos, les billets, la lueur et le compteur du solde sont
  retirés. La photo du téléphone et du portefeuille est la même. L'écran du
  téléphone est la même maquette, figée à son état final : solde de 1 430 000 CDF,
  badge « Reçu », six opérations.
- **Ce qui ne change pas.**
  - la colonne de texte du hero ;
  - les dimensions du cadre de l'animation, la mise en page et le fond ;
  - la scène POS, contenu et mouvement : seul son instant de départ change ;
  - le comportement compact sur mobile ;
  - la pause hors de l'écran, la pause quand l'onglet est masqué, le bouton pause.

  Le hero garde sa hauteur et sa largeur : voir « Hero identique » plus bas.

## Nouvelle chronologie

La boucle passe de 29 s à **33 s**. La partie téléphone passe de 16 s à **20 s**.

| Instant | Ce qui se passe |
|---|---|
| 0 s | Téléphone au repos, comme au premier affichage (image identique à la v0.23). |
| 0,45 à 1,05 s | La tuile KinPay Cash et l'accroche « Votre argent vous accompagne partout. » apparaissent. Le téléphone glisse doucement vers sa place des chapitres (0,45 à 1,45 s). |
| 2,0 à 2,4 s | La tuile et l'accroche s'effacent. |
| **2,4 s** | Chapitre 1, **Mobile Money**, « Vos portefeuilles mobiles réunis » : M-Pesa, Airtel Money, Orange Money, Afrimoney, MTN MoMo. |
| **6,1 s** | Chapitre 2, **Banques et paiements en ligne**, « Reliez votre banque à votre application » : Equity BCDC, Rawbank, PayPal. |
| **9,8 s** | Chapitre 3, **Transferts internationaux**, « Envoyez et recevez au-delà des frontières » : Ria, Western Union, MoneyGram. |
| **13,5 s** | Chapitre 4, **Crypto-monnaies**, « Monnaie classique et crypto au même endroit » : Tether (USDT), Ethereum, Bitcoin. |
| **17,2 s** | Finale : le téléphone rapetisse et monte, la tuile et l'accroche reviennent, la grille de logos apparaît rangée par rangée, puis la légende « Mobile Money · Banques · Transferts · Crypto ». |
| **20,0 s** | Transition vers la scène POS (1,2 s, inchangée). |
| 21,2 à 31,8 s | Scène POS, contenu et durées inchangés. |
| 31,8 à 33,0 s | Retour au téléphone (inchangé), puis reprise de la boucle. |

Chaque chapitre dure 3,7 s.
- Le titre apparaît en 450 ms et la phrase 150 ms après.
- Les tuiles entrent l'une après l'autre (200 ms d'écart), en fondu avec un léger
  zoom (de 0,86 à 1).
- Les tuiles dérivent lentement (8 unités, période de 5,2 s), puis sortent en fondu à
  partir de 3,05 s.

**Durées qui changent :**

| | v0.23 | hero-logos |
|---|---|---|
| Boucle | 29 s | 33 s |
| Partie téléphone | 0 à 16 s | 0 à 20 s |
| Transition | 16 à 17,2 s | 20 à 21,2 s |
| Scène POS | 17,2 à 27,8 s | 21,2 à 31,8 s |
| Retour | 27,8 à 29 s | 31,8 à 33 s |

Les durées internes de la transition, de la scène POS et du retour sont identiques
(`SCENE_POS` n'a pas changé, sauf un commentaire).

Toutes les valeurs sont dans `resources/js/config/hero-animation.ts` : instants,
places et tailles des tuiles, postures du téléphone, grille, tailles des textes.

## Logos

### Utilisés

Ce sont les fichiers fournis, sans recadrage, sans recoloration, sans détourage.
Chaque logo est posé tel quel dans sa tuile arrondie.

| Logo | Fichier d'origine | Version web |
|---|---|---|
| M-Pesa | `m-pesa.jpg` | existante |
| Airtel Money | `airtel-money.jpg` | existante |
| Orange Money | `orange-money.jpg` | existante |
| Afrimoney | `afrimoney.jpg` | existante |
| MTN MoMo | `mtn.jpg` | **nouvelle** : `mtn-momo-*.webp` |
| Equity BCDC | `Equity.jpg` | **nouvelle** : `equity-bcdc-*.webp` |
| Rawbank | `rawbank.jpg` | **nouvelle** : `rawbank-*.webp` |
| PayPal | `paypal.jpg` | existante |
| Ria | `ria.jpg` | existante |
| Western Union | `IMG-20261205-WA0040.jpg` (icône de l'application Western Union) | **nouvelle** : `western-union-icone-*.webp` |
| MoneyGram | `moneyGram.jpg` | **nouvelle** : `moneygram-*.webp` |
| Tether (USDT) | `public/images/paiements/tether-usdt.svg` | existante |
| Ethereum | `public/images/paiements/ethereum.svg` | existante |
| Bitcoin | `public/images/paiements/bitcoin.svg` | existante |

**Nouvelles versions web.**
- 25 fichiers WebP : 5 logos en 64, 96, 128, 192 et 320 px de large. Ils pèsent
  120 Ko en tout sur le disque. Le navigateur n'en charge qu'une taille par logo,
  1,3 à 3,2 Ko en 128 px.
- Ils sont produits avec `cwebp -q 85 -m 6 -metadata none`. Ils ne contiennent que
  l'image : aucun bloc EXIF ni XMP, vérifié fichier par fichier.
- Les fichiers d'origine sont intacts : leurs empreintes SHA-256 sont identiques
  avant et après, et contrôlées par `logos.mjs`.

**Logos sur fond opaque.** Les logos d'Equity BCDC et de Ria sont dessinés sur un
fond noir, qui fait partie du fichier.
- Posés dans une tuile blanche, ils formaient un cadre noir dans un cadre blanc.
- Leur tuile est donc noire, de la couleur de leur propre fond.
- Le logo n'est ni recadré ni modifié.
- C'est le seul écart à « tuile blanche arrondie », appliqué à ces deux logos.

**MTN MoMo.** Le fichier fourni (`mtn.jpg`) porte la mention « GNF » (franc
guinéen). Il est utilisé tel quel. Voir « À confirmer ».

### Manquants : logo à fournir

- **USDC**
- **BNB**
- **Solana**

Aucun fichier de ces logos n'existe dans le dépôt, dans `public/images` ni dans les
fichiers fournis. Ils ne sont ni dessinés, ni inventés, ni remplacés. Le chapitre
Crypto montre les trois logos disponibles (Tether, Ethereum, Bitcoin). La liste est
dans `LOGOS_MANQUANTS` (`hero-animation.ts`) : à la livraison des fichiers, il
suffira de les ajouter à `LOGOS_ANIMATION` et au chapitre.

`IMG-20261205-WA0048.jpg` (hexagone avec un éclair) n'est rattaché à aucun service
connu : il n'est pas utilisé.

## Textes

Les textes sont dans `lang/fr/vitrine.php`, sous la clé `animation_hero`. Ils
arrivent dans la page par la propriété `animationHero` (`routes/web.php`). Le nom de
l'application est « KinPay Cash ».

- **Titres : #071A4D**, gras.
- **Phrases, accroche : #344054**, au lieu de #667085.
  - #667085 a été essayé d'abord. Sur la vague bleue du fond, sous les phrases du
    bas, le contraste n'est que de 2,2 à 2,75.
  - Même sur la partie la plus claire du fond, il ne monte qu'à 4,2. Le minimum AA
    est 4,5.
  - #344054 est le gris plus foncé de la même palette, déjà utilisé sur le site. Il
    donne 4,62 à 5,78 sous les phrases.
- Aucun texte en blanc.

Plus aucune mention « Bientôt » : ni dans l'animation, ni dans sa légende, ni dans le
code. L'exception que les tests admettaient pour le hero est retirée.

## Disposition

La zone de l'animation garde ses dimensions. Elle s'adapte à trois dispositions.

- **Ordinateur (1280 et 1440 px, cadre carré de 450 px).**
  - Le titre est en haut à gauche, la phrase en bas à gauche.
  - Les tuiles sont autour du téléphone et débordent sur ses bords, comme dans la
    vidéo.
  - La grille finale a trois rangées : 5 Mobile Money ; 6 banques et transferts ;
    3 crypto.
- **Tablette (768 px, cadre de 360 × 488 px).**
  - Le bas gauche du cadre est occupé par la colonne « Assistance » du hero.
  - La phrase et la légende passent sous le carré de la scène.
  - La grille est placée au-dessus de cette colonne.
  - Les tuiles qui la toucheraient sont décalées vers la droite.
- **Mobile compact (360 à 412 px, cadre de 240 px, dont 180 à 187 px visibles).**
  - Moins de tuiles et plus petites : 3 tuiles par chapitre. Mobile Money montre
    M-Pesa, Airtel Money et Orange Money ; Afrimoney et MTN MoMo sont retirés.
  - Le titre et la phrase sont regroupés en haut à gauche, en 13 px.
  - La grille finale ne montre que les 9 logos principaux, sans légende :
    - M-Pesa, Airtel Money, Orange Money ;
    - Rawbank, PayPal, Western Union ;
    - Bitcoin, Ethereum, Tether.
  - L'accroche se place sous la tuile KinPay Cash, en haut à gauche.
  - La légende pour lecteurs d'écran ne nomme alors que les trois logos Mobile Money
    montrés.

Dans les trois cas, les éléments du hero qui avancent dans le cadre sont mesurés dans
la page : textes, icônes, badges de téléchargement. Une tuile ou un texte qui en
approcherait est décalé à 8 px au moins. Les tuiles restent dans la partie visible
du cadre et ne sont jamais coupées.

## Mouvement réduit, accessibilité, chargement

- **Mouvement réduit.**
  - L'image du téléphone est fixe et il n'y a pas de boucle.
  - Aucune tuile, aucune grille, aucun texte animé ne s'affiche.
  - La scène POS est absente, comme avant.
- **Légende pour lecteurs d'écran.** Elle est identique en mouvement normal ou
  réduit. Elle décrit :
  - l'accroche ;
  - les quatre chapitres, avec leur titre, leur phrase et les logos montrés ;
  - la scène POS existante.

  Le décor est en `aria-hidden`.
- **Pause.** La pause hors de l'écran, quand l'onglet est masqué, et le bouton pause
  sont inchangés. Aucun minuteur ni observateur ne reste après le démontage.
- **Chargement.** Les logos de l'animation ne sont demandés qu'une fois la page
  chargée, quand le navigateur est libre. Leurs `srcset` et `sizes` donnent la plus
  petite version utile. En mouvement réduit, aucun logo de l'animation n'est
  demandé.
- **Poids de l'accueil.** −0,5 Ko à 1440 px et −0,0 Ko à 390 px par rapport à la
  v0.23. La limite était +60 Ko. Le code retiré (billets, lueur, orbite, compteur)
  compense le code et les logos ajoutés.

## Captures

Ce sont des captures de la boucle à 1280 et 390 px, prises par `hero-animation.mjs`
(Chromium sans interface). Ce sont des PNG sans métadonnées d'outil, vérifié bloc par
bloc.

| Instant | 1280 px | 390 px |
|---|---|---|
| 0 s, premier affichage | ![](boucle-1280-00000-instant-0.png) | ![](boucle-390-00000-instant-0.png) |
| 1,3 s, introduction | ![](boucle-1280-01300-introduction.png) | ![](boucle-390-01300-introduction.png) |
| 4,3 s, Mobile Money | ![](boucle-1280-04300-chapitre-1-mobile-money.png) | ![](boucle-390-04300-chapitre-1-mobile-money.png) |
| 8,0 s, Banques et paiements en ligne | ![](boucle-1280-08000-chapitre-2-banques.png) | ![](boucle-390-08000-chapitre-2-banques.png) |
| 11,7 s, Transferts internationaux | ![](boucle-1280-11700-chapitre-3-transferts.png) | ![](boucle-390-11700-chapitre-3-transferts.png) |
| 15,4 s, Crypto-monnaies | ![](boucle-1280-15400-chapitre-4-crypto.png) | ![](boucle-390-15400-chapitre-4-crypto.png) |
| 17,7 s, entrée de la finale | ![](boucle-1280-17700-finale-entree.png) | ![](boucle-390-17700-finale-entree.png) |
| 19,6 s, grille finale | ![](boucle-1280-19600-finale-grille.png) | ![](boucle-390-19600-finale-grille.png) |
| 21,0 s, transition vers la scène POS | ![](boucle-1280-21000-transition-pos.png) | ![](boucle-390-21000-transition-pos.png) |
| 26,0 s, scène POS | ![](boucle-1280-26000-scene-pos.png) | ![](boucle-390-26000-scene-pos.png) |
| 32,5 s, retour au téléphone | ![](boucle-1280-32500-retour.png) | ![](boucle-390-32500-retour.png) |

Mouvement réduit (1440 px) : `mouvement-reduit.png`, image fixe du téléphone.

## Tests

Les tests ont été lancés sur la batterie : la machine n'était pas sur secteur
(58 % au début de la suite, 52 % à la fin). Ils ont tourné avec `caffeinate`, pour
que la machine ne se mette pas en veille.

| Test | Résultat |
|---|---|
| `php artisan test` | 17 tests, 4 324 assertions, tous réussis |
| `hero-identique.mjs` | 36 contrôles réussis |
| `style-sections.mjs` | 290 réussis |
| `couverture.mjs` | 112 réussis |
| `couverture-defilement.mjs` | 43 réussis |
| `pages.mjs` | 214 réussis |
| `contenu-conserve.mjs` | 16 réussis |
| `correctifs-accueil.mjs` | 42 réussis |
| `finitions-pro.mjs` | 191 réussis |
| `hero-sans-boutons.mjs` | 13 réussis |
| `chiffres-visibles.mjs` | 32 réussis |
| `pied-de-page.mjs` | 181 réussis |
| `logos.mjs` | 80 réussis |
| `scene-pos.mjs` | 106 réussis |
| `hero-animation.mjs` | 380 réussis |
| `animations-site.mjs` | 278 réussis |

Dans la suite complète, `animations-site.mjs` avait d'abord 1 échec. Le relevé du
contenu en mouvement réduit ne trouvait plus `orange-money.svg`.
- La liste des retraits ne nommait que M-Pesa, alors que toute l'ancienne orbite
  manque en mouvement réduit.
- La liste est complétée (9 images) et le test relancé : 278 réussis.
- `contenu-conserve.mjs`, dont la liste fait partie, a aussi été relancé :
  16 réussis.

Chiffres relevés par `hero-animation.mjs` :

- **Fluidité.** 60 images/s sur toute la boucle (33,5 s), sur ordinateur comme à
  360 px avec le processeur ralenti ×4. Aucune image au-delà de 34 ms, pire image à
  16,8 ms.
- **Décalage de mise en page (CLS).** 0,0000 aux six largeurs.
- **Contraste.** Titres de 9,87 à 11,57. Phrases de 4,62 à 5,78. Accroche de 5,11
  à 7,29. Légende finale de 7,34 à 7,79.
- **Poids.** −0,5 Ko à 1440 px et −0,0 Ko à 390 px par rapport à la v0.23. 11 logos
  (1440 px) et 9 logos (390 px) sont demandés après le premier affichage. Aucun
  logo n'est demandé en mouvement réduit.
- **Fuites.** Après avoir quitté l'accueil par le menu, plus aucun rappel d'image,
  minuteur, attente ni observateur lancé par l'accueil n'est actif.

### Hero identique

`hero-identique.mjs` compare le hero en trois relevés, aux six largeurs (360, 390,
412, 768, 1280, 1440) et dans deux états : premier affichage et mouvement réduit.

1. **Hero entier, comparé à la v0.16.** Deux zones sont exclues, à toutes les
   largeurs :
   - le **cadre de l'animation**, que la mission refait ;
   - la **rangée des boutiques** (badges de téléchargement), qui était déjà exclue
     avant cette branche.

   Comme avant, les textes du hero qui portent le nom de l'application sont rendus
   invisibles à leur place. Ils font 3 zones dans chaque état.
   - En mouvement réduit, il y en avait 2 en v0.23. La troisième est la légende pour
     lecteurs d'écran, qui commence maintenant par « KinPay Cash » dans les deux
     états.
   - Elle est invisible (`sr-only`) : la masquer ne change aucun pixel.
2. **Hero sans l'animation, comparé à la v0.23.** Le cadre est masqué (même place,
   rien dedans). Cela prouve que tout le reste du hero est identique au pixel près :
   colonne de texte, fond, dimensions. Les 12 références `hors-animation-*.png` ont
   été enregistrées sur la v0.23, avant tout changement.
3. **Zone de l'animation seule**, à l'instant 0 et en mouvement réduit, comparée à
   ses références `animation-*.png`. Ces 12 références sont enregistrées sur cette
   branche.

   À l'instant 0, l'image du téléphone est la même qu'en v0.23. Le premier
   déplacement attend 0,45 s pour que la reprise de la boucle se fasse sans saut.

Résultat : 0 pixel différent sur les 36 comparaisons. Les anciens relevés `.json`
de la pastille du solde sont retirés avec la pastille.

### Tests modifiés

- **`hero-animation.mjs`** est réécrit pour la nouvelle animation :
  - chapitres à leurs instants, avec titre, phrase et logos chargés
    (`naturalWidth > 0`), et eux seuls ;
  - tuiles dans la partie visible, jamais sur le titre, la phrase, les textes du hero
    ni entre elles ;
  - textes de 13 px au moins, contraste AA ;
  - grille finale et légende ;
  - retour propre à l'instant 0 ;
  - scène POS à 20 s ;
  - mouvement réduit ;
  - poids et chargement différé (section 6) ;
  - fuites (section 7, nouvelle).

  Les contrôles des billets, du compteur, de l'orbite et des libellés « Bientôt »
  sont retirés avec ces éléments.
- **`hero-identique.mjs`** compare désormais les trois relevés décrits plus haut. Il
  a deux modes d'enregistrement, `--enregistrer-hors-animation` et
  `--enregistrer-animation`. La vérification du `.json` de la pastille est retirée.
- **`scene-pos.mjs`** : boucle de 33 s, scène POS à 20 s. Aucun contrôle n'est
  assoupli.
  - La transition est relevée de 19,8 à 21,4 s.
  - Le retour est relevé aux mêmes écarts avant la fin de la boucle.
  - Le contrôle du solde revenu à sa valeur de départ est remplacé par : aucune
    tuile, grille ni texte visible à la fin du retour et à la reprise.
  - La légende attendue est la nouvelle.
  - Le seuil de saut à la reprise (moins de 2 px en 50 ms) est inchangé. C'est
    l'animation qui a été corrigée pour le tenir : le téléphone attend 0,45 s
    avant son premier déplacement.
- **`logos.mjs`** :
  - Une nouvelle liste `ANIMATION` regroupe les 5 logos montrés seulement par
    l'animation : Equity, Rawbank, MoneyGram, MTN et l'icône Western Union. Ils
    sortent de la liste des non utilisés. Leurs empreintes et leurs versions web
    sont contrôlées.
  - Nouvelle section 2 bis : en mouvement normal, à 390 et 1280 px, chaque logo de
    l'animation est chargé, à ses proportions, sans être rogné, avec un `alt` vide.
  - Le poids est comparé à la v0.23 (+60 Ko au plus). Cette marge remplace celles de
    la v0.21 (+40 Ko) et de la v0.22 (+20 Ko), mesurées avant elle. La marge sur la
    v0.16 (+150 Ko) reste.
  - Le contrôle « 4 logos de l'orbite demandés après le premier affichage » devient
    « logos de l'animation demandés après le premier affichage ».
- **`animations-site.mjs`** :
  - La section 8 (logos sous le téléphone, orbite, libellé « Crypto · Bientôt ») est
    réécrite pour les quatre chapitres, à 360, 768, 1280 et 1440 px. À chaque
    chapitre, seuls ses tuiles et son titre sont affichés, dans le cadre et l'écran,
    hors du texte du hero. Il y a aussi la grille finale, plus rien avant la
    reprise, et aucune tuile en mouvement réduit.
  - La durée de la boucle passe de 29 000 à 33 000 ms.
  - Le relevé du contenu en mouvement réduit admet le retrait des logos de
    l'ancienne orbite (voir `contenu-conserve.mjs`).
- **`contenu-conserve.mjs`** :
  - La légende attendue pour le hero est la nouvelle, en deux formes : 5 logos Mobile
    Money à partir de 768 px, 3 en dessous.
  - Nouvelle liste `RETRAITS_MOUVEMENT_REDUIT`, utilisée seulement par le relevé en
    mouvement réduit d'`animations-site.mjs`. Elle contient les 9 images de
    l'ancienne orbite (M-Pesa, Orange Money, Tether et Ethereum deux fois, Bitcoin
    une fois).
  - En mouvement normal, rien n'est retiré.
- **`pages.mjs`** : l'exception `EXCEPTIONS_BIENTOT` du hero est supprimée. Aucune
  mention « Bientôt » n'est plus admise nulle part.
- **`FinitionContenuTest.php`** :
  - L'exception `hero-animation.ts` du contrôle « Bientôt » est supprimée.
  - Nouveau test `test_l_animation_du_hero_a_ses_textes_et_ses_logos` : textes de
    `animation_hero`, propriété `animationHero` de la page, versions web de chaque
    logo, `LOGOS_MANQUANTS`, et aucun fichier USDC, BNB ou Solana.
- **`correctifs-accueil.mjs`** : vérifié, inchangé. Il ne touche le hero que par des
  contrôles généraux, qui s'appliquent tels quels et passent :
  - contour du focus ;
  - contrastes ;
  - boucles en pause hors de l'écran et onglet masqué.

  L'animation n'utilise pas d'animation Web en boucle. Sa pause est contrôlée par
  `hero-animation.mjs` (section 3).

### Build

Le build est fait sous Docker (`node:22-bookworm-slim`, Node v22.23.5) avec
`npm ci`, puis `npm run build`. Son résultat est commité dans `public/build`.

Un build témoin a été fait depuis `git archive HEAD` (commit 46478f6), dans un
dossier propre, avec la même commande. `diff -r` avec `public/build` ne trouve
aucune différence : le build est identique.

`tsc --noEmit` ne signale aucune erreur.

## À CONFIRMER PAR PATRICK

1. **Logos manquants : USDC, BNB, Solana.** Ils sont listés « logo à fournir ». Le
   chapitre Crypto montre seulement Tether, Ethereum et Bitcoin d'ici là.
2. **Droits sur les logos de tiers.** M-Pesa, Airtel Money, Orange Money, Afrimoney,
   MTN MoMo, Equity BCDC, Rawbank, PayPal, Ria, Western Union, MoneyGram, Tether,
   Ethereum et Bitcoin sont des marques de leurs propriétaires. Il faut confirmer
   l'autorisation de les montrer, en particulier là où il n'y a pas de partenariat
   signé.
3. **Textes à valider.**
   - « Reliez votre banque à votre application » promet la liaison d'un compte
     bancaire.
   - « Monnaie classique et crypto au même endroit » promet la gestion des
     crypto-monnaies dans l'application.

   La disponibilité de ces deux fonctions n'est pas confirmée.
4. **Services montrés comme disponibles.** Montrer ces services dans l'animation
   laisse entendre qu'ils sont disponibles aujourd'hui dans KinPay Cash. À confirmer
   un par un :
   - les crypto-monnaies (Tether, Ethereum, Bitcoin) ;
   - MoneyGram ;
   - Equity BCDC ;
   - Rawbank ;
   - PayPal.

   Il n'y a plus de « Bientôt » pour nuancer.
5. **Crypto et réglementation.** Avant de mettre en avant la crypto, il faut vérifier
   auprès de la Banque Centrale du Congo (BCC) le cadre légal des crypto-actifs.
6. **MTN MoMo.** Le seul logo fourni porte « GNF » (franc guinéen). Faut-il une
   version sans cette mention, ou propre à la RDC ?
7. **Western Union.** C'est l'icône de l'application Western Union, tirée de
   `IMG-20261205-WA0040.jpg`, qui est utilisée. Le logo horizontal existant ne tient
   pas lisiblement dans une petite tuile. À confirmer.
8. **Couleur des phrases.** #344054 au lieu de #667085 demandé, pour le contraste AA
   (voir « Textes »).
9. **Tuiles noires d'Equity BCDC et de Ria.** Leur tuile est noire, de la couleur du
   fond de leur logo (voir « Logos »).
