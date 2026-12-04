# Animations du site, version 2

Branche `animations-site-v2`, créée depuis `animations-site` (147f266).

Le contenu ne change pas : mêmes textes, liens, images et ordre. Le test `contenu-inchange.mjs` reste vert. La version 1 est décrite dans `DIRECTION.md`.

## Hero : l'espace sous le téléphone

**Cadre agrandi**
- Sur mobile, le cadre de la scène passe de 240 × 240 à 240 × 300 px. Il couvre l'espace vide sous le téléphone.
- Le hero grandit de 38 px, juste ce qu'il faut. À 768 px, le cadre suit la hauteur du bloc de texte (360 × 471).
- Sur ordinateur, rien ne change (450 × 450).
- Le téléphone et le portefeuille restent à leur place. Aucun décalage de mise en page n'est dû au hero.

**Déroulé**
- **Temps 2.** À la fin de la rotation, les quatre logos Mobile Money descendent en glissant sous le téléphone, l'un après l'autre. Ils s'y alignent :
  - en rangée à peine cintrée sur ordinateur ;
  - en arc sur mobile, où la place est étroite.

  Le libellé « Mobile Money » se place dessous. Tant qu'ils restent, chaque logo flotte légèrement et un reflet les traverse de gauche à droite.
- **Temps 3.** Les logos crypto font de même, avec « Crypto · Bientôt ».
- Puis tout se dissout et la boucle reprend sans saut.

**Placement.** La zone évite les boutons de téléchargement voisins, avec une marge, et la partie du cadre qui sort de l'écran sur mobile.

**Pastilles**
- 46 px sur mobile (44 exigés), avec une ombre bleue douce et un contour plus net.
- Airtel Money, Afrimoney et USDC n'ont toujours pas de logo officiel. Leur emplacement neutre est désormais en bleu marque sur blanc, en gras, sur deux lignes si besoin (« Afri / money »).

**Ce qui est gardé**
- La profondeur : un logo passe derrière puis devant le téléphone.
- La pause hors de l'écran et le bouton de pause. Sur mobile, ce bouton passe en haut à gauche du cadre ; en bas à droite, il sortait de l'écran.
- Le mouvement réduit : image fixe, logos Mobile Money alignés sous le téléphone.

## Les autres sections, en bleus vifs

**Palette.** `resources/js/config/motion.ts` (`BLEUS`) et les variables CSS de `resources/css/motion.css` :

| Nom | Valeur |
| --- | --- |
| Marque | #0646D8 |
| Électrique | #1D6BFF |
| Bleu clair vif | #3D8BFF |
| Cyan | #19B5FE |
| Profond | #0A2A8F |

- Les dégradés sont tirés de ces bleus : anneau conique, bande périodique, trait, halo.
- Les effets ne contiennent aucun gris.

**Nos services**
- Les cartes entrent en cascade en s'élevant : elles viennent de plus bas (90 px), légèrement réduites et inclinées en perspective.
- Un anneau en dégradé bleu tourne autour de la carte survolée. Sur mobile, il entoure la carte la plus proche du centre de l'écran.
- Chaque pictogramme bat doucement dans un halo bleu vif.
- Des arcs bleus relient les cartes comme un réseau de paiement :
  - ils passent au-dessus de la première rangée et sous la dernière, dans les marges de la section ;
  - une particule lumineuse les parcourt.

**Chiffres clés.** Une jauge en dégradé bleu s'étire au bas de chaque carte pendant que le chiffre monte. Une lueur suit sa pointe. Un petit éclat de particules bleues marque la valeur atteinte. La jauge de « 99,9 % » s'arrête à 99,9 %.

