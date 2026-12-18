# Nouveau design repris dans le site Laravel

Branche `next-vers-laravel`, créée depuis `hero-mobile-logos` (tag `v0.26-hero-mobile-logos`,
0a34310). La comparaison complète avec la maquette, faite avant toute modification, est dans
[INVENTAIRE.md](INVENTAIRE.md).

L'architecture ne change pas : Laravel, Inertia, React, Tailwind, `public/build` commité.
Aucune dépendance, police, adresse externe ni image n'a été ajoutée.

## Ce qui est porté

| Page | Changement |
|---|---|
| Toutes | Couleurs, titres, cartes à ombre pleine, tuiles en relief, bandes blanc / bleu clair ; fin de page commune (« Rapprochez-vous de ceux qui comptent. ») avec un paysage dessiné, fondu dans le pied de page |
| Accueil | « Nos services » sur un panneau bleu, en lignes (à partir de 768 px ; tuiles serrées gardées sur mobile) |
| Accueil | Nouvelle section « Déposez, envoyez, payez. » : trois cartes avec un écran dessiné |
| Accueil | Nouvelle bande sombre pour les commerçants, avec un comptoir dessiné. Avec la précédente, elle remplace « Pour qui ? » |
| Accueil | « Chaque opération suit le même chemin. », « Rien ne part sans votre accord. » et « Vos questions, nos réponses. » : mêmes contenus, nouveaux titres et nouvelle disposition |
| Services | Haut de page bleu, « Un solde, et tout ce qu'il permet. » ; fiches au nouveau style |
| Transactions | Haut de page bleu, étapes à grands numéros ; douze fiches gardées |
| Aide | Haut de page bleu avec la recherche ; questions en deux colonnes |
| À propos | Haut de page bleu, « L'argent doit rapprocher, pas compliquer. » ; gestes en liste ; téléphone dessiné |

Les textes sont dans `lang/fr/`. Les dessins sont des composants
(`resources/js/Components/visuels/`), sans fichier image.

Une correction au passage : les liens de la navigation rapide de Services et de Transactions
mesuraient 20 px de haut. Ils en font maintenant 52, sans changer la hauteur de la barre.

## Ce qui n'est pas porté, et pourquoi

- **Hero, menu, pied de page et page 404 :** versions actuelles validées, non modifiées.
- **Section Pays de la maquette :** la Couverture validée garde son contenu, ses slides et sa
  place. Seuls ses titres, ses cartes et son fond prennent le nouveau style.
- **Bandeau défilant des chiffres clés et son bouton de pause :** les chiffres doivent rester
  visibles à l'ouverture sur mobile.
- **Faisceau de courbes et points en mouvement :** le site n'a aucun arc ni particule animés.
- **Panneaux translucides à flou :** remplacés par des panneaux opaques, pour la fluidité.
- **Catalogue court de Services :** déjà couvert, plus complètement, par les fiches actuelles.
- **Textes non vérifiables :** voir « À CONFIRMER PAR PATRICK ».

## Conflits avec les décisions validées

Dans chaque cas, le site actuel gagne. Détail au § 7 de l'inventaire.

| Conflit | Résolution |
|---|---|
| 1. Coins bas du hero sur fond bleu | hero intact |
| 2. Menu avec panneau « Services » et nouvelles entrées | menu actuel |
| 3. Pied de page sombre, liens légaux fixes | pied de page actuel |
| 4. Services en trois groupes, noms changés | douze services, ordre et textes actuels |
| 5. Section Pays différente, placée plus bas | Couverture actuelle, après « Chiffres clés » |
| 6. Chiffres clés en bas de page, avec pause | place et compteurs actuels |
| 7. Courbes et points animés | dessins fixes |
| 8. Flou d'arrière-plan | panneaux opaques |
| 9. Boutons à coins de 4 px | 12 px, comme le menu |
| 10. Autre texte de page 404 | page actuelle |
| 11. Textes écrits dans les composants | textes dans `lang/fr/` |

## Poids des pages

Octets transférés, page parcourue en entier, sans compression du serveur.

| Page | 390 px, avant → après | 1440 px, avant → après |
|---|---|---|
| Accueil | 809 → 855 Ko (+46) | 792 → 831 Ko (+39) |
| Services | 6 245 → 4 689 Ko (-1556) | 6 223 → 4 667 Ko (-1556) |
| Transactions | 16 313 → 14 715 Ko (-1598) | 16 302 → 14 704 Ko (-1598) |
| Aide | 515 → 536 Ko (+21) | 508 → 529 Ko (+21) |
| À propos | 487 → 511 Ko (+24) | 480 → 504 Ko (+24) |

