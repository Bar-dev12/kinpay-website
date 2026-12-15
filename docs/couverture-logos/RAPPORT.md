# Couverture : logos des moyens de paiement et note sur les frais en CDF

Branche `couverture-logos`, créée depuis `v0.21-couverture-slides` (e4bc9db).

## Ce qui change

1. **Seconde ligne de moyens de paiement, en logos.** Chaque carte de pays garde
   son en-tête (drapeau, nom, « Dès x % ») et sa ligne d'étiquettes de Mobile Money.
   Une seconde ligne apparaît dessous. Elle regroupe les moyens de paiement par
   famille, dans cet ordre : cartes, crypto-monnaies, banques, PayPal. Un fin trait
   vertical sépare deux groupes. Le groupe des cartes commence par l'étiquette
   « Carte bancaire · 5% », déjà présente sur chaque carte et seulement déplacée.
   Les logos des moyens des données suivent cette étiquette.
2. **Note sur les frais.** Elle devient exactement : « Frais appliqués sur chaque
   transaction comprise entre 200 et 9 999 999 CDF. Les frais indiqués
   correspondent au moyen de paiement le moins cher disponible dans chaque pays. »
   « FCFA » n'apparaissait qu'à cet endroit de la section. Plus aucune mention de
   FCFA ou de CFA ne reste dans `lang/fr/accueil.php`, ni dans le rendu de la
   section. La note reste à sa place, sous la pagination, en 13 px.

### Ce que les données permettent d'afficher : à lire en premier

La maquette montre dans chaque carte Visa, Mastercard, Bitcoin, Ethereum, USDT,
BNB, PayPal, et Rawbank et Equity pour la RD Congo. Les données actuelles de la
section (`lang/fr/accueil.php`) ne contiennent pas ces moyens, à une exception
près :

| Moyen de la maquette | Dans les données de la section ? |
| --- | --- |
| Visa, Mastercard | oui, seulement pour « + international » |
| Bitcoin, Ethereum, USDT, BNB | non, dans aucun pays |
| Rawbank, Equity BCDC | non |
| PayPal | non |
| « Carte bancaire · 5% » | oui, sur toutes les cartes (étiquette générique, sans réseau nommé) |

La consigne étant de n'ajouter aucun moyen de paiement absent des données, la
seconde ligne montre donc :

- pour **« + international »** : « Carte bancaire · 5% », puis les logos Visa et
  Mastercard. « Virement SWIFT » reste une étiquette de texte sur la première ligne :
  ce n'est ni une carte, ni une banque, ni une crypto-monnaie, et aucun logo n'existe ;
- pour **les 21 autres pays**, RD Congo comprise : le groupe des cartes, avec la
  seule étiquette « Carte bancaire · 5% ». Aucun autre groupe ne s'affiche, et donc
  aucun séparateur.

Visa et Mastercard ne sont pas ajoutés aux autres pays. « Carte bancaire » est
générique, et les données nomment Visa et Mastercard comme des moyens à part
(carte « + international »). Les afficher partout reviendrait à déclarer ces réseaux
acceptés dans chaque pays. Voir « À CONFIRMER PAR PATRICK », point (e).

La mise en page est prête pour le reste. Un moyen ajouté aux données d'un pays et
inscrit dans la table `EN_LOGO` du composant
(`resources/js/Components/home/SectionCouverture.tsx`, avec son groupe et son logo)
passe de lui-même dans le bon groupe de la seconde ligne. Les groupes absents
restent masqués, et les séparateurs se placent seuls. Les libellés des quatre
groupes pour les lecteurs d'écran sont déjà dans `lang/fr/accueil.php`
(`couverture.groupes`).

## Inventaire des logos

### Utilisés dans la section

| Fichier d'origine | Versions web | Fond | Pays où il apparaît |
| --- | --- | --- | --- |
| `public/images/logos/visa.jpg` (1024 × 389) | `web/visa-{64,96,128,192,320}.webp`, déjà présentes | noir | + international |
| `public/images/logos/mastercard.jpg` (1280 × 768) | `web/mastercard-{64,96,128,192,320}.webp`, **préparées pour cette mission** | noir | + international |

