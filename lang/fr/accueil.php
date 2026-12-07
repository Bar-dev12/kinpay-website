<?php

/*
 * Textes des sections de l'accueil ajoutées sous « Pourquoi :marque ».
 * Le hero, « Nos services », « Chiffres clés » et « Pourquoi :marque » gardent
 * leurs textes, dans les composants.
 *
 * Chaque affirmation décrit un comportement de l'application. Aucun chiffre,
 * aucun délai, aucune promesse : si un fait n'est pas vérifié, la phrase
 * n'est pas écrite.
 */

return [

    'parcours' => [
        'titre' => 'Une opération, étape par étape',
        'texte' => "Dépôt, envoi, retrait ou paiement : chaque opération suit le même chemin, et rien ne part sans votre accord.",
        'etapes' => [
            ['titre' => 'Vous saisissez', 'texte' => 'Le montant, puis le destinataire ou le commerçant.'],
            ['titre' => 'Vous relisez', 'texte' => 'Le récapitulatif montre les frais et le total débité. Vous pouvez encore annuler.'],
            ['titre' => 'Vous confirmez', 'texte' => "Avec votre PIN. L'opération apparaît ensuite dans votre historique, avec son statut."],
        ],
        'lien' => 'Comprendre les transactions',
    ],

    'pour_qui' => [
        'titre' => 'Pour qui ?',
        'texte' => ':marque sert au quotidien, pour vos propres opérations comme pour encaisser vos clients.',
        'cartes' => [
            'particuliers' => [
                'titre' => 'Particuliers',
                'texte' => "Alimentez votre portefeuille depuis votre compte Mobile Money, envoyez de l'argent à un proche et suivez chaque opération dans votre historique.",
                'lien' => 'Créer un compte',
            ],
            'commercants' => [
                'titre' => 'Commerçants',
                'texte' => "Encaissez vos clients par QR code ou par lien de paiement, et suivez vos encaissements depuis l'espace marchand.",
                'lien' => 'Voir le service Paiement',
            ],
        ],
    ],

    'moyens' => [
        'titre' => 'Moyens de paiement pris en charge',
        'texte' => "En RDC, votre portefeuille se recharge depuis un compte Mobile Money. L'application vous propose les opérateurs disponibles au moment de l'opération.",
        'liste' => 'Opérateurs Mobile Money pris en charge',
        'operateurs' => [
            ['nom' => 'M-Pesa', 'logo' => '/images/paiements/m-pesa.png'],
            ['nom' => 'Orange Money', 'logo' => '/images/paiements/orange-money.svg'],
            ['nom' => 'Airtel Money', 'logo' => null],
        ],
        'lien' => 'Voir le service Mobile Money',
    ],

    'securite' => [
        'titre' => 'Sécurité et confiance',
        'texte' => "Voici ce que fait l'application, concrètement. Aucune protection n'est absolue : votre mot de passe, votre PIN et les codes reçus ne doivent être donnés à personne.",
        'cartes' => [
            ['icone' => 'code', 'titre' => "Un code de vérification à l'inscription", 'texte' => "Votre compte n'est créé qu'après la saisie d'un code reçu par SMS ou par e-mail."],
            ['icone' => 'pin', 'titre' => "Votre PIN à chaque sortie d'argent", 'texte' => 'Sans lui, aucun envoi ni retrait ne part.'],
            ['icone' => 'frais', 'titre' => 'Les frais affichés avant de confirmer', 'texte' => "Les frais et le total débité s'affichent avant votre validation."],
            ['icone' => 'retour', 'titre' => 'Un envoi refusé vous est rendu', 'texte' => "Si l'opérateur refuse l'envoi, le montant débité, frais compris, revient sur votre portefeuille."],
        ],
        'lien' => 'Lire nos conseils de sécurité',
    ],

    'questions' => [
        'titre' => 'Questions fréquentes',
        'texte' => "Les réponses aux questions que l'on nous pose le plus souvent.",
        // Identifiants des questions reprises du Centre d'aide (lang/fr/aide.php).
        'articles' => ['signup-contact', 'identity-required', 'fees', 'send-failed'],
        'lien' => 'Toutes les questions',
    ],

    'compte' => [
        'titre' => 'Ouvrir votre compte',
        'texte' => "Il vous faut un numéro de téléphone ou une adresse e-mail. Un code de vérification vous est envoyé pour confirmer que c'est bien vous.",
    ],

    'contact' => [
        'titre' => 'Nous contacter',
        'texte' => "Une question sur votre compte ou sur une opération ? Écrivez-nous depuis le Centre d'aide. Si vous avez déjà un compte, la rubrique « Support » de votre espace vous permet de suivre votre demande.",
        'ecrire' => "Écrire à l'équipe",
        'aide' => "Consulter le Centre d'aide",
    ],

];
