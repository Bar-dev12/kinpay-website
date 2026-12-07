# Finition du contenu du site

Branche `finition-contenu`, créée depuis `scene-pos` (v0.14).

Le contenu de chaque page du menu est complété, la page À propos existe, le pied
de page est revu sur mobile et la finition technique est faite (titres,
descriptions, partage, plan du site, images réparées). **Le hero de l'accueil
n'a pas changé** : il est identique au pixel près aux six largeurs.

Règle suivie partout : n'écrire que ce qui se vérifie dans ce dépôt ou dans le
code de l'application (lu sans rien y modifier). Quand un fait manquait, la
phrase n'a pas été écrite ; elle figure plus bas, dans « À confirmer par
Patrick ».

## 1. Ce qui est ajouté, page par page

### Accueil (sous le hero, hero intact)

« Nos services » et « Chiffres clés » restent à leur place. À la suite :

| Section | Contenu | Lien |
| --- | --- | --- |
| Comment ça marche | trois étapes numérotées : ouvrir un compte, déposer, envoyer ou payer | Transactions |
| Pour qui | Particuliers, Commerçants | inscription, Services |
| Moyens de paiement pris en charge | M-Pesa et Orange Money (logos déjà présents), Airtel Money (pictogramme) | Services, Mobile Money |
| Sécurité et confiance | quatre cartes : code de vérification, PIN, frais affichés avant confirmation, double authentification facultative | conseils de sécurité |
| Questions fréquentes | quatre questions reprises de l'Aide | Centre d'aide |
| Nous contacter | renvoi vers le formulaire existant (aucun formulaire nouveau) | Aide, formulaire |
| Ouvrir votre compte | panneau bleu avec « Créer un compte » et « Se connecter » | application |

La section « Télécharger l'application » n'est pas affichée : aucune adresse de
boutique n'est confirmée (voir « À confirmer »). Elle apparaît d'elle-même dès
qu'une adresse est réglée.

### Services

- Les 13 images manquantes sont corrigées : `payment-{appName}.png` et
  `transfer-{appName}.png` pointent vers les fichiers du dépôt ; M-Pesa et Orange
  Money utilisent les logos de `public/images/paiements/` ; les neuf autres
  (bandeaux Transfert, Mobile Money et E-SIM, cartes Airtel Money, Afri Money et
  quatre cartes E-SIM) reçoivent un pictogramme aux couleurs du site.
- Trois fiches complètes, sous Paiement, Transfert et Mobile Money : à quoi sert
  le service, trois étapes, ce qu'il faut avoir, moyens pris en charge, points
  d'attention. Aucun tarif, aucun délai.
- « En savoir plus » était un texte sans lien : il mène à la fiche du service,
  ou à la rubrique d'aide correspondante quand il n'y a pas de fiche.
