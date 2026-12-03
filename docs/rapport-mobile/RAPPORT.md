# Accueil complet sur mobile — rapport (branche `mobile-complet`)

Base : tag `v0.2-liens-cps` (commit f40b9c1, branche `liens-cps`). Rien n'a été poussé ni déployé.

## 1. Diagnostic

Sections de l'accueil sur ordinateur, dans l'ordre : en-tête (menu), hero « Votre argent partout avec vous », Nos services, Chiffres clés, Pourquoi L-KinPay (Pourquoi choisir / Comment ça marche), bandeau « Sécurisée. Fiable. Rapide. », pied de page.

**À 390 px, avec le code et le build de `v0.2-liens-cps`, les 7 sections sont toutes rendues** (page de 3 434 px de haut, aucune erreur JavaScript, aucun masquage). Il n'y a dans le code ni `hidden` sur une section, ni rendu conditionnel selon la largeur (pas de `useMediaQuery`, `matchMedia` ou `innerWidth`), ni animation au défilement, ni hauteur fixe. Le même résultat a été obtenu sur un serveur sensible à la casse (copie du dépôt dans un conteneur Linux), comme en production.

La disparition du bas de page n'est donc **pas reproductible à partir du dépôt**. Causes possibles, à vérifier côté téléphone et serveur :

- la version servie n'est pas celle du dépôt (branche `deploy` non mise à jour, ou ancien build dans `public/build` sur le serveur) ;
- la capture ne couvrait que le haut de la page (capture d'écran limitée à l'écran ou à une hauteur maximale) ;
- un navigateur trop ancien : Tailwind CSS 4 exige Safari 16.4 ou plus (iOS 16.4) et Chrome 111 ou plus. Sur un navigateur plus ancien, la mise en forme peut être en grande partie ignorée. Il faut noter la version d'iOS ou d'Android du téléphone utilisé.

Défauts réels constatés sur mobile et corrigés :

| Défaut | Cause |
|---|---|
| Descriptions des 8 services et des 4 chiffres clés invisibles sur mobile | `hidden md:block` |
| Hero : deux colonnes de 55 % + 60 % (115 %, coupées par `overflow-hidden`), textes de 7 px, boutons Google Play et App Store de 25 px de haut | classes de taille mobile |
| Menu mobile sans « Compte » (Se connecter / Créer un compte), pourtant présent sur ordinateur depuis v0.2 | menu mobile distinct |
| Bouton du menu (36 px), boutons du bandeau (36 px), liens Facebook, Instagram et LinkedIn (20 px) sous 44 px | classes de taille |
| Images du hero en 404 sur un serveur Linux | `phone-mockup.PNG` et `phone-hero-2.PNG` dans le dépôt, appelées en `.png` dans le code |

Pastilles « Nos services » : les 8 icônes existent dans le dépôt avec la bonne casse (`public/images/services/…`) et s'affichent à 390 px en local, y compris sur le serveur sensible à la casse. Si elles manquent sur le téléphone, la cause est la même que pour le bas de page (version servie ou navigateur). La pastille Ria est blanche (`bg-[#fff]`) sur une carte blanche, et cela aussi sur ordinateur. Ce n'est pas un défaut responsive, donc ce n'est pas modifié (voir les points à vérifier).

## 2. Corrections (mise en page uniquement)

Aucun texte, chiffre, lien ou image n'a été modifié. Les classes ajoutées ne s'appliquent que sous 768 px (`md`), ou sous 1024 px (`lg`) pour le bandeau.

