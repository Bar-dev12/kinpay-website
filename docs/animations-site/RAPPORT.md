# Animations du site

Branche `animations-site`, créée depuis `hero-animation-v2`.

Le contenu ne change pas : mêmes textes, images, liens, ordre des sections et couleurs. Seul du mouvement est ajouté. La direction est décrite dans `DIRECTION.md`.

## Ce qui a été animé

**Sur toutes les pages**
- **Arrivée.** Le contenu arrive en fondu avec un léger glissement, en moins d'une demi-seconde, sans rien bloquer.
- **Changement de page.** La page part et la suivante arrive de la même façon. Le retour en haut se fait pendant que le contenu est masqué : aucun saut, aucun clignotement.
- **Barre de navigation.** Elle reste en haut, s'efface quand on descend et revient dès qu'on remonte. Après quelques pixels, son fond passe en verre dépoli. Elle reste affichée tant que le menu mobile est ouvert.
- **Barre de progression.** Une fine barre de lecture, en haut de la page, aux couleurs de la marque.
- **Titres.** Le titre principal se révèle ligne par ligne derrière un masque, avec un léger flou qui se résorbe. Les titres de section font de même à leur arrivée à l'écran. À la fin, le texte d'origine est remis tel quel.
- **Blocs et cartes.** Ils entrent au défilement : fondu, glissement et légère mise à l'échelle, en cascade.
- **Cartes, sur ordinateur.** Un reflet de verre et une bordure lumineuse suivent la souris.
- **Icônes au trait.** Elles se dessinent à leur apparition.
- **Boutons et badges.** Au survol, un balayage de lumière passe et la flèche glisse. Au toucher, un léger enfoncement.
- **Hero.** Il porte un fond financier :
  - des courbes de flux qui dérivent ;
  - des points de données qui s'allument ;
  - une grille de graphique en parallaxe.

  Le contraste est très faible.
- **Pied de page.** Les colonnes entrent en cascade et le filet se trace.

**Accueil**
- **Hero.** Le titre apparaît, puis le texte, les avantages, les boutons de téléchargement et enfin la scène animée, qui reste l'élément fort de l'écran. Le fond y est plus discret qu'ailleurs.
- **Séparateurs.** Les traits qui encadrent les titres se tracent comme une petite courbe de cours, qui s'efface ensuite pour laisser le trait d'origine.
- **Chiffres clés.** « 25K+ » et « 99,9% » montent jusqu'à leur valeur, une seule fois, au format français. « 1M+ » et « 24/7 » ne se prêtent pas à une montée : ils apparaissent simplement.
- **Bandeau bleu de confiance.** Il reçoit le même fond financier, en clair sur bleu.

**Transactions**
- Les huit cartes entrent au défilement. Leurs images ont une parallaxe légère sur ordinateur.
- La barre secondaire collante se place sous la barre de navigation quand celle-ci revient.
- Le panneau final reçoit le fond financier.

**Services**
- Les titres de catégorie se révèlent ligne par ligne, avec leur description.
- Les grandes images ont une parallaxe légère. Les cartes entrent en cascade.
- La barre secondaire se comporte comme sur Transactions.

**Aide**
- Les catégories et les questions entrent en cascade, de même que les deux colonnes du formulaire de contact.
- La recherche n'est pas modifiée.

## Système

**Aucune dépendance ajoutée.** Le système utilise CSS, IntersectionObserver et les animations Web du navigateur.

**Fichiers**
- `resources/js/config/motion.ts` : durées, courbes, délais et intensités.
- `resources/js/lib/mouvement.ts` : préférences du visiteur, observation, pause des boucles, défilement.
- `resources/js/lib/nombres.ts` : lecture et format des chiffres clés.
- `resources/js/Components/motion/` : les effets :
  - `Reveal`, `SplitLines`, `Counter`, `IconDraw`, `Separator` ;
  - `FinanceBackground`, `Parallax`, `GlassCard`, `NavbarMotion`, `PageTransition` ;
  - `ScrollProgress`, `Marquee` ;
  - `regles.ts` : où chaque effet s'applique ;
  - `MotionScene.ts` : l'orchestration.
- `resources/css/motion.css` : les styles, actifs seulement une fois le script lancé.

**Aucune page modifiée.** Les règles suivent la structure commune des pages. Seuls deux fichiers existants changent :
- `PublicLayout.tsx`, qui branche le système ;
- `StatsSection.tsx`, qui marque les chiffres clés d'un attribut.

