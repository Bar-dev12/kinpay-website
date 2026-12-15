# Services ajoutés : Virement bancaire, Puce NFC, Crypto, PayPal

Branche `services-ajouts`, créée depuis `v0.22-couverture-logos` (6de6b61).

## Point de départ

- **Dépôt.** `git status` était propre sur `couverture-logos`. Aucune modification
  non commitée de Patrick à préserver, aucun stash.
- **Accueil commité.** « Nos services » (`resources/js/Pages/Home.tsx`) contenait
  8 services : Paiement, Transfert, Carte Visa, Alibaba & AliExpress, E-SIM, Mobile
  Money, Western Union, Ria. Virement bancaire, Puce NFC, Crypto et PayPal
  manquaient.
- **Pas de version à 12 cartes.** Aucune n'existe dans les branches locales, sur
  `origin` (à jour), dans `docs/sources` ni dans les autres projets du dossier. Le
  dépôt `vitrine` n'a pas pu être lu (accès refusé).
- **Pas de capture de Patrick.** La seule image récente est la maquette de la
  Couverture. Les mesures de hauteur sont donc comparées à la v0.22.
- **Pictogrammes.** Aucun pictogramme de Virement bancaire ni de Puce NFC n'existait
  dans le dépôt. J'ai pris ceux de la bibliothèque d'icônes déjà utilisée partout
  sur le site (`lucide-react`) : « Landmark » (bâtiment de banque) pour Virement
  bancaire, « Nfc » pour Puce NFC, celui déjà employé par la scène POS du hero.
  Aucune image n'est créée.

## Ce qui a été ajouté

### Accueil, « Nos services »

Les 12 services, dans l'ordre demandé :

1. Paiement
2. Transfert
3. Carte Visa
4. **Virement bancaire**
5. Alibaba & AliExpress
6. E-SIM
7. Mobile Money
8. **Puce NFC**
9. **Crypto**
10. Western Union
11. Ria
12. **PayPal**

Les huit cartes existantes gardent leurs logos, pictogrammes et textes.

| Service ajouté | Visuel | Texte (affiché à partir de 768 px) |
| --- | --- | --- |
| Virement bancaire | pictogramme « Landmark », pastille bleue | Payez par virement bancaire depuis KinPay Cash |
| Puce NFC | pictogramme « Nfc », pastille bleue | Payez par puce NFC avec KinPay Cash |
| Crypto | `public/images/paiements/bitcoin.svg`, pastille blanche à liseré | Accédez au service Crypto depuis KinPay Cash |
| PayPal | `public/images/logos/paypal.jpg` (versions web), pastille gris clair | Utilisez PayPal depuis KinPay Cash |

**Grille.**
- Sous 1024 px : 4 colonnes, comme avant ; donc 3 rangées.
- À partir de 1024 px : 6 colonnes au lieu de 8, soit 2 rangées de 6. Avec 8
  colonnes, la seconde rangée n'aurait eu que 4 cartes calées à gauche.

**Mobile compact.** Sans changement, la troisième rangée ajoutait 103 px et
repoussait « Chiffres clés » sous le bas de l'écran (`chiffres-visibles` échouait).
Sous 768 px seulement, les cartes sont donc resserrées :
- pastille de 28 px au lieu de 40 ;
- pictogramme de 16 px au lieu de 20 ;
- 2 px sous la pastille au lieu de 6 ;
- marge intérieure verticale de 4 px au lieu de 8 ;
- interligne du titre à 12 px ;
- 4 px entre les rangées au lieu de 6.

Les trois rangées tiennent ainsi exactement dans la hauteur des deux anciennes.
Titres (11 px) et textes inchangés, cartes de 76 × 64 px au moins. À partir de
768 px, rien ne change dans les cartes.

