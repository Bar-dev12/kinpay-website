<?php

/*
 * Réglages du site vitrine.
 *
 * Toutes les adresses se règlent dans le fichier .env. Une adresse laissée
 * vide n'est pas affichée : le bouton ou le lien correspondant disparaît du
 * site, au lieu de mener à une page qui n'existe pas.
 */

return [

    /*
     * Nom affiché dans les nouveaux textes (lang/fr) : il y remplace « :marque ».
     * Il doit rester identique à COMPANY.name (resources/js/config/company.ts).
     */
    'marque' => 'KinPay Cash',

    /*
     * Adresse publique du site, sans barre finale : elle sert au plan du site
     * (sitemap.xml), à robots.txt et aux balises de partage.
     */
    'site' => [
        'url' => rtrim((string) env('SITE_URL', env('APP_URL', 'http://localhost')), '/'),
    ],

    /*
     * Liens vers l'application de compte KinPay Cash (APP_LOGIN_URL,
     * APP_REGISTER_URL). Les valeurs ci-dessous ne servent que si ces
     * variables sont absentes.
     */
    'liens' => [
        'connexion' => env('APP_LOGIN_URL', 'https://cps.kinpaycash.com/login'),
        'inscription' => env('APP_REGISTER_URL', 'https://cps.kinpaycash.com/inscription'),
    ],

    /*
     * Pages légales de l'application (conditions, confidentialité, mentions
     * légales). Vides par défaut : à renseigner une fois les pages publiées.
     */
    'legal' => [
        'conditions' => env('APP_LEGAL_CONDITIONS_URL'),
        'confidentialite' => env('APP_LEGAL_CONFIDENTIALITE_URL'),
        'mentions' => env('APP_LEGAL_MENTIONS_URL'),
    ],

    /*
     * Boutiques d'applications. Vides par défaut : à renseigner avec l'adresse
     * réelle de la fiche de l'application dans chaque boutique.
     */
    'telechargement' => [
        'google_play' => env('APP_GOOGLE_PLAY_URL'),
        'app_store' => env('APP_APP_STORE_URL'),
    ],

    /*
     * Réseaux sociaux. Vides par défaut : seuls ceux qui ont une adresse sont
     * affichés dans le pied de page.
     */
    'reseaux' => [
        'facebook' => env('SOCIAL_FACEBOOK_URL'),
        'instagram' => env('SOCIAL_INSTAGRAM_URL'),
        'linkedin' => env('SOCIAL_LINKEDIN_URL'),
        'x' => env('SOCIAL_X_URL'),
    ],

    /*
     * Bande « Disponible dans … pays » du pied de page. Désactivée : la liste
     * des pays n'est pas confirmée. Pour l'afficher, passer « affichee » à true
     * et lister les codes des pays confirmés (par exemple ['cd', 'cg']). Le
     * nombre annoncé est celui de cette liste ; les noms et les drapeaux sont
     * ceux de la section Pays couverts (lang/fr/accueil.php).
     */
    'bande_pays' => [
        'affichee' => false,
        'pays' => [],
    ],

    /*
     * Logo du site (barre, pied de page, page introuvable), en WebP aux
     * largeurs 84, 108, 168 et 216 px : {largeur} est remplacé par chacune.
     * Pour changer de logo, il suffit de modifier ce chemin.
     */
    'logo' => [
        'chemin' => '/images/brand/logo-lkinpay-blanc-{largeur}.webp',
        'largeurs' => [84, 108, 168, 216],
    ],

    /*
     * Image des balises de partage (Open Graph) : le logo actuel du site.
     */
    'partage' => [
        'image' => '/images/brand/logo-lkinpay-blanc.png',
    ],

];
