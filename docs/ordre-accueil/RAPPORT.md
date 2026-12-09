# Ordre des sections de l'accueil

Branche `ordre-accueil`, créée depuis `v0.19-style-sections`.

## Changement

La section Couverture est placée juste après « Chiffres clés ». Les autres sections
gardent leur ordre relatif, et aucune n'est supprimée ni dupliquée. Les textes sont
inchangés, comme le contenu des composants.

- `Pages/Home.tsx` affiche la Couverture entre « Chiffres clés » et « Pourquoi ».
- `Components/home/SectionsAccueil.tsx` ne l'affiche plus.
- `SectionCouverture` et `WhyChooseSection` reçoivent leur fond de la page, avec
  l'ancien fond par défaut.

Aucune ancre, aucun lien de menu ou de pied de page et aucune entrée du sitemap ne
visait une section de l'accueil. L'ancre de la Couverture, `#pays-couverts`, est
inchangée. `style-sections.mjs` vérifie qu'aucun lien d'ancre du site n'est mort.

## Ordre final et fonds

| Rang | Section | Fond avant (v0.19) | Fond après |
| --- | --- | --- | --- |
| — | Hero | inchangé | inchangé |
| 1 | Nos services | blanc | blanc |
| 2 | Chiffres clés | brume | brume |
| 3 | **Couverture** (avant : rang 6) | brume | **blanc** |
| 4 | Pourquoi (« Une plateforme simple, rapide et sécurisée ») | blanc | **brume** |
| 5 | Une opération, étape par étape | brume | **blanc** |
| 6 | Pour qui ? | blanc | **brume** |
| 7 | Sécurité et confiance | blanc | blanc |
| 8 | Questions fréquentes | brume | brume |
| 9 | Nous contacter | blanc | blanc |
| 10 | Ouvrir votre compte (panneau bleu) | blanc | blanc |
| 11 | Barre de confiance (panneau bleu) | — | — |

Brume correspond au gris clair `#F7F9FC`. Deux bandes voisines n'ont jamais le même
fond. Seules exceptions : « Nous contacter » et « Ouvrir votre compte », séparées par
le panneau bleu du compte, comme en v0.19.

**Espacements.** La Couverture garde ses marges de bande : 40 px en haut et en bas
sous 768 px, 64 px au-dessus. « Chiffres clés » garde sa marge basse compacte sur
mobile.

**Apparition et défilement.** L'apparition et le défilement automatique ne dépendent
pas de la place de la section (IntersectionObserver). Les tests `couverture` et
`couverture-defilement` les vérifient à la nouvelle place.

## Captures

Accueil complet, après le déplacement. Les captures d'avant sont celles de
`docs/style-sections/` (`apres-accueil-390.jpg` et `apres-accueil-1280.jpg`).

| 390 px | 1280 px |
| --- | --- |
| ![Accueil à 390 px](accueil-390.jpg) | ![Accueil à 1280 px](accueil-1280.jpg) |

## Tests

Site servi sous Linux (`php:8.4-cli`). **Alimentation** : l'ordinateur était sur
secteur au début de la suite et sur batterie à la fin ; il a été débranché pendant
la suite. Les mesures de fluidité ont tout de même atteint 60 images/s.

| Contrôle | Résultat |
| --- | --- |
| `php artisan test` | 15 tests réussis (4 124 assertions) |
| `hero-identique.mjs` | 12/12, hero identique au pixel près |
| `style-sections.mjs` | 290/290, dont l'ordre des sections aux six largeurs |
| `couverture.mjs` | 50/50 |
| `couverture-defilement.mjs` | 41/41 |
| `pages.mjs` | 188/188 |
| `contenu-conserve.mjs` | 16/16 |
| `correctifs-accueil.mjs` | 42/42 |
| `finitions-pro.mjs` | 191/191 |
| `hero-sans-boutons.mjs` | 13/13 |
| `chiffres-visibles.mjs` | 32/32, chiffres visibles à l'ouverture sur mobile |
| `pied-de-page.mjs` | 181/181 |
| `logos.mjs` | 74/74 |
| `scene-pos.mjs` | 106/106 |
| `hero-animation.mjs` | 41/41 |
| `animations-site.mjs` | 259/259 |

Sur l'accueil, à 360 px et processeur ralenti ×4 : 59,8 images/s en défilant, sans
aucune image au-delà de 34 ms, et CLS nul. Le défilement automatique de la Couverture
tourne à 60 images/s. Aucun débordement horizontal aux six largeurs. Poids de
l'accueil : 788 Ko à 1440 px et 802 Ko à 390 px, à peu près comme en v0.19.

### Tests modifiés

| Test | Changement |
| --- | --- |
| `style-sections.mjs` | Nouveau contrôle « 2 bis », aux six largeurs (360, 390, 412, 768, 1280, 1440 px) : ordre exact des sections après le hero, sans doublon ni manque ; Couverture juste après « Chiffres clés » ; sections affichées dans cet ordre, l'une sous l'autre ; deux bandes voisines jamais du même fond, sauf si un panneau bleu les sépare. |

Les autres tests n'ont pas eu besoin de changer :
- `couverture` et `couverture-defilement` visent la section par son ancre
  `#pays-couverts` ;
- `contenu-conserve` vérifie la présence des contenus, pas leur ordre ;
- l'alternance des fonds de `style-sections` suit l'ordre réel de la page ;
- correctifs-accueil, finitions-pro et animations-site ne dépendent pas de l'ordre
  des sections.

### Build

- Les vues compilées (`storage/framework/views`) ont été supprimées.
- La Node locale (22.11) ne permet pas `npm ci` : les paquets demandent la 22.12 au
  moins, et `npm ci` n'installe alors pas le module natif du bundler. Je ne l'ai pas
  contourné. Le build est fait avec Node 22.23 (image officielle `node:22`, sous
  Docker) :
  1. une archive du commit, sans dossier de travail ;
  2. un vrai `npm ci` ;
  3. `vendor/` fourni par Composer, car Tailwind lit les vues de pagination de
     Laravel ;
  4. `npm run build`.
- Deux builds faits ainsi sont identiques à l'octet près. Le build commité est l'un
  d'eux, et un build témoin fait depuis le commit final lui est identique.

## À CONFIRMER PAR PATRICK

- **Contenu de la Couverture.** Il vient de saspay.me : les pays, les opérateurs et
  les frais ne sont pas confirmés pour KinPay Cash. Il faut les remplacer ou les
  retirer avant l'ouverture au public. Placée plus haut, la section est maintenant
  vue par plus de visiteurs.
- **Badges des boutiques** (rappel de la v0.19). Ce ne sont pas les badges officiels
  d'Apple et de Google ; ils sont à remplacer dans `public/images/boutiques/` avant la
  publication de l'application.
- **Fonds des sections.** « Pourquoi » passe en gris clair, « Une opération, étape
  par étape » en blanc, et « Pour qui ? » en gris clair. Ces changements gardent
  l'alternance des fonds.