- Carte Visa, Alibaba et AliExpress, Western Union, Ria et E-SIM gardent leur
  texte actuel, sans fiche (non vérifiables dans l'application).

### Transactions

Six sections ajoutées sous les services existants : les opérations (dépôt,
envoi, retrait, paiement), le déroulement d'une opération en quatre étapes
(saisie, récapitulatif avec frais et total débité, PIN, résultat), les statuts
(En attente, En cours de confirmation, Réussie, Échouée, Remboursée),
l'historique et les reçus (recherche, détail, reçu, export), les bons réflexes
de sécurité, et quoi faire en cas de problème, avec lien vers l'Aide. Les deux
boutons de fin de page, qui menaient à « # », ouvrent désormais le compte.

### Aide

- Quatre catégories ajoutées (Codes de vérification, Identité et limites, Frais,
  Contact) et seize questions : inscription par e-mail ou par téléphone, mot de
  passe oublié, codes, vérification d'identité et limites (sans montant), dépôt,
  dépôt en attente, opérateurs, envoi refusé, PIN, double authentification,
  téléphone perdu, frais en termes généraux, contact.
- Les questions sont regroupées par catégorie : les cartes « Voir les articles »
  mènent maintenant à leur groupe (elles ne menaient nulle part).
- La recherche et le formulaire de contact sont inchangés ; la recherche couvre
  aussi les nouvelles questions.
- Vérification d'identité : la nouvelle réponse dit qu'un compte peut déposer et
  envoyer dans de petites limites sans vérification, et que la vérification
  relève ces limites. C'est le comportement de l'application (voir « Points à
  valider par un juriste »).

### À propos (nouvelle page, `/a-propos`)

Mission, ce que fait l'application (déposer, envoyer, payer, suivre), façon de
travailler (quatre principes qui se constatent dans l'application), sécurité en
termes généraux, comment nous joindre, ouverture de compte. `/about` redirige
vers `/a-propos` (redirection permanente). Aucune information d'entreprise :
`config/company.php` n'existe pas et le dépôt n'en contient pas de fiable.

### Pied de page (commun à toutes les pages)

- Mobile : logo, accroche, deux colonnes de liens (Produits, Entreprise), « Votre
  compte », « Nous joindre », copyright. Hauteur à 390 px : 810 px au lieu de
  977 px. Toutes les cibles font 44 px au moins, les textes 14 px, le blanc est à
  90 % sur le bleu (contraste le plus faible mesuré : 6,22).
- Ordinateur : même disposition en colonnes, avec en plus « Votre compte » et la
  ligne « Nous joindre ».
- Les liens Facebook, Instagram et LinkedIn menaient à « # » : ils sont masqués
  tant qu'aucune adresse réelle n'est réglée. Même règle pour les boutons de
  téléchargement et les liens légaux.
- « À propos » mène à `/a-propos`.

### Finition technique

- Titre et description propres à chaque page (l'onglet affichait « Laravel »),
  adresse canonique, balises de partage sobres (image : le logo actuel),
  `lang="fr"`.
- `robots.txt` et `sitemap.xml` servis par le site, avec l'adresse de la
  configuration (`SITE_URL`, à défaut `APP_URL`).
- Repli sans JavaScript : nom, phrase de présentation, lien vers l'application.
- Page 404 en français conservée.
- Barre de navigation : le menu complet s'affiche à partir de 768 px au lieu de
  640 px, pour loger la cinquième entrée (À propos) ; le menu
  « Télécharger l'app » ne s'affiche que si une boutique est réglée.
- Textes nouveaux dans `lang/fr/` (`commun`, `accueil`, `services`,
  `transactions`, `aide`, `apropos`). Liens vers l'application dans
  `config/vitrine.php`. Aucune dépendance ajoutée, aucun script externe, aucune
  image nouvelle.

Variables facultatives ajoutées à `.env.example` (vides par défaut, donc
masquées) : `SITE_URL`, `APP_GOOGLE_PLAY_URL`, `APP_APP_STORE_URL`,
`APP_LEGAL_CONDITIONS_URL`, `APP_LEGAL_CONFIDENTIALITE_URL`,
`APP_LEGAL_MENTIONS_URL`, `SOCIAL_FACEBOOK_URL`, `SOCIAL_INSTAGRAM_URL`,
`SOCIAL_LINKEDIN_URL`, `SOCIAL_X_URL`.

## 2. À CONFIRMER PAR PATRICK

Rien de ce qui suit n'est publié par cette branche, sauf mention « déjà en ligne ».

1. **Adresse du site.** Régler `SITE_URL` (ou `APP_URL`) en production : elle
   sert à l'adresse canonique, au partage et au plan du site.
2. **Boutiques d'applications.** La fiche Google Play `com.kinpay.app` est
   introuvable et l'identifiant App Store `id000000000` est factice. Les boutons
   sont masqués partout, sauf dans le hero (inchangé, déjà en ligne). Donner les
   deux adresses réelles, ou décider de retirer les boutons du hero.
3. **Pages légales.** L'application prévoit trois pages (`/pages/conditions`,
   `/pages/confidentialite`, `/pages/mentions-legales`), mais leur publication
   n'a pas pu être vérifiée et leurs textes sont provisoires. Liens proposés
   pour le pied de page, une fois confirmés :
   `https://cps.kinpaycash.com/pages/conditions`,
   `https://cps.kinpaycash.com/pages/confidentialite`,
   `https://cps.kinpaycash.com/pages/mentions-legales`.
4. **Réseaux sociaux.** Adresses réelles de Facebook, Instagram, LinkedIn, X.
5. **Chiffres clés (déjà en ligne, provisoires, non modifiés)** : 25K+, 1M+,
   99,9 %, 24/7. À confirmer ou à retirer.
6. **Formules du hero (déjà en ligne, non modifiées)** : « Transactions
   instantanées », « Disponible 24h/24 et 7j/7 », et la coquille « Protection
   avancée des vos données » (correction proposée : « de vos données »).
7. **Afri Money (déjà en ligne).** L'application ne prend en charge que Vodacom
   M-Pesa, Airtel Money et Orange Money. Les nouveaux textes ne citent que ces
   trois opérateurs ; la carte Afri Money et sa mention dans la scène du hero
   sont laissées telles quelles.
8. **Services non vérifiables dans l'application (déjà en ligne, texte gardé
   sans ajout)** : Western Union, Ria, carte Visa virtuelle, Alibaba et
   AliExpress, crypto, E-SIM « plus de 200 pays », caractéristiques du terminal
   de paiement, « Notifications en temps réel », « Faibles frais », « en quelques
   secondes ».
9. **Fiche E-SIM, non publiée.** Texte proposé : « Choisissez un continent puis
   un pays, comparez les forfaits, payez depuis votre solde avec votre PIN, puis
   installez l'E-SIM en scannant le QR code reçu. »
10. **« Pour qui », troisième public, non publié.** Texte proposé : « Proches à
    l'étranger : recevez de l'argent envoyé depuis l'étranger. » Et, pour les
    commerçants : « Encaissez sur un terminal de paiement. »
11. **Mission.** Formulation publiée, tirée de l'accroche existante : « Simplifier
    les paiements et les transferts d'argent, et les réunir dans une seule
    application. » À valider ou à remplacer.
12. **Informations d'entreprise.** Raison sociale, adresse, immatriculation,
    agrément, équipe : rien n'est publié sur À propos. Le bloc de contact de
    l'Aide (déjà en ligne, inchangé) affiche « Immeuble KinPay, Limete, Kinshasa,
    RDC », `support@kinpay.cd` et un lien WhatsApp dont le numéro est un modèle
    (`243XXXXXXXXX`) : à corriger. Vérifier aussi l'adresse qui reçoit les
    messages du formulaire.
13. **Sélecteur de langue du menu mobile (déjà en ligne).** Il propose des
    langues alors que le site n'existe qu'en français. À retirer ou à assumer.
14. **Fin de la page Transactions (déjà en ligne).** La phrase « Téléchargez
    L-KinPay aujourd'hui et gérez votre argent partout. » est gardée, mais les
    boutons ouvrent le compte tant qu'aucune boutique n'est confirmée.
15. **Favicon.** Aucun n'est fourni : `public/favicon.ico` est vide, et le logo,
    large et blanc, serait illisible et dénaturé à 16 ou 32 px. Rien n'a été
    fait. Il faut un pictogramme carré de la marque.

## 3. Coquilles corrigées

| Emplacement | Avant | Après |
| --- | --- | --- |
| Accueil, carte Paiement | « sachats » | « achats » |
| Accueil, carte Paiement | espace avant le titre « Paiement » | supprimée |
| Accueil, carte Carte Visa | « Payer en ligne… » | « Payez en ligne… » |
| Accueil, carte Alibaba & AliExpress | « Payer facilement… » | « Payez facilement… » |
| Accueil, carte E-SIM | « Rester connecté… » | « Restez connecté… » |
| Accueil, carte Mobile Money | « Recharger et utiliser… » | « Rechargez et utilisez… » |
| Accueil, carte Western Union | « Envoyer et recevoir… » | « Envoyez et recevez… » |
| Services, carte Paiement L-KinPay | « portefeuilleL-KinPay » | « portefeuille L-KinPay » |
| Services, carte Ria | « Rester connecté avec vos proches… » | « Restez connecté… » |

Non corrigée, car dans le hero : « des vos données ».

## 4. Incohérences de nom (non harmonisées)

- **L-KinPay** : textes du site, titres des pages (« … - L-KinPay »).
- **KINPAY** : logo.
- **KinPay** : ancien titre d'onglet, nom du fichier de liens, adresse
  « Immeuble KinPay », adresse `support@kinpay.cd`.
- **KinPay Cash** : nom public de l'application et domaine (`kinpaycash.com`).

Les nouveaux textes emploient le nom déjà utilisé par le site (réglage
`marque` de `config/vitrine.php`) : un seul endroit à changer le jour de la
décision.

## 5. Points à valider par un juriste

1. **Vérification d'identité.** L'Aide dit désormais qu'un compte non vérifié
   peut déposer et envoyer dans de petites limites. C'est le comportement de
   l'application, lui-même noté « à valider avec le juriste » dans sa
   documentation. Certains textes publics de l'application disent encore que la
   vérification est exigée avant toute opération : les deux doivent s'accorder.
2. **Inscription avec une adresse e-mail seule**, sans numéro de téléphone.
3. **Pages légales** : textes provisoires dans l'application ; aucun texte
   juridique n'a été écrit pour le site.
4. **Formules de sécurité** : les nouveaux textes restent généraux et précisent
   qu'aucune protection n'est absolue. Les formules déjà en ligne (« Sécurisée.
   Fiable. Rapide. », « Chiffrement avancé et sécurité renforcée. ») sont
   inchangées.

## 6. Tests et vérifications

Site servi sous Linux (`php:8.4-cli`), navigateur sur Mac branché sur secteur,
fréquence de base mesurée à 60 images/s avant les mesures.

| Contrôle | Résultat |
| --- | --- |
| `php artisan test` | 14 tests réussis (4 086 vérifications) |
| `hero-identique.mjs` (nouveau) : hero comparé à la v0.14, pixel par pixel, à 360, 390, 412, 768, 1280 et 1440 px, en mouvement réduit et à l'instant 0 de la boucle | 12/12, aucun pixel différent |
| `contenu-conserve.mjs` (remplace `contenu-inchange.mjs`) : lignes, liens et images de la référence toujours présents, 4 pages × 4 largeurs | 16/16 ; 16 remplacements et 24 retraits, tous listés dans le test |
| `pages.mjs` (nouveau) : réponse 200, un seul h1, titre et description, console, images, débordement aux six largeurs, liens internes, liens « # », liens vers l'application, blocs ajoutés (13 px et 44 px), pied de page mobile | 188/188 ; 34 liens internes distincts, aucun mort |
| `correctifs-accueil.mjs` | 42/42 |
| `finitions-pro.mjs` | 191/191 |
| `hero-sans-boutons.mjs` | 13/13 |
| `chiffres-visibles.mjs` | 32/32 |
| `scene-pos.mjs` | 106/106 |
| `hero-animation.mjs` | 41/41 ; 60 images/s à 1440 px et à 360 px processeur ralenti ×4 |
| `animations-site.mjs` | 259/259 ; CLS nul sur les cinq pages ; 60 images/s au repos et en défilant, à 1440 px et à 360 px processeur ralenti ×4 (pire image 16,8 ms) |
| Build | vues compilées supprimées ; deux builds depuis une copie propre, identiques ; build témoin identique au build commité |

Tests existants mis à jour, de façon explicite :

- `contenu-inchange.mjs` devient `contenu-conserve.mjs`. Retraits listés : liens
  « # » des réseaux sociaux et des boutiques, boutons de boutiques hors hero,
  neuf images absentes du dépôt. Remplacements listés : les coquilles ci-dessus,
  quatre images réparées, `/about` devenu `/a-propos`, et les écarts déjà
  consignés par les branches précédentes.
- `correctifs-accueil.mjs` : le menu « Télécharger l'app » n'est contrôlé que
  s'il est affiché ; la page 404 est testée sur une adresse inconnue (`/a-propos`
  existe désormais). Même changement dans `finitions-pro.mjs` et dans le test
  PHP.