Le budget de l'accueil (100 Ko de plus au maximum) est respecté. L'ajout vient du code des
nouveaux dessins. Services et Transactions s'allègent d'environ 1,6 Mo : leur image de fond de
haut de page n'est plus chargée. Elles restent lourdes (4,7 et 14,7 Mo), à cause d'images PNG
déjà présentes avant cette branche.

## Tests

Faits sur une copie propre du commit, servie en PHP seul, sans Node, après
`php artisan optimize`. Ordinateur sur secteur.

| Test | Contrôles réussis | Échecs |
|---|---|---|
| `php artisan test` | 17 tests | 0 |
| `hero-identique` | 39 | 0 |
| `style-sections` | 290 | 0 |
| `couverture` | 112 | 0 |
| `couverture-defilement` | 43 | 0 |
| `pages` | 214 | 0 |
| `contenu-conserve` | 16 | 0 |
| `correctifs-accueil` | 42 | 0 |
| `finitions-pro` | 191 | 0 |
| `hero-sans-boutons` | 13 | 0 |
| `chiffres-visibles` | 32 | 0 |
| `pied-de-page` | 181 | 0 |
| `logos` | 82 | 0 |
| `scene-pos` | 106 | 0 |
| `hero-animation` | 562 | 0 |
| `animations-site` | 279 | 0 |
| `next-vers-laravel` | 371 | 0 |

- **Hero :** identique au pixel près (`hero-identique`).
- **Build :** une seconde construction, depuis une copie propre du commit (Node 22.23 sous
  Docker), donne exactement le même `public/build`.

Les tests de fluidité ont tourné trois à la fois, sur un ordinateur à huit cœurs. Aucun test
n'a été fait sur un vrai téléphone ni sur le serveur.

### Tests modifiés

| Test | Changement | Raison |
|---|---|---|
| `style-sections` | valeurs du nouveau style (titres, cartes, marges, fonds) ; ordre des sections ; titres des sections en deux colonnes admis, au même style ; largeur de 1280 px admise pour deux sections ; alternance des fonds vérifiée sur toutes les bandes | nouveau design |
| `style-sections` | poids comparé à la v0.26, marge de 100 Ko (avant : v0.18, 50 Ko) | budget de cette mission |
| `hero-animation`, `logos` | marge de 100 Ko sur la v0.26, à la place de 10 Ko sur la v0.24 et 5 Ko sur la v0.25 ; la marge de 60 Ko sur la v0.23 reste | idem |
| `hero-animation` | en mouvement réduit, un logo affiché plus bas dans la page n'est plus compté comme demandé par l'animation | trois opérateurs figurent dans la nouvelle section |
| `contenu-conserve` | trois textes remplacés, trois morceaux d'anciens titres et deux images de fond retirés | hauts de page de Services, Transactions et Aide |
| `animations-site` | deux fonds bleus lumineux au lieu de trois ; au survol, les lignes de services s'éclairent en blanc, et l'ombre est vérifiée sur une carte blanche | panneau « Ouvrir votre compte » remplacé ; services sur fond bleu |
| `pages` | sélecteur des avantages de Transactions | classe changée |
| `next-vers-laravel` | **nouveau** : sections et textes attendus, débordement, images, console, requêtes externes, liens, cibles, tailles, contraste, aux six largeurs ; mouvement réduit à 390 et 1280 px | demandé |

Aucun test PHP n'a été modifié.

## À CONFIRMER PAR PATRICK

### À régler avant l'ouverture au public

1. **Couverture.** Pays, opérateurs, frais et fourchette de 200 à 9 999 999 CDF viennent de
   saspay.me. À remplacer par les données de KinPay Cash, ou à retirer.
2. **Services.** Virement bancaire, Puce NFC, Crypto et PayPal sont présentés comme disponibles,
   sans confirmation. Pour la crypto, une vérification auprès de la Banque centrale du Congo est
   nécessaire.
3. **WhatsApp.** Le lien du Centre d'aide mène toujours à un numéro factice
   (`243XXXXXXXXX`). Il existait avant cette branche et n'a pas été modifié. Fournir le numéro
   ou faire retirer le lien.
4. **Boutiques d'applications.** Les deux badges du hero gardent leurs adresses provisoires.
   Ailleurs, les boutons restent masqués tant que `.env` n'en donne pas.
