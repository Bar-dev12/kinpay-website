# Couverture : slides, Afrimoney, sans bouton Pause/Lecture

Branche `couverture-slides`, créée depuis `v0.20-ordre-accueil`.

## Ce qui change

1. **Afrimoney** s'ajoute aux moyens de la RD Congo, après Vodacom, Airtel Money et
   Orange Money (`lang/fr/accueil.php`). Dans cette section, les opérateurs sont
   affichés en texte, dans des étiquettes, sans logo (seuls les pays ont un drapeau).
   Afrimoney y figure donc sous la même forme. Le logo de `public/images/logos` n'est
   pas utilisé ici. La carte passe à deux lignes d'étiquettes, sans débordement, à
   toutes les largeurs. Aucun autre pays ni aucun autre texte ne change.
2. **Le bouton Pause/Lecture est retiré.** Le composant, ses quatre libellés
   (`pause`, `lecture`, `annonce_pause`, `annonce_lecture`) et ses tests sont
   supprimés.
3. **Les pages de pays deviennent des slides qui défilent d'elles-mêmes.** Toutes
   les 5 s, la slide affichée glisse vers la gauche et la suivante entre par la
   droite. Après la dernière, on revient à la première en boucle. Sur mobile, un
   glissement du doigt change de slide. Les numéros de la pagination indiquent la
   position et restent cliquables. La RD Congo reste en première slide.

## Technique choisie

Une **piste horizontale déplacée par `transform` seul**, sans défilement natif
(scroll-snap). C'est la solution la plus simple qui reste fluide.

- **Disposition.** Les quatre slides sont posées côte à côte (flex), chacune de la
  largeur de la fenêtre. La piste est déplacée par `translate3d(-n × 100 %)`, avec une
  transition CSS de 550 ms et la courbe `COURBES.douce`, la courbe des changements
  d'état du site. Le compositeur fait le glissement : rien n'est mesuré pendant le
  mouvement.
- **Hauteur.** Toutes les slides prennent la hauteur de la plus haute, si bien que
  changer de slide ne déplace rien (CLS nul).
- **Boucle sans saut.** Une copie de la slide 1 termine la piste, masquée aux
  lecteurs d'écran et marquée comme copie technique. Après la dernière slide, la
  piste glisse sur cette copie, puis revient au début sans transition. La copie et la
  slide 1 sont identiques, et les cartes de la copie ne flottent pas : le retour est
  invisible.
- **Fenêtre.** Elle coupe la piste à l'horizontale seulement (`overflow-x: clip`).
  Elle déborde de 16 px de chaque côté, pour ne pas rogner l'ombre des cartes. Sur
  l'accueil, elle apparaît d'un seul bloc quand on y arrive : les cartes qui entrent
  en glissant n'ont pas de fondu en plus.
- **Glissement du doigt.** Il est détecté par les événements de pointeur, sans
  suivre le doigt. Au-delà de 40 px, s'il est plus horizontal que vertical, la slide
  change. La fenêtre laisse au navigateur le défilement vertical de la page
  (`touch-action: pan-y`).
- **Drapeaux.** Dès que la section est vue, les drapeaux de toutes les slides se
  chargent, pour que chaque slide arrive complète. C'est le même chargement
  qu'avant, où les quatre pages superposées chargeaient déjà tous leurs drapeaux.
- **Réglages.** Ils sont dans `config/motion.ts` (`MOTION.couverture`) :

  | Réglage | Valeur |
  | --- | --- |
  | intervalle | 5 000 ms |
  | glissement | 550 ms |
  | reprise | 1 500 ms |
  | pause après action | 10 000 ms |
  | seuil du glissement du doigt | 40 px |
  | part visible de la section | 25 % |

## Garde-fous du défilement

- **Quand il tourne.** Seulement si la section est à l'écran (IntersectionObserver)
  et l'onglet visible (visibilitychange). Jamais en mouvement réduit : la pagination
  change alors la slide sans glissement.
- **Suspension.** Le défilement s'arrête au survol, au focus clavier et pendant un
  toucher, puis reprend 1,5 s après. Un clic de souris sur la pagination ne compte
  pas comme un focus clavier.
- **Action de la personne.** Après un clic sur la pagination ou un glissement du
  doigt, la slide choisie reste 10 s, puis le défilement reprend de lui-même.
- **Lecteurs d'écran.**
  - Chaque slide est un groupe libellé « Slide n sur 4 ».
  - Les slides hors de la vue et la copie sont masquées (aria-hidden) et inertes :
    le clavier ne tombe jamais sur du contenu invisible.
  - La zone d'annonce est muette (aria-live="off") pendant le défilement
    automatique. Elle passe en « polite » après une action de la personne
    (« Page 3 sur 4 »).

## Captures

RD Congo avec Afrimoney :

| 390 px | 1280 px |
| --- | --- |
| ![RD Congo à 390 px](rdc-390.png) | ![Section à 1280 px](rdc-1280.png) |

Glissement de la slide 1 vers la slide 2, à 1280 px. Cinq images prises à 110 ms
d'intervalle :

![Glissement, image 1](glissement-1.png)
![Glissement, image 2](glissement-2.png)
![Glissement, image 3](glissement-3.png)
![Glissement, image 4](glissement-4.png)
![Glissement, image 5](glissement-5.png)

## Tests

Site servi sous Linux (`php:8.4-cli`). **Alimentation** : l'ordinateur était sur
batterie pendant toute la suite, et non sur secteur. Les mesures de fluidité ont
tout de même atteint 60 images/s.