**Micro-interactions.** Les nouvelles cartes ont le léger zoom au survol des autres
cartes (`data-picto="zoom"`). La règle existante de `resources/css/motion.css` ne
visait que les images : elle couvre désormais aussi les pictogrammes SVG. Aucun
nouvel effet.

**PayPal.**
- **Tuile.** Le logo fourni a un fond gris clair uni (#F5F5F5, mesuré en six
  points). Sa pastille et sa tuile prennent ce gris, avec le même fin liseré que
  les tuiles blanches : même règle que les tuiles noires de Visa, Western Union et
  Ria (`fondLogo`).
- **Versions web.** Préparées comme pour Mastercard : `web/paypal-{64,96,128,192,320}.webp`,
  qualité 85, de 0,5 à 2,7 Ko, sans métadonnées, original intact.

### Hauteur de « Nos services » et position de « Chiffres clés »

Mesures en px, accueil chargé, sans défiler :

| Écran | Nos services v0.22 | Après | « Chiffres clés » commence à : v0.22 → après |
| --- | --- | --- | --- |
| 360 × 640 | 252 | 252 | 606 → 606 |
| 390 × 844 | 252 | 252 | 590 → 590 |
| 412 × 915 | 236 | 240 | 573 → 578 |
| 768 × 1024 | 581 | 765 | 1 177 → 1 361 |
| 1280 × 800 | 449 | 581 | 1 119 → 1 251 |
| 1440 × 900 | 449 | 581 | 1 119 → 1 251 |

- **Mobile.** Hauteur identique à 360 et 390 px, +4 px à 412 px.
  `chiffres-visibles` passe (32/32) :
  - à 360 × 700, le titre et les chiffres restent visibles à l'ouverture ;
  - à 390 × 750 et 412 × 780, le titre et les quatre cartes entières.
- **768 px et plus.** La section grandit d'une rangée de cartes (+132 à +184 px).
  Sur ordinateur, « Chiffres clés » n'était déjà pas visible à l'ouverture.
- **Pas de capture de référence.** La capture de Patrick n'ayant pas été trouvée,
  je n'ai pas pu comparer à sa hauteur.

### Page Services (`resources/js/data/services.json`, `Services.tsx`)

Organisation choisie :

| Catégorie (ancre) | Fiches, dans l'ordre | Ajout |
| --- | --- | --- |
| Paiement (`#paiement`) | Paiement KinPay Cash, Carte Visa Virtuelle, Alibaba, AliExpress, **Puce NFC**, **PayPal** | Puce NFC paie en magasin, PayPal paie en ligne |
| Services de Transfert d'Argent (`#transfert`) | Transfert KinPay Cash, **Virement bancaire**, Western Union, Ria Money Transfer | le virement est un mouvement d'argent, comme les transferts |
| Mobile Money (`#mobile-money`) | inchangée | |
| E-SIM Internationale (`#esim`) | inchangée | |
| **Crypto** (`#crypto`), nouvelle catégorie, en dernier | **Crypto** | aucune catégorie existante ne lui convient |

- **Fiches.** Elles suivent le modèle des autres : visuel, titre, texte, lien
  « En savoir plus ».
  - Puce NFC et Virement bancaire : le pictogramme de l'accueil.
  - PayPal : son logo sur sa tuile.
  - Crypto : `bitcoin.svg`.
- **Liens « En savoir plus ».**
  - Puce NFC et PayPal mènent à la fiche détaillée de Paiement (`#paiement-details`),
    Virement bancaire à celle de Transfert, comme les autres cartes de ces
    catégories.
  - L'Aide n'a pas de rubrique Crypto : le lien de la carte Crypto mène à son entrée
    de la page Transactions (`/transactions#crypto`), par un champ `lien` de la
    catégorie.
- **Bandeau Crypto.** Pictogramme « Bitcoin », comme les autres catégories sans
  image.
- **Ordre des catégories.** Celui d'origine est gardé (Paiement, Transfert, Mobile
  Money, E-SIM), Crypto en dernier. Dans chaque catégorie, les services suivent
  l'ordre de l'accueil.

