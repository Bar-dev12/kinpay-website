<?php

/*
 * Page Transactions : sections ajoutées sous la liste des services. Elles
 * décrivent le déroulement réel d'une opération dans l'application, ses
 * statuts (mêmes libellés que dans l'application), l'historique et les reçus.
 */

return [

    'ouverture' => [
        'titre' => 'Toutes vos transactions dans une seule application',
        'texte' => 'Transférez, payez, recevez, achetez en ligne et accédez à des services financiers internationaux depuis :marque.',
    ],

    'operations' => [
        'titre' => 'Les opérations',
        'texte' => "Quatre gestes couvrent l'essentiel : déposer, envoyer, retirer et payer.",
        'cartes' => [
            ['icone' => 'depot', 'titre' => 'Dépôt', 'texte' => "Vous alimentez votre portefeuille depuis votre compte Mobile Money. Il est crédité une fois le paiement confirmé par l'opérateur."],
            ['icone' => 'envoi', 'titre' => 'Envoi', 'texte' => "Vous envoyez de l'argent à un autre utilisateur :marque, ou vers un numéro Mobile Money."],
            ['icone' => 'retrait', 'titre' => 'Retrait', 'texte' => 'Vous retirez votre solde vers votre numéro Mobile Money, ou en espèces chez un agent.'],
            ['icone' => 'paiement', 'titre' => 'Paiement', 'texte' => 'Vous réglez un commerçant par QR code, ou avec son code marchand.'],
        ],
    ],

    'deroulement' => [
        'titre' => "Le déroulement d'une opération",
        'texte' => 'Toutes les opérations suivent les mêmes étapes.',
        'etapes' => [
            ['titre' => 'La saisie', 'texte' => 'Vous indiquez le montant, puis le destinataire, le commerçant ou votre opérateur.'],
            ['titre' => 'Le récapitulatif', 'texte' => "L'application calcule les frais et le total débité, et vous les montre. Vous pouvez encore annuler."],
            ['titre' => 'Votre PIN', 'texte' => "Chaque sortie d'argent demande votre PIN. Sans lui, rien ne part."],
            ['titre' => 'Le résultat', 'texte' => "L'opération affiche son statut. Son détail et son reçu se retrouvent dans votre historique."],
        ],
    ],

    'statuts' => [
        'titre' => 'Les statuts',
        'texte' => 'Chaque opération porte un statut, mis à jour jusqu’à son issue.',
        'liste' => [
            ['ton' => 'attente', 'nom' => 'En attente', 'texte' => "L'opération est enregistrée ; elle n'est pas encore terminée."],
            ['ton' => 'attente', 'nom' => 'En cours de confirmation', 'texte' => "L'opérateur n'a pas encore confirmé. L'application revérifie automatiquement, et rien n'est crédité sans cette confirmation."],
            ['ton' => 'reussi', 'nom' => 'Réussie', 'texte' => "L'opération est terminée."],
            ['ton' => 'echec', 'nom' => 'Échouée', 'texte' => "L'opération n'a pas abouti. Son détail en indique la cause."],
            ['ton' => 'neutre', 'nom' => 'Remboursée', 'texte' => 'Le montant débité, frais compris, est revenu sur votre portefeuille.'],
        ],
    ],

    'historique' => [
        'titre' => "L'historique et les reçus",
        'texte' => 'Chaque opération apparaît dans votre historique, avec son montant, son sens et son statut.',
        'points' => [
            ['icone' => 'recherche', 'titre' => 'Rechercher et filtrer', 'texte' => 'Par référence, par bénéficiaire, par devise ou par période.'],
            ['icone' => 'detail', 'titre' => 'Le détail', 'texte' => 'Chaque opération montre ses étapes, de la demande à la confirmation.'],
            ['icone' => 'recu', 'titre' => 'Le reçu', 'texte' => 'Chaque opération a son reçu, à retrouver depuis son détail.'],
            ['icone' => 'export', 'titre' => 'Le relevé', 'texte' => 'Votre relevé peut être exporté en Excel ou en PDF.'],
        ],
    ],

    'securite' => [
        'titre' => 'Les bons réflexes',
        'texte' => "L'application protège vos opérations ; quelques habitudes font le reste.",
        'reflexes' => [
            'Ne donnez jamais votre mot de passe, votre PIN ni un code reçu, même à quelqu’un qui dit travailler pour :marque.',
            'Vérifiez le destinataire et le montant avant de confirmer.',
            'Relisez les frais et le total débité sur le récapitulatif.',
            'Téléphone perdu ou volé : connectez-vous depuis un autre appareil et déconnectez ceux que vous ne reconnaissez pas, dans la rubrique « Sécurité ».',
        ],
    ],

    'probleme' => [
        'titre' => 'En cas de problème',
        'texte' => "Consultez d'abord le statut de l'opération dans votre historique. Depuis le détail d'une opération, « Signaler un problème » ouvre une demande au support, avec sa référence.",
        'aide' => "Consulter le Centre d'aide",
        'ecrire' => "Écrire à l'équipe",
    ],

    'fin' => [
        'titre' => 'Prêt à commencer ?',
        'texte' => "Téléchargez :marque aujourd'hui et gérez votre argent partout.",
    ],

];
