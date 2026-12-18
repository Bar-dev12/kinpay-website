<?php

/*
 * Textes du site vitrine.
 *
 * scene_pos : seconde scène animée du hero de l'accueil, l'application
 * marchande sur terminal de paiement (POS). Les libellés reprennent ceux
 * de la présentation transmise par Patrick ; ils restent à confirmer côté
 * produit, en particulier les trois caractéristiques techniques et les
 * valeurs d'exemple du reçu et de l'écran.
 *
 * animation_hero : première scène animée du hero, le téléphone entouré des
 * logos des services, en quatre chapitres puis une grille finale. Les noms
 * des logos sont dans resources/js/config/hero-animation.ts.
 *
 * illustrations : textes des écrans dessinés des sections (accueil, À propos).
 * Ce sont des exemples : commerçant et montant déjà montrés dans scene_pos.
 */

return [

    'animation_hero' => [
        // Accroche, sous la tuile du logo, au début et à la fin de la scène.
        'accroche' => 'Votre argent vous accompagne partout.',

        // Chapitres, dans l'ordre : titre en haut à gauche, phrase en bas.
        'chapitres' => [
            'mobile_money' => ['titre' => 'Mobile Money', 'phrase' => 'Vos portefeuilles mobiles réunis'],
            'banques' => ['titre' => 'Banques et paiements en ligne', 'phrase' => 'Reliez votre banque à votre application'],
            'transferts' => ['titre' => 'Transferts internationaux', 'phrase' => 'Envoyez et recevez au-delà des frontières'],
            'crypto' => ['titre' => 'Crypto-monnaies', 'phrase' => 'Monnaie classique et crypto au même endroit'],
        ],

        // Légende sous la grille finale des logos.
        'legende' => 'Mobile Money · Banques · Transferts · Crypto',
    ],

    'scene_pos' => [
        'bandeau' => 'Application Marchand sur POS',

        // Écran du terminal.
        'ecran' => [
            'marchand' => 'Boutique Gombe',
            'solde' => 'Solde disponible',
            'montant' => '1 250,00 USD',
            'retrait' => 'Retrait',
            'tuiles' => [
                'nfc' => 'Puce NFC',
                'mobile_money' => 'Mobile Money',
                'carte' => 'Carte bancaire',
            ],
            'navigation' => [
                'accueil' => 'Accueil',
                'historique' => 'Historique',
                'rapports' => 'Rapports',
            ],
        ],

        // Reçu imprimé par le terminal.
        'recu' => [
            'titre' => 'Reçu de Paiement',
            'lignes' => [
                ['libelle' => 'Commerçant', 'valeur' => 'Boutique Gombe'],
                ['libelle' => 'Montant', 'valeur' => '25,00 USD'],
                ['libelle' => 'Date', 'valeur' => "Aujourd'hui, 14:32"],
            ],
            'succes' => 'Transaction réussie',
        ],

        // Fonctions, dans l'ordre d'apparition ; « cible » désigne l'élément
        // de l'écran qui s'illumine en même temps.
        'fonctions' => [
            ['cible' => 'nfc', 'libelle' => 'Paiement par puce NFC'],
            ['cible' => 'mobile_money', 'libelle' => 'Paiement Mobile Money'],
            ['cible' => 'carte', 'libelle' => 'Paiement Carte bancaire'],
            ['cible' => 'historique', 'libelle' => 'Historique des transactions'],
            ['cible' => 'retrait', 'libelle' => 'Retrait des fonds'],
        ],

        // Caractéristiques techniques du terminal (à confirmer).
        'caracteristiques' => [
            ['icone' => 'vitesse', 'titre' => "Vitesse d'impression", 'valeur' => '80 mm/s'],
            ['icone' => 'rouleau', 'titre' => 'Rouleau papier', 'valeur' => '40 mm'],
            ['icone' => 'decoupe', 'titre' => 'Découpe papier', 'valeur' => 'bidirectionnelle'],
        ],

        // Partie de la légende pour lecteur d'écran qui décrit cette scène.
        'legende' => "Application Marchand sur terminal de paiement (POS) : le terminal imprime un reçu de paiement, transaction réussie. Fonctions : paiement par puce NFC, paiement Mobile Money, paiement Carte bancaire, historique des transactions, retrait des fonds. Vitesse d'impression 80 mm/s, rouleau papier 40 mm, découpe papier bidirectionnelle.",
    ],

    'illustrations' => [
        'mention' => "Écrans d'illustration, avec des noms et des montants d'exemple.",
        'depot' => [
            'titre' => 'Vous déposez',
            'montant' => '25,00 USD',
            'validation' => 'Validez la demande sur votre téléphone',
        ],
        'envoi' => [
            'destinataire' => 'Destinataire',
            'nom' => 'Votre proche',
            'titre' => 'Vous envoyez',
            'montant' => '25,00 USD',
            'frais' => 'Frais',
            'total' => 'Total débité',
            'affiche' => 'Affiché',
            'confirmer' => 'Confirmer',
            'pin' => 'Votre PIN',
        ],
        'paiement' => [
            'marchand' => 'Boutique Gombe',
            'confirme' => 'Paiement confirmé',
            'montant' => '25,00 USD',
        ],
        'comptoir' => [
            'encaisser' => 'À encaisser',
            'payer' => 'Vous payez',
            'montant' => '25,00 USD',
            'marchand' => 'Boutique Gombe',
            'recu' => 'Voir le reçu',
        ],
        'accord' => [
            'total' => 'Total débité affiché',
            'question' => "Confirmer l'envoi ?",
            'aucun' => 'Aucun',
            'envoi' => 'envoi ni retrait',
            'pin' => 'sans votre PIN',
        ],
    ],

];
