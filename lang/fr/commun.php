<?php

/*
 * Textes communs à toutes les pages du site vitrine : titres et descriptions
 * des pages, pied de page, message affiché sans JavaScript.
 *
 * « :marque » est remplacé par le nom réglé dans config/vitrine.php.
 * Règles de rédaction : vouvoiement, phrases courtes, aucun chiffre, aucun
 * délai ni aucune promesse qui ne se vérifie pas dans l'application.
 */

return [

    // Titre (onglet du navigateur) et description de chaque page.
    'meta' => [
        'accueil' => [
            'titre' => 'Accueil',
            'description' => ":marque : un portefeuille sur votre téléphone pour déposer depuis Mobile Money, envoyer de l'argent, payer un commerçant et suivre vos opérations.",
        ],
        'services' => [
            'titre' => 'Services',
            'description' => "Les services :marque : paiement, transfert d'argent, Mobile Money et E-SIM. À quoi sert chaque service, comment l'utiliser et ce qu'il faut avoir.",
        ],
        'transactions' => [
            'titre' => 'Transactions',
            'description' => "Dépôt, envoi, retrait et paiement avec :marque : le déroulement d'une opération, ses statuts, l'historique, les reçus et les bons réflexes de sécurité.",
        ],
        'aide' => [
            'titre' => "Centre d'aide",
            'description' => "Les réponses aux questions courantes sur :marque : compte, codes de vérification, identité, dépôts, envois, sécurité et frais. Un formulaire permet d'écrire à l'équipe.",
        ],
        'apropos' => [
            'titre' => 'À propos',
            'description' => 'Ce que fait :marque, sa façon de travailler, la sécurité de votre compte et les moyens de nous joindre.',
        ],
    ],

    // Affiché à la place du site quand JavaScript est désactivé.
    'sans_script' => [
        'texte' => "Ce site a besoin de JavaScript pour s'afficher. :marque est un portefeuille sur votre téléphone : dépôt depuis Mobile Money, envoi d'argent et paiement d'un commerçant.",
        'lien' => "Ouvrir l'application",
    ],

    'pied' => [
        'navigation' => 'Liens du pied de page',
        // Pied de page compact, sous 768 px : phrase d'une ligne et liens sans titre de colonne.
        'accroche' => 'Votre argent, partout avec vous.',
        'liens' => [
            'services' => 'Services',
            'transactions' => 'Transactions',
            'apropos' => 'À propos',
            'aide' => "Centre d'aide",
            'contact' => 'Contact',
        ],
        'compte' => [
            'titre' => 'Votre compte',
        ],
        'contact' => [
            'titre' => 'Nous joindre',
            'texte' => "Une question ? Écrivez-nous depuis le Centre d'aide.",
            'lien' => 'Nous écrire',
        ],
        'legal' => [
            'titre' => 'Informations légales',
            'conditions' => "Conditions d'utilisation",
            'confidentialite' => 'Politique de confidentialité',
            'mentions' => 'Mentions légales',
        ],
        'reseaux' => 'Nous suivre',
        'nouvel_onglet' => '(nouvel onglet)',
    ],

    // Fin de page : ouverture de compte et téléchargement, repris sur toutes les pages.
    'compte' => [
        'titre' => 'Rapprochez-vous de ceux qui comptent.',
        'texte' => "Il vous faut un numéro de téléphone ou une adresse e-mail. Un code de vérification vous est envoyé pour confirmer que c'est bien vous.",
        'creer' => 'Créer un compte',
        'connexion' => 'Se connecter',
        'boutiques' => "Télécharger l'application",
        'boutique_libelle' => 'Télécharger :marque sur :boutique (nouvel onglet)',
    ],

];
