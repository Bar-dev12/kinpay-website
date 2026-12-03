# Animations de l'accueil : rapport (branche `animations`)

Base : branche `mobile-complet` (commit 3fde819, tag proposé v0.3-mobile-complet, non créé). Rien n'a été poussé ni déployé. L'authentification HTTP basique n'est pas touchée.

## 1. Ce qui a été ajouté

**Vitrine animée (hero).** Elle remplace l'image fixe du téléphone, au même emplacement :

- sur ordinateur, même taille qu'avant : 450 × 450 px, la hauteur du hero ne change pas ;
- sur mobile, la boîte prend toute la largeur au format 4:5 (448 px de haut à 390 px au lieu des 288 px de l'image fixe) pour que titres, cartes et légendes restent lisibles.

La boucle dure 20 s et suit le script, dans l'ordre : ouverture, Mobile money, Banques et paiements en ligne, respiration, Transferts internationaux, Crypto-monnaies, respiration, récapitulation. Elle utilise le logo du site et l'image de téléphone déjà présente (`public/images/hero/phone-hero-2.png`). Aucune bibliothèque n'est ajoutée : CSS, Web Animations API et `requestAnimationFrame`.

**Section « Application Marchand sur POS ».** Titre et liste en HTML à gauche (au-dessus sur mobile), vidéo à droite (en dessous sur mobile, pleine largeur avec marges).

## 2. Emplacement de la section POS

Elle est placée juste après « Nos services » et avant « Chiffres clés », comme proposé :

- « Nos services » présente les paiements ; le terminal marchand prolonge directement cette offre (paiement NFC, Mobile Money, carte) ;
- elle reste haut dans la page (environ 850 px sur ordinateur), alors qu'après « Pourquoi L-KinPay » elle serait vers 2 500 px sur ordinateur et 3 500 px sur mobile ;
- l'enchaînement reste logique : promesse (hero), offre (services, POS), preuves (chiffres clés), méthode (comment ça marche).

## 3. Décisions prises

- **Textes de la vidéo POS en double.** La vidéo est gardée entière, sans recadrage, et la liste HTML reste visible. Les textes dessinés de la vidéo chevauchent l'appareil (liste à gauche, caractéristiques en bas à droite) : un recadrage couperait le clavier du terminal sans retirer tous les textes. Masquer la liste HTML la rendrait non copiable et supprimerait l'entrée en cascade demandée. Sur grand écran, la vidéo se lit comme l'illustration d'une fiche produit.
- **Début de la vidéo POS.** Les 0,4 premières secondes (fondu depuis le blanc) sont retirées. La vidéo se termine sur l'image complète : sans cette coupe, chaque boucle provoquerait un flash blanc. L'image d'affiche est la première image de la vidéo ainsi coupée : le terminal seul.
- **Boutons de pause.** Un bouton « Mettre en pause l'animation » (vitrine) et un bouton « Mettre la vidéo en pause » (POS), de 44 px, sont ajoutés. Toute animation automatique de plus de 5 s doit pouvoir être arrêtée (critère WCAG 2.2.2). Ils sont absents en mode « réduire les animations », où rien ne bouge.
- **Fin de boucle de la vitrine.** La récapitulation s'efface pendant ses 550 dernières millisecondes. Le téléphone réapparaît ensuite en fondu à l'ouverture, sans coupure brutale.
- **Logos.** La liste des fichiers présents dans `public/images/partenaires/` est fournie par le serveur (`routes/web.php`). Un logo absent n'est donc jamais demandé : ni requête en erreur, ni image cassée. Patrick peut déposer un logo sans refaire le build.
- **Western Union et Ria.** Leurs logos sont repris tels quels des fichiers déjà utilisés par le site (`public/images/services/western-union.png` et `ria-logo.png`), métadonnées retirées. Aucun logo n'a été dessiné ni extrait des vidéos.
- **Analyse CSS.** Tailwind analyse aussi `storage/framework/views/`. Avant le build final, seule la vue `app.blade.php` compilée y a été laissée (même méthode que v0.3).
- **Vidéos sources.** Les deux vidéos de `docs/sources/animations/` ne sont pas commitées : 3,9 Mo, et des noms de fichiers d'origine (« WhatsApp Video … »). Elles restent en local.

## 4. Fichiers

Créés :

- `resources/js/config/vitrine-animee.ts` : scènes, titres, légendes, services, logos, durées, drapeaux `enabled` de la vitrine ;
- `resources/js/config/pos-marchand.ts` : textes, drapeaux `enabled` et fichiers vidéo de la section POS ;
- `resources/js/Components/home/VitrineAnimee.tsx` et `resources/js/Components/home/PosMarchandSection.tsx` ;
- `public/videos/pos-marchand.webm` (VP9, 0,98 Mo), `public/videos/pos-marchand.mp4` (H.264, index en tête, 0,82 Mo), `public/videos/pos-marchand-affiche.webp` (19 Ko) ;
- `public/images/partenaires/western-union.png` (27 Ko) et `public/images/partenaires/ria.png` (53 Ko) ;
- `tests/browser/animations.mjs` ;
- `docs/animations/` : captures et ce rapport.

Modifiés :

- `resources/js/Pages/Home.tsx` : vitrine à la place des deux images du téléphone, section POS insérée ;
- `routes/web.php` : liste des logos disponibles transmise à l'accueil ;
- `tests/browser/accueil-responsive.mjs` : largeur 1024 px ajoutée, défilement plus réaliste, les zones animées décoratives sont comparées par leur équivalent textuel, abandon normal d'une vidéo en `preload="metadata"` ignoré ;
- `public/build/` : reconstruit et commité, comme pour les livraisons précédentes.

## 5. Logos manquants

À déposer dans `public/images/partenaires/`, en `.svg` (de préférence) ou `.png`. Tant qu'un fichier manque, une carte neutre affiche le nom du service en texte simple.

| Service | Fichier attendu |
|---|---|
| M-Pesa | `mpesa.svg` |
| Airtel Money | `airtel-money.svg` |
| Orange Money | `orange-money.svg` |
| Afrimoney | `afrimoney.svg` |
| MTN MoMo | `mtn-momo.svg` |
| Equity BCDC | `equity-bcdc.svg` |
| PayPal | `paypal.svg` |
| Rawbank | `rawbank.svg` |
| MoneyGram | `moneygram.svg` |
| Tether (USDT) | `tether.svg` |
| Ethereum | `ethereum.svg` |
| Bitcoin | `bitcoin.svg` |
| Solana | `solana.svg` |
| USDC | `usdc.svg` |
| BNB | `bnb.svg` |

Les logos de marques tierces ne doivent être utilisés qu'avec l'accord de leurs titulaires ou selon leurs chartes publiques.

## 6. Affirmations commerciales à confirmer avant l'ouverture publique

Vitrine : chaque service se désactive par son drapeau `enabled` dans `resources/js/config/vitrine-animee.ts` (tableau `partenaires`), et chaque catégorie par le drapeau de sa scène (tableau `scenes`).

- Mobile money : M-Pesa, Airtel Money, Orange Money, Afrimoney, MTN MoMo.
- Banques et paiements en ligne : Equity BCDC, PayPal, Rawbank (« Reliez votre banque à votre application »).
- Transferts internationaux : Western Union, Ria, MoneyGram.
- Crypto-monnaies : Tether (USDT), Ethereum, Bitcoin, Solana, et dans la récapitulation USDC et BNB (« Monnaie classique et crypto au même endroit »).

POS : chaque ligne se désactive par son drapeau `enabled` dans `resources/js/config/pos-marchand.ts`, et la section entière par `POS_MARCHAND.enabled`. Attention : la vidéo montre aussi ces textes et devra être refaite si une ligne est retirée.

- Paiement par puce NFC, Paiement Mobile Money, Paiement Carte bancaire, Historique des transactions, Retrait des fonds.
- Caractéristiques matérielles : vitesse d'impression 80 mm/s, rouleau papier 40 mm, découpe papier bidirectionnelle.
- La vidéo montre aussi un solde « 1 250,00 USD » et un marchand « Boutique ARVEND » : données d'exemple à valider.

## 7. Autres écarts à corriger par Patrick

- **Devise FCFA.** `public/images/hero/phone-hero-2.png` (l'image utilisée par la vitrine) affiche « -25 000 FCFA » et « +10 000 FCFA ». C'est une image raster : elle doit être remplacée par une version en CDF, sous le même nom pour que rien d'autre ne change. Les mêmes montants figurent dans `public/images/hero/phone-mockup.png` et `public/images/hero/phone-hero.PNG`, qui ne sont plus affichées sur l'accueil.
- **Logo.** Les vidéos montrent un logo « KINPAY CASH » (lettrage jaune), alors que le site utilise le logo blanc « L-KinPay » (`public/images/brand/logo-lkinpay-blanc.png`). La vitrine utilise celui du site. La vidéo POS garde le logo « KINPAY CASH » dessiné dans l'image.

## 8. Rendu existant inchangé

Les comparaisons sont faites par captures pixel par pixel, en confrontant la branche `mobile-complet` à cette branche.

- **Ordinateur et tablette (768, 1024, 1280 et 1440 px) :** en-tête, partie gauche du hero, « Nos services » et pied de page sont identiques. Le hero garde exactement sa hauteur.
- **Bas de page :** la section POS décale ce qui suit. En insérant dans la page « avant » un bloc vide de même hauteur, tout le bas de page (Chiffres clés, Pourquoi L-KinPay, bandeau, pied de page) est **identique octet pour octet** à toutes les largeurs testées (360 à 1440 px). Les seules différences relevées sans ce bloc (moins de 300 octets) sont du lissage d'ombres et d'arrondis, dû à la position verticale.
- **Mobile :** le hero est plus haut (voir § 1). Son image de fond, en `background-size: cover`, est donc mise à l'échelle différemment derrière le texte, qui reste inchangé.
- **Pages Services, Transactions et Aide :** identiques à 390, 1280 et 1440 px.

## 9. Poids et performance

**Poids ajouté au dépôt :** environ 1,9 Mo.

| Élément | Poids |
|---|---|
| Vidéos (les deux formats) | 1,80 Mo |
| Affiche | 0,02 Mo |
| Logos | 0,08 Mo |
| Code JavaScript de l'accueil | +16 Ko (+5 Ko compressé) |
| CSS | +3 Ko (+0,5 Ko compressé) |

Captures de documentation : 0,5 Mo.

**Poids téléchargé** (Chromium, 5 passages, médiane) :

| | Au chargement | Après défilement de toute la page |
|---|---|---|
| Avant | 5,54 Mo | 5,54 Mo |
| Après | 3,81 Mo | 4,74 Mo |

Au chargement, la page est **plus légère de 1,7 Mo** : la grande image téléphone + portefeuille (1,9 Mo) n'est plus téléchargée en plus de l'image mobile. La vidéo POS (un seul format téléchargé, 0,98 Mo) n'est lue qu'une fois la section à l'écran.

**Mobile simulé** (4G lente 1,6 Mbit/s, 150 ms de latence, processeur ralenti ×4, 5 passages, médiane) :

| | Événement load | LCP | Blocage | CLS |
|---|---|---|---|---|
| Avant | 2 166 ms | 2 640 ms | 21 ms | 0 |
| Après | 2 180 ms | 2 776 ms | 0 ms | 0 |

Le LCP mobile augmente d'environ 140 ms (+5 %) : l'image du téléphone apparaît en fondu au lieu d'être affichée immédiatement. Lighthouse n'a pas pu être installé (registre npm injoignable) : ces mesures sont prises avec Playwright et le protocole Chrome, avec le même outil avant et après.

## 10. Tests

`tests/browser/animations.mjs` (nouveau), sur serveur sensible à la casse comme en production :

- 360, 390, 414, 768, 1024 et 1440 px : aucune erreur console, aucune requête en erreur, aucun défilement horizontal, vitrine et section POS visibles, liste POS affichée, vidéo lue quand la section est visible, aucune image cassée ;
- boucle de **20 000 ms** mesurée sur l'horloge simulée de Playwright, scènes dans l'ordre : ouverture 0 s, Mobile money 2 s, Banques 8 s, respiration 10 s, Transferts 12 s, Crypto 14 s, respiration 16 s, récapitulation 18 s, reprise à 20 s ;
- pause hors écran (temps figé pendant 3 s), reprise au retour, pause quand l'onglet est masqué, bouton de pause opérationnel ;
- `prefers-reduced-motion` : récapitulation fixe, vidéo non lue, affiche affichée ;
- drapeaux `enabled` : scène « Banques » désactivée, boucle de 18 000 ms ; PayPal désactivé, retiré des cartes et de la description ;
- logos absents : 32 cartes neutres avec le nom, aucune image ; logo présent : texte alternatif égal au nom du service ;
- description textuelle par catégorie présente, zone animée en `aria-hidden` ;
- vidéo muette, 0 octet audio décodé, en pause hors écran.

Autres tests :

- `tests/browser/accueil-responsive.mjs` : OK de 360 à 1440 px (8/8 sections, 0 erreur) ;
- `php artisan test` (PHP 8.4, Docker) : 2 tests réussis ;
- `tsc --noEmit` : 0 erreur.

Commandes : `npm run test:accueil` et `node tests/browser/animations.mjs`, avec `BASE_URL`, `PLAYWRIGHT_DIR` et `CHROMIUM_PATH` (voir l'en-tête de chaque fichier).

**Captures dans ce dossier :**

- `vitrine-<largeur>-<seconde>s.jpg` : instants 0, 4, 9, 13, 15 et 19 s, à 390 et 1440 px ;
- `pos-marchand-<largeur>.jpg` : section POS à 390 et 1440 px.

## 11. Métadonnées et provenance

- Vidéos réencodées avec `-map_metadata -1 -fflags +bitexact -flags:v +bitexact`, sans piste audio. Dans le MP4, les informations d'encodeur du flux H.264 et le nom du compresseur ont aussi été retirés. Dans le WebM ne reste que le champ obligatoire du format indiquant l'outil d'assemblage générique (« Lavf »).
- Affiche WebP sans métadonnées. Logos PNG et captures JPEG nettoyés avec `exiftool -all=`.
- Contrôle final : aucune donnée EXIF, XMP ni information de provenance de contenu dans les fichiers ajoutés.

La recherche automatique de mentions d'outils de création et de provenance ne trouve rien dans le code, la configuration, les tests ni ce rapport. Dans les fichiers déjà présents (non modifiés), elle relève :

- `.agent.md` (ligne 27) : un intitulé en anglais ;
- `resources/js/Pages/Transactions.tsx` (ligne 68) : un nom d'abonnement cité parmi les usages de la carte Visa, repris dans le build de la page Transactions ;
- `docs/rapport-mobile/RAPPORT.md` (ligne 41) : un participe passé du verbe « régénérer » ;
- les messages des commits f40b9c1 (`v0.2-liens-cps`, déjà publié) et 3fde819 (`mobile-complet`, non publié) se terminent par des lignes d'attribution. Celui de 3fde819 contient aussi un participe passé du verbe « régénérer ». Le commit de cette livraison n'en contient aucune. Le message de 3fde819 n'est pas modifié : il pourrait encore être réécrit avant la première publication de `mobile-complet`, puisqu'il n'a pas été poussé ; celui de f40b9c1 est déjà publié et n'est pas modifiable ;
- le code de bibliothèque compilé (`public/build/assets/app-*.js`) contient des noms de fonctions qui correspondent par hasard à un motif recherché (une option de conservation d'état de la bibliothèque Inertia).

## 12. Publication (à lancer par Patrick)

Tag proposé : `v0.4-animations` (il n'existe pas encore).

Cette branche contient le commit de `mobile-complet`. Si `v0.3-mobile-complet` n'a pas encore été publié, les commandes de v0.3 restent valables et peuvent être lancées avant celles-ci.

```
git tag -a v0.4-animations animations -m "Animations de l'accueil"
git push origin animations
git push origin v0.4-animations
```

Branche `deploy` : elle n'existe pas sur `origin`. Si elle vit dans le dépôt du serveur, la mettre à jour en avance rapide, sans fusion ni réécriture :

```
git fetch origin --tags
git checkout deploy
git merge --ff-only v0.4-animations
```

Si l'avance rapide est refusée, examiner d'abord les commits propres à `deploy`. Pour la créer sur `origin` : `git push origin v0.4-animations^{commit}:refs/heads/deploy`.

Le build est commité, il n'y a donc rien à compiler sur le serveur. Après le déploiement, vérifier que le serveur sert les fichiers `.webm` avec le type `video/webm` et accepte les requêtes partielles (Apache le fait par défaut).
