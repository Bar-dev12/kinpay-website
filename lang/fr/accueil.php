<?php

/*
 * Textes des sections de l'accueil, dont les trois gestes, les commerçants et
 * les pays couverts. Le hero, « Nos services », « Chiffres clés » et « Pourquoi :marque » gardent
 * leurs textes, dans les composants.
 *
 * Chaque affirmation décrit un comportement de l'application. Aucun chiffre,
 * aucun délai, aucune promesse : si un fait n'est pas vérifié, la phrase
 * n'est pas écrite.
 */

return [

    // Trois gestes, chacun avec un écran dessiné (textes des écrans : lang/fr/vitrine.php, illustrations).
    'gestes' => [
        'titre' => 'Déposez, envoyez, payez.',
        'texte' => "Alimentez votre portefeuille depuis votre compte Mobile Money, envoyez de l'argent à un proche et suivez chaque opération dans votre historique.",
        'cartes' => [
            'depot' => [
                'etiquette' => 'Vous rechargez',
                'titre' => 'Déposer depuis Mobile Money',
                'texte' => "Choisissez votre opérateur et le montant, puis validez la demande qui s'affiche sur votre téléphone.",
            ],
            'envoi' => [
                'etiquette' => 'Vous envoyez',
                'titre' => 'Envoyer à un proche',
                'texte' => 'Avec son numéro ou son adresse e-mail. Vous voyez les frais et le total avant de confirmer avec votre PIN.',
            ],
            'paiement' => [
                'etiquette' => 'Vous réglez',
                'titre' => 'Payer un commerçant',
                'texte' => 'Scannez son QR code ou saisissez son code marchand. Le reçu se range dans votre historique.',
            ],
        ],
        'creer' => 'Créer un compte',
        'detail' => 'En détail',
    ],

    'commercants' => [
        'titre' => 'Commerçants, encaissez vos clients.',
        'texte' => "Affichez un QR code au comptoir ou envoyez un lien de paiement. Vos encaissements se suivent dans l'espace marchand.",
        'creer' => 'Créer un compte',
        'lien' => 'Voir le service Paiement',
    ],

    'parcours' => [
        'titre' => 'Chaque opération suit le même chemin.',
        'texte' => 'Dépôt, envoi, retrait ou paiement : une opération, étape par étape.',
        'etapes' => [
            ['titre' => 'Vous saisissez', 'texte' => 'Le montant, puis le destinataire ou le commerçant.'],
            ['titre' => 'Vous relisez', 'texte' => 'Le récapitulatif montre les frais et le total débité. Vous pouvez encore annuler.'],
            ['titre' => 'Vous confirmez', 'texte' => "Avec votre PIN. L'opération apparaît ensuite dans votre historique, avec son statut."],
        ],
        'lien' => 'Comprendre les transactions',
    ],

    // Pays couverts : contenu repris de saspay.me, à la demande du client.
    'couverture' => [
        'badge' => 'Couverture',
        'titre_debut' => "Encaissez dans toute l'Afrique ",
        'titre_mot_cle' => 'francophone',
        'titre_fin' => ' et au-delà',
        'texte' => 'Une seule intégration pour accepter les moyens de paiement préférés de vos utilisateurs, pays par pays.',
        'carte_bancaire' => 'Carte bancaire · 5%',
        'note' => 'Frais appliqués sur chaque transaction comprise entre 200 et 9 999 999 CDF. Les frais indiqués correspondent au moyen de paiement le moins cher disponible dans chaque pays.',
        'pagination' => 'Pages des pays couverts',
        'precedente' => 'Page précédente',
        'suivante' => 'Page suivante',
        'page' => 'Page :numero',
        'annonce_page' => 'Page :numero sur :total',
        'slide' => 'Slide :numero sur :total',
        // Libellés, pour les lecteurs d'écran, des groupes de moyens de paiement montrés en logo.
        'groupes' => ['cartes' => 'Cartes bancaires', 'crypto' => 'Crypto-monnaies', 'banques' => 'Banques', 'paypal' => 'PayPal'],
        'pays' => [
            ['code' => 'cd', 'nom' => 'RD Congo', 'frais' => 'Dès 2,5%', 'moyens' => ['Vodacom', 'Airtel Money', 'Orange Money', 'Afrimoney']],
            ['code' => 'ci', 'nom' => "Côte d'Ivoire", 'frais' => 'Dès 1,8%', 'moyens' => ['Orange Money', 'MTN MoMo', 'Wave', 'Moov Money']],
            ['code' => 'sn', 'nom' => 'Sénégal', 'frais' => '2,25%', 'moyens' => ['Orange Money', 'Wave', 'YAS']],
            ['code' => 'tg', 'nom' => 'Togo', 'frais' => '2,25%', 'moyens' => ['Moov Money', 'MTN MoMo']],
            ['code' => 'bj', 'nom' => 'Bénin', 'frais' => 'Dès 2,2%', 'moyens' => ['MTN MoMo', 'Moov Money', 'Celtiis Cash']],
            ['code' => 'cm', 'nom' => 'Cameroun', 'frais' => 'Dès 1,75%', 'moyens' => ['MTN MoMo', 'Orange Money']],
            ['code' => 'bf', 'nom' => 'Burkina Faso', 'frais' => 'Dès 3%', 'moyens' => ['Orange Money', 'Moov Money']],
            ['code' => 'ml', 'nom' => 'Mali', 'frais' => null, 'moyens' => ['Orange Money', 'Moov Money']],
            ['code' => 'ga', 'nom' => 'Gabon', 'frais' => 'Dès 2%', 'moyens' => ['Airtel Money', 'Moov Money']],
            ['code' => 'gh', 'nom' => 'Ghana', 'frais' => 'Dès 2%', 'moyens' => ['MTN MoMo', 'AirtelTigo', 'Telecel']],
            ['code' => 'ke', 'nom' => 'Kenya', 'frais' => 'Dès 1%', 'moyens' => ['M-PESA']],
            ['code' => 'ng', 'nom' => 'Nigeria', 'frais' => 'Dès 3%', 'moyens' => ['MTN MoMo', 'Airtel Money']],
            ['code' => 'tz', 'nom' => 'Tanzanie', 'frais' => 'Dès 1%', 'moyens' => ['Vodacom', 'YAS', 'Airtel Money', 'HaloTel']],
            ['code' => 'ug', 'nom' => 'Ouganda', 'frais' => 'Dès 2,5%', 'moyens' => ['MTN MoMo', 'Airtel Money']],
            ['code' => 'rw', 'nom' => 'Rwanda', 'frais' => 'Dès 2,5%', 'moyens' => ['MTN MoMo', 'Airtel Money']],
            ['code' => 'cg', 'nom' => 'Congo-Brazzaville', 'frais' => 'Dès 4%', 'moyens' => ['MTN MoMo', 'Airtel Money']],
            ['code' => 'mz', 'nom' => 'Mozambique', 'frais' => 'Dès 4%', 'moyens' => ['M-Pesa', 'Movitel']],
            ['code' => 'mw', 'nom' => 'Malawi', 'frais' => 'Dès 3,33%', 'moyens' => ['Airtel Money', 'TNM']],
            ['code' => 'ls', 'nom' => 'Lesotho', 'frais' => '2%', 'moyens' => ['M-PESA']],
            ['code' => 'sl', 'nom' => 'Sierra Leone', 'frais' => '3,3%', 'moyens' => ['Orange Money']],
            ['code' => 'et', 'nom' => 'Éthiopie', 'frais' => 'Dès 1,5%', 'moyens' => ['Safaricom M-Pesa', 'Ethio Telecom']],
            ['code' => 'un', 'nom' => '+ international', 'frais' => null, 'moyens' => ['Visa', 'Mastercard', 'Virement SWIFT']],
        ],
    ],

    'securite' => [
        'titre' => 'Rien ne part sans votre accord.',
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
        'titre' => 'Vos questions, nos réponses.',
        'texte' => "Les réponses aux questions que l'on nous pose le plus souvent.",
        // Identifiants des questions reprises du Centre d'aide (lang/fr/aide.php).
        'articles' => ['signup-contact', 'identity-required', 'fees', 'send-failed'],
        'lien' => 'Toutes les questions',
    ],

    'contact' => [
        'titre' => 'Nous contacter',
        'texte' => "Une question sur votre compte ou sur une opération ? Écrivez-nous depuis le Centre d'aide. Si vous avez déjà un compte, la rubrique « Support » de votre espace vous permet de suivre votre demande.",
        'ecrire' => "Écrire à l'équipe",
        'aide' => "Consulter le Centre d'aide",
    ],

];