### Page Transactions (`Transactions.tsx`)

Quatre entrées ajoutées, avec leur ancre et leur lien dans la navigation rapide :
`#virement-bancaire`, `#puce-nfc`, `#crypto`, `#paypal`.

**Ordre.** Les 12 entrées et les liens de la navigation suivent désormais l'ordre de
l'accueil. Avant, Mobile Money et E-SIM étaient placés autrement. Les huit entrées
existantes sont seulement déplacées : textes et avantages identiques (vérifié
entrée par entrée).

| Entrée | Pastille | Texte | Avantages |
| --- | --- | --- | --- |
| Virement bancaire | pictogramme « Landmark » | Payez par virement bancaire depuis KinPay Cash. | Depuis l'application KinPay Cash · Visible dans votre historique |
| Puce NFC | pictogramme « Nfc » | Payez par puce NFC avec KinPay Cash. | Depuis l'application KinPay Cash · Visible dans votre historique |
| Crypto | pictogramme « Bitcoin » | Accédez au service Crypto depuis KinPay Cash. | Depuis l'application KinPay Cash |
| PayPal | logo PayPal | Utilisez PayPal depuis votre compte KinPay Cash. | Depuis l'application KinPay Cash · Visible dans votre historique |

- **Illustration.** Les quatre nouveaux services n'ont pas d'illustration dans le
  dépôt. Le cadre de droite montre donc leur logo (PayPal), leur image (Crypto) ou
  leur pictogramme (Virement bancaire, Puce NFC), avec le traitement de la page
  Services. Aucune image n'est inventée.
- **Avantages.** « Visible dans votre historique » reprend ce que le site dit déjà de
  chaque opération (« L'opération apparaît ensuite dans votre historique », accueil).
  Pour Crypto, une seule ligne générale.

### Textes

- Descriptions courtes et neutres, sur le modèle demandé.
- Aucun chiffre, ni frais, délai, limite, pays, partenaire, « instantané »,
  « sécurisé », ni comparaison.
- Nom d'application : « KinPay Cash » uniquement.
- Aucun autre texte existant n'a été modifié.

## Mentions « Bientôt »

Recherche de « Bientôt », « bientôt », « Prochainement », « prochainement » et
« coming soon » dans `resources/`, `lang/`, `app/`, `config/`, `routes/` et
`tests/` (hors `docs/sources`).

### Retirées

**Aucune.** Le code ne contenait aucune mention « Bientôt » sur les cartes de
l'accueil, les fiches de Services, les entrées de Transactions, la navigation, les
badges, `lang/fr` ni `data/*.json`. L'Aide et À propos n'en contiennent pas non
plus.

### Laissées (une seule source, dans le hero)

| Fichier | Mention | Où elle s'affiche |
| --- | --- | --- |
| `resources/js/config/hero-animation.ts` (`crypto.mention: 'Bientôt'`) | « Crypto · Bientôt » | étiquette du troisième temps de l'animation du hero |
| même réglage, lu par `HeroAnimation.tsx` | « Crypto (bientôt) : Bitcoin, USDT, Ethereum, USDC. » | légende du hero pour lecteurs d'écran |

Elle est laissée parce que le hero est intouchable (garde-fou de la mission). Pour
la retirer, il suffit de vider ce réglage et la mention entre parenthèses de la
légende. Il faudra alors mettre à jour les tests qui la citent :
- `animations-site.mjs` ;
- `hero-animation.mjs` ;
- `scene-pos.mjs` ;
- le texte attendu dans `contenu-conserve.mjs`.

Voir « À CONFIRMER PAR PATRICK », point (b).

### Sans rapport avec un service

Aucun « bientôt » de ce type (comme « à bientôt ») dans le dépôt.

## Cohérence entre les pages

- **Ordre.** Accueil et Transactions suivent le même ordre de 12 services. La page
  Services est rangée par catégorie, dans l'ordre d'origine des catégories, et
  suit l'ordre de l'accueil à l'intérieur de chacune.
- **Noms.** Les noms existants n'ont pas été modifiés (modifier un texte existant
  était exclu). Écarts déjà présents avant la mission :

  | Accueil | Services | Transactions |
  | --- | --- | --- |
  | Transfert | Transfert KinPay Cash | Transfert d'argent |
  | Carte Visa | Carte Visa Virtuelle | Carte Visa virtuelle |
  | Alibaba & AliExpress | Alibaba, AliExpress (deux fiches) | Alibaba & AliExpress |
  | E-SIM | E-SIM Internationale (catégorie) | E-SIM Internationale |
  | Ria | Ria Money Transfer | Ria Money Transfer |

  Les quatre services ajoutés portent le même nom sur les trois pages.
