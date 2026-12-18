# Inventaire : maquette `site-next/` et site Laravel

Branche `next-vers-laravel`, créée depuis `hero-mobile-logos` (tag `v0.26-hero-mobile-logos`,
0a34310). Inventaire écrit **avant** toute modification du site.

`site-next/` est la maquette locale. Elle n'est pas suivie par git (`/site-next/` est dans
`.git/info/exclude`) et n'a pas été modifiée. Les chemins « maquette » sont relatifs à
`site-next/src/`, les chemins « Laravel » à `resources/js/`.

Verdicts :
- **identique** : rien à faire ;
- **différent** : à adapter dans le fichier Laravel indiqué ;
- **nouveau** : à créer ;
- **à ne pas porter** : le site actuel est gardé, la raison est donnée.

## 1. Système visuel (toutes les pages)

| Élément | Maquette | Laravel avant | Verdict |
|---|---|---|---|
| Police | Instrument Sans, hébergée sur le site | la même, mêmes fichiers | identique |
| Couleurs | 12 jetons : marque, marine, nuit, or, brume #EAF1FF, nacre, texte #475467… | valeurs écrites en dur, brume #F7F9FC, texte #667085 | différent : jetons dans `resources/css/app.css` |
| Titres de section | graisse 600, 32 / 40 / 46 px, approche resserrée | graisse 700, 24 / 36 px | différent : `Components/Blocs.tsx` |
| Cartes | rayon 20 px, sans filet, ombre pleine décalée | rayon 16 px, filet gris, ombre floue | différent : `Components/Blocs.tsx` |
| Relief | tuiles et panneaux à biseau clair et ombre pleine | absent | nouveau : jetons d'ombre dans `app.css` |
| Boutons | rayon 4 px ; bouton or sur fond sombre | rayon 12 px ; bouton blanc sur fond bleu | différent : le bouton or est porté, le rayon de 12 px est gardé (même forme que les boutons du menu, validé) |
| Focus clavier | blanc sur toute surface sombre | blanc sur les surfaces bleues | différent : règle étendue |
| Conteneur | 1280 px | 1152 px | à ne pas porter en général (la Couverture, validée, est à 1152 px) ; 1280 px pour les ouvertures de page, déjà à cette largeur |
| Mouvement | copie du système du site | `Components/motion/` | identique |

## 2. Accueil

