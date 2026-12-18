<?php

/*
 * Page Services : fiche détaillée de chaque service dont le fonctionnement
 * est vérifié dans l'application (paiement d'un commerçant, envoi entre
 * comptes, Mobile Money). Les autres services gardent leur présentation
 * courte (resources/js/data/services.json), sans ajout.
 *
 * La clé de chaque fiche est l'identifiant de la catégorie dans services.json.
 */

return [

    'ouverture' => [
        'surtitre' => 'Services :marque',
        'titre' => "Un solde, et tout ce qu'il permet.",
        'texte' => "À quoi sert chaque service, comment l'utiliser, et ce qu'il faut avoir sous la main avant de commencer.",
        'creer' => 'Créer un compte',
    ],

    'rubriques' => [
        'sert' => 'À quoi ça sert',
        'etapes' => "Comment l'utiliser",
        'prerequis' => "Ce qu'il faut avoir",
        'moyens' => 'Moyens pris en charge',
        'savoir' => 'À savoir',
    ],

    'details' => 'En détail',

    'fiches' => [

        'paiement' => [
            'sert' => "Régler un commerçant depuis votre solde, sans espèces. Le paiement est débité de votre portefeuille et apparaît dans votre historique.",
            'etapes' => [
                'Scannez le QR code du commerçant, ou saisissez son code marchand.',
                'Saisissez le montant, puis relisez le récapitulatif : frais et total débité.',
                'Confirmez avec votre PIN. Le reçu se retrouve dans votre historique.',
            ],
            'prerequis' => [
                'Un compte :marque, avec un numéro de téléphone ou une adresse e-mail vérifiés.',
                'Un solde suffisant dans le portefeuille utilisé.',
                'Votre PIN.',
                "Selon les montants, une vérification d'identité : sans elle, vos opérations sont limitées.",
            ],
            'moyens' => 'Le paiement part de votre solde :marque. Vous alimentez ce solde depuis un compte Mobile Money.',
            'savoir' => [
                'Vérifiez le commerçant et le montant avant de confirmer.',
                'Ne communiquez jamais votre PIN, même à un commerçant.',
            ],
        ],

        'transfert' => [
            'sert' => "Envoyer de l'argent à un autre utilisateur :marque. Le destinataire est retrouvé à partir de son numéro de téléphone ou de son adresse e-mail.",
            'etapes' => [
                "Saisissez le numéro de téléphone ou l'adresse e-mail du destinataire.",
                'Indiquez le montant, puis relisez le récapitulatif : frais et total débité.',
                'Confirmez avec votre PIN.',
            ],
            'prerequis' => [
                'Un compte :marque, avec un numéro de téléphone ou une adresse e-mail vérifiés.',
                'Un destinataire qui a lui aussi un compte :marque.',
                'Un solde suffisant et votre PIN.',
                "Selon les montants, une vérification d'identité : sans elle, vos opérations sont limitées.",
            ],
            'moyens' => "L'envoi se fait de portefeuille à portefeuille, dans la devise du portefeuille que vous choisissez.",
            'savoir' => [
                "Vérifiez le numéro ou l'adresse du destinataire avant de confirmer.",
                "L'envoi apparaît dans votre historique, avec son statut.",
            ],
        ],

        'mobile-money' => [
            'sert' => "Alimenter votre portefeuille depuis votre compte Mobile Money, envoyer de l'argent vers un numéro Mobile Money, ou retirer votre solde vers votre propre numéro.",
            'etapes' => [
                'Choisissez le portefeuille à créditer, puis le montant.',
                'Choisissez votre opérateur et saisissez votre numéro.',
                "Validez la demande de paiement qui s'affiche sur votre téléphone. Le portefeuille est crédité une fois le paiement confirmé par l'opérateur.",
            ],
            'prerequis' => [
                'Un compte :marque, avec un numéro de téléphone ou une adresse e-mail vérifiés.',
                'Un compte Mobile Money actif chez un opérateur pris en charge.',
                "Votre PIN, pour chaque sortie d'argent.",
                "Selon les montants, une vérification d'identité : sans elle, vos opérations sont limitées.",
            ],
            'moyens' => "En RDC : Vodacom M-Pesa, Airtel Money et Orange Money. L'application vous propose les opérateurs disponibles au moment de l'opération.",
            'savoir' => [
                "Vérifiez le numéro du bénéficiaire avant de confirmer : l'opérateur est reconnu à partir du numéro.",
                "Si l'opérateur refuse un envoi, le montant débité, frais compris, revient sur votre portefeuille.",
                "Les délais dépendent de l'opérateur.",
            ],
        ],

    ],

];