- **Pied de page.** Les liens « Produits » (Paiements, Transferts, Mobile Money,
  E-SIM) et « Services » sont inchangés.
- **Autres listes de services (signalées, non modifiées).**
  - Texte d'en-tête de la page Services : « Paiement, transfert d'argent, Mobile
    Money et E-SIM internationale dans une seule application. »
  - Carte « Services internationaux » de « Pourquoi KinPay Cash » sur l'accueil :
    « Visa virtuelle, E-SIM et services financiers internationaux. »
- **Aide.** Ses catégories (Compte, Paiements, Transferts, Mobile Money, Carte Visa,
  E-SIM, Sécurité, Technique) ne couvrent ni Virement bancaire, ni Puce NFC, ni
  Crypto, ni PayPal. La question « Comment effectuer un paiement international ? »
  cite Alibaba et AliExpress dans ses mots-clés. Rien n'y est modifié.

## Captures

Section « Nos services » de l'accueil, catégories de Services, entrées de
Transactions :

| Zone | 390 px | 1280 px |
| --- | --- | --- |
| Accueil, Nos services | ![](accueil-services-390.png) | ![](accueil-services-1280.png) |
| Services, Paiement | ![](services-paiement-390.png) | ![](services-paiement-1280.png) |
| Services, Transfert | ![](services-transfert-390.png) | ![](services-transfert-1280.png) |
| Services, Crypto | ![](services-crypto-390.png) | ![](services-crypto-1280.png) |
| Transactions, Virement bancaire | ![](transactions-virement-bancaire-390.png) | ![](transactions-virement-bancaire-1280.png) |
| Transactions, Puce NFC | ![](transactions-puce-nfc-390.png) | ![](transactions-puce-nfc-1280.png) |
| Transactions, Crypto | ![](transactions-crypto-390.png) | ![](transactions-crypto-1280.png) |
| Transactions, PayPal | ![](transactions-paypal-390.png) | ![](transactions-paypal-1280.png) |

## Tests

Site servi sous Linux (`php:8.4-cli`). **Alimentation** : l'ordinateur était **sur
batterie**, et non sur secteur, pendant toute la suite, mise en veille empêchée
(`caffeinate`). Les mesures de fluidité ont atteint 60 images/s.

| Contrôle | Résultat |
| --- | --- |
| `php artisan test` | 16 tests réussis (4 239 assertions) |
| `hero-identique.mjs` | 12/12, hero identique au pixel près |
| `style-sections.mjs` | 290/290 |
| `couverture.mjs` | 112/112 |
| `couverture-defilement.mjs` | 43/43 |
| `pages.mjs` | 214/214 |
| `contenu-conserve.mjs` | 16/16 |
| `correctifs-accueil.mjs` | 42/42 |
| `finitions-pro.mjs` | 191/191 |
| `hero-sans-boutons.mjs` | 13/13 |
| `chiffres-visibles.mjs` | 32/32 |
| `pied-de-page.mjs` | 181/181 |
| `logos.mjs` | 78/78 |
| `scene-pos.mjs` | 106/106 |
| `hero-animation.mjs` | 41/41 |
| `animations-site.mjs` | 259/259 |

