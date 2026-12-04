# Animation du hero, version 2

Branche `hero-animation-v2`, créée depuis `hero-animation`.

## Ce qui a été fait

Une scène en boucle de 16 secondes, sans vidéo et sans bibliothèque ajoutée, enchaînée en trois temps.

**Temps 1 (0 à 5 s) : flux d'argent.**
- Des billets stylisés et une pièce sortent du portefeuille, passent derrière le téléphone et entrent dans l'écran, avec une lueur au point d'entrée.
- Le solde monte de 1 250 000 à 1 405 000 CDF, puis la coche « Reçu » apparaît.
- La ligne « Dépôt en espèces » glisse en tête des opérations.

**Temps 2 (5 à 10,5 s) : Mobile Money.**
- Les quatre logos tournent autour du téléphone sur une orbite elliptique inclinée : accélération douce, vitesse constante, puis décélération à la sortie.
- Derrière le téléphone, les logos sont masqués par lui, plus petits, plus pâles et flous. Devant, ils sont plus grands et nets.
- Chaque logo a un reflet et une ombre portée.
- Le libellé « Mobile Money » apparaît sous le téléphone, par glissement dans un masque.
- Pendant ce temps, une réception M-Pesa de 25 000 CDF s'ajoute au solde et à la liste.

**Temps 3 (10,5 à 16 s) : Crypto.**
- Les logos Mobile Money rétrécissent et glissent hors de l'orbite. Bitcoin, USDT, Ethereum et USDC prennent leur place.
- Le libellé devient « Crypto · Bientôt ». L'application ne gère pas encore la crypto : le dépôt de l'application ne contient aucune fonction de ce type, le mot n'y apparaît que pour la cryptographie.
- L'écran revient en fondu à son état de départ, puis la boucle reprend sans saut.

**Scène toujours en mouvement.**
- **Calques.** La photo est séparée en trois calques WebP sans métadonnées, dans `public/images/hero/scene/` :
  - le téléphone (64 Ko), détouré par masque pixel avec un bord droit lissé ;
  - le portefeuille (62 Ko), prolongé sous le téléphone pour qu'aucun vide n'apparaisse quand les calques bougent ;
  - l'ombre au sol (9 Ko).
- **Téléphone.** Flottement lent, légère rotation 3D (perspective, rotateX et rotateY) et reflet de lumière qui balaie la vitre.
- **Portefeuille.** Balancement et glissement déphasés, ce qui crée une parallaxe avec le téléphone.
- **Ombre.** Elle rétrécit et pâlit quand le téléphone monte.
- **Survol.** Une parallaxe suit la souris (souris uniquement, jamais en mouvement réduit).

**Écran redessiné.**
- La zone entre l'en-tête bleu et la barre de navigation de la photo est redessinée en HTML, projetée par une transformation 3D sur les quatre coins relevés de l'écran.
- Elle contient la carte de solde en CDF, les actions, les opérations qui défilent et la coche « Reçu ».
- Plus aucun montant en FCFA n'est visible dans le hero.
- Les montants sont au format français : espace fine insécable entre les milliers, espace insécable avant la devise.

**Technique.**
- Une seule horloge (requestAnimationFrame) calcule toute la scène à partir du temps de la boucle. La reprise après une pause se fait exactement là où l'animation s'était arrêtée.
- Seules les propriétés `transform` et `opacity` changent.
- `will-change` n'est actif que pendant la lecture.
- Le flou des logos à l'arrière est statique : aucun filtre n'est animé.

**Fichiers.**
- `resources/js/Components/home/HeroAnimation.tsx` : le composant.
- `resources/js/config/hero-animation.ts` : la configuration (durées, montants, opérations, orbite, logos).

**Accessibilité.**
- **Mouvement réduit.** Image fixe : solde final de 1 430 000 CDF, coche « Reçu », les quatre logos Mobile Money alignés sous le téléphone.
- **Pause automatique** hors écran et quand l'onglet est masqué. Le bouton pause / lecture (44 px) est conservé.
- **Lecteurs d'écran.** La scène est en `aria-hidden`. Une légende fixe est lue une seule fois.
- **Mise en page.** Le cadre est réservé, sans aucun décalage.