Préparation des versions Mastercard :
- WebP avec perte, qualité 85, aux mêmes cinq largeurs que les autres logos ;
- sans métadonnées (vérifié à l'exiftool) ;
- de 1,4 à 9,0 Ko chacune, 21,4 Ko pour les cinq ;
- ni recadrage, ni recoloration, ni détourage ;
- original intact (empreinte vérifiée par `logos.mjs`).

### Présents dans les dossiers, non utilisés ici

Aucun des moyens ci-dessous ne figure dans les données de la section.

| Fichier | Moyen |
| --- | --- |
| `public/images/logos/paypal.jpg` | PayPal |
| `public/images/logos/rawbank.jpg` | Rawbank |
| `public/images/logos/Equity.jpg` | Equity BCDC |
| `public/images/paiements/bitcoin.svg` | Bitcoin |
| `public/images/paiements/ethereum.svg` | Ethereum |
| `public/images/paiements/tether-usdt.svg` | USDT |

Les versions web de PayPal, Rawbank et Equity seront à préparer, de la même façon
que pour Mastercard, s'ils entrent dans les données. Les SVG des crypto-monnaies
sont utilisables tels quels.

### Manquants

- **BNB** : aucun logo dans `public/images/logos` ni dans `public/images/paiements`.
  Il n'est ni dessiné ni inventé. BNB n'étant pas dans les données, rien ne
  s'affiche à sa place aujourd'hui. S'il y entre sans logo, il restera une
  étiquette de texte.

## Traitement visuel

- **Hauteur.** Les logos font 24 px de haut, et 28 px à partir de 1024 px de large.
  Ils sont centrés verticalement sur leur tuile, à leurs proportions
  (`object-contain`, largeur automatique).
- **Tuiles.** Visa et Mastercard ont un fond noir dans leur fichier. Comme sur les
  autres pages du site (fonction `fondLogo`), ils sont posés sur une petite tuile
  noire à coins arrondis, qui se confond avec leur fond. Un logo à fond blanc
  aurait une tuile blanche à fin liseré. Une tuile blanche autour d'un logo à fond
  noir aurait laissé un rectangle noir dans un cadre blanc : ce choix suit donc la
  règle déjà en place sur les autres pages.
- **Survol.** Les logos ne changent pas au survol.
- **Style.** Rayons, bordures, ombres et flottement des cartes sont inchangés.

## Accessibilité

- Chaque logo a pour texte alternatif le nom du moyen (« Visa », « Mastercard ») :
  ce nom n'est écrit nulle part à côté.
- Chaque groupe est un conteneur `role="group"` libellé (« Cartes bancaires »,
  et pour la suite « Crypto-monnaies », « Banques », « PayPal »). Les séparateurs
  sont masqués aux lecteurs d'écran.
- Les étiquettes restent en 13 px et passent le contraste AA (contrôlé à 390 et à
  1280 px).

## Performance

- **Chargement.** Les logos ont leurs dimensions déclarées (`width` et `height`)
  et `decoding="async"`. Ils sont chargés pour la slide affichée et pour la
  suivante. Ceux des autres slides restent en `loading="lazy"`. Une slide arrive
  ainsi complète, sans demander tout d'avance.
- **Hauteur.** Toutes les slides ont la même hauteur, celle de la plus haute. La
  hauteur de la piste ne varie pas d'une seule image pendant un cycle complet :
  mesuré à 360 px avec le processeur ralenti ×4, puis à 1440 px. CLS nul.
- **Fluidité.** 60 images/s pendant un cycle complet, à 360 px, processeur
  ralenti ×4, sans aucune image au-delà de 34 ms.

### Poids de l'accueil (page parcourue en entier, octets transférés)

| Largeur | v0.21 (avant) | Après | Écart |
| --- | --- | --- | --- |
| 1440 px (densité 1) | 808 101 o | 807 767 o | −0,3 Ko |
| 390 px (densité 2) | 822 461 o | 822 127 o | −0,3 Ko |

Pendant cette mesure, les logos de la slide 4 ne sont pas demandés : ils
n'arrivent qu'à l'approche de cette slide. Ils ajoutent alors au plus 2,3 Ko en
densité 1 (Visa 96 px et Mastercard 64 px), et 3,6 Ko en densité 2 (Visa 128 px et
Mastercard 96 px). On reste loin de la limite de +40 Ko.

## Captures

Section entière, note sur les frais comprise. Slide 1 avec la RD Congo ; slide 4
avec « + international », seule carte qui porte des logos.

| | 390 px | 1280 px |
| --- | --- | --- |
| RD Congo | ![RD Congo à 390 px](rdc-390.png) | ![RD Congo à 1280 px](rdc-1280.png) |
| + international | ![International à 390 px](international-390.png) | ![International à 1280 px](international-1280.png) |

## Tests

Site servi sous Linux (`php:8.4-cli`).

**Alimentation** : l'ordinateur était **sur batterie**, et non sur secteur, pendant
toute la suite. Les mesures de fluidité ont tout de même atteint 60 images/s. Une
première exécution de `couverture.mjs` a été interrompue par une mise en veille du
réseau (`ERR_NETWORK_IO_SUSPENDED`). La suite a ensuite tourné avec la mise en veille
empêchée (`caffeinate`).

| Contrôle | Résultat |
| --- | --- |
| `php artisan test` | 15 tests réussis (4 135 assertions) |
| `hero-identique.mjs` | 12/12, hero identique au pixel près |
| `style-sections.mjs` | 290/290 |
| `couverture.mjs` | 112/112 |
| `couverture-defilement.mjs` | 43/43 |
| `pages.mjs` | 188/188 |
| `contenu-conserve.mjs` | 16/16 |
| `correctifs-accueil.mjs` | 42/42 |
| `finitions-pro.mjs` | 191/191 |
| `hero-sans-boutons.mjs` | 13/13 |
| `chiffres-visibles.mjs` | 32/32 |
| `pied-de-page.mjs` | 181/181 |
| `logos.mjs` | 76/76 |
| `scene-pos.mjs` | 106/106 |
| `hero-animation.mjs` | 41/41 |
| `animations-site.mjs` | 259/259 |

- **Débordement.** Aucun débordement horizontal à 360, 390, 412, 768, 1280 et
  1440 px, slide par slide. Chaque carte, RD Congo comprise, tient dans sa slide à
  chaque largeur.
- **Console.** Aucune erreur, aucune image cassée ni en erreur.

### Tests modifiés

| Test | Changement |
| --- | --- |
| `tests/browser/couverture.mjs` | Trois parties nouvelles. **5. Logos** : à 360, 390, 412, 768, 1280 et 1440 px, slide par slide, les 22 pays sont relevés. Pour chacun, les logos attendus, d'après `lang/fr/accueil.php`, sont présents dans l'ordre. Ils sont chargés (`naturalWidth > 0`), visibles dans leur tuile, leur carte et la slide, à leurs proportions, à la bonne hauteur (24 ou 28 px), centrés, avec dimensions, décodage asynchrone et le nom du moyen en alt. Les autres moyens restent en étiquettes. Les groupes sont libellés, avec un séparateur masqué entre deux groupes, et chaque carte tient dans la slide. Les logos des slides lointaines sont différés ; aucune image n'est en erreur et la console reste vide. **6. Hauteur** : toutes les slides ont la même hauteur, et celle de la piste et de la section ne bouge pas pendant un cycle complet (360 px ×4, avec la fluidité ; 1440 px). CLS nul. **7. Note** : texte exact, visible, en 13 px au moins aux six largeurs. Ni « FCFA » ni « CFA » dans le rendu de la section (texte, alt, libellés) ni dans `lang/fr/accueil.php`. |
| `tests/browser/logos.mjs` | `mastercard.jpg` passe des logos non utilisés aux logos utilisés, avec ses cinq versions web. Un logo d'une slide masquée (inerte) de la Couverture ne compte pas comme affiché. Sur l'accueil, la slide qui porte des logos est affichée par sa pagination avant le relevé. Le comptage des logos de l'orbite du hero ne retient que les quatre logos de l'orbite : Visa peut aussi être demandé en 128 px par la Couverture. Nouveau contrôle : poids de l'accueil à +40 Ko au plus par rapport à la v0.21. Les bornes de proportion admettent 1 px d'écart au lieu de 0,5 px. Avec un `srcset` en largeurs, Chrome tronque au pixel les dimensions naturelles rapportées à la taille d'affichage : Visa 96 × 36 affiché sur 74 px donne 74 × 27, soit 2,741 au lieu de 2,632, sans aucune déformation à l'écran. |
| `tests/Feature/FinitionContenuTest.php` | Texte exact de la note en CDF ; « CFA » absent des textes de la section et de `lang/fr/accueil.php` ; libellés des quatre groupes ; moyens de « + international » inchangés (Visa, Mastercard, Virement SWIFT). |

`contenu-conserve.mjs` n'a pas eu besoin de changer : son relevé de référence ne
contient ni la section Couverture, ni la note, ni « Visa », ni « Mastercard » dans
cette section. Les 16 contrôles passent.

### Build

- La Node locale (22.11) ne permet pas `npm ci`. Le build est fait comme aux
  missions précédentes, sous Docker (image `node:22-bookworm-slim`, Node 22.23) :
  copie des sources, vrai `npm ci`, puis `npm run build`.
- Build témoin : archive du commit, même procédure. Il est identique à l'octet près
  au build commité (`diff -r` sans écart).

## À CONFIRMER PAR PATRICK

- **(a) Droits d'utilisation des logos de tiers.** Visa et Mastercard sont affichés
  dans cette section. Visa l'était déjà ailleurs sur le site. PayPal, Rawbank,
  Equity BCDC et les crypto-monnaies (Bitcoin, Ethereum, USDT) sont fournis mais pas
  affichés ici. Chaque marque a ses règles d'usage : à vérifier avant l'ouverture au
  public, en particulier pour Visa et Mastercard, qui encadrent l'usage de leurs
  logos par les marchands et les prestataires. Le logo Mastercard fourni est une
  ancienne version, avec le mot « MasterCard » sur les cercles.
- **(b) Logos manquants à fournir.** BNB : logo à fournir. Pour PayPal, Rawbank et
  Equity BCDC, les fichiers existent, mais leurs versions web ne seront préparées
  que si ces moyens entrent dans les données.
- **(c) Frais et fourchette.**
  - Ce qui est en cause : les « Dès x % », « Carte bancaire · 5% » et la fourchette
    de 200 à 9 999 999 CDF.
  - Patrick les a déclarés, mais le tableau des pourcentages vient de saspay.me. Il
    n'est pas confirmé comme le tarif de KinPay Cash.
  - La fourchette, autrefois en FCFA, est passée en CDF à l'identique (mêmes
    nombres). 200 CDF et 200 FCFA ne représentent pas la même somme : les bornes
    sont aussi à confirmer en CDF.
- **(d) Contenu de la Couverture.** Pays, opérateurs, frais et moyens de paiement
  viennent de saspay.me. Ils doivent être remplacés ou retirés avant l'ouverture au
  public.
- **(e) Moyens de la maquette absents des données.** Pour que les cartes
  ressemblent à la maquette, il faut que Patrick confirme, pays par pays, les moyens
  réellement acceptés : Visa et Mastercard, crypto-monnaies (Bitcoin, Ethereum,
  USDT, BNB), banques (Rawbank et Equity BCDC pour la RD Congo), PayPal. Une fois
  confirmés, il suffit de :
  - les ajouter aux moyens de chaque pays dans `lang/fr/accueil.php` ;
  - inscrire chaque nom dans la table `EN_LOGO` du composant ;
  - préparer les versions web de PayPal, Rawbank et Equity.