- `animations-site.mjs` : la page À propos est couverte ; trois fonds bleus
  reçoivent la lumière douce (bandeau, panneau de compte, pied de page) au lieu
  de deux ; plus aucune erreur d'image n'est tolérée.

Véracité : les textes ajoutés ne contiennent aucun chiffre, pourcentage, montant
ni durée, et aucun des mots « garanti », « 100 % », « instantané », « sans
frais », « immédiat ». Seule occurrence chiffrée : le mot-clé de recherche
« 2FA », abréviation de la double authentification. Un test le vérifie
(`FinitionContenuTest`).

Recherche de traces, insensible à la casse, sur les 71 fichiers ajoutés ou
modifiés hors build : aucun résultat pertinent (seuls restent un pronom français
et un nom de service déjà présent sur la page Transactions). Les captures et les
images de référence ont été vidées de leurs métadonnées.

Signalements de l'outil de relecture de design, consultatif : aucun signalement
bloquant. Sa relecture antérieure proposait de retoucher le hero (boutons,
coquille) ; la consigne de ne pas toucher au hero a été appliquée.

## 7. Captures

Pages entières, avant (v0.14) et après, dans ce dossier :
`avant-…` et `apres-…`, suivis de `accueil`, `services`, `transactions`, `aide`,
`a-propos` (après seulement) et de `ordinateur-1440` ou `mobile-390`.

