# Mobile : retour à l'affichage compact

Branche `mobile-retour`, créée depuis `hero-sans-boutons` (v0.11). Demande de Patrick :
retrouver sur mobile l'affichage de la capture d'écran de téléphone qu'il a jointe.

## Version de référence

La capture n'étant pas disponible, l'accueil a été photographié à 390 px (densité 2,
mouvement réduit) aux versions v0.6, v0.7 et v0.8. Chacune a été construite à partir
d'une copie propre et servie sous `php:8.4-cli`.

- **v0.6 et v0.7** correspondent à la description : ancien logo blanc, titre compact
  sur trois lignes, chapeau de trois lignes, trois avantages en très petits textes,
  boutons Google Play et App Store côte à côte. La scène est à droite, avec le
  portefeuille coupé par le bord de l'écran et les logos en orbite, en petit. Nos
  services forment une grille de 4 × 2 sans description, avec les Chiffres clés
  dessous.
- **v0.8** fait déjà descendre les logos sous le téléphone : elle est écartée.
- **v0.6 et v0.7 ont la même mise en page au pixel près** (même hauteur de page,
  3 434 px). Elles ne diffèrent que par les courbes décoratives ajoutées en v0.7 dans
  le hero et les bandes bleues, retirées depuis par les finitions.

**Référence retenue : v0.7.** Sa mise en page mobile est celle de v0.6. Sans la photo
de Patrick, rien ne permet de trancher entre les deux sur les seules courbes.

Comparaison côte à côte : `reference-v0.7-et-apres-390.png` (page entière) et
`reference-v0.7-et-apres-hero-390.png` (hero, pleine résolution).

## Restauré, sous 768 px

En v0.7, le palier de 640 à 767 px se comportait comme le mobile (même disposition,
tailles `sm:`). Il est donc restauré lui aussi.

- **Hero** :
  - Disposition en deux blocs : textes à 55 %, scène à 60 % coupée par le bord droit.
    Elle remplace la grille introduite depuis.
  - Tailles de v0.7 :
    - titre : 20 px ;
    - chapeau : 11 px, gris #667085 ;
    - avantages : pastilles de 32 px, titres de 10 px, textes de 7 px ;
    - « Téléchargez… » : 11 px ;
    - boutons de téléchargement : 115 × 25 px, textes de 7 et 9 px.
  - Marges de v0.7.
- **Scène** :
  - Cadre de 240 × 240 px (300 px de haut auparavant).
  - Les logos Mobile Money et crypto restent sur l'orbite, en petit, comme en v0.7 :
    orbite de 520 × 140, pastilles de 230 px dans le repère de la photo, sortie des
    logos Mobile Money entre 10,5 et 11,3 s. Aucune descente sous le téléphone.
  - Pastilles sobres de v0.7 (noms en gris sur fond clair, arrière-plan flou).
  - Libellé « Mobile Money » au pied du téléphone.
  - En mouvement réduit, rangée fixe au pied du téléphone.
- **Nos services** : cartes avec 12 px de marge intérieure, titres de 11 px.
- **Chiffres clés** : une rangée de quatre (2 × 2 auparavant), chiffres en 20 px,
  libellés en 11 px.
- **Pourquoi L-KinPay** : 16 px entre le titre et le texte, comme en v0.7.
- **Bandeau bleu** : boutons de 36 px de haut, texte blanc à 80 %.
- **Pied de page** :
  - une seule colonne (Produits, Entreprise, Télécharger l'un sous l'autre), boutons
    empilés ;
  - logo de 72 px de haut ;
  - liens de 20 px espacés de 12 px ;
  - textes blancs à 70 % (60 % pour la dernière ligne).
- **Bouton de retour en haut** : 48 px, à 24 px des bords.

Le pied de page, le bandeau bleu et la barre sont communs à toutes les pages : leur
version mobile vaut donc aussi pour Services, Transactions et Aide.

## Gardé

- Menu mobile avec « Créer un compte » et « Se connecter » (48 px). Pas de boutons de
  compte dans le hero.
- Ligne dorée sous la barre.
- Animations sobres des sections, mouvement réduit, pauses hors de l'écran et quand
  l'onglet est masqué.
- Commande de pause du hero, invisible, qui n'apparaît qu'au focus clavier. Sur mobile,
  elle se place en bas de la partie visible de la scène.