**Mobile.** La même animation s'affiche, mise à l'échelle dans un cadre de 240 × 240 px (la hauteur de l'ancienne image), avec une orbite resserrée et des pastilles agrandies. Le reste de la mise en page mobile n'est pas modifié.

**Chargement.**
- Les logos sont chargés après le premier affichage, quand le navigateur est disponible.
- Toutes les images sont locales.
- Aucun script externe n'est ajouté.

## Logos

Les sources et la date de consultation sont détaillées dans `LOGOS.md`.

**Logos obtenus** (fichiers officiels, sans redessin ni recoloration) :
- **M-Pesa** : site M-Pesa Africa. Partie Vodacom (RDC) recadrée.
- **Orange Money** : site Orange RDC. Le pictogramme est affiché tel que le site d'Orange le montre.
- **Bitcoin** : bitcoin.org. Symbole extrait du logotype.
- **Tether (USDT)** : page média de Tether.
- **Ethereum** : page des ressources de marque d'ethereum.org.

**Logos manquants** (remplacés par un cercle neutre portant le nom) :
- **Airtel Money** et **Afrimoney** : aucun fichier de logo trouvé sur les sites officiels consultés.
- **USDC** : le site de Circle refuse les requêtes automatiques.

Pour les intégrer plus tard, déposez les fichiers officiels dans `public/images/paiements/` et renseignez le champ `logo` dans la configuration.

## Résultats

- **Compilation.** `npm run build` a été lancé et `public/build` correspond aux sources. La compilation témoin, faite hors du dépôt à partir d'une copie propre de l'index Git, est identique octet pour octet (mêmes empreintes, voir le message de réponse).
- **Test navigateur** `tests/browser/hero-animation.mjs`, exécuté contre un serveur Linux (conteneur `php:8.4-cli`). Tous les contrôles sont réussis :
  - aucun débordement horizontal à 360, 768, 1280 et 1440 px, et aucun décalage de mise en page dû au hero ;
  - démarrage, puis une boucle complète sans erreur dans la console, à 1440 et à 360 px ;
  - le compteur va de 1 250 000 à 1 430 000 CDF puis revient au départ ;
  - aucune mention FCFA ;
  - les libellés « Mobile Money » et « Crypto » apparaissent au bon moment ;
  - pause et reprise : hors écran, onglet masqué, bouton ;
  - mouvement réduit correct.
- **Profondeur.** Elle a été vérifiée par captures à vingt instants, en recouvrant les éléments d'une couleur témoin. Les billets et les logos à l'arrière ne laissent aucun pixel sur l'écran du téléphone, et les logos à l'avant restent visibles devant lui.
- **Fluidité** mesurée avec requestAnimationFrame sur 5 s :
  - 60 images/s sur ordinateur ;
  - 60 images/s à 360 px avec le processeur ralenti quatre fois ;
  - aucune image au-delà de 34 ms dans les deux cas.
- **Tests PHP.** `php artisan test` donne 2 tests réussis.
- **Captures** (dans ce dossier) :
  - `temps1-*.png`, `temps2-*.png`, `temps3-*.png` : les trois temps ;
  - `mobile-temps*.png` : le mobile ;
  - `mouvement-reduit.png` : l'image fixe.

## Limites

- **Fluidité.** Elle a été mesurée dans Chromium sans interface, avec un ralentissement simulé du processeur. Elle n'a pas été mesurée sur un vrai téléphone.
- **Géométrie liée à la photo.** Les coins de l'écran, le contour du téléphone et la position des calques sont relevés sur `phone-mockup.png`. Si la photo change, il faut refaire les calques et reprendre ces coordonnées.
- **Bas de l'écran.** L'en-tête bleu et la barre de navigation de la photo sont conservés. Seule la zone de contenu est redessinée.
- **Petits écrans.** Les noms des emplacements neutres (Airtel Money, Afrimoney, USDC) sont petits sur mobile.
- **Fichiers inutilisés.** `phone-hero-2.png` (ancienne image mobile) et `phone-mockup.png` ne sont plus affichés. Ils restent dans le dépôt, le second comme source des calques.
- **Styles en ligne.** Aucune politique de sécurité de contenu n'est définie dans le dépôt. Les positions et transformations sont appliquées par JavaScript (CSSOM), ce qu'une politique `style-src` sans `unsafe-inline` n'interdit pas.

## Commandes pour Patrick

```
git tag -a v0.6-hero-animation hero-animation-v2 -m "Animation du hero, version 2"
git push origin hero-animation-v2
git push origin v0.6-hero-animation
```

Déploiement, sur le serveur :

```
git fetch origin --tags
git checkout -B deploy v0.6-hero-animation
php8.4 artisan optimize:clear
```

Puis recharger `php8.4-fpm`.
