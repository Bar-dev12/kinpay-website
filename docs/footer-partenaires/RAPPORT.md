# Nouveau pied de page

Branche `footer-partenaires`, créée depuis `next-vers-laravel` (tag `v0.27-next-laravel`,
23c2827). Le pied de page est refait d'après la maquette de Patrick : sa mise en page et son
style, avec seulement du contenu réel. Le hero et le reste des pages ne changent pas.

**La maquette n'a pas pu être ouverte :** le fichier `91a141f5-image.png` n'était pas présent
sur l'ordinateur. Le travail suit sa description écrite. Patrick doit donc comparer le résultat
à son image.

## Captures

« Avant » est la v0.27. Images prises en mouvement réduit.

| Largeur | Avant | Après |
|---|---|---|
| 390 px | [avant](avant-390.jpg) | [après](apres-390.jpg) |
| 768 px | [avant](avant-768.jpg) | [après](apres-768.jpg) |
| 1280 px | [avant](avant-1280.jpg) | [après](apres-1280.jpg) |

## De la maquette au site

| Élément de la maquette | Sur le site |
|---|---|
| Fond en dégradé de bleus | Repris, du bleu `#0646D8` au bleu nuit, dans la suite du paysage de fin de page |
| Logo, phrase, présentation | Repris : « Votre argent vous accompagne partout. » et la présentation déjà en ligne |
| Trois colonnes à pastille et chevrons | Reprises, avec les seuls liens qui existent |
| Filet jaune | Repris, `#EAB308`, estompé vers les bords |
| « Nos partenaires de paiement », logos en tuiles | Repris avec les 17 logos disponibles, dans le style des tuiles de la Couverture |
| Cadre des cryptos | Repris à partir de 768 px. Écrit « Crypto-monnaies », comme ailleurs sur le site |
| Carte de l'Afrique en points | Reprise à partir de 1024 px, sans les liaisons lumineuses : le site n'a ni arc ni particule. Tracée d'après Natural Earth (domaine public), 8 Ko |
| « Disponible dans tous les pays d'Afrique » et drapeaux | **Non affichée.** Prête et désactivée, voir (a) |
| Trois mentions du bas | Trois phrases déjà présentes sur le site : « Sécurisée. Fiable. Rapide. », « Vos données sont protégées », « Rien ne part sans votre accord. » |
| Ligne de droits | « © 2026 KinPay Cash. Tous droits réservés. », année calculée |
| Boutons des boutiques, réseaux sociaux | Masqués tant que leur adresse n'est pas réglée, comme avant |

Sur mobile : logo et phrase, huit liens sur deux colonnes, une seule zone de logos et la ligne
de droits. Ni carte, ni cadre crypto, ni mentions.

### Liens

| Colonne | Affichés | Omis |
|---|---|---|
| À propos | Notre entreprise, Nos services | Carrières, Actualités : pages inexistantes |
| Aide & support | Centre d'aide, FAQ (questions de l'accueil), Contactez-nous (formulaire de l'Aide), Sécurité (section de l'accueil) | Signaler un problème : page inexistante |
| Liens rapides | Créer un compte, Se connecter | Tarifs & frais, Vérifier une transaction : pages inexistantes. Conditions, Confidentialité et Mentions légales : adresses non réglées |

Le lien « Transactions » de l'ancien pied de page n'y est plus ; il reste dans le menu.

### Logos

| Groupe | Affichés |
|---|---|
| Cartes, transferts et banques | Ria, Western Union, MoneyGram, PayPal, Visa, Mastercard, Alibaba, Equity BCDC, Rawbank |
| Mobile Money | M-Pesa, MTN MoMo, Orange Money, Airtel Money, Afrimoney |
| Crypto-monnaies | Bitcoin, Ethereum, Tether (USDT) |

Ce sont les fichiers du dépôt, ni rognés ni recolorés, chargés à l'approche de l'écran.

**Logos de la maquette manquants :** TMB, bague NFC, PIB Mobile, XRP, Cardano, Solana, Tron,
Litecoin, USDC, BNB. Aucun n'a été remplacé ni imité. Le dépôt contient un fichier `tmb.jpg` et
un fichier `pple-mobile.jpg` (PPLE Mobile, peut-être le « PIB Mobile » de la maquette) : ils ne
sont pas affichés, car ces services ne sont pas confirmés.

## Hauteur et poids

| Largeur | Avant | Après |
|---|---|---|
| 360, 390 et 412 px | 320 px | 486 px (limite : 520) |
| 768 px | 854 px | 1176 px |
| 1280 et 1440 px | 546 px | 686 px |

Octets transférés, page parcourue en entier, sans compression du serveur.

| Page | 390 px, avant → après | 1440 px, avant → après |
|---|---|---|
| Accueil | 855 → 860 Ko (+5) | 831 → 857 Ko (+26) |
| Services | 4 689 → 4 710 Ko (+21) | 4 667 → 4 703 Ko (+36) |
| Transactions | 14 715 → 14 733 Ko (+18) | 14 704 → 14 738 Ko (+33) |
| Aide | 536 → 557 Ko (+21) | 529 → 566 Ko (+37) |
| À propos | 511 → 537 Ko (+25) | 504 → 544 Ko (+40) |

L'ajout sur l'accueil reste sous la limite de 40 Ko. Aucune dépendance, police ni adresse
externe n'a été ajoutée.

## Un défaut corrigé au passage

Sur Services et Transactions, la barre de catégories qui reste en haut de l'écran passait
devant le pied de page dès que celui-ci était plus haut que l'écran, et cachait des liens. Cela
arrivait déjà avant sur certaines tablettes. Le pied de page passe maintenant devant elle.

