# Style des sections

Branche `style-sections`, créée depuis `v0.18-couverture`.

## Ce qui change

1. **« Moyens de paiement pris en charge » retiré de l'accueil.** Le composant, ses
   textes (`lang/fr/accueil.php`, clé `moyens`) et ses données sont supprimés. Aucune
   ancre, aucun lien de menu et aucune entrée du sitemap ne visait la section : le
   test `style-sections.mjs` vérifie qu'aucun lien du site ne mène à une ancre
   absente. Les fichiers des logos sont conservés, car le hero et les autres pages les
   utilisent.
2. **Couverture : la RD Congo ouvre la page 1.** Elle passe en tête de la liste ; les
   21 autres pays suivent dans leur ordre d'origine. Les 22 pays restent accessibles,
   sans doublon. Aucun autre texte ne change.
3. **Langage visuel de la Couverture appliqué à toutes les sections** de l'accueil,
   de Services, de Transactions, de l'Aide et d'À propos. Le hero n'est pas modifié.
4. **Défilement automatique des pages de la Couverture**, avec un bouton
   Pause/Lecture.
5. **Badges App Store et Google Play dans le hero**, à la place des
   boutons. Ils sont tirés des deux images fournies par Patrick.

## Règles de style

Toutes les règles sont définies une seule fois, dans
`resources/js/Components/Blocs.tsx`. Les pages les importent au lieu de recopier des
classes.

| Règle | Valeur | Élément partagé |
| --- | --- | --- |
| Conteneur | `max-w-6xl`, marges latérales de 16 px, et de 24 px dès 768 px | `CONTENEUR` |
| Rythme vertical | 40 px en haut et en bas, puis 64 px dès 768 px | `RYTHME` |
| Fonds | les sections alternent entre blanc et brume (`#F7F9FC`) ; deux sections voisines n'ont jamais le même fond | `FONDS`, `bande(fond)` |
| En-tête de section | centré, 672 px au plus. Badge (facultatif), titre 24 px puis 36 px (gras, `#071A4D`), texte 14 px puis 18 px (`#667085`). Un mot du titre peut passer en bleu `#0646D8` | `TeteSection`, `Section` |
| Badge | pilule blanche, bordure `#071A4D` à 10 %, 13 px semi-gras, bleu `#0646D8` | `BADGE` |
| Carte | blanche, coins de 16 px, bordure `#EEF2F6`, ombre légère. Au survol, elle se soulève de 6 px et prend une bordure et une ombre bleues | `CARTE_CADRE`, `CARTE` (avec 20 px de marge intérieure) |
| Étiquette | pilule `#EEF4FF`, 13 px, `#0538AD` | `PUCE` |
| Bouton rond | 44 × 44 px | `BOUTON_ROND` |
| Grilles | écart de 16 px entre les cartes | classe `gap-4` |
| Mouvement réduit | aucune carte ne se soulève, aucun drapeau ne grossit, pas de défilement automatique | `resources/css/motion.css` |

Seules les couleurs déjà en place sont utilisées : les bleus de `BLEUS`, `#0646D8`
et `#EAB308`.

**Une exception, sous 768 px seulement.** « Nos services » et « Chiffres clés »
gardent leur forme compacte : en-tête serré et tuiles denses. C'est ce qui permet aux
chiffres clés d'être visibles dès l'ouverture sur mobile, ce que vérifie
`chiffres-visibles.mjs`. Dès 768 px, elles suivent les règles ci-dessus.

## Composants et pages modifiés