5. **Coordonnées.** L'adresse « Immeuble KinPay, Limete » et `support@kinpay.cd` sont à vérifier.
6. **Droits des logos.** M-Pesa, Orange Money et Airtel Money apparaissent en plus dans un écran
   dessiné de l'accueil. Les droits d'usage de tous les logos de tiers restent à vérifier.
7. **Logos manquants.** USDC, BNB et Solana.

### Textes à valider

- « Commerçants, encaissez vos clients. » (accueil)
- « Déposez, envoyez, payez. » et les textes des trois cartes (accueil)
- « Un solde, et tout ce qu'il permet. » (Services)
- « L'argent doit rapprocher, pas compliquer. » et « Quatre gestes, un même solde. » (À propos)
- « Rapprochez-vous de ceux qui comptent. » (fin de page)
- Les écrans dessinés montrent 25,00 USD et « Boutique Gombe », déjà présents dans l'animation
  du hero. Une mention indique sous les trois cartes que ce sont des exemples.
- Affirmations déjà en ligne, gardées telles quelles : « 25K+ », « 1M+ », « 99,9% », « Faibles
  frais », « Transactions quasi instantanées », « Services disponibles partout ».

### Différence de hero à trancher

Même texte, mêmes boutons, même animation. Seule différence dans la maquette : sous les coins
arrondis du bas, on voit le bleu de la section suivante au lieu du blanc. Le hero n'a pas été
touché.

### Textes de la maquette non portés

| Texte | Fichier (`site-next/src/`) |
|---|---|
| « Sans guichet » ; « Son numéro ou son e-mail suffit. » | `components/accueil/Gestes.tsx` |
| « 50,00 USD », « 120,00 USD », « Maman Kiese » | `components/accueil/Gestes.tsx` |
| « Commerçants, encaissez sans changer vos habitudes. » | `components/accueil/Commercants.tsx` |
| « Un numéro de téléphone ou une adresse e-mail suffit pour ouvrir votre compte. » | `components/Final.tsx` |
| « Payer par puce NFC, sans insérer de carte. » | `app/services/page.tsx` |
| « Des forfaits Internet locaux, régionaux ou internationaux, activés depuis l'application. » | `app/services/page.tsx` |
| « RDC », étiquette du service Mobile Money | `components/accueil/Index.tsx` |
| « de frais, au minimum » ; « Carte bancaire : 5 %. » | `components/accueil/Pays.tsx` |
| « Conditions d'utilisation » et « Politique de confidentialité » en liens fixes | `components/Pied.tsx` |

## Captures

Pages entières, en mouvement réduit. « Avant » est la v0.26.

| Page | 390 px | 1280 px |
|---|---|---|
| Accueil | [avant](avant-accueil-390.jpg), [après](apres-accueil-390.jpg) | [avant](avant-accueil-1280.jpg), [après](apres-accueil-1280.jpg) |
| Services | [avant](avant-services-390.jpg), [après](apres-services-390.jpg) | [avant](avant-services-1280.jpg), [après](apres-services-1280.jpg) |
| Transactions | [avant](avant-transactions-390.jpg), [après](apres-transactions-390.jpg) | [avant](avant-transactions-1280.jpg), [après](apres-transactions-1280.jpg) |
| Aide | [avant](avant-aide-390.jpg), [après](apres-aide-390.jpg) | [avant](avant-aide-1280.jpg), [après](apres-aide-1280.jpg) |
| À propos | [avant](avant-apropos-390.jpg), [après](apres-apropos-390.jpg) | [avant](avant-apropos-1280.jpg), [après](apres-apropos-1280.jpg) |

## Mise en ligne (non faite)

Rien n'a été poussé, étiqueté ni déployé.

```sh
git tag -a v0.27-next-laravel -m "Nouveau design des cinq pages" next-vers-laravel
git push origin next-vers-laravel
git push origin v0.27-next-laravel
```

Sur le serveur, en root, dans le dossier du site :

```sh
git fetch origin --tags
git checkout -B deploy v0.27-next-laravel
php8.4 artisan optimize:clear
php8.4 artisan optimize
systemctl reload php8.4-fpm
```

Retour en arrière : les mêmes commandes avec `v0.26-hero-mobile-logos`.

Le tag contient aussi tout l'historique précédent, jusqu'à `v0.26-hero-mobile-logos` compris.
Si le serveur est sur une version plus ancienne, ces changements arrivent en même temps. Aucune
migration ni variable `.env` nouvelle.
