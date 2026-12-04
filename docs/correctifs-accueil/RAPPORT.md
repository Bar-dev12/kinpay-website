# Correctifs de l'accueil

Branche `correctifs-accueil`, créée depuis `animations-site-v2`. Aucun texte existant
n'est modifié ni supprimé, aucune image n'est remplacée par une autre et l'ordre des
sections est inchangé. Les seuls ajouts de contenu sont les boutons « Créer un compte »
et « Se connecter » (menu mobile, barre sur ordinateur, hero). Ces libellés existaient
déjà dans le menu Compte : ils sont repris tels quels, sans nouveau fichier de traduction.

## Points corrigés

| Point | Section | Correction |
|---|---|---|
| F1 | Barre, mobile | Le menu mobile propose « Créer un compte » (bouton blanc) et « Se connecter » (bouton bordé), 48 px de haut, mêmes liens que la barre. |
| F2 | Barre et hero | Barre : « Se connecter » et « Créer un compte » à partir de 1280 px ; « Télécharger l'app » devient un bouton secondaire bordé ; le menu Compte porte une icône de profil au lieu du globe. Hero : bouton principal « Créer un compte » et bouton secondaire « Se connecter ». |
| F3 | Pied de page, 404 | « Contact » mène à /help#contact (ancre posée sur le bloc de contact de l'aide). Les liens /a-propos et /about sont conservés ; une page introuvable en français, aux couleurs du site, propose un retour à l'accueil. |
| F5 | Hero, mobile | Titre 28 px, chapeau 13 px, avantages 12 px au moins, badges des stores en rangée pleine largeur de 44 px. |
| F6 | Global | Instrument Sans n'était pas chargée (aucune police dans `document.fonts`, aucune requête). Elle est désormais servie en woff2 local (police variable 400 à 700, sous-ensembles latin et latin étendu, 41 Ko au total, licence OFL jointe), avec préchargement. |
| F7 | Global | Logo blanc en WebP sans perte à deux fois la taille affichée (216 × 144, 10 Ko au lieu de 1,18 Mo). Fond du hero en WebP (21 Ko au lieu de 1,10 Mo) avec repli sur le PNG d'origine par `image-set()`. Métadonnées retirées des deux fichiers ; le PNG reste dans le dépôt. |
| F10 | Barre | Menus Télécharger, Compte et Langue : état annoncé (`aria-expanded`, `aria-controls`), fermeture par Échap (le focus revient au bouton), par un clic extérieur ou quand le focus quitte le menu. Échap ferme aussi le menu mobile. |
| F11 | Barre et pied de page, mobile | Toutes les cibles font au moins 44 × 44 px (hamburger, entrées de menus, liens du pied de page, réseaux sociaux, badges). |
| F12 | Global | Bouton retour en haut : anneau blanc, ombre, survol #0538AD, masqué quand le pied de page est à l'écran. |
| F13 | Services et chiffres | Les cartes de services mènent à /services ; l'élévation au survol est retirée des chiffres clés. |
| F14 | Services | Filet bleu très clair autour de la pastille blanche. |
| F15 | Services, chiffres, hero | Aucun texte sous 12 px, y compris « Disponible sur ». Les chiffres clés passent en deux colonnes sur mobile. |
| F16 | Pied de page, bandeau | Texte blanc à 90 % dans le pied de page (le décor éclaircit légèrement le fond) et à 85 % dans le bandeau : contraste AA mesuré. |
| F17 | Bandeau et panneaux bleus | Les courbes du fond animé sont masquées sous chaque bloc de texte, avec un fondu sur les bords ; le masque suit les changements de taille. |
| F18 | Global | Focus visible : contour de 2 px blanc sur fond bleu, bleu de marque sur fond clair, bleu à l'intérieur des menus blancs. |
| F19 | Hero et services | Libellés accessibles des badges complétés par « (nouvel onglet) », `rel="noopener noreferrer"`, images décoratives des services en `alt=""`. |
| F20 | Pourquoi KinPay | L'étape « Créez votre compte » est un lien vers l'inscription. |
| F24 | Global | Déjà en place : chaque boucle continue (fond, halos, scène du hero, pied de page, défilement des logos) se met en pause hors de l'écran et quand l'onglet est masqué. Vérifié par test, sans changement de code. |
| F25 | Hero, ordinateur | Plus d'air sous la barre ; badges des stores de même largeur. |
| F26 | Pourquoi KinPay | Espace ajouté entre le titre et son trait. |
| F27 | Pied de page, mobile | Deux colonnes sur mobile : 977 px de haut avant, 785 px après, à 390 px. |
| F29 | Barre | Trait sous les liens au survol ; survol bleuté dans les menus. |
| F30 | Hero, mobile | Le bouton pause de l'animation passe sous la scène, à l'écart du titre et des logos. |

Les adresses de connexion et d'inscription viennent de `config/vitrine.php`, alimenté par
`APP_LOGIN_URL` et `APP_REGISTER_URL` (ajoutés à `.env.example`), et sont transmises aux
pages par Inertia. Aucune adresse cps.kinpaycash.com n'est écrite dans les composants.