| Fichier | Changement |
| --- | --- |
| `Components/Blocs.tsx` | règles partagées (tableau ci-dessus) ; `BadgeBoutique` ; `BoutonsBoutiques` affiche les badges |
| `Components/home/SectionCouverture.tsx` | RD Congo en tête, défilement automatique, bouton Pause/Lecture, annonces aux lecteurs d'écran ; utilise `Section`, `CARTE`, `PUCE`, `BOUTON_ROND` |
| `Components/home/SectionsAccueil.tsx` | section « Moyens de paiement » retirée ; fonds alternés |
| `Components/home/ServicesSection.tsx`, `StatsSection.tsx` | en-tête `TeteSection` et cartes `CARTE_CADRE` ; les filets décoratifs du titre sont retirés |
| `Components/home/WhyChooseSection.tsx` | `TeteSection` avec un badge, cartes `CARTE` |
| `Pages/Home.tsx` | badges des boutiques dans le hero |
| `Pages/Services.tsx`, `Components/services/FicheService.tsx` | chaque catégorie devient une bande, sur fond alterné, avec son en-tête ; « Pourquoi choisir » utilise `Section` |
| `Pages/Transactions.tsx`, `Components/transactions/SectionsTransactions.tsx` | bandes, conteneur, cartes |
| `Pages/Help.tsx`, `Components/help/ListeQuestions.tsx`, `SupportContact.tsx` | en-têtes avec badge, cartes, bandes. Le formulaire de contact et la recherche sont inchangés |
| `Pages/APropos.tsx`, `Components/TrustBar.tsx` | conteneur et cartes |
| `resources/css/motion.css` | survol des cartes aligné sur la Couverture ; mouvement réduit |
| `config/motion.ts` | réglages du défilement automatique (`couverture`) |
| `lang/fr/accueil.php` | clé `moyens` retirée ; RD Congo en tête ; libellés Pause/Lecture et annonces |

La barre de navigation et le pied de page ne changent pas.

## Défilement automatique de la Couverture

- **Rythme.** Une page toutes les 5 s (`MOTION.couverture.intervalle`, dans
  `config/motion.ts`). Les pages se remplacent par un fondu, sans défilement continu.
- **Quand il tourne.** Seulement si au moins 25 % de la section est visible
  (IntersectionObserver) et si l'onglet est affiché (visibilitychange).
- **Suspension.** Le défilement se met en pause pendant le survol, le focus clavier
  dans la section ou un toucher. Il reprend 1,5 s après (`MOTION.couverture.reprise`).
- **Clic sur la pagination : arrêt jusqu'à relance.** Le visiteur qui choisit une page
  veut la lire : elle ne doit pas lui échapper au bout de 10 s. Le défilement reprend
  seulement s'il appuie sur Lecture.
- **Bouton Pause/Lecture.**
  - Il a un libellé accessible (« Mettre en pause le défilement des pays » ou
    « Relancer le défilement des pays ») et son changement d'état est annoncé.
  - Sa cible fait 44 × 44 px et son contraste est conforme AA.
- **Mouvement réduit.** Pas de défilement automatique, et le bouton n'est pas affiché.
- **Stabilité.** Les quatre pages sont superposées dans la même cellule de grille. La
  hauteur reste celle de la page la plus haute : CLS de 0, y compris sur la dernière
  page, qui a moins de cartes.
- **Lecteurs d'écran.** La zone d'annonce est en `aria-live="off"` pendant le
  défilement automatique. Elle passe en `polite` après une action du visiteur
  (« Page 2 sur 4 »).
- **Fluidité.** 60 images/s à 360 px, processeur ralenti ×4, pendant un cycle complet.

## Badges des boutiques

Les deux images fournies ont été détourées et recadrées, puis enregistrées en WebP à
160, 320 et 480 px de large (`public/images/boutiques/`, de 3 à 10 Ko chacune, sans
métadonnées). Les fichiers originaux ne sont pas commités : ils restent sur
l'ordinateur, hors du suivi git.

Les liens gardent leur libellé accessible (« Télécharger KinPay Cash sur … ») et la
mise en page du hero ne bouge pas :
- sous 768 px, chaque badge reprend la règle de largeur des anciens boutons ;
- dès 768 px, il garde leur hauteur de 48 px.

La zone des badges est la seule exclue de la comparaison au pixel du hero : elle
change par décision de Patrick. Tout le reste du hero reste identique au pixel près.

## Captures

Avant : `v0.18-couverture`. Après : cette branche. Pages entières, barre de navigation
comprise.

