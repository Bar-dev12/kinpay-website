<?php

/*
 * Centre d'aide : catégories et questions ajoutées à celles de
 * resources/js/data/help.json (qui restent en place). Même forme que dans ce
 * fichier : chaque question a un identifiant, une catégorie, un titre, une
 * description courte, des mots-clés pour la recherche et une réponse.
 *
 * Les réponses décrivent le comportement de l'application. Les limites sont
 * mentionnées sans leur montant : il se lit dans l'application.
 */

return [

    'ouverture' => [
        'surtitre' => "Centre d'aide :marque",
        'titre' => 'Comment pouvons-nous vous aider ?',
        'texte' => 'Les réponses aux questions courantes, classées par sujet.',
        'recherche' => 'Rechercher une question, un service...',
    ],

    'categories' => [
        ['id' => 'codes', 'title' => 'Codes de vérification', 'description' => 'Recevoir et utiliser un code de vérification.', 'icon' => 'KeyRound'],
        ['id' => 'identity', 'title' => 'Identité et limites', 'description' => "Vérifier son identité et comprendre ses limites.", 'icon' => 'BadgeCheck'],
        ['id' => 'fees', 'title' => 'Frais', 'description' => 'Savoir ce que coûte une opération.', 'icon' => 'Receipt'],
        ['id' => 'contact-us', 'title' => 'Contact', 'description' => "Écrire à l'équipe.", 'icon' => 'MessageCircle'],
    ],

    'articles' => [

        // Compte et inscription
        [
            'id' => 'signup-contact',
            'category' => 'account',
            'title' => "Puis-je m'inscrire avec une adresse e-mail ou avec un numéro de téléphone ?",
            'description' => "Les deux moyens d'inscription possibles.",
            'keywords' => ['inscription', 'e-mail', 'email', 'téléphone', 'numéro', 'créer'],
            'content' => "Oui. À l'inscription, vous choisissez un seul moyen : votre numéro de téléphone, avec un code reçu par SMS, ou votre adresse e-mail, avec un code reçu par e-mail. Vous pouvez ajouter l'autre moyen plus tard, dans votre profil.",
        ],
        [
            'id' => 'forgot-password',
            'category' => 'account',
            'title' => "J'ai oublié mon mot de passe.",
            'description' => 'Choisir un nouveau mot de passe.',
            'keywords' => ['mot de passe', 'oublié', 'réinitialiser', 'connexion'],
            'content' => 'Sur la page de connexion, choisissez « Mot de passe oublié » : un code vous est envoyé pour en choisir un nouveau.',
        ],

        // Codes de vérification
        [
            'id' => 'code-purpose',
            'category' => 'codes',
            'title' => 'À quoi sert le code de vérification ?',
            'description' => 'Le rôle du code reçu par SMS ou par e-mail.',
            'keywords' => ['code', 'vérification', 'SMS', 'e-mail', 'confirmation'],
            'content' => "Il confirme que le numéro ou l'adresse vous appartient. Le code ne sert qu'une fois et n'est valable que peu de temps. Ne le communiquez à personne.",
        ],
        [
            'id' => 'code-not-received',
            'category' => 'codes',
            'title' => "Je n'ai pas reçu mon code de vérification.",
            'description' => "Que faire si le code n'arrive pas.",
            'keywords' => ['code', 'pas reçu', 'SMS', 'e-mail', 'renvoyer'],
            'content' => "Vérifiez le numéro ou l'adresse saisis, puis demandez un nouveau code depuis l'écran de saisie. Pour un e-mail, regardez aussi le dossier des courriers indésirables. Le nombre de renvois est limité, pour protéger votre compte.",
        ],

        // Identité et limites
        [
            'id' => 'identity-required',
            'category' => 'identity',
            'title' => 'Dois-je vérifier mon identité pour utiliser mon compte ?',
            'description' => "Ce que permet un compte sans vérification d'identité.",
            'keywords' => ['identité', 'vérification', 'pièce', 'limite', 'plafond', 'KYC'],
            'content' => "Vous pouvez créer votre compte et commencer avec de petits montants sans vérifier votre identité. La vérification d'identité permet de relever vos limites. Vos limites du moment s'affichent dans votre espace, sur la page de vérification d'identité.",
        ],
        [
            'id' => 'identity-how',
            'category' => 'identity',
            'title' => 'Comment vérifier mon identité ?',
            'description' => "Les étapes de la vérification d'identité.",
            'keywords' => ['identité', 'vérifier', 'pièce', 'document'],
            'content' => "Depuis votre espace, ouvrez la page de vérification d'identité et envoyez votre pièce d'identité. La décision vous est indiquée dans l'application.",
        ],
        [
            'id' => 'limit-reached',
            'category' => 'identity',
            'title' => "Mon opération est refusée à cause d'une limite. Que faire ?",
            'description' => "Comprendre un refus lié à une limite.",
            'keywords' => ['limite', 'plafond', 'refus', 'refusée', 'montant'],
            'content' => "Le message de refus indique ce qu'il vous reste pour la journée ou pour le mois. Pour relever vos limites, vérifiez votre identité.",
        ],

        // Dépôt et envoi
        [
            'id' => 'deposit-how',
            'category' => 'mobile-money',
            'title' => "Comment déposer de l'argent sur mon portefeuille ?",
            'description' => 'Les étapes d’un dépôt depuis Mobile Money.',
            'keywords' => ['dépôt', 'déposer', 'recharger', 'alimenter', 'mobile money'],
            'content' => "Choisissez le portefeuille à créditer et le montant, puis votre opérateur et votre numéro. Une demande de paiement s'affiche sur votre téléphone : validez-la. Le portefeuille est crédité une fois le paiement confirmé par l'opérateur.",
        ],
        [
            'id' => 'deposit-pending',
            'category' => 'mobile-money',
            'title' => "Mon dépôt n'apparaît pas encore.",
            'description' => "Pourquoi un dépôt peut rester en cours.",
            'keywords' => ['dépôt', 'en cours', 'attente', 'confirmation', 'retard'],
            'content' => "Tant que l'opérateur n'a pas confirmé le paiement, l'opération reste « En cours de confirmation ». L'application la revérifie automatiquement ; le portefeuille n'est jamais crédité sans cette confirmation. Les délais dépendent de l'opérateur.",
        ],
        [
            'id' => 'operators',
            'category' => 'mobile-money',
            'title' => 'Quels opérateurs Mobile Money sont pris en charge ?',
            'description' => 'Les opérateurs proposés en RDC.',
            'keywords' => ['opérateur', 'réseau', 'M-Pesa', 'Vodacom', 'Airtel', 'Orange'],
            'content' => "En RDC : Vodacom M-Pesa, Airtel Money et Orange Money. L'application vous propose les opérateurs disponibles au moment de l'opération.",
        ],
        [
            'id' => 'send-failed',
            'category' => 'transfers',
            'title' => "Mon envoi n'est pas arrivé. Est-ce que je perds mon argent ?",
            'description' => "Ce qui se passe quand un envoi est refusé.",
            'keywords' => ['envoi', 'échec', 'refusé', 'remboursement', 'pas arrivé'],
            'content' => "Si l'opérateur refuse ou annule l'envoi, le montant débité, frais compris, revient automatiquement sur votre portefeuille. Le détail de l'opération, dans votre historique, montre chaque étape.",
        ],

        // Sécurité
        [
            'id' => 'pin',
            'category' => 'security',
            'title' => 'À quoi sert le PIN ?',
            'description' => "Le code demandé à chaque sortie d'argent.",
            'keywords' => ['PIN', 'code', 'bloqué', 'oublié', 'sécurité'],
            'content' => "Le PIN est demandé à chaque sortie d'argent : sans lui, aucun envoi ni retrait ne part. Après plusieurs erreurs, il se bloque pour protéger votre compte. La procédure « PIN oublié », dans la rubrique « Sécurité » de votre espace, permet d'en choisir un nouveau après vérification.",
        ],
        [
            'id' => 'two-factor',
            'category' => 'security',
            'title' => 'Puis-je ajouter une double authentification ?',
            'description' => 'Un deuxième verrou à la connexion.',
            'keywords' => ['double authentification', '2FA', 'codes', 'connexion', 'sécurité'],
            'content' => 'Oui. Dans la rubrique « Sécurité » de votre espace, vous pouvez activer la double authentification avec une application de codes.',
        ],
        [
            'id' => 'lost-phone',
            'category' => 'security',
            'title' => "On m'a volé mon téléphone. Que faire ?",
            'description' => 'Protéger son compte après un vol ou une perte.',
            'keywords' => ['vol', 'volé', 'perdu', 'téléphone', 'appareil'],
            'content' => "Depuis un autre appareil, connectez-vous et déconnectez les appareils que vous ne reconnaissez pas, dans la rubrique « Sécurité ». En cas de doute, écrivez-nous pour faire bloquer le compte.",
        ],

        // Frais
        [
            'id' => 'fees',
            'category' => 'fees',
            'title' => 'Combien coûtent les opérations ?',
            'description' => "Où voir les frais d'une opération.",
            'keywords' => ['frais', 'coût', 'tarif', 'prix', 'commission'],
            'content' => "Avant chaque opération, l'application vous montre les frais et le total débité. Vous confirmez seulement si le montant vous convient ; sinon, vous annulez.",
        ],

        // Contact
        [
            'id' => 'contact-support',
            'category' => 'contact-us',
            'title' => "Comment joindre l'équipe ?",
            'description' => "Les moyens d'écrire à l'équipe.",
            'keywords' => ['contact', 'support', 'joindre', 'écrire', 'assistance'],
            'content' => "Utilisez le formulaire de contact, en bas de cette page. Si vous avez déjà un compte, la rubrique « Support » de votre espace vous permet d'ouvrir une demande et de suivre la réponse au même endroit.",
        ],

    ],

];