**Principes**
- **Contenu visible par défaut.** L'état de départ d'une animation est tenu par l'animation elle-même, jamais par une classe. Sans script, ou si une animation échoue, tout le contenu reste affiché.
- **Retour à l'état d'origine.** À la fin de chaque animation, l'élément redevient exactement ce qu'il était.
- **Propriétés animées.** Les boucles n'animent que `transform` et `opacity`. Le flou des titres est joué une seule fois et n'est jamais en boucle.
- **Pause automatique.** Les boucles s'arrêtent hors de l'écran et quand l'onglet est masqué.
- **Mouvement réduit.** Il ne reste que des fondus de 160 ms. Il n'y a ni découpage des titres, ni boucle, ni parallaxe, et la barre ne s'efface pas.
- **Mobile.** L'intensité est réduite : moins de points, des glissements plus courts, pas de flou sur les titres, pas de parallaxe d'image, pas d'effet de survol.

**Bande défilante.** Le composant `Marquee` est prêt, avec une boucle continue, un ralentissement au survol, des bords fondus et une pause hors de l'écran. Le site ne contient aucune bande de logos de partenaires : il n'est donc utilisé nulle part. En ajouter une aurait changé le contenu.

## Résultats

**Compilation**
- `npm run build` a été lancé et `public/build` correspond aux sources.
- La compilation témoin, faite hors du dépôt à partir d'une copie propre de l'index Git, est identique octet pour octet.

**Tests navigateur** dans `tests/browser/`, exécutés contre un serveur Linux (conteneur `php:8.4-cli`) :
- **`contenu-inchange.mjs`** compare le texte visible, les liens, les images et les fonds aux 4 largeurs (360, 768, 1280 et 1440 px) des 4 pages publiques. La référence (`reference/contenu.json`) a été relevée avant toute modification. Les 16 relevés sont identiques.
- **`animations-site.mjs`** : 148 contrôles réussis.
  - aucun débordement horizontal ;
  - aucune nouvelle erreur de console ;
  - DOM rendu tel quel après les animations ;
  - CLS de 0 à 0,0032 selon la largeur ;
  - chiffres clés corrects ;
  - mouvement réduit correct ;
  - contenu complet si les animations sont indisponibles ou échouent en cours de route ;
  - barre de navigation et transitions entre pages correctes.
- **`hero-animation.mjs`** (mission précédente) : toujours réussi.

**Fluidité**, mesurée par requestAnimationFrame sur 5 s, au repos puis en défilant toute la page (accueil et transactions) :

| Écran | Au repos | En défilant | Images au-delà de 34 ms |
| --- | --- | --- | --- |
| Ordinateur (1440 px) | 57 à 60 images/s | 60 images/s | aucune |
| 360 px, processeur ralenti quatre fois | 60 images/s | 60 images/s | aucune |

**Tests PHP.** `php artisan test` donne 2 tests réussis.

**Poids compilé** (gzip) :

| Fichier | Avant | Après | Écart |
| --- | --- | --- | --- |
| JavaScript, total | 127,96 Ko | 134,68 Ko | + 6,72 Ko |
| CSS | 13,15 Ko | 14,59 Ko | + 1,44 Ko |

- Aucune requête réseau ajoutée : le système est dans le fichier commun déjà chargé par chaque page.
- Aucune image du site n'est modifiée.

**Captures** (dans ce dossier) : `accueil-*`, `transactions-*`, `services-*` et `aide-*`. Chaque page a trois captures (début, milieu et fin du défilement), sur ordinateur et sur mobile. Elles sont sans métadonnées.

## Limites

- **Sans JavaScript.** Le site n'a pas de rendu côté serveur : sans JavaScript, les pages étaient déjà vides avant cette branche, et le restent. Le test le vérifie autrement : le DOM pris juste après l'arrivée du script, éléments en attente compris, est relu sans script. Aucun texte n'y est masqué.
- **Images absentes.** Treize images citées par les données de la page Services n'existent pas dans le dépôt (par exemple `/images/services/mpesa.png`). Elles renvoient une erreur 404, comme avant. Les tests les écartent des erreurs de console, puisqu'elles figurent dans la référence.
- **Contenu ajouté après le chargement.** Les résultats de recherche de l'aide, par exemple, s'affichent sans animation d'entrée.
- **Fluidité.** Elle a été mesurée dans Chromium sans interface, avec un ralentissement simulé du processeur. Elle n'a pas été mesurée sur un vrai téléphone.
- **Verre dépoli.** Le flou d'arrière-plan de la barre dépend du navigateur. Là où il n'est pas pris en charge, la barre reste bleue, légèrement transparente.

## Commandes pour Patrick

```
git tag -a v0.7-animations-site animations-site -m "Animations du site"
git push origin animations-site
git push origin v0.7-animations-site
```

Déploiement, sur le serveur :

```
git fetch origin --tags
git checkout -B deploy v0.7-animations-site
php8.4 artisan optimize:clear
```

Puis recharger `php8.4-fpm`.