## Tests

Faits sur une copie propre du commit, servie en PHP seul, sans Node, après
`php artisan optimize`.

| Test | Contrôles réussis | Échecs |
|---|---|---|
| `php artisan test` | 21 tests | 0 |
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
| `pied-de-page` | 624 | 0 |
| `logos` | 84 | 0 |
| `scene-pos` | 106 | 0 |
| `hero-animation` | 564 | 0 |
| `animations-site` | 279 | 0 |
| `next-vers-laravel` | 371 | 0 |

- **Hero :** identique au pixel près, aux six largeurs.
- **Fluidité :** 60 images/s en défilant, à 1440 px et à 360 px avec un processeur ralenti ×4 (accueil et
  Transactions). Aucun décalage de mise en page (CLS nul).
- **Alimentation :** l'ordinateur était sur batterie pendant tous les tests. La fluidité reste à
  remesurer sur secteur.
- **Build :** une seconde construction, depuis une copie propre du commit (Node 22 sous Docker),
  donne exactement le même `public/build`.
- **Réglages facultatifs :** affichage regardé aussi avec les adresses légales, les boutiques, les
  réseaux et la bande des pays activés, à 360, 390, 768 et 1280 px : aucun débordement. Le pied
  de page mobile dépasse alors 520 px (774 px à 390 px avec tout activé).

Aucun test n'a été fait sur un vrai téléphone ni sur le serveur.

### Tests modifiés

| Test | Changement | Raison |
|---|---|---|
| `pied-de-page` | réécrit : contenu, liens, logos, mise en page, cibles, tailles, contraste et ancres, sur cinq pages et six largeurs. La comparaison au pixel et ses 15 images de référence sont retirées | l'ancien pied de page n'existe plus |
| `pages` | hauteur du pied de page mobile : 520 px au plus au lieu de 450 | limite de cette mission |
| `contenu-conserve` | « Contact » peut devenir « Contactez-nous », et « À propos » « Notre entreprise ». Titres « Produits » et « Entreprise » et quatre liens vers /services retirés, une seule fois chacun | colonnes changées |
| `correctifs-accueil` | suit le lien « Contactez-nous » | lien renommé |
| `finitions-pro` | un seul logo KinPay dans le code du pied de page, au lieu de deux | une seule disposition |
| `logos` | quatre logos de l'animation du hero sont aussi contrôlés dans le pied de page | nouveaux logos affichés |
| `logos`, `hero-animation` | marge de poids sur la v0.23 portée de 60 à 70 Ko ; nouvelle limite de 40 Ko sur la v0.27 | budget de cette mission |
| `PiedDePageTest` (PHP) | **nouveau** : bande des pays désactivée, textes, fichiers des logos, poids de la carte | demandé |

Les tests `style-sections`, `animations-site` et `FinitionContenuTest` n'ont pas changé.

## À CONFIRMER PAR PATRICK

**(a) Bande des pays.** Elle ne peut être affichée qu'avec une liste de pays confirmés. Il suffit
alors de la remplir dans `config/vitrine.php` (`bande_pays`) : le nombre annoncé est celui de la
liste. « Tous les pays d'Afrique » n'est pas prévu.

**(b) Pages à créer** pour ajouter leurs liens : Tarifs & frais, Carrières, Actualités, Vérifier
une transaction, Signaler un problème.

**(c) Pages légales.** Textes et adresses des conditions d'utilisation, de la politique de
confidentialité et des mentions légales. Leurs liens apparaissent dès que l'adresse est réglée
dans `.env`.

**(d) Logos.** Fournir les fichiers manquants (liste plus haut), et vérifier le droit d'utiliser
chaque logo de tiers.

**(e) Services annoncés par les logos.** Confirmer que chacun est disponible, en particulier
PayPal, MoneyGram, Equity BCDC, Rawbank, Mastercard, Alibaba et les crypto-monnaies.
- Le titre « Nos **partenaires** de paiement » suppose un accord avec chaque marque. Sans accord,
  « Moyens de paiement » serait plus prudent (`lang/fr/commun.php`).
- Pour la crypto, une vérification juridique est nécessaire, notamment auprès de la Banque
  centrale du Congo.

**(f) Boutiques et réseaux.** Adresses de Google Play, de l'App Store et des réseaux sociaux. Les
badges actuels sont à remplacer par les badges officiels d'Apple et de Google.

**(g) WhatsApp.** « Contactez-nous » mène à l'Aide, où le lien WhatsApp utilise toujours un numéro
factice (`243XXXXXXXXX`). Ce lien existait avant cette branche.

## Mise en ligne (non faite)

Rien n'a été poussé, étiqueté ni déployé.

```sh
git tag -a v0.28-footer-partenaires -m "Nouveau pied de page" footer-partenaires
git push origin footer-partenaires
git push origin v0.28-footer-partenaires
```

Sur le serveur, en root, dans le dossier du site :

```sh
runuser -u web8 -- git fetch origin --tags
runuser -u web8 -- git checkout -B deploy v0.28-footer-partenaires
runuser -u web8 -- php8.4 artisan optimize:clear
runuser -u web8 -- php8.4 artisan optimize
systemctl reload php8.4-fpm
```

Retour en arrière : les mêmes commandes avec `v0.27-next-laravel`.

Le tag contient aussi tout l'historique précédent, donc le nouveau design des cinq pages
(`v0.27-next-laravel`). Si le serveur est sur une version plus ancienne, ces changements arrivent
en même temps. Aucune migration ni variable `.env` nouvelle.
