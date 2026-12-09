# Section « Couverture » de l'accueil

Branche `couverture`, créée depuis `logos-nom` (commit `6532c4a`, « Ajout de la
section couverture »). Aucune modification de Patrick n'est perdue : la section,
ses textes et ses drapeaux sont repris tels quels.

## Cause

Le code de la section est correct et complet au commit `6532c4a` :

- `SectionCouverture` est importée et placée dans `SectionsAccueil.tsx`, après
  « Moyens de paiement pris en charge » ;
- ses textes (`lang/fr/accueil.php`, clé `couverture`, toutes les sous-clés lues
  par le composant) sont suivis par git, commités, et envoyés à la page par
  `routes/web.php` (`Vitrine::textes('accueil')`) ;
- les classes `couverture-flotte` et `couverture-page` sont définies dans
  `resources/css/motion.css` ;
- le build commité contient la section, et chaque fichier du manifeste est commité.

Servie depuis une copie propre du commit (PHP seul, sans Node, après
`php artisan optimize`), la section s'affiche à 390 et 1280 px, en mouvement normal
comme réduit, sans erreur de console.

La section manque sur le serveur parce qu'elle n'y a jamais été déployée. Le
serveur se déploie depuis une étiquette (`git checkout -B deploy v0.17-logos-nom`).
Or le commit `6532c4a` a été poussé sur `origin/logos-nom` sans étiquette, et
`v0.17-logos-nom` (`bd556ad`) ne contient pas la section. La correction consiste à
publier une nouvelle étiquette, `v0.18-couverture`, et à la déployer.

## Corrections

- **Mouvement réduit.** Au survol, les cartes se soulevaient de 6 px et les drapeaux
  grossissaient, même avec le mouvement réduit. Une règle de `motion.css` les en
  empêche, sans toucher au composant.
- **`docs/sources/`.** Ce dossier (deux vidéos de référence, 3,9 Mo) avait été
  commité avec la section. Il est retiré du suivi et reste sur l'ordinateur. Il
  reste présent dans l'historique de `origin/logos-nom`.
- **Build** refait (le CSS change).

Aucun texte n'a été modifié, et la section n'utilise pas le nom de la marque.

## Captures

Barre de navigation masquée pour la capture.

| 390 px | 1280 px |
| --- | --- |
| ![Couverture à 390 px](couverture-390.png) | ![Couverture à 1280 px](couverture-1280.png) |

## Tests

Site servi sous Linux (`php:8.4-cli`). L'ordinateur était sur batterie, et non sur
secteur. Les mesures de fluidité ont tout de même atteint 60 images/s.

| Contrôle | Résultat |
| --- | --- |
| `php artisan test` | 15 tests réussis |
| `couverture.mjs` (nouveau) | 50/50 |
| `hero-identique.mjs` | 12/12 |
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
| Build | vues compilées supprimées ; build témoin, depuis une copie propre du commit, identique au build commité |

`couverture.mjs` vérifie, à 360, 390, 768 et 1280 px après défilement :

- la présence et la visibilité de la section, sans débordement, sans erreur de
  console et sans drapeau cassé ;
- le CLS nul, et le changement de page.

Il vérifie aussi :

- le contraste AA et la taille de 13 px minimum pour chaque texte ;
- la fluidité à 360 px avec le processeur ralenti ×4 (60 images/s au repos et en
  défilant) ;
- en mouvement réduit : ni animation, ni élévation au survol.

Aucun test existant n'a dû changer pour cette branche. Le commit `6532c4a` avait
déjà adapté `tests/Feature/FinitionContenuTest.php` : la clé `couverture` y est
exclue de la règle « aucun chiffre », et un test lui est consacré.

## À CONFIRMER PAR PATRICK

Le contenu est celui de saspay.me, repris à l'identique. Rien ne confirme qu'il
corresponde à l'offre de KinPay Cash :

- **Pays.** Les 22 cartes : Côte d'Ivoire, Sénégal, Togo, Bénin, Cameroun,
  Burkina Faso, Mali, Gabon, Ghana, Kenya, Nigeria, Tanzanie, Ouganda, Rwanda,
  RD Congo, Congo-Brazzaville, Mozambique, Malawi, Lesotho, Sierra Leone, Éthiopie,
  « + international ». Seule la RD Congo est confirmée ailleurs sur le site.
- **Opérateurs.** Seuls M-Pesa, Orange Money et Airtel Money (RDC) sont confirmés.
  Wave, YAS, Moov Money, MTN MoMo, Celtiis Cash, AirtelTigo, Telecel, HaloTel,
  Movitel, TNM, Ethio Telecom et Safaricom M-Pesa ne le sont pas, pas plus que
  Visa, Mastercard et Virement SWIFT pour « + international ».
- **Frais.** Toutes les valeurs (« Dès 1,8% », « 2,25% »…), « Carte bancaire · 5% »,
  et la fourchette de 200 à 9 999 999 FCFA de la note.
- **Positionnement.** Le titre « Encaissez dans toute l'Afrique francophone et
  au-delà » et le sous-titre, qui parle d'« intégration » et de « vos
  utilisateurs ». Ils s'adressent à des entreprises qui encaissent, et non à la
  diaspora.
- **Monnaie.** Le FCFA n'a pas cours en RDC.

## Commandes

Publication, depuis l'ordinateur :

```
git tag -a v0.18-couverture couverture -m "Section Couverture de l'accueil"
git push origin couverture
git push origin v0.18-couverture
```

Déploiement, en root sur le serveur :

```
git fetch origin --tags
git checkout -B deploy v0.18-couverture
php8.4 artisan optimize:clear
systemctl reload php8.4-fpm
```

`lang/fr/accueil.php`, avec la clé `couverture`, fait partie de l'étiquette (commit
`6532c4a`, inclus dans `couverture`).
