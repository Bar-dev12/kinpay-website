# Logos des services et nom « KinPay Cash »

Branche `logos-nom`, créée depuis `pied-mobile` (v0.16).

Le site utilise les logos déposés dans `public/images/logos` partout où un
service ou un moyen de paiement est montré, animation du hero comprise, et le
nom affiché est partout « KinPay Cash ». Dans le hero, seuls le nom et les
visuels des pastilles de l'orbite ont changé.

## Inventaire des logos

21 fichiers, tous en JPEG, tous à fond opaque, sans métadonnées. Les originaux
ne sont pas modifiés (empreintes contrôlées par `logos.mjs`).

### Utilisés (8)

| Fichier | Dimensions | Poids | Fond | Service | Où |
| --- | --- | --- | --- | --- | --- |
| `m-pesa.jpg` | 435 × 435 | 12,7 Ko | blanc | M-Pesa | orbite du hero ; accueil « Moyens de paiement » ; page Services |
| `orange-money.jpg` | 678 × 452 | 14,1 Ko | blanc | Orange Money | orbite du hero ; accueil « Moyens de paiement » ; page Services |
| `airtel-money.jpg` | 330 × 442 | 18,8 Ko | blanc | Airtel Money | orbite du hero ; accueil « Moyens de paiement » ; page Services |
| `afrimoney.jpg` | 416 × 203 | 7,5 Ko | blanc | Afrimoney | orbite du hero ; page Services |
| `visa.jpg` | 1024 × 389 | 21,0 Ko | noir | Carte Visa virtuelle | accueil « Nos services » ; pages Services, Transactions et Aide |
| `alibaba.jpg` | 224 × 224 | 7,4 Ko | carré orange, coins blancs | Alibaba | accueil « Nos services » ; pages Services et Transactions |
| `Western-union.jpg` | 2560 × 1440 | 96,7 Ko | noir | Western Union | accueil « Nos services » ; pages Services et Transactions |
| `ria.jpg` | 512 × 512 | 20,9 Ko | rond orange, coins noirs | Ria Money Transfer | accueil « Nos services » ; pages Services et Transactions |

Aucun logo n'est redessiné, recoloré, déformé, recadré ni détouré. Les logos à
fond blanc sont posés sur une tuile blanche à fin liseré ; les logos à fond noir
(Visa, Western Union, Ria) sur une tuile noire, pour que le fond du fichier se
confonde avec la tuile. Chaque logo est affiché en entier, à ses proportions.

Versions web : `public/images/logos/web/`, 40 fichiers WebP, 188 Ko au total,
moins de 10 Ko chacun, en 64, 96, 128, 192 et 320 px de large (Alibaba : 224 px
au plus, la largeur de l'original). Noms en minuscules, sans espace.

### Non utilisés (13)

| Fichier | Dimensions | Poids | Ce qu'on y voit | Raison |
| --- | --- | --- | --- | --- |
| `Equity.jpg` | 512 × 512 | 12,5 Ko | Equity BCDC | aucun service du site ne porte ce nom |
| `rawbank.jpg` | 1024 × 512 | 21,7 Ko | Rawbank | idem |
| `tmb.jpg` | 554 × 554 | 29,8 Ko | TMB | idem |
| `mastercard.jpg` | 1280 × 768 | 82,9 Ko | Mastercard | idem |
| `moneyGram.jpg` | 512 × 512 | 16,0 Ko | MoneyGram | idem |
| `mtn.jpg` | 1024 × 620 | 51,1 Ko | MTN MoMo | idem |
| `paypal.jpg` | 1080 × 608 | 20,9 Ko | PayPal | idem |
| `IMG-20261205-WA0027.jpg` | 224 × 224 | 3,7 Ko | semble une variante sombre d'Orange Money | fichier sans nom de service |
| `IMG-20261205-WA0039.jpg` | 554 × 554 | 21,0 Ko | semble le symbole MoneyGram | idem |
| `IMG-20261205-WA0040.jpg` | 447 × 447 | 15,7 Ko | semble l'icône Western Union | idem |
| `IMG-20261205-WA0048.jpg` | 512 × 512 | 21,8 Ko | hexagone avec un éclair, marque non reconnue | idem |
| `pple-mobile.jpg` | 512 × 512 | 30,5 Ko | texte peu lisible | nom de fichier et logo ambigus |
| `wifisafe.jpg` | 1080 × 720 | 90,4 Ko | le logo ne se lit pas comme le nom du fichier | idem |

### Services du site sans logo dans le dossier

Ils gardent leur image ou leur pictogramme actuel : Paiement, Transfert
d'argent, Mobile Money (rubrique générale), AliExpress, E-SIM internationale,
et les pastilles de crypto-monnaie de l'orbite.

### Hero

- Orbite : les quatre pastilles de Mobile Money (M-Pesa, Airtel Money, Orange
  Money, Afrimoney) portent les logos fournis. Nombre de pastilles, plans,
  positions, tailles, trajectoires et durées inchangés. Les pastilles de
  crypto-monnaie ne changent pas (aucun logo fourni).
- Scène POS : elle ne contient que le logo de marque ; rien n'y change.
- Les logos de l'orbite sont demandés après le premier affichage, comme avant
  (contrôlé : quatre demandes après le chargement).
- Les logos de l'orbite qui n'ont pas d'emplacement (Visa, Alibaba, Western
  Union, Ria) figurent dans « Nos services » et sur les pages intérieures.

