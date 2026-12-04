# Animation du hero de l'accueil

Branche `hero-animation`, créée depuis `retour-v0.2` (état v0.2).

## Ce qui a été fait

**Animation à la place de la photo fixe (ordinateur et tablette, à partir de 768 px).**

La photo `phone-mockup.png` contient déjà le portefeuille. L'animation se superpose donc exactement à cette photo, sans dessin de portefeuille supplémentaire. Sur une boucle de 7 secondes :

1. **Sortie du portefeuille.** Trois billets stylisés et une pièce sortent de derrière la liasse du portefeuille, puis montent.
2. **Passage derrière le téléphone.** Ils glissent vers le téléphone et passent derrière son bord droit.
3. **Entrée dans l'écran.** Ils réapparaissent dans l'écran, au point d'entrée, avec une légère lueur. Ils rétrécissent et s'estompent vers la carte du solde.
4. **Crédit du solde.** Le solde passe de 1 250 000 CDF à 1 405 000 CDF, avec un compteur animé au format français.
5. **Confirmation.** La coche « Reçu » apparaît.
6. **Retour.** Le solde revient en fondu à sa valeur de départ, puis la boucle reprend sans à-coup.

**Profondeur.** La composition flotte légèrement, avec une ombre portée au sol. Deux copies découpées de la même photo (l'avant du portefeuille et le téléphone) passent devant les billets : c'est ce qui crée l'occultation.

**Billets.** Les billets sont génériques, aux couleurs de la marque (bleu `#0646D8`, marine `#071A4D`, pièce dorée). Aucun motif de monnaie réelle n'est reproduit.

**Technique.**
- React, SVG en ligne et animations Web (WAAPI).
- Seules les propriétés `transform` et `opacity` sont animées.
- Aucune bibliothèque ajoutée.

**Fichiers.**
- `resources/js/Components/home/HeroAnimation.tsx` : le composant.
- `resources/js/config/hero-animation.ts` : la configuration (durée de boucle, phases, montants, devise, textes).
- `resources/js/Pages/Home.tsx` : seule la photo de l'ordinateur est remplacée. L'image mobile, la section POS et le reste de l'accueil sont inchangés.

**Accessibilité et performance.**
- **Mouvement réduit** (`prefers-reduced-motion`) : image fixe affichant le solde final et la coche « Reçu ». Aucune animation n'est créée.
- **Pause automatique** quand le hero sort de l'écran (`IntersectionObserver`) ou quand l'onglet est masqué (`visibilitychange`).
- **Bouton pause / lecture** de 44 px, pour permettre de mettre en pause un contenu animé en continu.
- **Lecteurs d'écran.** Un texte alternatif décrit la scène. Les éléments décoratifs sont en `aria-hidden`. Le solde final est lu une seule fois, dans une légende fixe (« Solde disponible : 1 405 000 CDF, reçu. »), et non à chaque image du compteur.
- **Aucun décalage de mise en page.** Le cadre carré est réservé dès le premier rendu.
- **Aucun chargement bloquant.** La même photo est réutilisée par les calques, donc une seule requête, et aucune ressource n'est ajoutée.

**Casse des fichiers.** `phone-mockup.PNG` et `phone-hero-2.PNG` ont été renommés en minuscules avec `git mv` en deux étapes. Le code les appelait déjà en minuscules. Les liens symboliques sur le serveur ne sont plus nécessaires pour ces deux images.

**Métadonnées des images.** Les métadonnées des deux images renommées ont été supprimées avec `exiftool -all=`, y compris le bloc de provenance C2PA présent dans `phone-mockup.png`. Cette image a ensuite été ré-encodée sans perte. Les pixels sont identiques, ce qui a été vérifié par empreinte des données brutes. Git affiche donc ce fichier comme supprimé puis ajouté, et non comme renommé.

## Résultats des tests

**Compilation.** `npm run build` a été lancé, et `public/build` correspond aux sources. Une compilation témoin a été faite hors du dépôt, à partir d'une copie propre de l'index Git. Elle donne des fichiers identiques, octet pour octet, avec les mêmes empreintes :
- `app-Du-ZoXg9.js`
- `app-BmkurOmW.css`
- `Home-lwyalyax.js`

**Test navigateur** `tests/browser/hero-animation.mjs`, exécuté contre un serveur Linux (conteneur `php:8.4-cli`, système de fichiers sensible à la casse). Tous les contrôles sont réussis :
- **Largeurs.** Aucun débordement horizontal à 360, 768, 1280 et 1440 px. Aucun décalage de mise en page dû au hero.
- **Lecture.** L'animation démarre et la boucle recommence. Le compteur passe par des valeurs intermédiaires et atteint 1 405 000 CDF, au format `1 405 000 CDF` (espace fine insécable entre les milliers, espace insécable avant la devise).
- **Console.** Aucune erreur.
- **Pause et reprise.** Elles fonctionnent hors écran, quand l'onglet est masqué, et avec le bouton.
- **Mouvement réduit.** Image fixe, solde final, coche visible, aucune animation.
- **Profondeur.** Le test a été fait à quatre instants. Les billets sont recouverts d'une couleur témoin : ils sont visibles dans la scène, aucun pixel n'apparaît sur l'écran du téléphone, et un billet passe bien derrière.

**Autres vérifications.**
- `php artisan test` : 2 tests réussis.
- Les anciens noms en majuscules renvoient 404 sous Linux, et les nouveaux renvoient 200.

**Recherche de mentions** dans les fichiers ajoutés ou modifiés :
- **Textes.** Aucune occurrence.
- **Images.** Aucune métadonnée hors structure PNG, ce qui a été vérifié avec exiftool.
- **Mots de deux lettres recherchés en mot entier, dans les images** : ils existent dans les données compressées de toutes les images PNG. Ce sont des octets aléatoires, pas du texte, donc des faux positifs.
- **Faux positif dans `public/build`.** Une correspondance apparaît dans la compilation. Elle vient d'un nom de service tiers cité dans la liste des abonnements payables par carte virtuelle (page Transactions), déjà présente dans la v0.2.

**Captures** (dans ce dossier) :
- `instant-12.png` à `instant-80.png` : différents instants de la boucle.
- `mouvement-reduit.png` : le mode mouvement réduit.
- `mobile-360.png` : le mobile, inchangé.

Pour relancer le test, avec le site servi localement :

```
BASE_URL=http://127.0.0.1:8190/ node tests/browser/hero-animation.mjs
```

Variables facultatives : `PLAYWRIGHT_DIR`, `CHROMIUM_PATH`, `SCREENSHOT_DIR`.

## Limites

- **Mobile.** Le mobile (moins de 768 px) garde l'image fixe `phone-hero-2.png`, car la mise en page mobile était hors périmètre.
- **Flottement.** Toute la photo flotte, téléphone et portefeuille ensemble. Les détourer séparément aurait laissé des artefacts.
- **Géométrie liée à l'image.** Le contour du téléphone et du portefeuille a été relevé sur `phone-mockup.png`. Si cette image change, il faut reprendre les coordonnées dans le composant.
- **Carte du solde.** Elle recouvre les cartes USD et GBP de la photo.
- **Montants en FCFA.** La photo affiche des transactions en FCFA (« -25 000 FCFA », « +10 000 FCFA »). Ce n'est pas corrigé, car c'est dans l'image.
- **Fichiers en majuscules restants.** Ces fichiers non utilisés gardent leur extension en majuscules : `public/images/hero/phone-hero.PNG`, `public/images/brand/IMG_7883.PNG` et `public/images/brand/kinpay-logo.PNG`.
- **Nom d'application dans la compilation.** Il provient de `VITE_APP_NAME` (« Laravel » dans le `.env` local, comme pour la v0.2). Comportement inchangé.

## Commandes pour Patrick

Création du tag et envoi :

```
git tag -a v0.5-hero-animation hero-animation -m "Animation du hero"
git push origin hero-animation
git push origin v0.5-hero-animation
```

Déploiement : le serveur sert la branche `deploy`. Après avoir remis `deploy` sur `v0.2-liens-cps` :

```
git fetch origin --tags
git checkout -B deploy v0.2-liens-cps
git merge --ff-only v0.5-hero-animation
php8.4 artisan optimize:clear
```

Puis recharger `php8.4-fpm`.