## 8. Limites

- Le site de l'application n'était pas joignable depuis ce poste : pages légales
  et page de connexion n'ont pas pu être vérifiées en ligne.
- Pas de rendu serveur : les moteurs qui n'exécutent pas JavaScript ne lisent
  que le titre, la description, les balises de partage et le repli.
- L'image de partage est le logo blanc sur fond transparent : il peut être peu
  lisible sur fond clair. Une image dédiée reste à fournir.
- Test du hero : le reste de la page est masqué au moment de la photographie,
  car le tramage du navigateur varie avec la longueur de la page (écarts de 1 à
  7 niveaux sur 255, sur une centaine de pixels, à état du hero strictement
  identique). Un écart est repris deux fois au plus sur un nouveau chargement,
  le tramage de la scène variant parfois de quelques pixels sur un code
  inchangé. Les références dépendent de la version du navigateur.
- Le pied de page sur ordinateur gagne une ligne (« Nous joindre ») : 546 px au
  lieu de 425 px à 1440 px.
- Les bandeaux Transfert, Mobile Money et E-SIM de la page Services portent un
  pictogramme en attendant de vraies images.
- La phrase de la barre de confiance passe de 80 à 90 % de blanc sur mobile,
  pour tenir le contraste AA.

## 9. Commandes pour Patrick

```
git tag -a v0.15-finition-contenu finition-contenu -m "Finition du contenu du site"
git push origin finition-contenu
git push origin v0.15-finition-contenu
```

Déploiement, en root :

```
git fetch origin --tags
git checkout -B deploy v0.15-finition-contenu
php8.4 artisan optimize:clear
systemctl reload php8.4-fpm
```

Avant le déploiement, régler `SITE_URL` dans le fichier d'environnement du
serveur.