- **Poids de l'accueil.**
  - 1440 px : 809 783 octets, contre 807 767 sur la v0.22 (+2,0 Ko).
  - 390 px : 824 385 octets, contre 822 127 (+2,2 Ko).
  - Limite : +20 Ko.
- **Débordement et images.** Aucun débordement horizontal, aucune image cassée, à
  360, 390, 412, 768, 1280 et 1440 px. Aucun lien mort.
- **Ancres.** Celles de Transactions et de Services amènent leur bloc en haut de
  l'écran. Ouvertes depuis une adresse, celles de Services y arrivent au bout d'une
  à deux secondes, le temps que la page se mette en place : c'était déjà le cas des
  ancres existantes. Au clic dans la navigation rapide, l'arrivée est immédiate.
- **Fluidité et stabilité.** 60 images/s à 360 px, processeur ralenti ×4
  (Couverture et animations du site). CLS nul.
- **Textes.**
  - Les textes des blocs contrôlés font 13 px au moins, en contraste AA.
  - Les titres des cartes de « Nos services » restent à 11 px sur mobile, comme les
    huit d'origine. C'est une exception déjà listée dans `correctifs-accueil.mjs`
    (affichage compact demandé par Patrick, branche mobile-retour).
- **Cibles tactiles.** Toutes font 44 px au moins (cartes de l'accueil : 76 × 64 px
  au moins).

### Tests modifiés