| Page | 390 px avant | 390 px après | 1280 px avant | 1280 px après |
| --- | --- | --- | --- | --- |
| Accueil | ![](avant-accueil-390.jpg) | ![](apres-accueil-390.jpg) | ![](avant-accueil-1280.jpg) | ![](apres-accueil-1280.jpg) |
| Services | ![](avant-services-390.jpg) | ![](apres-services-390.jpg) | ![](avant-services-1280.jpg) | ![](apres-services-1280.jpg) |
| Transactions | ![](avant-transactions-390.jpg) | ![](apres-transactions-390.jpg) | ![](avant-transactions-1280.jpg) | ![](apres-transactions-1280.jpg) |
| Aide | ![](avant-aide-390.jpg) | ![](apres-aide-390.jpg) | ![](avant-aide-1280.jpg) | ![](apres-aide-1280.jpg) |
| À propos | ![](avant-apropos-390.jpg) | ![](apres-apropos-390.jpg) | ![](avant-apropos-1280.jpg) | ![](apres-apropos-1280.jpg) |

## Tests

Le site était servi sous Linux (`php:8.4-cli`). L'ordinateur était **sur secteur**
pendant toute la suite.

| Contrôle | Résultat |
| --- | --- |
| `php artisan test` | 15 tests réussis (4 124 assertions) |
| `style-sections.mjs` (nouveau) | 266/266 |
| `couverture-defilement.mjs` (nouveau) | 41/41 |
| `hero-identique.mjs` | 12/12, hero identique au pixel près (hors badges) |
| `couverture.mjs` | 50/50 |
| `pages.mjs` | 188/188 |
| `contenu-conserve.mjs` | 16/16 |
| `correctifs-accueil.mjs` | 42/42 |
| `finitions-pro.mjs` | 191/191 (voir la note) |
| `hero-sans-boutons.mjs` | 13/13 |
| `chiffres-visibles.mjs` | 32/32 |
| `pied-de-page.mjs` | 181/181 |
| `logos.mjs` | 74/74 |
| `scene-pos.mjs` | 106/106 (après la modification décrite plus bas) |
| `hero-animation.mjs` | 41/41 |
| `animations-site.mjs` | 259/259 |

Fluidité : 60 images/s sur les cinq pages à 360 px avec le processeur ralenti ×4,
y compris pendant le défilement automatique de la Couverture. CLS de 0 sur chaque
page.

**Note sur `finitions-pro.mjs`.** Lors de la suite complète, un contrôle a échoué une
fois : à 360 px, le bouton de pause du hero mesurait 43,99997 px de haut au lieu de
44, un écart d'arrondi sous le pixel. Relancé seul, le test passe à 191/191 sans
aucun changement. Ce bouton n'a pas été modifié dans cette branche.

### Build

- Les vues compilées (`storage/framework/views`) ont été supprimées.
- Le build commité est fait depuis une copie propre du commit. Le dossier `vendor/`
  est fourni par Composer, car Tailwind lit les vues de pagination de Laravel.
- Un second build depuis la même copie est identique à l'octet près.
- Un build fait dans le dossier de travail ajoutait deux classes inutilisées
  (`inline-grid`, `blur`), lues dans des fichiers locaux non suivis. Tailwind ne tient
  pas compte de `.git/info/exclude`. C'est pourquoi le build commité est celui de la
  copie propre.
- Avec ce build, `hero-identique`, `couverture`, `couverture-defilement` et
  `chiffres-visibles` ont été relancés et passent tous.

### Poids des pages (par rapport à la v0.18)

| Page | 1440 px | 390 px |
| --- | --- | --- |
| Accueil | 788 Ko (+14,9 Ko) | 802 Ko (+13,1 Ko) |
| Services | 6 221 Ko (−0,6 Ko) | 6 242 Ko (−0,6 Ko) |
| Transactions | 16 298 Ko (−0,1 Ko) | 16 308 Ko (−0,1 Ko) |
| Aide | 511 Ko (−1,0 Ko) | 518 Ko (−1,0 Ko) |
| À propos | 484 Ko (+0,1 Ko) | 491 Ko (+0,1 Ko) |

