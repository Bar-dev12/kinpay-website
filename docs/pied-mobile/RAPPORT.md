# Pied de page mobile compact

Branche `pied-mobile`, créée depuis `finition-contenu` (v0.15).

Sous 768 px, le pied de page est refait dans le même composant (`Footer.tsx`).
À partir de 768 px, il est identique à la v0.15, au pixel près. Le hero n'est
pas touché.

## Hauteur du pied de page

| Largeur | Avant (v0.15) | Après |
| --- | --- | --- |
| 360 px | 834 px | 320 px |
| 390 px | 810 px | 320 px |
| 412 px | 810 px | 320 px |

Seuil du test : 450 px, non ajusté. La hauteur est la même sur les cinq pages.

## Ce qui change sous 768 px

- Logo de 40 px de haut, avec à côté une phrase d'une ligne : « Votre argent,
  partout avec vous. » (la phrase du hero). Le texte de bureau est inchangé.
- Un seul bloc de liens, sur deux colonnes, sans titre de colonne.
  Colonne 1 : Services, Transactions, À propos. Colonne 2 : Centre d'aide,
  Contact, Créer un compte, Se connecter (liens de `config/vitrine.php`).
- Les quatre liens « Produits », qui menaient tous à `/services`, deviennent
  un seul lien « Services ».
- Le bloc « Nous joindre » n'est plus affiché (il doublait « Contact »).
- Boutons de téléchargement, réseaux sociaux et pages légales : affichés
  seulement si leur adresse est réglée, comme avant. Aucun ne l'est aujourd'hui.
- Ligne finale : copyright en 13 px, sur une ligne ; les pages légales s'y
  ajoutent quand elles sont réglées.
- Chaque lien fait 44 px de haut par remplissage interne, sur toute la largeur
  de sa colonne ; les liens se touchent, sans marge vide ni chevauchement.
  Liens en 14 px. Contraste le plus faible mesuré : 5,19.

Textes ajoutés dans `lang/fr/commun.php` (`pied.accroche`, `pied.liens`).
Aucun lien existant, aucune route, aucun texte de bureau n'est modifié.

## Tests

Site servi sous Linux (`php:8.4-cli`), ordinateur branché sur secteur, fréquence
de base mesurée à 60 images/s.

| Contrôle | Résultat |
| --- | --- |
| `pied-de-page.mjs` (nouveau) | 181/181 |
| – ordinateur : pied de page comparé à la v0.15, pixel par pixel, à 768, 1280 et 1440 px, sur les cinq pages | 15/15, aucun pixel différent |
| – mobile : hauteur de 450 px au plus, débordement, sept liens dans l'ordre, cibles de 44 px, liens jointifs, textes, contraste AA, à 360, 390 et 412 px, sur les cinq pages | tout réussi |
| – liens internes du pied de page | 5 liens distincts, aucun mort |
| `php artisan test` | 14 tests réussis |
| `hero-identique.mjs` | 12/12 |
| `pages.mjs` | 188/188 |
| `contenu-conserve.mjs` | 16/16 |
| `correctifs-accueil.mjs` | 42/42 |
| `finitions-pro.mjs` | 191/191 |
| `hero-sans-boutons.mjs` | 13/13 |
| `chiffres-visibles.mjs` | 32/32 |
| `scene-pos.mjs` | 106/106 |
| `hero-animation.mjs` | 41/41 ; 60 images/s à 1440 px et à 360 px processeur ralenti ×4 |
| `animations-site.mjs` | 259/259 ; CLS nul ; 60 images/s à 360 px processeur ralenti ×4 |
| Build | vues compilées supprimées ; deux builds depuis une copie propre, identiques ; build témoin identique au build commité |

Tests existants modifiés, parce que la structure mobile a changé :

- `contenu-conserve.mjs` : sous 768 px, sept lignes du pied de page ne sont
  plus affichées (la phrase de présentation, « Produits », « Paiements »,
  « Transferts », « Mobile Money », « E-SIM », « Entreprise »). Chacune est
  retirée une seule fois de ce qui est attendu ; ses autres occurrences sur la
  page restent exigées. Rien ne change à partir de 768 px.
- `pages.mjs` : les colonnes du pied de page mobile se comptent sur les liens
  (il n'y a plus de titre de colonne), et le seuil de hauteur passe de 900 à
  450 px.
- `finitions-pro.mjs` : le pied de page porte deux fois le logo dans le code
  (une fois par disposition), dont un seul est affiché à chaque largeur.
- `correctifs-accueil.mjs` : le lien « Contact » suivi est celui qui est affiché.

Recherche de traces, mots entiers compris, sur les fichiers ajoutés ou modifiés
hors build : aucun résultat. Images sans métadonnées.

## Écarts et limites

- Le code du pied de page contient les deux dispositions (mobile, et à partir de
  768 px) ; une seule est affichée. C'est ce qui garantit un bureau inchangé au
  pixel près. Conséquence : le logo de 108 px est aussi chargé sur mobile
  (quelques kilo-octets).
- À 768 px, le pied de page garde sa disposition actuelle (854 px de haut) : la
  consigne était de ne rien changer à partir de 768 px.
- Les références de bureau sont enregistrées par page : le tramage du texte
  varie légèrement d'une page à l'autre, sur un code inchangé. Elles dépendent
  de la version du navigateur.
- La phrase d'une ligne reprend le titre du hero ; elle est à valider comme le
  reste des textes.

## Captures

Dans ce dossier : `avant-pied-…` et `apres-pied-…`, en `mobile-360`,
`mobile-390`, `mobile-412`, `ordinateur-768`, `ordinateur-1280` et
`ordinateur-1440`.

## Commandes

```
git tag -a v0.16-pied-mobile pied-mobile -m "Pied de page mobile compact"
git push origin pied-mobile
git push origin v0.16-pied-mobile
```

Déploiement, en root sur le serveur :

```
git fetch origin --tags
git checkout -B deploy v0.16-pied-mobile
php8.4 artisan optimize:clear
systemctl reload php8.4-fpm
```