| Contrôle | Résultat |
| --- | --- |
| `php artisan test` | 15 tests réussis (4 130 assertions) |
| `hero-identique.mjs` | 12/12, hero identique au pixel près |
| `style-sections.mjs` | 290/290 |
| `couverture.mjs` | 58/58 |
| `couverture-defilement.mjs` | 43/43 |
| `pages.mjs` | 188/188 |
| `contenu-conserve.mjs` | 16/16 |
| `correctifs-accueil.mjs` | 42/42 |
| `finitions-pro.mjs` | 191/191 |
| `hero-sans-boutons.mjs` | 13/13 |
| `chiffres-visibles.mjs` | 32/32 |
| `pied-de-page.mjs` | 181/181 |
| `logos.mjs` | 74/74 |
| `scene-pos.mjs` | 106/106 |
| `hero-animation.mjs` | 41/41 |
| `animations-site.mjs` | 259/259 |

- **Fluidité.** À 360 px, processeur ralenti ×4 : 60 images/s pendant un cycle
  complet des slides, aucune image au-delà de 34 ms. Sur l'accueil, 60 images/s en
  défilant.
- **Glissement.** Chaque glissement dure 550 ms, et la boucle passe sans saut ni
  transparence (environ 1 250 images vérifiées par cycle).
- **Stabilité.** CLS nul.
- **Débordement.** Aucun débordement horizontal à 360, 390, 412, 768, 1280 et
  1440 px.
- **Poids de l'accueil.** 789 Ko à 1440 px et 803 Ko à 390 px, soit environ +1 Ko
  par rapport à la v0.20, pour une limite de 20 Ko.

### Tests modifiés

| Test | Changement |
| --- | --- |
| `couverture.mjs` | Le bouton Pause/Lecture doit être absent : 5 boutons de pagination au lieu de 6. Nouveau contrôle : Afrimoney visible dans la carte de la RD Congo, drapeau chargé. Le contrôle de débordement ignore la piste et les slides masquées, coupées par la fenêtre ; ce qui s'affiche est toujours contrôlé. |
| `couverture-defilement.mjs` | Partie « bouton Pause/Lecture » retirée. Nouveaux contrôles : bouton absent, slides libellées « Slide n sur 4 », slides masquées et inertes, parcours au clavier (120 tabulations) sans focus dans une slide masquée ; arrêt de 10 s après un clic sur la pagination, puis reprise (au lieu de l'arrêt définitif) ; glissement du doigt émulé à 390 px ; boucle sans saut mesurée image par image ; durée du glissement ; pas de transition en mouvement réduit. Le survol vise la fenêtre des slides, qui ne bouge pas, au lieu d'une slide en mouvement. Le focus clavier est fait par une vraie tabulation : le composant ne réagit qu'au focus clavier. |
| `tests/Feature/FinitionContenuTest.php` | Afrimoney fait partie des moyens de la RD Congo ; les quatre libellés du bouton n'existent plus ; le libellé « Slide :numero sur :total » existe. |

`style-sections`, `pages`, `logos` et `contenu-conserve` n'ont pas eu besoin de
changer :
- Afrimoney est affiché en texte, pas en logo ;
- les ajouts de texte sont permis ;
- la copie technique de la slide 1 est déjà écartée par `contenu-conserve`.

### Build

- Les vues compilées ont été supprimées.
- La Node locale (22.11) ne permet pas `npm ci`. Le build est fait comme à la mission
  précédente, sous Docker (image officielle `node:22`, Node 22.23) : une archive du
  commit, un vrai `npm ci`, `vendor/` fourni par Composer, puis `npm run build`.
- Deux builds faits ainsi sont identiques à l'octet près, et un build témoin fait
  depuis le commit final est identique au build commité.

## À CONFIRMER PAR PATRICK

- **(a) Afrimoney.** Le logo a été fourni par Patrick, mais la disponibilité
  d'Afrimoney dans l'application n'est pas confirmée. Il est affiché en texte, comme
  les autres opérateurs de la section. Note : Patrick cite M-Pesa pour la RD Congo,
  mais la section affiche « Vodacom », l'opérateur de M-Pesa, comme saspay.me. Ce
  libellé n'a pas été changé.
- **(b) Bouton Pause/Lecture retiré.**
  - Ce qui reste : le défilement ne tourne qu'à l'écran et onglet visible, jamais en
    mouvement réduit. Il s'arrête au survol, au focus clavier et au toucher, et
    reprend 1,5 s après. Une action sur la pagination ou un glissement du doigt
    l'arrête 10 s. Les annonces restent muettes pendant le défilement automatique,
    et les slides cachées ne sont pas atteignables au clavier.
  - Ce qui est perdu : on ne peut plus arrêter le défilement durablement. Une
    personne qui lit lentement, sans souris sur la section ni focus dedans, voit la
    slide changer toutes les 5 s, et le défilement repart 10 s après chaque action.
    Le critère 2.2.2 des WCAG (« Pause, arrêter, masquer ») demande un moyen d'arrêter
    un contenu qui défile seul plus de 5 s. Le survol, le focus et le mouvement réduit
    y répondent en partie seulement.
- **(c) Contenu de la Couverture.** Il vient de saspay.me : les pays, les opérateurs
  et les frais ne sont pas confirmés pour KinPay Cash. Il faut les remplacer ou les
  retirer avant l'ouverture au public.