En mobile, le gris du chapeau et des avantages du hero (#667085) passe sur les vagues
bleu clair de l'image de fond : il est foncé en #344054 sur mobile uniquement, de même que
le nom dans « Téléchargez L-KinPay » (#06318F, bleu déjà présent dans le site). Sur
ordinateur, les couleurs d'origine sont conservées.

## Points écartés

| Point | Raison |
|---|---|
| F4 | Liens `#` et identifiant App Store provisoire : il faut les vraies adresses, hors du périmètre demandé. |
| F8 | `lang` dépend de `APP_LOCALE` sur le serveur, à régler dans le `.env` de production. |
| F9 | Titre et balises de partage : leur texte relève du contenu. |
| F21, F23, F28, F31, F32, F33, F34 | Contenu : à soumettre au client. |
| F22 | Sélecteur de langue factice : décision du client, laissé tel quel. |

## Vérifications

Serveur Linux `php:8.4-cli` servant une copie du dépôt, navigateur Chromium.

| Contrôle | Résultat |
|---|---|
| `tests/browser/contenu-inchange.mjs` : textes, liens et images de 4 pages à 4 largeurs | 16/16, identiques hors écarts autorisés, tous présents |
| `tests/browser/animations-site.mjs` : débordement à 360, 768, 1280 et 1440 px, CLS, console, mouvement réduit, pauses | 234/234 |
| `tests/browser/hero-animation.mjs` : géométrie, boucle, pause, mouvement réduit, fluidité | 37/37 ; 60 images/s à 360 px avec processeur ralenti ×4 |
| `tests/browser/correctifs-accueil.mjs` : clavier et menus (focus visible, Échap), menu mobile, textes ≥ 12 px, cibles ≥ 44 px, contrastes AA, boucles en pause, ancre Contact, page introuvable, police, poids | 40/40 |
| `php artisan test` | 4 tests, 10 assertions réussis |
| Build | `npm run build` après suppression des vues compilées ; deux builds de contrôle hors dépôt identiques à l'octet près au build versionné |

`contenu-inchange.mjs` liste explicitement les écarts autorisés (boutons de compte,
cartes de services devenues des liens, étape « Créez votre compte » reliée, Contact vers
/help#contact, logo et fond du hero en WebP) : tout autre écart, ou l'absence d'un écart
attendu, fait échouer le test.

Les contrastes sont mesurés sur le fond réellement peint : la page est photographiée une
seconde fois avec le texte transparent, et le fond est lu pixel par pixel sous chaque ligne.
CLS mesuré : 0 à toutes les largeurs.

## Poids de l'accueil (hors vidéos)

| | Avant | Après |
|---|---|---|
| Accueil, 1440 et 390 px | 3,09 Mo (3 091 046 octets) | 0,84 Mo (835 921 octets) |

Gains principaux : logo (1,18 Mo → 10 Ko) et fond du hero (1,10 Mo en PNG → 21 Ko en WebP). Les plus gros
fichiers restants sont le JavaScript de l'application (307 Ko) et la feuille de style
(80 Ko), non compressés par `php artisan serve`.

## Limites

- Les boutons « Se connecter » et « Créer un compte » n'apparaissent dans la barre qu'à
  partir de 1280 px : en dessous, la place manque à côté des cinq liens. Entre 640 et
  1280 px, le compte reste accessible par le menu Compte, désormais annoncé et utilisable
  au clavier.
- À partir de 1280 px, le menu Compte double les deux boutons. Le retirer supprimerait un
  libellé existant : c'est au client d'en décider.
- La configuration Vite déclarait Instrument Sans via un service de polices, mais la page
  ne l'appelait pas. La police locale la remplace ; cette déclaration reste sans effet.
- Le poids mesuré est celui de `php artisan serve`, sans compression gzip ni brotli : en
  production, derrière le serveur web, il sera plus faible.
- Le build versionné est celui d'une copie propre du dépôt (fichiers suivis par Git et
  dépendances). Un build lancé dans une copie de travail contenant des fichiers locaux
  non versionnés peut y trouver quelques classes inutilisées en plus ; deux builds propres
  successifs sont identiques à l'octet près.
- Les points de contenu (F21, F23, F28, F31 à F34) restent à arbitrer avec le client.

## Captures

`avant-accueil-1440.png`, `avant-accueil-390.png`, `apres-accueil-1440.png` et
`apres-accueil-390.png`, pleine page, sans métadonnées.

## Commandes pour Patrick

```sh
git tag -a v0.9-correctifs-accueil correctifs-accueil -m "Correctifs de l'accueil"
git push origin correctifs-accueil
git push origin v0.9-correctifs-accueil
```

Déploiement sur le serveur :

```sh
git fetch origin --tags
git checkout -B deploy v0.9-correctifs-accueil
php8.4 artisan optimize:clear
sudo systemctl reload php8.4-fpm
```

Vérifier au préalable que le `.env` du serveur contient `APP_LOGIN_URL` et
`APP_REGISTER_URL` (sinon les valeurs par défaut de `config/vitrine.php` s'appliquent).