| Test | Changement |
| --- | --- |
| `tests/browser/pages.mjs` | **Partie 5, nouvelle.** Les 12 services de l'accueil dans l'ordre exact, chaque carte menant à `/services`. Chaque service a sa carte ou sa catégorie sur Services, sous l'ancre attendue, et la navigation rapide de Services mène à des catégories existantes, Crypto comprise. Les 12 entrées de Transactions et les liens de leur navigation sont dans l'ordre de l'accueil, chacune avec au moins un avantage. Chaque ancre de Services et de Transactions amène son bloc en haut de l'écran (attente de 4 s au plus). Aucune mention « Bientôt », « Prochainement » ou « coming soon » dans le rendu (texte, alt, libellés, titres, texte pour lecteurs d'écran) des cinq pages à 390 et 1440 px. Une seule exception, nommée dans le test : la `figure` de l'animation du hero. Les 19 textes des services ajoutés (accueil, Services, Transactions) sont sans chiffre ni mot interdit (FCFA, frais, délai, limite, « instantané », « sécurisé », partenaire, pays, comparaisons). Enfin, aucune image cassée ni aucun débordement sur Accueil, Services et Transactions aux six largeurs. |
| `tests/browser/logos.mjs` | `paypal.jpg` passe des logos non utilisés aux logos utilisés, avec ses cinq versions web. Nouveau contrôle : poids de l'accueil à +20 Ko au plus par rapport à la v0.22. |
| `tests/browser/correctifs-accueil.mjs` | Les titres des quatre nouvelles cartes rejoignent l'exception « textes de 11 px sur mobile » des huit titres existants. |
| `tests/browser/animations-site.mjs` | Entrée en cascade des cartes de « Nos services » : 12 cartes au lieu de 8. |
| `tests/Feature/FinitionContenuTest.php` | Nouveau test. Les quatre services ont leur fiche dans `services.json`, dans la catégorie prévue (Puce NFC et PayPal : Paiement ; Virement bancaire : Transfert ; Crypto : Crypto), avec un texte sans chiffre ni mot interdit. `bitcoin.svg` et les versions web de PayPal existent. Aucune mention « Bientôt », « Prochainement » ou « coming soon » dans `resources/js`, `lang/fr`, `app`, `config` ni `routes`, sauf `hero-animation.ts`. |

`contenu-conserve.mjs` et `style-sections.mjs` n'ont pas eu besoin de changer :
- aucune mention « Bientôt » n'a été retirée, donc aucune suppression à lister ;
- les ajouts de contenu sont permis ;
- la nouvelle catégorie Crypto respecte l'alternance des fonds de la page Services.

### Build

- La Node locale (22.11) ne permet pas `npm ci`. Le build est fait sous Docker
  (image `node:22-bookworm-slim`, Node 22.23) : copie des sources, vrai `npm ci`,
  puis `npm run build`.
- Build témoin : archive du commit, même procédure. Il est identique à l'octet près
  au build commité.

## À CONFIRMER PAR PATRICK

- **(a) Disponibilité des quatre services.** Virement bancaire, Puce NFC, Crypto et
  PayPal sont présentés comme disponibles, sans mention « Bientôt », sur l'accueil,
  Services et Transactions. Leur disponibilité réelle dans l'application n'est pas
  confirmée.
  - **Crypto, mise en garde.** Sans la mention « Bientôt », le site présente la
    crypto comme un service actif. Une vérification juridique auprès de la BCC
    (Banque centrale du Congo) est nécessaire avant l'ouverture au public.
  - **PayPal.** La disponibilité de PayPal pour les utilisateurs de KinPay Cash est
    à confirmer.
- **(b) « Crypto · Bientôt » dans le hero.** C'est la seule mention « Bientôt » du
  site.
  - Elle est restée dans l'animation du hero et dans sa légende pour lecteurs
    d'écran, parce que le hero est intouchable.
  - Le site dit donc à la fois « Bientôt » (hero) et « disponible » (cartes et
    fiches) pour la crypto.
  - À trancher, avec la vérification BCC : retrait de la mention du hero (réglage
    `crypto.mention` de `hero-animation.ts`, et tests à mettre à jour), ou maintien.
- **(c) Droits des logos.**
  - Logo PayPal : droits d'utilisation à vérifier.
  - Symbole Bitcoin (`bitcoin.svg`) : à vérifier aussi.
  - Les autres logos (Visa, Western Union, Ria, Alibaba, Mastercard) l'étaient déjà
    dans les rapports précédents.
  - Le logo PayPal fourni n'occupe qu'une partie de son image, entourée d'un large
    fond gris. Comme il n'est pas recadré, il paraît petit dans les pastilles de
    l'accueil : un fichier serré sur la marque serait plus lisible.
- **(d) Textes des fiches à valider.**
  - Les descriptions des quatre services (accueil, Services, Transactions).
  - Les avantages de Transactions (« Depuis l'application KinPay Cash », « Visible
    dans votre historique »).
  - Le texte de la catégorie Crypto (« Le service Crypto, dans l'application KinPay
    Cash. »).
- **(e) Pictogrammes.** Virement bancaire et Puce NFC portent des pictogrammes de la
  bibliothèque d'icônes du site, aucune image n'ayant été fournie. Si Patrick en a
  d'autres (sur son site à 12 cartes), il faut les déposer dans le dépôt.
- **(f) Mobile compact.**
  - Sous 768 px, les pastilles de « Nos services » passent de 40 à 28 px pour que les
    12 cartes tiennent dans la hauteur des 8 d'avant, sans repousser « Chiffres
    clés ».
  - Les logos y sont plus petits : Visa, Western Union et PayPal se lisent moins
    bien.
  - Autre choix possible : garder 40 px, au prix d'une rangée de plus (+103 px), ce
    qui repousse « Chiffres clés » sous le bas de l'écran.
  - La capture de Patrick n'a pas été trouvée : pas de comparaison possible avec sa
    hauteur.
- **(g) Couverture.** Rappel : son contenu (pays, opérateurs, frais, moyens de
  paiement) vient de saspay.me et doit être remplacé ou retiré avant l'ouverture au
  public.