| Section de la maquette | Fichier maquette | Équivalent Laravel | Verdict |
|---|---|---|---|
| Barre et menu | `components/Entete.tsx` | `Components/Navigation/` | **à ne pas porter** : menu actuel validé. La maquette a un grand panneau « Services » et d'autres entrées |
| Hero | `components/hero/Hero.tsx`, `herite/…/HeroAnimation.tsx` | `Pages/Home.tsx`, `Components/home/HeroAnimation.tsx` | **à ne pas porter** : même texte, mêmes boutons, même animation. Une différence, décrite au § 7 |
| Services en index | `accueil/Index.tsx` | `Components/home/ServicesSection.tsx` | **différent** : lignes à tuile en relief sur un panneau bleu, au lieu de cartes blanches. La maquette a trois groupes titrés et d'autres textes |
| « Déposez, envoyez, payez. » | `accueil/Gestes.tsx` | aucun | **nouveau** : trois cartes avec un écran dessiné |
| Commerçants | `accueil/Commercants.tsx`, `visuels/SceneCommerce.tsx` | « Pour qui ? » (`Components/home/SectionsAccueil.tsx`) | **différent** : section sombre, pleine largeur, avec une scène dessinée |
| Pays et frais | `accueil/Pays.tsx` | `Components/home/SectionCouverture.tsx` | **à ne pas porter** : section Couverture validée. Mêmes pays et mêmes frais |
| « Rien ne part sans votre accord. » | `accueil/Securite.tsx`, `visuels/SceneAccord.tsx` | « Sécurité et confiance » (`SectionsAccueil.tsx`) | **différent** : deux colonnes, téléphone dessiné, pastilles or |
| Chiffres clés | `accueil/Chiffres.tsx` | `Components/StatsSection.tsx` | **différent** : style de carte porté ; bandeau défilant et son bouton de pause **non portés** (les chiffres doivent rester visibles à l'ouverture sur mobile) |
| Questions | `accueil/Foire.tsx`, `components/Questions.tsx` | « Questions fréquentes » (`SectionsAccueil.tsx`, `help/ListeQuestions.tsx`) | **différent** : deux colonnes, filets à la place des cartes, première question ouverte |
| Fin de page | `components/Final.tsx`, `visuels/DeuxRives.tsx` | `PanneauCompte` (`Components/Blocs.tsx`) | **différent** : appel à l'action centré, puis paysage dessiné qui se fond dans le pied de page |
| Pied de page | `components/Pied.tsx` | `Components/Footer.tsx` | **à ne pas porter** : pied de page validé |

Présents sur Laravel et absents de la maquette, donc **gardés** : la section « Pourquoi »
(`WhyChooseSection.tsx`), « Une opération, étape par étape », « Nous contacter » et la barre
de confiance (`TrustBar.tsx`). Ils reçoivent le nouveau style.

## 3. Services (`/services`)

| Section de la maquette | Équivalent Laravel (`Pages/Services.tsx`) | Verdict |
|---|---|---|
| Ouverture bleue, « Un solde, et tout ce qu'il permet. » | hero clair, « Une plateforme unique / Pour tous vos besoins financiers » | **différent** : bloc d'ouverture commun aux pages intérieures |
| « Chaque opération suit le même chemin. » : trois grands numéros | aucun sur cette page ; mêmes étapes sur l'accueil | **différent** : style des grands numéros porté sur l'accueil et Transactions, sans répéter la section ici |
| Fiches Mobile Money, Transfert, Paiement | `Components/services/FicheService.tsx` | mêmes textes ; **différent** : style |
| « Et aussi, dans l'application. » : catalogue de 8 lignes | quatre catégories, leurs cartes et leurs fiches | **à ne pas porter** : déjà couvert, en plus complet |
| Fin de page | barre de confiance seule | **différent** : fin de page commune ajoutée |

## 4. Transactions (`/transactions`)

Cette page n'existe pas dans la maquette. Contenu et douze fiches **gardés** ; elle reçoit
le bloc d'ouverture, les cartes, les numéros d'étapes et la fin de page.

## 5. Aide (`/help`)

| Section de la maquette | Équivalent Laravel (`Pages/Help.tsx`) | Verdict |
|---|---|---|
| Ouverture bleue, « Comment pouvons-nous vous aider ? » | hero clair, même titre, recherche dedans | **différent** : ouverture bleue, recherche gardée dedans |
| Recherche qui filtre la liste | recherche avec cartes de résultats, déjà insensible aux accents | **à ne pas porter** : comportement actuel plus complet |
| Questions par rubrique, en deux colonnes | questions par catégorie, une colonne | **différent** |
| 27 questions, 12 rubriques | les mêmes (écarts : espaces insécables, et une phrase de « Comment joindre l'équipe ? ») | identique |
| — | cartes de catégories, formulaire de contact | **gardés** |

## 6. À propos (`/a-propos`) et page 404

| Section de la maquette | Équivalent Laravel | Verdict |
|---|---|---|
| Ouverture, « L'argent doit rapprocher, pas compliquer. » | hero clair, « Votre argent, plus simple au quotidien » | **différent** : style et titre |
| « Quatre gestes, un même solde. » : liste à deux colonnes | « Ce que fait KinPay Cash » : quatre cartes | **différent** : disposition et titre ; mêmes gestes |
| « Notre façon de travailler. » avec le téléphone dessiné | même section, quatre cartes | **différent** : disposition ; les quatre principes actuels sont gardés (la maquette en a trois) |
| Fin de page | `PanneauCompte` | **différent** |
| — | mission, sécurité en bref, nous joindre | **gardés** |
| Page 404, « Cette page n'existe pas. » | `resources/views/errors/404.blade.php`, « Page introuvable » | **à ne pas porter** : page autonome, validée |

## 7. Conflits avec les décisions validées

Règle : en cas de conflit, le site Laravel actuel gagne.

| N° | Maquette | Décision validée | Résolution |
|---|---|---|---|
| 1 | Hero : le bleu de la section suivante apparaît derrière les coins arrondis du bas, au lieu du blanc | hero à ne pas toucher | hero intact, au pixel près |
| 2 | Menu : panneau « Services », entrées « Commerçants », « Pays et frais » | menu actuel | menu actuel gardé |
| 3 | Pied de page sombre, liens légaux fixes | pied de page actuel ; légal affiché seulement avec une adresse | pied de page actuel gardé |
| 4 | Services regroupés sous trois titres ; noms et descriptions changés | 12 services, dans l'ordre validé | nouveau style, mais noms, textes et ordre actuels |
| 5 | Section « Un client, un pays, son moyen de paiement. » ; Pays avant Sécurité | Couverture en slides, RD Congo d'abord, après « Chiffres clés » | Couverture gardée, à sa place |
| 6 | Chiffres clés en bas de page, en bandeau avec bouton de pause | chiffres visibles à l'ouverture sur mobile | place et compteurs gardés |
| 7 | Faisceau de courbes et points dorés en mouvement (Gestes, fin de page) | aucun arc, trait, courbe ni particule animé | dessins fixes seulement ; le faisceau n'est pas porté |
| 8 | Panneaux translucides à flou d'arrière-plan | 60 images/s à 360 px, processeur ×4 | mêmes panneaux, opaques, sans flou |
| 9 | Boutons à coins de 4 px | menu et boutons actuels à 12 px | 12 px gardés |
| 10 | 404 « Cette page n'existe pas. » | page 404 actuelle | page actuelle gardée |
| 11 | Textes écrits dans les composants | textes dans `lang/fr/` | tous les textes portés vont dans `lang/fr/` |

## 8. Textes de la maquette non portés

Ils ne figurent pas dans le site validé et ne sont pas vérifiables ici. Ils sont repris dans
« À CONFIRMER PAR PATRICK » du rapport.

| Texte | Fichier (`site-next/src/`) | Raison |
|---|---|---|
| « Sans guichet » | `components/accueil/Gestes.tsx` | promesse |
| « Son numéro ou son e-mail suffit. » | `components/accueil/Gestes.tsx` | promesse ; formulation actuelle gardée |
| « 50,00 USD », « 120,00 USD », « Maman Kiese » | `components/accueil/Gestes.tsx` | montants et nom inventés |
| « Commerçants, encaissez sans changer vos habitudes. » | `components/accueil/Commercants.tsx` | promesse |
| « Un numéro de téléphone ou une adresse e-mail suffit pour ouvrir votre compte. » | `components/Final.tsx` | un code de vérification est aussi demandé |
| « Payer par puce NFC, sans insérer de carte. » | `app/services/page.tsx` | non vérifié |
| « RDC », étiquette du service Mobile Money | `components/accueil/Index.tsx` | limite géographique non validée pour ce service |
| « Des forfaits Internet locaux, régionaux ou internationaux, activés depuis l'application. » | `app/services/page.tsx` | activation non vérifiée |
| « de frais, au minimum », « Carte bancaire : 5 %. » | `components/accueil/Pays.tsx` | reformulation des frais ; la note validée est gardée |
| « Conditions d'utilisation », « Politique de confidentialité » en liens fixes | `components/Pied.tsx` | adresses non réglées |

## 9. Images et logos

- `site-next/public/` contient 120 fichiers. **Tous existent à l'identique** (octet pour
  octet) dans `public/` : aucune image ne manque, aucune n'est à porter.
- Les dessins de la maquette (comptoir, téléphone, deux rives, QR code d'illustration) sont
  des SVG écrits dans ses composants. Ils seront portés comme composants, sans fichier image.
- Logos utilisés par la maquette hors du hero : M-Pesa, Orange Money, Airtel Money, Visa,
  Alibaba, PayPal, Ria, Western Union. Tous sont dans `public/images/logos/web/`.
- Logos toujours **à fournir** : USDC, BNB, Solana. Aucun n'est dessiné ni remplacé.
