/**
 * Animation du hero de l'accueil.
 *
 * Une boucle de 29 secondes, sur une seule horloge :
 *   - scène téléphone (0 à 16 s), en trois temps :
 *     1. flux d'argent : des billets sortent du portefeuille et créditent le solde ;
 *     2. Mobile Money : les logos des opérateurs tournent autour du téléphone,
 *        puis, sur grand écran, descendent s'aligner dans l'espace libre sous le téléphone ;
 *     3. Crypto : les logos crypto font de même et prennent leur place ;
 *   - transition de 1,2 s : le téléphone et le portefeuille sortent, le terminal entre ;
 *   - scène POS (17,2 à 27,8 s) : l'application marchande sur terminal de paiement ;
 *   - transition de 1,2 s : retour au téléphone, dans l'état du début de la boucle.
 *
 * Les durées sont en millisecondes. Les positions de la scène sont exprimées
 * en pixels de la photo d'origine (public/images/hero/phone-mockup.png,
 * 1254 × 1254), dont sont tirés les calques de public/images/hero/scene/.
 */

import { adresseLogo } from '@/config/logos';

export type Billet = {
    /** Sortie du portefeuille (ms depuis le début de la boucle). */
    depart: number;
    /** Montant crédité à l'entrée dans l'écran, en CDF. */
    montant: number;
    type: 'billet' | 'piece';
    couleur: 'bleu' | 'marine' | 'or';
    /** Décalage du trajet (pixels de la photo), pour varier les billets. */
    decalage: number;
};

export type Moyen = {
    nom: string;
    /** Fichier du logo (public/images/logos/web pour les opérateurs), ou null si aucun logo n'est disponible. */
    logo: string | null;
    /** Marge intérieure du logo dans sa pastille (fraction du diamètre). */
    marge?: number;
    /** Découpage du nom sur deux lignes, pour les emplacements sans logo. */
    lignes?: string[];
};

export type Operation = {
    titre: string;
    detail: string;
    montant: number;
    /** Instant d'apparition dans la liste (ms), ou null pour une opération déjà présente. */
    apparition: number | null;
};

export const HERO_ANIMATION = {
    /** Durée de la scène téléphone ; ses instants ci-dessous vont de 0 à cette durée. */
    dureeTelephone: 16_000,
    /** Durée d'une boucle complète : téléphone, transition, POS, transition. */
    dureeBoucle: 29_000,

    devise: 'CDF',
    libelleSolde: 'Solde disponible',
    confirmation: 'Reçu',
    soldeInitial: 1_250_000,

    /** Temps 1 : flux d'argent (0 à 5 s). */
    billets: [
        { depart: 300, montant: 50_000, type: 'billet', couleur: 'bleu', decalage: 0 },
        { depart: 800, montant: 5_000, type: 'piece', couleur: 'or', decalage: 30 },
        { depart: 1_100, montant: 50_000, type: 'billet', couleur: 'marine', decalage: 40 },
        { depart: 1_600, montant: 50_000, type: 'billet', couleur: 'bleu', decalage: 75 },
    ] satisfies Billet[] as Billet[],
    trajet: {
        /** Montée hors du portefeuille. */
        montee: 1_300,
        /** Trajet jusqu'au bord du téléphone, derrière lequel le billet passe. */
        traversee: 900,
        /** Entrée dans l'écran. */
        entree: 700,
    },
    /** Apparition de la coche « Reçu ». */
    confirmationA: 4_500,

    /** Réception Mobile Money pendant le temps 2. */
    receptionMobile: { instant: 8_300, montant: 25_000 },

    /** Opérations affichées à l'écran, de la plus récente à la plus ancienne. */
    operations: [
        { titre: 'Réception M-Pesa', detail: "À l'instant", montant: 25_000, apparition: 8_400 },
        { titre: 'Dépôt en espèces', detail: "À l'instant", montant: 155_000, apparition: 4_400 },
        { titre: 'Réception Airtel Money', detail: 'Hier, 18:42', montant: 40_000, apparition: null },
        { titre: 'Facture SNEL', detail: 'Hier, 09:15', montant: -32_500, apparition: null },
        { titre: 'Recharge mobile', detail: 'Lundi, 08:15', montant: -5_000, apparition: null },
        { titre: 'Transfert envoyé', detail: 'Dimanche, 17:03', montant: -20_000, apparition: null },
    ] satisfies Operation[] as Operation[],

    /** Remise à l'état initial de l'écran, en fondu, avant la boucle suivante. */
    retour: { debut: 15_300, bascule: 15_600, fin: 15_950 },

    /** Temps 2 et 3 : orbite des logos autour du téléphone. */
    orbite: {
        /** Centre de l'orbite et demi-axes (pixels de la photo), inclinaison en degrés. */
        centre: { x: 400, y: 640 },
        rayonX: 560,
        rayonY: 150,
        inclinaison: -10,
        /** Diamètre des pastilles. */
        diametre: 190,
        /**
         * Version compacte (petits écrans) : orbite resserrée, pastilles agrandies. Les logos
         * restent sur l'orbite, sans descendre sous le téléphone ; les logos Mobile Money
         * la quittent plus tôt, à l'arrivée des logos crypto.
         */
        compact: { rayonX: 520, rayonY: 140, diametre: 230, sortieMobileMoney: { debut: 10_500, fin: 11_300 } },
        /** Vitesse de croisière, en tours par seconde. */
        vitesse: 1 / 7,
        /** Durée des phases d'accélération et de décélération. */
        rampe: 1_200,
    },

    /**
     * Espace libre sous le téléphone : les logos y descendent depuis l'orbite
     * et s'y alignent en arc léger, sous le libellé du groupe.
     */
    zone: {
        /** Diamètre des pastilles alignées (px) : 46 au moins (44 exigés, avec une marge), 56 au plus. */
        pastille: { min: 46, max: 56, part: 0.125 },
        /** Bas du téléphone (pixels de la photo) et marge au-dessus des pastilles (px). */
        basTelephone: 1_225,
        marge: 6,
        /** Écart entre les pastilles, en fraction du diamètre. */
        ecart: 0.22,
        /** Hauteur réservée au libellé (px), petit écran et grand écran. */
        libelle: { compact: 26, large: 30 },
        /** Courbure de la rangée quand elle tient en largeur (fraction du diamètre). */
        arc: 0.08,
        /** Flottement individuel (fraction du diamètre) et sa période. */
        flottement: 0.05,
        periode: 1_900,
        /** Décalage entre deux logos qui descendent. */
        cascade: 90,
        /** Reflet qui traverse les pastilles alignées. */
        reflet: { duree: 750, cascade: 120 },
    },

    mobileMoney: {
        libelle: 'Mobile Money',
        debut: 5_000,
        entree: 900,
        /** Descente de l'orbite vers l'espace sous le téléphone. */
        descente: { debut: 8_700, fin: 9_700 },
        reflet: 10_100,
        /** Départ de l'espace, remplacés par les logos crypto. */
        sortie: { debut: 12_300, fin: 12_800 },
        moyens: [
            { nom: 'M-Pesa', logo: adresseLogo('m-pesa', 128), marge: 0.2 },
            { nom: 'Airtel Money', logo: adresseLogo('airtel-money', 128), marge: 0.16 },
            { nom: 'Orange Money', logo: adresseLogo('orange-money', 128), marge: 0.12 },
            { nom: 'Afrimoney', logo: adresseLogo('afrimoney', 128), marge: 0.1 },
        ] satisfies Moyen[] as Moyen[],
    },

    crypto: {
        libelle: 'Crypto',
        mention: 'Bientôt',
        debut: 10_600,
        entree: 900,
        descente: { debut: 12_450, fin: 13_450 },
        reflet: 13_900,
        /** Dissolution avant la boucle suivante. */
        sortie: { debut: 15_000, fin: 15_800 },
        moyens: [
            { nom: 'Bitcoin', logo: '/images/paiements/bitcoin.svg', marge: 0.16 },
            { nom: 'USDT', logo: '/images/paiements/tether-usdt.svg', marge: 0.16 },
            { nom: 'Ethereum', logo: '/images/paiements/ethereum.svg', marge: 0.18 },
            { nom: 'USDC', logo: null },
        ] satisfies Moyen[] as Moyen[],
    },

    /** Mouvements permanents du téléphone et du portefeuille (pixels de la photo, degrés). */
    mouvement: {
        flottement: 12,
        rotationX: 2.2,
        rotationY: 4,
        portefeuille: { flottement: 7, glissement: 5, balancement: 1.1 },
        /** Balayage de lumière sur la vitre (instants de départ, durée). */
        reflet: { departs: [900, 8_900], duree: 1_800 },
        /** Amplitude de la parallaxe au survol (pixels de la photo). */
        parallaxe: 14,
    },
};

