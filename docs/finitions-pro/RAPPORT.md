# Finitions : animations sobres, logo et ligne dorée

Branche `finitions-pro`, créée depuis `correctifs-accueil`. Le contenu ne change pas
(textes, liens, ordre des sections) ; seule la source du logo change. La scène animée
du hero (téléphone, portefeuille, logos en orbite) est identique, à l'exception de la
commande de pause.

## Retiré

- **Nos services** : les arcs bleus qui reliaient les cartes, la particule lumineuse
  qui y circulait, l'anneau en dégradé et les halos battants des pictogrammes.
- **Chiffres clés** : les jauges (barre en dégradé, pointe lumineuse, éclat final).
- **Autres décors du même type** : le trait tracé avec une pointe lumineuse sous les
  titres, les séparateurs animés en courbe de cours, les courbes de flux, points et
  pointes des bandes bleues, la grille en quadrillage du hero, la vague à crête du pied
  de page, le tracé au trait des icônes et le liseré lumineux autour des cartes.
- **Boutons** : le dégradé qui glissait en boucle, la lueur pulsée et le balayage au survol.
- **Hero** : le bouton pause/lecture visible sous la scène.

Le code correspondant est supprimé (`FinanceBackground.ts`, `ReseauServices.ts`,
`Jauge.ts`, `Separator.ts`, `IconDraw.ts`, `PiedDePage.ts`, `Marquee.tsx`, inutilisé),
ainsi que leurs styles dans `motion.css` et leurs réglages dans `motion.ts`. Aucun
module, style ni réglage n'est resté sans usage. La palette des bleus vifs (`BLEUS`
dans `motion.ts`) est conservée.

## Ajouté ou remplacé