- Corrections techniques :
  - police Instrument Sans hébergée et préchargée ;
  - fond du hero en WebP ;
  - libellés accessibles des boutons de téléchargement ;
  - lien Contact vers `/help#contact` ;
  - cartes de services en liens.

## Logo

L'ancien logo blanc revient partout : barre, pied de page et page introuvable, sur
mobile et sur ordinateur.

- **Réglage** : le choix tient dans une seule entrée de `config/vitrine.php`, `logo`.
  C'est un chemin dont `{largeur}` est remplacé par 84, 108, 168 ou 216 px. Changer de
  logo revient à modifier ce chemin. L'entrée est transmise aux pages et lue par la
  page introuvable.
- **Fichiers** : la WebP de l'ancien logo n'existait qu'en 216 px
  (`logo-lkinpay-blanc.webp`). Les quatre largeurs ont été produites depuis son PNG
  source (`logo-lkinpay-blanc-84.webp` à `-216.webp`, de 2 à 7 Ko), sans métadonnées.
  Le dessin n'est pas modifié.
- **Nouveau logo** : les fichiers du logo à fond noir restent dans le dépôt, mais ne
  sont plus chargés nulle part.

## Ordinateur

Aucun changement visuel. L'accueil a été capturé avant et après, pleine page, à 768,
1024, 1280 et 1440 px, puis comparé pixel à pixel : seules les bandes du logo
diffèrent (barre et pied de page). Il en va de même pour Services, Transactions et Aide
à 1440 px.

Deux écarts ponctuels sont apparus, dans le fond du hero et dans une image de la page
Services. C'étaient des captures prises avant la fin du chargement : ils ne se
reproduisent pas en recapturant.

## Écarts restants avec la référence

- **Police** : v0.7 n'avait pas de police chargée et s'affichait dans la police système.
  Instrument Sans, conservée, est un peu plus étroite. Sur l'accueil à 390 px,
  « Téléchargez L-KinPay dès maintenant » tient ainsi sur une ligne au lieu de deux :
  la page est plus courte de 17 px. D'autres retours à la ligne changent à 430 et
  700 px. Les formes des lettres diffèrent aussi.
- **Éléments gardés et visibles** :
  - ligne dorée ;
  - lien souligné « Créez votre compte » (étape 2) ;
  - filet autour de la pastille blanche de Ria ;
  - anneau blanc du bouton de retour en haut.
- **Décors retirés** : les courbes décoratives de v0.7 ne sont pas remises.
- **Barre de 640 à 767 px** : elle garde la correction « Télécharger l'app » sur une
  ligne.
- **Bouton du menu** : il garde sa cible de 44 px. L'icône est à la même place qu'en
  v0.7.

## Textes sous 12 px et contrastes, pour décision

Reproduits à l'identique de v0.7 et non corrigés. Les mesures sont celles de
`correctifs-accueil.mjs` : contraste mesuré sur le fond réel, à 360 et 390 px.

**Textes de moins de 12 px (accueil mobile) :**

- **Hero** :
  - chapeau : 11 px ;
  - titres des avantages : 10 px ;
  - textes des avantages : 7 px ;
  - « Téléchargez L-KinPay dès maintenant » : 11 px ;
  - « Disponible sur » : 7 px ;
  - « Google Play » et « App Store » : 9 px.
- **Scène** : noms dans les pastilles (« Airtel Money », « Afrimoney ») d'environ
  5,8 px à l'écran (10,2 px en v0.11), mention « Bientôt » de 10 px.
- **Nos services** : les huit titres, 11 px.
- **Chiffres clés** : les quatre libellés, 11 px.

**Textes sous le seuil AA de 4,5:1 :**