/**
 * Scène POS. Les instants sont comptés depuis la fin de la scène téléphone (16 s) :
 * la transition d'entrée occupe 0 à 1,2 s, la transition de retour 11,8 à 13 s.
 */
export const SCENE_POS = {
    /** Transition d'entrée : sortie du téléphone, entrée du terminal. */
    entree: {
        duree: 1_200,
        /** Fondu de sortie du téléphone et du portefeuille. */
        fonduTelephone: 750,
        /** Montée du terminal depuis le bas, avec un léger grossissement. */
        terminal: { debut: 250, fin: 1_350 },
        /** Fond bleu doux de la scène. */
        fond: 900,
    },
    /** Flottement du terminal une fois posé (unités de la scène, ms). */
    flottement: { amplitude: 7, periode: 3_600 },
    /** Logo et bandeau « Application Marchand sur POS », en glissant depuis la gauche. */
    logo: { debut: 1_200, duree: 600 },
    bandeau: { debut: 1_450, duree: 600 },
    /** Reçu : le papier sort par la fente, les lignes s'impriment une à une, puis la coche. */
    recu: { debut: 2_000, papier: 1_300, lignes: 2_250, cascade: 260, succes: 3_450, coche: 3_650 },
    /** Fonctions, une par pas ; la cible correspondante de l'écran s'illumine. */
    fonctions: { debut: 4_000, pas: 960, lueur: { entree: 120, monte: 180, maintien: 520, sortie: 300 } },
    /** Caractéristiques : en cascade sur grand écran, une à la fois sur la ligne du bas en mobile. */
    caracteristiques: { debut: 9_000, cascade: 300, pasMobile: 930 },
    /** Transition de retour vers le téléphone. */
    sortie: { debut: 11_800, duree: 1_200, fonduPos: 600, fonduTelephone: 800 },
};

export function soldeFinal(): number {
    return (
        HERO_ANIMATION.soldeInitial +
        HERO_ANIMATION.billets.reduce((total, b) => total + b.montant, 0) +
        HERO_ANIMATION.receptionMobile.montant
    );
}

/** Format français : espace fine insécable entre les milliers, espace insécable avant la devise. */
export function formaterMontant(montant: number, signe = false): string {
    const texte = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Math.abs(montant));
    const prefixe = signe ? (montant < 0 ? '− ' : '+ ') : montant < 0 ? '−' : '';
    return `${prefixe}${texte} ${HERO_ANIMATION.devise}`;
}
