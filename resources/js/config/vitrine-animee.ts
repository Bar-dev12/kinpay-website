/**
 * Vitrine animée de l'accueil (première section, à la place du téléphone fixe).
 *
 * Tout le contenu de l'animation est ici : scènes, titres, légendes, services,
 * fichiers de logo, durées. Chaque scène et chaque service a un drapeau
 * « enabled » : passer à false retire l'élément de l'animation et de sa
 * description pour les lecteurs d'écran.
 *
 * Logos : public/images/partenaires/<logo>.svg (ou .png). Si aucun des deux
 * fichiers n'existe, une carte neutre affiche le nom du service.
 * Garder « id » puis « enabled » en tête de chaque objet (test navigateur).
 */

export type FormeCarte = 'rectangle' | 'ronde';

export type Partenaire = {
    id: string;
    enabled: boolean;
    nom: string;
    /** Nom du fichier sans extension dans public/images/partenaires/. */
    logo: string;
    forme: FormeCarte;
};

export type TypeScene = 'ouverture' | 'categorie' | 'respiration' | 'recapitulation';

export type Scene = {
    id: string;
    enabled: boolean;
    type: TypeScene;
    /** Durée de la scène en millisecondes. */
    duree: number;
    titre?: string;
    legende?: string;
    /** Identifiants des services affichés en orbite (scènes « categorie »). */
    partenaires?: string[];
};

export const VITRINE_ANIMEE = {
    slogan: 'Votre argent vous accompagne partout',

    /** Durée des entrées et sorties, en millisecondes (400 à 600 ms). */
    dureeTransition: 550,

    /** Vitesse de l'orbite des cartes, en degrés par seconde (très lente). */
    vitesseOrbite: 4,

    partenaires: [
        { id: 'mpesa', enabled: true, nom: 'M-Pesa', logo: 'mpesa', forme: 'rectangle' },
        { id: 'airtel-money', enabled: true, nom: 'Airtel Money', logo: 'airtel-money', forme: 'rectangle' },
        { id: 'orange-money', enabled: true, nom: 'Orange Money', logo: 'orange-money', forme: 'rectangle' },
        { id: 'afrimoney', enabled: true, nom: 'Afrimoney', logo: 'afrimoney', forme: 'rectangle' },
        { id: 'mtn-momo', enabled: true, nom: 'MTN MoMo', logo: 'mtn-momo', forme: 'rectangle' },
        { id: 'equity-bcdc', enabled: true, nom: 'Equity BCDC', logo: 'equity-bcdc', forme: 'rectangle' },
        { id: 'paypal', enabled: true, nom: 'PayPal', logo: 'paypal', forme: 'rectangle' },
        { id: 'rawbank', enabled: true, nom: 'Rawbank', logo: 'rawbank', forme: 'rectangle' },
        { id: 'western-union', enabled: true, nom: 'Western Union', logo: 'western-union', forme: 'ronde' },
        { id: 'ria', enabled: true, nom: 'Ria', logo: 'ria', forme: 'ronde' },
        { id: 'moneygram', enabled: true, nom: 'MoneyGram', logo: 'moneygram', forme: 'ronde' },
        { id: 'tether', enabled: true, nom: 'Tether (USDT)', logo: 'tether', forme: 'ronde' },
        { id: 'ethereum', enabled: true, nom: 'Ethereum', logo: 'ethereum', forme: 'ronde' },
        { id: 'bitcoin', enabled: true, nom: 'Bitcoin', logo: 'bitcoin', forme: 'ronde' },
        { id: 'solana', enabled: true, nom: 'Solana', logo: 'solana', forme: 'ronde' },
        { id: 'usdc', enabled: true, nom: 'USDC', logo: 'usdc', forme: 'ronde' },
        { id: 'bnb', enabled: true, nom: 'BNB', logo: 'bnb', forme: 'ronde' },
    ] satisfies Partenaire[] as Partenaire[],

    scenes: [
        { id: 'ouverture', enabled: true, type: 'ouverture', duree: 2000 },
        {
            id: 'mobile-money',
            enabled: true,
            type: 'categorie',
            duree: 6000,
            titre: 'Mobile money',
            legende: 'Vos portefeuilles mobiles réunis',
            partenaires: ['mpesa', 'airtel-money', 'orange-money', 'afrimoney', 'mtn-momo'],
        },
        {
            id: 'banques',
            enabled: true,
            type: 'categorie',
            duree: 2000,
            titre: 'Banques et paiements en ligne',
            legende: 'Reliez votre banque à votre application',
            partenaires: ['equity-bcdc', 'paypal', 'rawbank'],
        },
        { id: 'respiration-1', enabled: true, type: 'respiration', duree: 2000 },
        {
            id: 'transferts',
            enabled: true,
            type: 'categorie',
            duree: 2000,
            titre: 'Transferts internationaux',
            legende: 'Envoyez et recevez au-delà des frontières',
            partenaires: ['western-union', 'ria', 'moneygram'],
        },
        {
            id: 'crypto',
            enabled: true,
            type: 'categorie',
            duree: 2000,
            titre: 'Crypto-monnaies',
            legende: 'Monnaie classique et crypto au même endroit',
            partenaires: ['tether', 'ethereum', 'bitcoin', 'solana'],
        },
        { id: 'respiration-2', enabled: true, type: 'respiration', duree: 2000 },
        {
            id: 'recapitulation',
            enabled: true,
            type: 'recapitulation',
            duree: 2000,
            legende: 'Mobile money • Banques • Transferts • Crypto',
        },
    ] satisfies Scene[] as Scene[],

    /** Rangées de logos de la récapitulation. */
    rangeesRecapitulation: [
        ['mpesa', 'airtel-money', 'orange-money', 'afrimoney', 'mtn-momo'],
        ['rawbank', 'equity-bcdc', 'paypal', 'western-union', 'ria', 'moneygram'],
        ['bitcoin', 'ethereum', 'tether', 'usdc', 'bnb', 'solana'],
    ],
};