| Texte | 360 px | 390 px |
|---|---|---|
| Chapeau du hero (#667085, 11 px) | 4,44 | conforme |
| « Transactions instantanées » (7 px) | 4,39 | 4,48 |
| « Disponible 24h/24 et 7j/7 » (7 px) | 4,03 | 4,16 |
| Pied de page : présentation et liens (blanc à 70 %) | 4,33 | 4,33 |
| Pied de page : copyright et réseaux (blanc à 60 %) | 3,57 | 3,57 |

**Cibles de toucher sous 44 px** (signalées aussi, même logique) :
- boutons de téléchargement du hero : 25 px de haut ;
- boutons du bandeau bleu : 36 px ;
- liens du pied de page et réseaux sociaux : 20 px.

Ces exceptions sont listées une à une dans `correctifs-accueil.mjs`
(`EXCEPTIONS_MOBILE`), avec taille, hauteur ou contraste plancher. Tout autre écart
reste en échec, et une exception qui disparaît est signalée.

## Tests

Mis à jour, avec chaque exception consignée dans le test :
- **`contenu-inchange.mjs`** : seule la source du logo change (logo blanc, 84 et
  108 px). Le logo à fond noir ferait échouer la comparaison.
- **`finitions-pro.mjs`** : contrôle du logo inversé (logo blanc partout, aucune
  requête vers le logo à fond noir).
- **`correctifs-accueil.mjs`** : exceptions mobiles listées (voir plus haut).
- **`hero-animation.mjs`** :
  - le cadre mobile redevient le carré de 240 px ;
  - le contrôle « logo de premier plan masqué » traite la pastille comme un disque.
    Sur ce petit cadre, le coin de son rectangle pouvait toucher l'écran du téléphone
    sans qu'un pixel du disque le recouvre.
- **`animations-site.mjs`** : sous 768 px, contrôle de l'orbite de v0.7 (logos sur
  l'orbite à 9 s, partis à 11,5 s, crypto sur l'orbite à 14,2 s, rangée fixe en
  mouvement réduit) au lieu de l'alignement sous le téléphone.
- **`hero-sans-boutons.mjs`** : inchangé.

## Résultats

Serveur Linux `php:8.4-cli` servant une copie du dépôt, navigateur Chromium, sur le
build final.

| Contrôle | Résultat |
|---|---|
| `contenu-inchange.mjs` | 16/16 |
| `correctifs-accueil.mjs` | 42/42 (exceptions mobiles listées, dont 2 contrôles ajoutés) |
| `finitions-pro.mjs` | 154/154 |
| `hero-sans-boutons.mjs` | 13/13 |
| `hero-animation.mjs` | 39 réussis ; 1 échec, de fluidité (voir ci-dessous) |
| `animations-site.mjs` | 224 réussis ; 8 échecs, tous de fluidité (voir ci-dessous) |
| `php artisan test` | 4 tests, 10 assertions réussis |
| Débordement horizontal | aucun à 360, 390, 430 et 768 px, sur les 4 pages |
| CLS | nul |
| Build | vues compilées supprimées ; `npm run build` dans une copie propre ; second build témoin identique au build commité, à l'octet près |

**Fluidité : à refaire sur secteur.** Pendant les mesures, le Mac était sur batterie
(9 %). Le navigateur était alors limité à 30 images/s, même sur une page vide (31
images/s mesurées). Les tests exigent 50, d'où les échecs. Le site ne perd pourtant
aucune image : 0 image au-delà de 34 ms, la pire à 33,5 ms, y compris à 360 px avec le
processeur ralenti ×4. La mesure est à relancer sur secteur.

Les fichiers modifiés hors build et les images ajoutées ont été passés à la recherche
de traces, insensible à la casse : aucun résultat. Les captures ont été vidées de
leurs métadonnées par exiftool.

À noter : le build commité de v0.11 avait été produit alors qu'un dossier non suivi
était présent dans la copie. Ses noms de fichiers diffèrent donc d'un build tiré des
seuls fichiers du dépôt, pour un rendu identique. Le build de cette branche est tiré
des seuls fichiers du dépôt.

## Captures (390 px, accueil complet, sans métadonnées)

- `avant-accueil-390.png` : v0.11 ;
- `apres-accueil-390.png` : cette branche ;
- `reference-v0.7-et-apres-390.png` : v0.7 à gauche, cette branche à droite ;
- `reference-v0.7-et-apres-hero-390.png` : le hero, même disposition, pleine
  résolution.

## Commandes pour Patrick

```sh
git tag -a v0.12-mobile-retour mobile-retour -m "Mobile : retour à l'affichage compact"
git push origin mobile-retour
git push origin v0.12-mobile-retour
```

Déploiement sur le serveur (en root) :

```sh
git fetch origin --tags
git checkout -B deploy v0.12-mobile-retour
php8.4 artisan optimize:clear
systemctl reload php8.4-fpm
```