Toutes les pages restent sous la limite de +50 Ko. Sur l'accueil, l'essentiel de la
hausse vient des images des badges.

### Tests existants modifiés

Chaque changement est limité à ce que la branche modifie. Aucun seuil n'est relâché.

| Test | Changement | Raison |
| --- | --- | --- |
| `couverture.mjs` | Les contrôles portent sur la page active (`aria-hidden="false"`). Le bouton Pause compte parmi les 6 boutons. Le contraste ignore les pages masquées et le texte réservé aux lecteurs d'écran. Le survol vise une carte de la page active. | Les quatre pages sont désormais superposées, pour un CLS nul. |
| `hero-identique.mjs` | La rangée des badges est une troisième zone exclue de la comparaison. Le test vérifie leur hauteur : 25 px sous 768 px, 48 px dès 768 px. | Les badges remplacent les boutons, par décision de Patrick. Le reste du hero est toujours comparé au pixel. |
| `contenu-conserve.mjs` | « Disponible sur » et les deux liens du hero sous leur ancien texte passent dans les retraits. « ASSISTANCE » et « QUESTIONS FRÉQUENTES » sont attendus sous la forme « Assistance » et « Questions fréquentes ». | Le texte des boutons est maintenant dans l'image des badges ; les libellés de l'Aide sont devenus des badges, sans capitales. Le texte source est identique. |
| `correctifs-accueil.mjs` | Les exceptions de taille « Disponible sur », « Google Play » et « App Store » du hero sont retirées. | Ces textes n'existent plus : le test demande de retirer les exceptions sans objet. |
| `logos.mjs` | Pour trouver le nom écrit à côté d'un logo, le test cherche aussi dans les cartes `.carte-section`. | Les cartes de Transactions utilisent désormais la carte partagée, au lieu de `rounded-3xl`. |
| `scene-pos.mjs` | Pour les badges, le test compare les textes de la scène à la zone où sont dessinés le texte et le logo du badge (mesurée dans les images), et non à toute la boîte de l'image. | Avec les anciens boutons, seules les lettres comptaient. La légende « Découpe papier bidirectionnelle » n'a pas bougé : elle touche seulement le coin de la boîte, de 2 px sur 2, comme pour l'ancien bouton. |

Les nouveaux tests sont `style-sections.mjs` (sections, largeurs, contrastes, cibles,
fluidité, CLS, poids) et `couverture-defilement.mjs` (défilement automatique).

## À CONFIRMER PAR PATRICK

- **Contenu de la Couverture.** Il vient de saspay.me : la liste des pays, les
  opérateurs et les frais ne sont pas confirmés pour KinPay Cash. Ils sont à
  remplacer ou à retirer avant l'ouverture au public.
- **Badges des boutiques.** Les badges fournis ne sont pas les fichiers officiels
  d'Apple et de Google. Apple et Google demandent d'utiliser leurs badges officiels,
  en français. Ils sont à remplacer par ces fichiers avant la publication de
  l'application ; le remplacement se fait dans `public/images/boutiques/`, aux
  mêmes noms.
- **Texte des badges des boutiques.** Les badges affichent « Télécharger sur »,
  alors que les anciens boutons disaient « Disponible sur ». Ce texte fait partie des
  images fournies.
- **Adresses des applications.** Les liens du hero mènent encore aux adresses
  provisoires. Les boutons des autres pages restent masqués tant que
  `config/vitrine.php` n'a pas les adresses réelles.
- **Libellés de l'Aide.** « Assistance » et « Questions fréquentes » ne sont plus en
  capitales : ce sont maintenant des badges, comme celui de la Couverture.
- **Forme compacte sur mobile.** Sous 768 px, « Nos services » et « Chiffres clés »
  gardent leur forme compacte, pour que les chiffres clés restent visibles à
  l'ouverture.
- **Section retirée.** « Moyens de paiement pris en charge » n'est plus sur l'accueil.
  Les logos restent visibles dans le hero, dans « Nos services » et sur les pages
  Services et Transactions.
