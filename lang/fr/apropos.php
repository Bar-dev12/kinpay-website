<?php

/*
 * Page À propos. Aucune information d'entreprise (raison sociale, adresse,
 * immatriculation, équipe) n'y figure : elles ne sont pas disponibles dans la
 * configuration du site. Elles s'ajouteront ici une fois fournies.
 */

return [

    'hero' => [
        'surtitre' => 'À propos',
        'titre' => 'Votre argent,',
        'titre_cle' => 'plus simple au quotidien',
        'texte' => ":marque est une application de portefeuille électronique. Elle sert à déposer de l'argent depuis un compte Mobile Money, à en envoyer, à payer un commerçant et à suivre chaque opération.",
    ],

    'mission' => [
        'titre' => 'Notre mission',
        'texte' => "Simplifier les paiements et les transferts d'argent, et les réunir dans une seule application.",
    ],

    'activite' => [
        'titre' => 'Ce que fait :marque',
        'texte' => "L'application réunit les gestes de tous les jours autour d'un même solde.",
        'cartes' => [
            ['icone' => 'depot', 'titre' => 'Déposer', 'texte' => 'Votre portefeuille se recharge depuis votre compte Mobile Money.'],
            ['icone' => 'envoi', 'titre' => 'Envoyer', 'texte' => 'Vers un autre utilisateur :marque, ou vers un numéro Mobile Money.'],
            ['icone' => 'paiement', 'titre' => 'Payer', 'texte' => 'Un commerçant, par QR code ou avec son code marchand.'],
            ['icone' => 'suivi', 'titre' => 'Suivre', 'texte' => 'Chaque opération garde son statut, son détail et son reçu dans votre historique.'],
        ],
        'lien' => 'Voir tous les services',
    ],

    'valeurs' => [
        'titre' => 'Notre façon de travailler',
        'texte' => "Quatre principes, qui se vérifient dans l'application.",
        'cartes' => [
            ['titre' => 'Dire les choses avant', 'texte' => "Les frais et le total débité s'affichent avant chaque confirmation."],
            ['titre' => 'Vous laisser la main', 'texte' => "Aucune sortie d'argent ne part sans votre PIN."],
            ['titre' => 'Garder une trace', 'texte' => 'Chaque opération reste dans votre historique, avec son statut et son reçu.'],
            ['titre' => 'Rester joignables', 'texte' => "Le Centre d'aide répond aux questions courantes, et un formulaire permet d'écrire à l'équipe."],
        ],
    ],

    'securite' => [
        'titre' => 'La sécurité, en bref',
        'texte' => "Un code de vérification à l'inscription, votre PIN à chaque sortie d'argent, et une double authentification que vous pouvez activer. Aucune protection n'est absolue : ne donnez jamais votre mot de passe, votre PIN ni un code reçu.",
        'lien' => 'Lire nos conseils de sécurité',
    ],

    'joindre' => [
        'titre' => 'Nous joindre',
        'texte' => "Pour toute question, écrivez-nous depuis le Centre d'aide. Si vous avez déjà un compte, la rubrique « Support » de votre espace vous permet de suivre votre demande.",
        'ecrire' => "Écrire à l'équipe",
        'aide' => "Consulter le Centre d'aide",
    ],

    'compte' => [
        'titre' => 'Ouvrir votre compte',
        'texte' => 'Il vous faut un numéro de téléphone ou une adresse e-mail. Un code de vérification vous est envoyé.',
    ],

];