- `resources/js/Pages/Home.tsx` : hero empilé sous 768 px (texte, puis image), textes à 11–15 px, boutons des magasins de 48 × 160 px.
- `resources/js/Components/home/ServicesSection.tsx` : 2 colonnes sous 640 px avec les descriptions visibles, pastilles de 48 px.
- `resources/js/Components/StatsSection.tsx` : 2 colonnes sous 640 px avec les descriptions visibles.
- `resources/js/Components/TrustBar.tsx` : boutons de 44 px de haut sous 1024 px, retour à la ligne possible.
- `resources/js/Components/Footer.tsx` : liens des réseaux sociaux de 44 px de haut sous 768 px.
- `resources/js/Components/Navigation/Navbar.tsx` : bouton du menu de 44 px ; menu mobile avec le bouton « Compte » (mêmes libellés et mêmes liens que sur ordinateur, avec son propre état d'ouverture).
- `public/images/hero/phone-mockup.PNG` → `phone-mockup.png` et `phone-hero-2.PNG` → `phone-hero-2.png` : renommage de casse seulement, contenu identique (mêmes SHA-1 : 7a522b45… et bf4884a2…).
- `resources/css/app.css` : `@source not '../../tests';` et `@source not '../../docs';` pour que le test et ce rapport n'ajoutent pas de classes au CSS de production.
- `public/build/` : recompilé (commité, comme pour v0.2).
- Ajouts : `tests/browser/accueil-responsive.mjs`, le script `npm run test:accueil`, et les captures dans `docs/rapport-mobile/avant/` et `docs/rapport-mobile/apres/`.

## 3. Rendu sur ordinateur : identique

Captures pleine page en PNG (Chromium sans interface, facteur 1), version v0.2 comparée à cette branche :

| Page | 1440 × 900 | 1280 × 800 |
|---|---|---|
| Accueil | identique octet pour octet | identique octet pour octet |
| Services | identique | identique |
| Transactions | identique | identique |
| Aide | identique | identique |

Les captures sont déterministes (deux prises successives sont identiques). À 768 px (tablette), seul le bandeau change : +8 px de haut pour ses boutons de 44 px. Tout ce qui est au-dessus est identique au pixel près.

Les captures « avant » ont été prises sur le serveur sensible à la casse : les images du hero y sont donc absentes, comme elles le seraient en production.

## 4. Tests

`tests/browser/accueil-responsive.mjs`, aux largeurs 360, 390, 414, 768, 1280 et 1440, vérifie :

- (a) chaque section est visible (`checkVisibility` avec opacité et visibilité, taille non nulle), après un défilement complet de la page ;
- (b) `scrollWidth ≤ innerWidth` ;
- (c) aucune erreur console, aucune exception, aucune réponse HTTP ≥ 400 ;
- (d) captures pleine page (si `SCREENSHOT_DIR` est fourni).

Il échoue aussi dans trois cas : une section ou un texte visible à 1440 px n'est plus visible à 390 px ; un bouton ou un lien d'application fait moins de 44 px sur mobile ; le menu mobile ne donne pas accès à « Se connecter » et « Créer un compte ».

Résultats :

- avant (v0.2) : **63 échecs** (12 descriptions masquées, « Compte » absent du menu mobile, cibles tactiles trop petites, images du hero en 404) ;
- après : **OK** à toutes les largeurs (7/7 sections, aucun débordement, 0 erreur), sur le serveur Linux comme sur macOS ;
- `php artisan test` (PHP 8.4, Docker) : 2 tests réussis ;
- `tsc --noEmit` : 0 erreur.

Lancement : servir le site localement (voir README), puis :

```
BASE_URL=http://127.0.0.1:8190/ PLAYWRIGHT_DIR=<dossier contenant node_modules/playwright> npm run test:accueil
```

## 5. Build

`npm run build` avec Node 22.11 (le seul disponible sur ce Mac, alors que Vite 8 demande au moins 22.12 : simple avertissement). C'est la même méthode que pour v0.2 : `public/build` est commité. Le build du code v0.2 non modifié reproduit le build commité octet pour octet.

Point d'attention : `app.css` analyse `storage/framework/views/*.php`. Les vues compilées en local (par exemple une page 404) modifient donc le CSS produit. Avant chaque build de livraison, il ne doit y avoir dans ce dossier que la vue `app.blade.php` compilée.

## 6. Images absentes du dépôt (non inventées)

Elles concernent la page Services (`resources/js/data/services.json`), pas l'accueil :

- `public/images/services/afri-money.png`
- `public/images/services/airtel-money.png`
- `public/images/services/esim-activation.png`
- `public/images/services/esim-category.png`
- `public/images/services/esim-global.png`
- `public/images/services/esim-local.png`
- `public/images/services/esim-regional.png`
- `public/images/services/mobile-money-category.png`
- `public/images/services/mpesa.png`
- `public/images/services/orange-money.png`
- `public/images/services/transfer-category.png`
- `public/images/services/payment-{appName}.png` et `transfer-{appName}.png` (nom non interpolé)

## 7. À vérifier avant l'ouverture publique (non modifié)

- **Chiffres clés écrits en dur** dans `resources/js/Pages/Home.tsx` (tableau `stats`) : 25K+ utilisateurs, 1M+ transactions, 99,9 % de disponibilité, 24/7. Patrick doit les vérifier.
- `resources/js/config/app-links.ts` : lien App Store `id000000000` (provisoire) ; lien Google Play `com.kinpay.app` à confirmer.
- `resources/js/config/company.ts` : WhatsApp `243XXXXXXXXX`, Facebook, Instagram, LinkedIn et X en `#`, courriels `support@kinpay.cd` et `contact@kinpay.com`, site `kinpay.com`, adresse « Immeuble KinPay, Limete » : à confirmer (le domaine du site est kinpaycash.com).
- Liens morts (404) : « À propos » (`/a-propos`) dans le menu, « À propos » (`/about`) et « Contact » (`/contact`) dans le pied de page.
- Le menu « Télécharger l'app » (ordinateur et mobile) pointe vers `#`, comme les liens des pages Transactions et Aide.
- Sélecteur de langue FR / English / Lingala du menu mobile : il est sans effet.
- `aria-label` et `alt` du hero contiennent le texte brut `{COMPANY.name}` (non interpolé).
- Pastille Ria blanche sur une carte blanche (ordinateur et mobile).
- Le titre de l'onglet affiche « Accueil - Laravel » si `APP_NAME` et `VITE_APP_NAME` ne sont pas définis sur le serveur.

## 8. Publication (à lancer par Patrick)

Tag proposé : `v0.3-mobile-complet` (il n'existe pas encore).

```
git tag -a v0.3-mobile-complet mobile-complet -m "Accueil complet sur mobile"
git push origin mobile-complet
git push origin v0.3-mobile-complet
```

Branche `deploy` : elle n'existe pas sur `origin` (seules `main`, `liens-cps`, `vitrine-propre` et une branche dependabot y figurent). Si elle vit dans le dépôt du serveur, la mettre à jour en avance rapide depuis le tag, sans fusion ni réécriture :

```
git fetch origin --tags
git checkout deploy
git merge --ff-only v0.3-mobile-complet
```

Si l'avance rapide est refusée, `deploy` contient des commits absents de la branche de livraison : il faut les examiner avant toute autre opération. Si `deploy` doit être créée sur `origin` : `git push origin v0.3-mobile-complet^{commit}:refs/heads/deploy`.

Le build étant commité, il n'y a pas de `npm` à lancer sur le serveur. Sur Linux, l'extraction Git applique correctement le renommage `.PNG` → `.png`. L'authentification HTTP basique n'est pas touchée.

Après le déploiement, rouvrir la page sur le téléphone en navigation privée et noter la version d'iOS ou d'Android, pour trancher entre les causes du § 1.