**Bandes bleues** (bandeau de confiance, panneaux finaux de Transactions et de l'aide)
- Un dégradé glisse lentement : un calque deux fois plus large est déplacé en transform.
- Des vagues bleu profond sont bordées d'une crête cyan, en parallaxe au défilement.
- Les points de données sont plus vifs.
- Une pointe lumineuse court sur la courbe de flux.

Ces calques foncent le bleu plus qu'ils ne l'éclaircissent, pour garder le contraste du texte blanc.

**Titres**
- Le mot clé bleu (« partout », « dans une seule application », etc.) est traversé une fois par une lumière bleue vive.
- Les titres de section qui n'étaient pas déjà encadrés de traits reçoivent un trait en dégradé, tracé avec une pointe lumineuse.
- Sur l'accueil, les traits qui encadrent les titres dessinent leur courbe de cours avec une pointe lumineuse.

**Transactions, Services, Aide et pied de page**
- **Apparitions.** Elles sont plus amples : 44 px au lieu de 26, et échelle de départ 0,95.
- **Cartes.** À leur entrée, un liseré lumineux fait le tour de leur bord. Au survol, sur ordinateur, une bordure lumineuse suit la souris et une lueur bleue entoure la carte.
- **Icônes au trait.** Elles se dessinent avec un halo qui s'élargit autour de leur pastille.
- **Pied de page.** Une vague bleu profond, bordée de cyan, dérive en haut et glisse en parallaxe.
- **Aide.** Les questions s'ouvrent et se ferment en douceur : la hauteur suit et la réponse arrive en fondu. Les catégories et les questions s'éclairent au survol.
- **Boutons principaux.** Les boutons bleus, et les boutons blancs sur fond bleu, reçoivent :
  - un dégradé bleu vif qui glisse ;
  - une lueur qui pulse discrètement ;
  - un enfoncement marqué au toucher.

  Les boutons noirs de téléchargement reçoivent un balayage bleu vif au survol et le même enfoncement.

**Retenue.** La scène du hero reste l'élément fort de l'accueil. Ailleurs, une seule boucle visible domine chaque écran, et rien ne clignote.

**Comparaison.** Le dossier `avant-apres/` compare chaque section, sur ordinateur (1440 px) et sur mobile (390 px). Chaque image montre six instants de la même section, du haut de l'écran jusqu'à 3,8 s :
- en haut, la version 1 (147f266) ;
- en bas, cette version.

| Fichier | Section |
| --- | --- |
| `accueil-services-*` | Nos services |
| `accueil-chiffres-*` | Chiffres clés |
| `accueil-bande-*` | Bandeau de confiance |
| `pied-de-page-*` | Pied de page |
| `transactions-titre-*` | Titre de Transactions |
| `aide-categories-*` | Catégories de l'aide |

## Système

**Nouveaux fichiers** dans `resources/js/Components/motion/`, tous sans dépendance :

| Fichier | Rôle |
| --- | --- |
| `decor.ts` | Calques décoratifs, anneau tournant, trajets |
| `ReseauServices.ts` | Nos services |
| `Jauge.ts` | Chiffres clés |
| `TitreLumineux.ts` | Mot clé et trait sous les titres |
| `PiedDePage.ts` | Vague du pied de page |
| `Accordeon.ts` | Questions de l'aide |

**Fichiers modifiés**
- Effets : `FinanceBackground`, `Reveal`, `IconDraw`, `Separator`, `GlassCard`.
- Orchestration : `MotionScene`, `regles.ts`.
- Configuration et styles : `motion.ts`, `motion.css`.
- Hero : `HeroAnimation.tsx`, `hero-animation.ts`, et `Home.tsx` (classes du cadre seulement).

**Principes**
- Les boucles n'animent que transform et opacity. Les dégradés bougent par déplacement d'un calque, jamais recalculés.
- Aucun filtre en boucle.
- Pause hors de l'écran et quand l'onglet est masqué.
- Tous les calques sont vides, décoratifs (aria-hidden) et posés en position absolue.
- La copie du mot clé, le temps du balayage, est marquée data-motion-clone et retirée à la fin.
- **Mouvement réduit.** Il ne reste que des fondus courts, sans aucune boucle (vérifié). Les jauges, les arcs et les halos sont affichés fixes.
- **Mobile.** Intensité réduite : apparitions plus courtes, élévation moins inclinée, vagues moins amples. Tout reste visible.

## Résultats

**Compilation**
- Les vues compilées en trop ont été supprimées, puis `npm run build` a été lancé.
- La compilation témoin, faite hors du dépôt à partir d'une copie propre de l'index Git, est identique octet pour octet.

**Tests navigateur**, contre un serveur Linux (conteneur `php:8.4-cli`) :
- **`contenu-inchange.mjs`** : contenu identique sur les 4 pages aux 4 largeurs.
- **`animations-site.mjs`** : 233 contrôles réussis. En plus de la version 1 :
  - **Hero, à 360, 768, 1280 et 1440 px.** Logos autour du téléphone pendant l'orbite. Logos Mobile Money (10,6 s) puis crypto (14,2 s) visibles sous l'écran du téléphone, dans le cadre, dans l'écran, sans toucher aucun texte ni bouton. Pastilles de 46 px sur mobile. Libellés visibles. Tout dissous avant la reprise. Logos alignés en mouvement réduit.
  - **Effets bleus.** Réseau, halos, anneau (au survol sur ordinateur, sur une seule carte sur mobile), jauges remplies, aucune boucle en mouvement réduit sur les 4 pages.
  - **Débordement horizontal.** Aucun, à 360, 768, 1280 et 1440 px.
  - **CLS** :

    | Largeur | CLS |
    | --- | --- |
    | 360 px | 0 |
    | 768 px | 0,0046 |
    | 1280 px | 0,0004 |
    | 1440 px | 0,0003 |

    Aucun décalage n'est dû au hero.
- **`hero-animation.mjs`** (mis à jour) : 37 contrôles réussis.

**Fluidité**, mesurée par requestAnimationFrame :

| Écran | Images/s | Au-delà de 34 ms |
| --- | --- | --- |
| Ordinateur, 1440 px | 55 à 60 | aucune |
| 360 px, processeur ralenti quatre fois, au repos et en défilant | 59,8 à 60 | aucune |

**Tests PHP.** `php artisan test` : 2 tests réussis.

**Contraste**, calculé dans le pire cas :
- texte blanc à 80 % sur la bande bleue au plus clair : 4,61 ;
- texte blanc sur le bleu électrique d'un bouton : 4,57 ;
- texte bleu marque sur le blanc teinté d'un bouton clair : 6,20 ;
- mot clé au plus vif du balayage, en grand texte : 3,44 (3 exigés).

**Poids compilé** (gzip) :

| Fichier | Avant (v1) | Après | Écart |
| --- | --- | --- | --- |
| JavaScript, total | 134,68 Ko | 142,49 Ko | + 7,81 Ko |
| CSS | 14,59 Ko | 16,16 Ko | + 1,57 Ko |

Aucune requête réseau ni dépendance ajoutée, aucun script externe. Aucune image du site n'est modifiée. L'authentification HTTP de la vitrine n'est pas touchée.

**Captures.** Ce dossier contient trois captures par page, sur ordinateur et sur mobile, ainsi que `avant-apres/`. Elles remplacent celles de la version 1 et sont sans métadonnées (vérifié avec exiftool).

## Limites

- **Contraste préexistant.** Dans le pied de page, les textes blancs à 60 et 70 % sur le bleu marque étaient déjà sous le seuil AA avant cette branche (3,56 et 4,35). Ils ne sont pas modifiés, puisque le contenu ne change pas. La vague ne fait que foncer le fond.
- **Bandes bleues.** Leur mouvement reste mesuré : les éclaircir davantage ferait passer le texte blanc à 80 % sous le seuil AA.
- **Horloge simulée.** Dans les tests, elle fige les entrées ponctuelles (animations Web). Le test du hero les termine avant de mesurer, comme elles le sont en temps réel.
- **Recherche de traces.** Elle porte sur les fichiers ajoutés ou modifiés, hors compilation. Elle ne trouve rien dans les textes. Dans dix captures PNG, `strings` relève, au milieu des données compressées, des paires d'octets qui forment par hasard l'un des sigles de deux lettres recherchés, entourées de ponctuation. Ce sont des coïncidences d'octets, pas du texte : les images ne contiennent aucune métadonnée.
- **Sans JavaScript, appareils réels.** Comme en version 1 : pas de rendu serveur, et une fluidité mesurée dans Chromium sans interface, pas sur un vrai téléphone.
- **Images absentes.** Les treize images de services absentes du dépôt renvoient toujours une erreur 404, comme avant.

## Commandes pour Patrick

```
git tag -a v0.8-animations-site animations-site-v2 -m "Animations du site, version 2"
git push origin animations-site-v2
git push origin v0.8-animations-site
```

Déploiement, sur le serveur :

```
git fetch origin --tags
git checkout -B deploy v0.8-animations-site
php8.4 artisan optimize:clear
```

Puis recharger `php8.4-fpm`.