## Captures avant / après

| Zone | 390 px | 1280 px |
| --- | --- | --- |
| Hero, avant | `avant-hero-390.png` | `avant-hero-1280.png` |
| Hero, après | `apres-hero-390.png` | `apres-hero-1280.png` |
| Nos services, avant | `avant-services-390.png` | `avant-services-1280.png` |
| Nos services, après | `apres-services-390.png` | `apres-services-1280.png` |
| Moyens de paiement, avant | `avant-moyens-390.png` | `avant-moyens-1280.png` |
| Moyens de paiement, après | `apres-moyens-390.png` | `apres-moyens-1280.png` |

## Remplacements du nom

| Fichier | Avant | Après |
| --- | --- | --- |
| `config/vitrine.php` (`marque`, reprise par tous les textes de `lang/fr`, les titres de page, les descriptions, les balises de partage, la légende de l'animation, le pied de page et le ©) | L-KinPay | KinPay Cash |
| `resources/js/config/company.ts` (`COMPANY.name`, repris par les données d'aide et de services) | L-KinPay | KinPay Cash |
| `resources/js/Components/Navigation/Navbar.tsx` (libellé du lien du logo) | KinPay - Accueil | KinPay Cash - Accueil |
| `resources/views/errors/404.blade.php` (libellé du lien du logo) | KinPay - Accueil | KinPay Cash - Accueil |
| `resources/views/errors/404.blade.php` (texte alternatif du logo) | KinPay | KinPay Cash |
| `resources/views/errors/404.blade.php` (titre) | Page introuvable | Page introuvable - KinPay Cash |
| `resources/views/emails/support-message.blade.php` | Nouvelle demande de support KinPay | Nouvelle demande de support KinPay Cash |
| `app/Mail/SupportMessageMail.php` (objet) | [KinPay Support] | [KinPay Cash Support] |
| `config/app.php` (valeur par défaut) | Laravel | KinPay Cash |
| `resources/views/welcome.blade.php` (titre par défaut) | Laravel | KinPay Cash |
| `.env.example` (`APP_NAME`) | Laravel | KinPay Cash |

Grammaire relue : « de KinPay Cash », « sur KinPay Cash », « avec KinPay
Cash » ; aucune élision à corriger. `app.tsx` et `app.blade.php` ne portent pas
de valeur par défaut propre : ils lisent `config/vitrine.php`.

Non modifiés, comme demandé : adresses web, e-mails, domaines, noms de fichiers,
identifiant de l'application, noms de classes et de variables, image du logo de
marque, texte « Chiffres clés ».

## Hero : ce qui a été comparé, ce qui est exclu

Les références de `hero-identique.mjs` ont été enregistrées sur la v0.16, puis
comparées au nouveau code : 12/12 identiques au pixel près (six largeurs, deux
états). Deux zones sont exclues de l'image, des deux côtés :

1. Les lignes de texte qui portent le nom (le paragraphe du hero et la ligne
   « Télécharger… » ; la légende pour lecteur d'écran en plus dans l'état
   animé). Le nom change, donc ses pixels aussi. Le test exige le nombre exact
   de lignes exclues, et la hauteur du hero est inchangée à chaque largeur.
2. Les 16 pastilles de l'orbite. Leur visuel change. À la place de l'image, le
   test compare leur géométrie à celle de la v0.16 : nom, plan, position,
   taille et opacité, à 0,01 px près. Les 16 sont en place.

Tout le reste du hero est comparé pixel par pixel, sans tolérance.

Le nom est plus long de trois caractères. Pour garder le même nombre de lignes,
donc la même hauteur de bloc, deux lignes de texte débordent un peu plus à
droite dans leur colonne : le paragraphe entre 768 et 1023 px (12 px), la ligne
« Télécharger… » sous 640 px (20 px). Aucun bloc ne bouge.

## Poids de l'accueil

| Largeur | Avant (v0.16) | Après | Limite (avant + 150 Ko) |
| --- | --- | --- | --- |
| 1440 px | 838 Ko | 762 Ko | 988 Ko |
| 390 px | 850 Ko | 778 Ko | 1000 Ko |

L'accueil est plus léger qu'avant : les nouveaux logos pèsent moins que les
images de service qu'ils remplacent.

## Tests

Site servi sous Linux (`php:8.4-cli`), ordinateur branché sur secteur, fréquence
de base mesurée à 60 images/s.

| Contrôle | Résultat |
| --- | --- |
| `php artisan test` | 14 tests réussis |
| `logos.mjs` (nouveau) | 74/74 |
| `hero-identique.mjs` | 12/12 ; 16 pastilles en place |
| `pages.mjs` | 188/188 |
| `contenu-conserve.mjs` | 16/16 (28 remplacements, 22 retraits listés) |
| `correctifs-accueil.mjs` | 42/42 |
| `finitions-pro.mjs` | 191/191 |
| `hero-sans-boutons.mjs` | 13/13 |
| `chiffres-visibles.mjs` | 32/32 |
| `pied-de-page.mjs` | 181/181 |
| `scene-pos.mjs` | 106/106 |
| `hero-animation.mjs` | 41/41 ; 60 images/s à 1440 px et à 360 px processeur ralenti ×4 |
| `animations-site.mjs` | 259/259 ; CLS nul ; 60 images/s à 360 px processeur ralenti ×4 |
| Build | vues compilées supprimées ; deux builds depuis une copie propre, identiques ; build témoin identique au build commité |

`logos.mjs` contrôle : chaque fichier du dossier est listé, utilisé ou non, avec
son empreinte ; les versions web existent ; sur les cinq pages, à 360, 390 et
1280 px, aucune image cassée, logos chargés, entiers et à leurs proportions,
textes alternatifs cohérents, ancien nom absent du texte rendu ; page 404 ;
poids de l'accueil ; ancien nom absent du code source et du build ;
`.env.example` ; `robots.txt` et `sitemap.xml` inchangés.

Tests existants modifiés :

- `hero-identique.mjs` : zones exclues décrites plus haut, géométrie des
  pastilles comparée, références enregistrées sur la v0.16.
- `pied-de-page.mjs` : à partir de 768 px, les deux lignes du pied de page qui
  portent le nom sont exclues de l'image ; références enregistrées sur la v0.16
  avec la même exclusion. Le reste est comparé au pixel près.
- `contenu-conserve.mjs` : remplacement explicite de l'ancien nom par le
  nouveau dans les textes attendus, adresses des nouvelles images de service,
  lien WhatsApp qui contient le nom. Le reste du test est inchangé.
- `correctifs-accueil.mjs`, `finitions-pro.mjs`,
  `tests/Feature/FinitionContenuTest.php` : textes attendus avec le nouveau nom.

Recherche de traces, mots entiers compris, sur les lignes ajoutées ou modifiées
hors build : aucun résultat. Images sans métadonnées.

## À CONFIRMER PAR PATRICK

1. **Droits d'utilisation des logos de tiers.** Vérifier, avant l'ouverture au
   public, l'autorisation ou la charte graphique de chaque marque affichée :
   Visa, Alibaba, Western Union, Ria, M-Pesa (Vodacom), Orange Money, Airtel
   Money, Afrimoney. Certaines chartes imposent un fond, une marge ou une
   taille minimale.
2. **Logos fournis par Patrick, disponibilité dans l'application non
   confirmée :** Afrimoney, Visa, Alibaba, Western Union, Ria. Ils sont
   affichés. Afrimoney n'a pas été ajouté à la liste « Moyens de paiement pris
   en charge » de l'accueil, qui affirme une prise en charge : à ajouter si
   elle est confirmée.
3. **Fichiers ambigus, non utilisés :** `IMG-20261205-WA0027.jpg`,
   `IMG-20261205-WA0039.jpg`, `IMG-20261205-WA0040.jpg`,
   `IMG-20261205-WA0048.jpg`, `pple-mobile.jpg`, `wifisafe.jpg`. Indiquer la
   marque et le service de chacun, ou les retirer.
4. **Logos nommés mais sans service sur le site :** Equity BCDC, Rawbank, TMB,
   Mastercard, MoneyGram, MTN MoMo, PayPal. Dire s'ils correspondent à des
   services à présenter (lesquels, et avec quel texte). Le logo MTN MoMo fourni
   porte une mention de devise étrangère.
5. **Services sans logo :** AliExpress, E-SIM, crypto-monnaies, et les
   rubriques générales Paiement, Transfert d'argent, Mobile Money. Images
   actuelles conservées.
6. **Western Union en petit.** Le fichier fourni est un grand rectangle noir
   avec un logo au centre ; sans recadrage, le logo est petit dans les
   pastilles de 44 à 48 px. Un fichier cadré serré réglerait ce point.
7. **Adresse « Immeuble KinPay, Limete ».** Laissée telle quelle : c'est une
   adresse postale, pas le nom de l'application.
8. **Objet et titre des e-mails de support**, désormais « KinPay Cash ».

## Limites

- Les anciens rapports de `docs/` ne sont pas réécrits : ils décrivent l'état
  de leur version.
- Les références d'image dépendent de la version du navigateur.
- Le fichier `.env` du serveur n'est pas touché : si `APP_NAME` y est défini,
  il garde sa valeur (elle n'apparaît pas sur les pages du site).

## Commandes

```
git tag -a v0.17-logos-nom logos-nom -m "Logos des services et nom KinPay Cash"
git push origin logos-nom
git push origin v0.17-logos-nom
```

Déploiement, en root sur le serveur :

```
git fetch origin --tags
git checkout -B deploy v0.17-logos-nom
php8.4 artisan optimize:clear
systemctl reload php8.4-fpm
```