- **Ligne dorée** sous la barre, sur toutes les pages publiques et sur la page
  introuvable : un trait de 1,5 px en jaune Mobile Money (#EAB308) et or, avec un halo
  flou de quelques pixels, qui s'estompe vers les bords. Statique, posé hors du flux
  juste sous la barre : la barre garde 60 px, rien ne se décale. Il part avec la barre
  quand elle s'efface et revient avec elle.
- **Nos services** : entrée des cartes en cascade (fondu et glissement de 24 px,
  600 ms, 60 ms d'écart, sans rotation). Au survol : élévation, ombre portée douce et
  éclairage « projecteur » bleu qui suit le curseur ; au toucher : léger enfoncement.
  Pictogrammes : la carte bancaire de Paiement se redresse, les flèches de Transfert
  s'échangent, des barres de signal montent sur E-SIM, le téléphone de Mobile Money
  vibre brièvement, Visa, Alibaba, Western Union et Ria grossissent légèrement.
- **Chiffres clés** : compteurs en chiffres à largeur fixe, montée avec décélération,
  puis un léger éclat de lumière traverse chaque carte une seule fois.
- **Pourquoi L-KinPay et sections suivantes** : révélation en cascade fine (fondu et
  glissement de 24 px, 16 px sur mobile, sans mise à l'échelle) ; les numéros d'étapes
  s'illuminent l'un après l'autre à leur entrée.
- **Bandes et fonds bleus** (bandeau de confiance, panneaux bleus, pied de page) : deux
  grands dégradés radiaux, bleu vif et bleu profond, qui se déplacent à peine (transform,
  cycles de 22 et 29 s). Aucun motif de ligne, de point ni de grille.
- **Boutons** : survol (léger soulèvement, ombre) et pression (enfoncement) nets.
- **Pages Transactions, Services, Aide** : mêmes principes (cascade fine, projecteur au
  survol des cartes) ; l'ouverture fluide des questions de l'aide est conservée.
- **Titres** : la révélation ligne par ligne est conservée, de même que le passage de
  lumière, une seule fois, sur le mot clé bleu des titres.

Hiérarchie : à l'écran, seule la scène du hero bouge franchement ; le reste joue une fois
à l'entrée ou reste très lent.

### Commande de pause du hero

Le bouton visible est remplacé par une commande strictement équivalente (même bouton,
même place, mêmes libellés « Mettre l'animation en pause » et « Reprendre
l'animation »), invisible à la souris et au toucher. Elle apparaît seulement quand elle
reçoit le focus clavier : 44 × 44 px, contour de focus. Sont conservés : la pause
automatique hors de l'écran et quand l'onglet est masqué, le mouvement réduit (image
fixe) et la légende lue par les lecteurs d'écran. Cadre et mise en page inchangés
(CLS nul).

## Logo

Source : `public/images/logo.jpeg` (1080 × 720, JPEG).

- **Métadonnées** : le fichier ne contenait qu'un en-tête JFIF, sans EXIF, XMP ni bloc
  de provenance C2PA/JUMBF. L'en-tête a été retiré ; les pixels décodés avant et après
  sont identiques (comparaison octet par octet).
- **Versions servies** : WebP à la taille affichée et en double densité, sans
  métadonnées : 84 × 56 et 168 × 112 (barre, menu, page introuvable), 108 × 72 et
  216 × 144 (pied de page), de 3 à 12 Ko. Le navigateur choisit la bonne taille
  (`srcset`). Pas de repli PNG : le WebP est lu par tous les navigateurs ciblés, comme
  pour l'ancien logo. Le dessin n'est pas modifié.
- **Références** : barre, pied de page et page introuvable ; l'ancien logo n'est plus
  référencé nulle part (aucune requête vers lui), ses fichiers restent dans le dépôt.
- **Favicon et partage** : `public/favicon.ico` est vide et il n'y a pas de balise de
  partage ; rien ne dérivait de l'ancien logo, rien n'est créé.

**Problème de lisibilité, signalé sans retouche du dessin** : le logo a un fond noir
opaque (JPEG, sans transparence). Dans la barre bleue, il apparaît comme un rectangle
noir (contraste du noir sur le bleu de la barre : environ 2,6:1) ; le bleu du mot
« KINPAY » sur ce noir est peu contrasté, et la signature
« Votre argent vous accompagne partout. » devient illisible à 56 px de haut (lettres
d'environ 3 px). Voir `logo-barre-ordinateur.png` et `logo-barre-mobile.png`.
Correction recommandée côté graphisme : une version du logo sur fond transparent, avec
un texte clair, sans la signature pour les petites tailles.

## Vérifications

Serveur Linux `php:8.4-cli` servant une copie du dépôt, navigateur Chromium, sur le
build final.

| Contrôle | Résultat |
|---|---|
| `finitions-pro.mjs` (nouveau) : ligne dorée sur 4 pages × 4 largeurs et sur la page introuvable (position, 1,5 px, jaune, statique, barre à 60 px, aucun texte touché, suit la barre effacée), nouveau logo partout et aucune requête vers l'ancien, aucun arc, jauge, trait, courbe, grille ni particule dans le DOM, commande de pause invisible puis visible au focus à 360 px, ligne et lumières immobiles en mouvement réduit | 154/154 |
| `contenu-inchange.mjs` : textes, liens et images, 4 pages × 4 largeurs ; seuls écarts admis : source du logo et décors ajoutés | 16/16 |
| `animations-site.mjs` : débordement nul à 360, 768, 1280 et 1440 px, CLS nul, console, mouvement réduit, repli sans animation, barre et transitions, fluidité, cartes en cascade, projecteur, pictogrammes, éclat, étapes, lumière par transform | 243/243 ; 60 images/s à 1440 px et à 360 px processeur ralenti ×4, au repos et en défilant |
| `hero-animation.mjs` : géométrie, boucle, pauses automatiques, commande de pause au clavier, légende, mouvement réduit, fluidité | 39/39 ; 60 images/s à 360 px processeur ralenti ×4 |
| `correctifs-accueil.mjs` : clavier et menus, cibles de 44 px, textes de 12 px au moins, contrastes AA (le plus faible : 4,54), boucles en pause hors de l'écran et onglet masqué, poids | 40/40 |
| `php artisan test` | 4 tests, 10 assertions réussis |
| Build | vues compilées supprimées ; `npm run build` dans une copie propre ; second build témoin hors dépôt identique à l'octet près |

Recherche de traces d'outils et de mentions d'attribution, insensible à la casse, sur
les fichiers ajoutés ou modifiés hors build et dans les chaînes des images : aucun
résultat. Exiftool sur toutes les images
ajoutées (logo source, quatre WebP, captures) : aucune métadonnée en dehors des
caractéristiques de l'image.

## Poids de l'accueil (hors vidéos)

| | Avant (correctifs-accueil) | Après |
|---|---|---|
| Accueil, 1440 px | 0,84 Mo (835 921 octets) | 0,81 Mo (807 714 octets) |
| Accueil, 390 px | 0,84 Mo (835 921 octets) | 0,81 Mo (808 975 octets) |

Le logo pèse 4 Ko au lieu de 10 Ko. Le code et les styles des effets retirés allègent
le build : JavaScript 452 635 → 434 379 octets, CSS 84 156 → 77 429 octets.

## Limites

- Logo : voir plus haut ; la correction relève du fichier source.
- Les micro-interactions des pictogrammes déplacent l'image entière (les pictogrammes
  sont des images matricielles) ; les barres de signal d'E-SIM sont un petit décor ajouté
  à côté de l'image.
- Les effets au survol n'existent qu'avec une souris ; sur écran tactile, les cartes
  liens s'enfoncent légèrement au toucher.
- Le poids est mesuré avec `php artisan serve`, sans compression.
- Le build versionné est celui d'une copie propre du dépôt ; deux builds propres
  successifs sont identiques à l'octet près.

## Captures

Avant (`avant-…`) et après (`apres-…`) : accueil, services, transactions et aide, sur
ordinateur (1440 px) et mobile (390 px), pleine page ; logo dans la barre. Sans
métadonnées.

## Commandes pour Patrick

```sh
git tag -a v0.10-finitions-pro finitions-pro -m "Finitions : animations sobres, logo et ligne jaune"
git push origin finitions-pro
git push origin v0.10-finitions-pro
```

Déploiement sur le serveur (en root, sans sudo) :

```sh
git fetch origin --tags
git checkout -B deploy v0.10-finitions-pro
php8.4 artisan optimize:clear
systemctl reload php8.4-fpm
```
