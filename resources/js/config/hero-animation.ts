/**
 * Animation du hero de l'accueil.
 *
 * Une boucle de 33 secondes, sur une seule horloge :
 *   - scène téléphone (0 à 20 s) :
 *     1. introduction (0 à 2,4 s) : le téléphone se place, la tuile du logo et
 *        l'accroche apparaissent au-dessus ;
 *     2. quatre chapitres de 3,7 s (2,4 à 17,2 s) : un titre en haut à gauche, une
 *        phrase en bas, et les tuiles de logos du chapitre qui tournent en orbite autour
 *        du téléphone (orbite de la v0.23 : devant lui, nettes et plus grandes, puis
 *        derrière lui, plus petites et légèrement floues) ;
 *     3. finale (17,2 à 20 s) : le téléphone réduit remonte, la tuile du logo et
 *        l'accroche reviennent, la grille de tous les logos apparaît dessous ;
 *   - transition de 1,2 s : le téléphone et la grille sortent en fondu, le terminal entre ;
 *   - scène POS (21,2 à 31,8 s) : l'application marchande sur terminal de paiement ;
 *   - transition de 1,2 s : retour au téléphone, dans l'état du début de la boucle.
 *
 * Les durées sont en millisecondes. Les positions sont exprimées en unités de la
 * scène, un carré de 1000 × 1000 mis à l'échelle du cadre de l'animation : x de
 * gauche à droite, y de haut en bas ; l'orbite, elle, est en pixels de la photo
 * d'origine (1254 × 1254), comme en v0.23. Dispositions : « large » (cadre de
 * 320 px et plus) et « compact » (cadre de 240 px des petits écrans, en partie coupé
 * par le bord droit de l'écran), avec les mêmes logos sur une orbite resserrée.
 *
 * Les textes (accroche, titres, phrases, légende) viennent de lang/fr/vitrine.php
 * (clé animation_hero) ; ce fichier ne porte que les noms des logos.
 */

import { adresseLogo, LOGOS, type CleLogo } from '@/config/logos';

export type Forme = 'rect' | 'carre' | 'rond';

export type LogoAnimation = {
    /** Logo préparé en WebP (public/images/logos/web), à plusieurs largeurs. */
    cle?: CleLogo;
    /** Ou fichier unique (SVG de public/images/paiements). */
    image?: string;
    /** Forme de la tuile : rectangle (logos larges), carré, ou pastille ronde (crypto). */
    forme: Forme;
    /**
     * Logo sur fond noir opaque : la tuile prend ce fond, comme ailleurs sur le site
     * (Services, Couverture). Dans une tuile blanche, il formerait un cadre noir.
     */
    fond?: 'noir';
};

export type CleChapitre = 'mobile_money' | 'banques' | 'transferts' | 'crypto';

export type Chapitre = {
    cle: CleChapitre;
    /** Début du chapitre (ms depuis le début de la boucle). */
    debut: number;
    /** Logos du chapitre, dans l'ordre d'entrée, régulièrement répartis sur l'orbite. */
    logos: { large: string[]; compact: string[] };
};

export type Posture = { echelle: number; x: number; y: number };
/**
 * large : cadre carré de 320 px et plus (ordinateur) ; haut : cadre plus haut que large
 * (768 à 1279 px), dont le bas gauche est occupé par les avantages du hero ; compact :
 * cadre de 240 px des petits écrans.
 */
export type Disposition = 'large' | 'haut' | 'compact';

/**
 * Logos de l'animation, tous tirés de fichiers réels du site. Les logos USDC, BNB et
 * Solana ne sont pas dans public/images : ils ne sont ni dessinés ni remplacés, le
 * chapitre Crypto s'affiche avec les trois logos disponibles (voir LOGOS_MANQUANTS).
 */
export const LOGOS_ANIMATION: Record<string, LogoAnimation> = {
    'M-Pesa': { cle: 'm-pesa', forme: 'carre' },
    'Airtel Money': { cle: 'airtel-money', forme: 'carre' },
    'Orange Money': { cle: 'orange-money', forme: 'rect' },
    Afrimoney: { cle: 'afrimoney', forme: 'rect' },
    'MTN MoMo': { cle: 'mtn-momo', forme: 'rect' },
    'Equity BCDC': { cle: 'equity-bcdc', forme: 'carre', fond: 'noir' },
    Rawbank: { cle: 'rawbank', forme: 'rect' },
    PayPal: { cle: 'paypal', forme: 'rect' },
    Ria: { cle: 'ria', forme: 'carre', fond: 'noir' },
    'Western Union': { cle: 'western-union-icone', forme: 'carre' },
    MoneyGram: { cle: 'moneygram', forme: 'carre' },
    'Tether (USDT)': { image: '/images/paiements/tether-usdt.svg', forme: 'rond' },
    Ethereum: { image: '/images/paiements/ethereum.svg', forme: 'rond' },
    Bitcoin: { image: '/images/paiements/bitcoin.svg', forme: 'rond' },
};

/** Logos prévus par la vidéo de référence, absents des fichiers du site : à fournir. */
export const LOGOS_MANQUANTS = ['USDC', 'BNB', 'Solana'];

/** Adresses d'un logo : une seule image (SVG), ou toutes les largeurs WebP préparées. */
export function sourcesLogoAnimation(nom: string): { src: string; srcSet?: string } {
    const logo = LOGOS_ANIMATION[nom];
    if (logo.image) return { src: logo.image };
    const cle = logo.cle as CleLogo;
    const largeurs: readonly number[] = LOGOS[cle].largeurs;
    return {
        src: adresseLogo(cle, 128),
        srcSet: largeurs.map((l) => `${adresseLogo(cle, l)} ${l}w`).join(', '),
    };
}

/** Largeur et hauteur d'une tuile, d'après sa forme (unités de la scène). */
export function tailleTuile(forme: Forme, l: number): { l: number; h: number } {
    return forme === 'rect' ? { l, h: Math.round(l * 0.6) } : { l, h: l };
}

export const HERO_ANIMATION = {
    /** Durée de la scène téléphone ; ses instants ci-dessous vont de 0 à cette durée. */
    dureeTelephone: 20_000,
    /** Durée d'une boucle complète : téléphone, transition, POS, transition. */
    dureeBoucle: 33_000,

    /** Écran de l'application, fixe : solde, coche de réception et dernières opérations. */
    devise: 'CDF',
    libelleSolde: 'Solde disponible',
    confirmation: 'Reçu',
    solde: 1_430_000,
    operations: [
        { titre: 'Réception M-Pesa', detail: "À l'instant", montant: 25_000 },
        { titre: 'Dépôt en espèces', detail: "À l'instant", montant: 155_000 },
        { titre: 'Réception Airtel Money', detail: 'Hier, 18:42', montant: 40_000 },
        { titre: 'Facture SNEL', detail: 'Hier, 09:15', montant: -32_500 },
        { titre: 'Recharge mobile', detail: 'Lundi, 08:15', montant: -5_000 },
        { titre: 'Transfert envoyé', detail: 'Dimanche, 17:03', montant: -20_000 },
    ],

    /**
     * Place du téléphone (avec le portefeuille et l'ombre) : échelle et décalage, autour
     * du centre du téléphone. Au repos à l'instant 0 et en mouvement réduit ; un peu plus
     * petit et plus bas pendant les chapitres, pour laisser la place au titre et à la
     * phrase ; réduit et remonté pendant la finale, au-dessus de la grille.
     */
    posture: {
        /** Centre du téléphone, en unités de la scène. */
        centre: { x: 418, y: 421 },
        repos: { echelle: 1, x: 0, y: 0 },
        chapitres: { large: { echelle: 0.85, x: 0, y: 70 }, compact: { echelle: 0.85, x: 0, y: 216 } },
        finale: {
            large: { echelle: 0.5, x: 15, y: -61 },
            haut: { echelle: 0.36, x: 33, y: -108 },
            compact: { echelle: 0.39, x: -38, y: 48 },
        },
        /**
         * Passage du repos à la place des chapitres : il part après un court
         * temps immobile, pour que la reprise de la boucle se fasse sans saut.
         */
        depart: 450,
        entree: 1_000,
    },

    /** Introduction : tuile du logo et accroche, puis départ avant le premier chapitre. */
    intro: { entree: { debut: 450, duree: 600 }, sortie: { debut: 2_000, duree: 400 } },

    /** Durée d'un chapitre ; le suivant commence à la fin du précédent. */
    dureeChapitre: 3_700,
    /** Titre et phrase : entrée en fondu (léger glissement), sortie en fondu avant le chapitre suivant. */
    textes: { entree: 450, decalagePhrase: 150, sortie: { avance: 350, duree: 400 } },
    /** Tuiles : entrée en fondu avec un léger zoom, en cascade ; sortie en fondu, l'orbite tournant toujours. */
    tuiles: {
        decalage: 150,
        cascade: 200,
        entree: 550,
        echelleEntree: 0.86,
        sortie: { debut: 3_050, cascade: 60, duree: 450 },
    },

    /**
     * Orbite des logos, reprise de la v0.23 (pixels de la photo, degrés) : même ellipse,
     * même inclinaison, même sens et même vitesse. Elle tourne à vitesse constante pendant
     * toute la scène téléphone, sans s'arrêter ni repartir de zéro d'un chapitre à l'autre.
     * Les logos sont dessinés dans le repère de la photo : ils suivent la place du
     * téléphone (posture) et passent derrière lui, entre le portefeuille et le téléphone.
     */
    orbite: {
        centre: { x: 400, y: 640 },
        rayonX: 560,
        rayonY: 150,
        inclinaison: -10,
        /** Taille des tuiles : côté des tuiles carrées et rondes (diamètre des pastilles de la v0.23), largeur des rectangles. */
        tuile: { carre: 190, rect: 270 },
        /**
         * Version compacte de la v0.23 (orbite resserrée, tuiles agrandies), un peu plus haute
         * (demi-axe vertical de 140 à 200) : les cinq logos Mobile Money y tiennent sans
         * que deux tuiles voisines se recouvrent devant le téléphone.
         */
        compact: { rayonX: 520, rayonY: 200, tuile: { carre: 230, rect: 320 } },
        /** Plus petit côté d'une tuile de l'orbite, à l'échelle 1 (px du cadre) : jamais en dessous. */
        tuileMin: 24,
        /** Écart minimal entre deux tuiles voisines devant le téléphone (px du cadre). */
        ecartTuiles: 2,
        /** Vitesse, en tours par seconde. */
        vitesse: 1 / 7,
        /**
         * Angle de l'orbite à l'instant 0 de la boucle (radians). Une seule rotation pour toute
         * la scène : angle d'un logo = angleDepart + sa place sur le tour (logos régulièrement
         * répartis) + vitesse × temps. Les logos d'un chapitre prennent l'orbite là où elle en
         * est. Valeur choisie pour que le premier logo du premier chapitre entre au plus près,
         * devant le téléphone (π/2), comme le premier logo de la v0.23 : π/2 − vitesse × 2,55 s.
         */
        angleDepart: Math.PI / 2 - 2 * Math.PI * (1 / 7) * 2.55,
        /** Profondeur : taille (devant 1,08, derrière 0,74), opacité derrière, bascule devant / derrière. */
        profondeur: { echelle: { min: 0.74, ecart: 0.34 }, opacite: { large: 0.55, compact: 0.5 }, bascule: 0.14 },
        /** Flou des tuiles de derrière (px de la photo), comme les pastilles de la v0.23. */
        flou: { large: 2, compact: 3 },
        /** Parallaxe au survol : déplacement du centre (fractions de l'amplitude du mouvement). */
        parallaxe: { x: 1.2, y: 0.7 },
        /**
         * Réduction de l'orbite et décalage de son centre, cherchés à la mise en page, pour
         * que les tuiles restent dans la partie visible du cadre, loin du titre, de la phrase
         * et des éléments du hero : réduction de 1 à `reductionMin`, décalage de ±`decalageMax`.
         */
        reductionMin: 0.6,
        decalageMax: 160,
    },

    chapitres: [
        {
            cle: 'mobile_money',
            debut: 2_400,
            logos: {
                large: ['M-Pesa', 'Airtel Money', 'Orange Money', 'Afrimoney', 'MTN MoMo'],
                compact: ['M-Pesa', 'Airtel Money', 'Orange Money', 'Afrimoney', 'MTN MoMo'],
            },
        },
        {
            cle: 'banques',
            debut: 6_100,
            logos: {
                large: ['Equity BCDC', 'Rawbank', 'PayPal'],
                compact: ['Equity BCDC', 'Rawbank', 'PayPal'],
            },
        },
        {
            cle: 'transferts',
            debut: 9_800,
            logos: {
                large: ['Ria', 'Western Union', 'MoneyGram'],
                compact: ['Ria', 'Western Union', 'MoneyGram'],
            },
        },
        {
            cle: 'crypto',
            debut: 13_500,
            logos: {
                large: ['Tether (USDT)', 'Ethereum', 'Bitcoin'],
                compact: ['Tether (USDT)', 'Ethereum', 'Bitcoin'],
            },
        },
    ] satisfies Chapitre[] as Chapitre[],

    /**
     * Finale : le téléphone réduit remonte, la tuile du logo et l'accroche reviennent,
     * puis la grille des logos apparaît rangée par rangée, et la légende dessous.
     * Rangée 1 : Mobile Money ; rangée 2 : banques et transferts ; rangée 3 : crypto.
     * En disposition compacte, la grille montre onze logos, rangés autrement, sans légende.
     */
    finale: {
        debut: 17_200,
        posture: 900,
        entete: { debut: 400, duree: 550 },
        grille: {
            debut: 700,
            rangee: 220,
            cascade: 45,
            entree: 450,
            large: {
                /** Haut de la grille, taille des tuiles et écart (unités de la scène). */
                y: 600,
                tuile: { rect: 120, carre: 74 },
                ecart: 20,
                rangees: [
                    ['M-Pesa', 'Airtel Money', 'Orange Money', 'Afrimoney', 'MTN MoMo'],
                    ['Equity BCDC', 'Rawbank', 'PayPal', 'Ria', 'Western Union', 'MoneyGram'],
                    ['Bitcoin', 'Ethereum', 'Tether (USDT)'],
                ],
            },
            haut: {
                /** Grille au-dessus des avantages du hero, qui occupent le bas gauche du cadre. */
                y: 480,
                tuile: { rect: 110, carre: 68 },
                ecart: 16,
                rangees: [
                    ['M-Pesa', 'Airtel Money', 'Orange Money', 'Afrimoney', 'MTN MoMo'],
                    ['Equity BCDC', 'Rawbank', 'PayPal', 'Ria', 'Western Union', 'MoneyGram'],
                    ['Bitcoin', 'Ethereum', 'Tether (USDT)'],
                ],
            },
            compact: {
                y: 625,
                tuile: { rect: 165, carre: 104 },
                ecart: 18,
                /** Bord gauche de la grille (px du cadre) : sous 768 px, la ligne de téléchargement est à côté. */
                gauche: 40,
                /**
                 * Onze logos en trois rangées, à la même taille de tuile : les cinq Mobile Money
                 * d'abord (trois rectangles, puis M-Pesa et Airtel Money), puis Rawbank, Western
                 * Union, PayPal et la crypto. Une rangée de quatre tient dans la partie visible
                 * à 360 px ; les rangées de cinq ou une quatrième rangée ne tiendraient pas.
                 */
                rangees: [
                    ['Orange Money', 'Afrimoney', 'MTN MoMo'],
                    ['M-Pesa', 'Airtel Money', 'Rawbank', 'Western Union'],
                    ['PayPal', 'Bitcoin', 'Ethereum', 'Tether (USDT)'],
                ],
            },
        },
        legende: { debut: 1_500, duree: 500 },
    },

    /** Marges des textes et taille des caractères (px) : compact, moyen (cadre de moins de 400 px), grand. */
    mise: {
        marge: { compact: 6, moyen: 9, grand: 10 },
        titre: { compact: 13, moyen: 15, grand: 18 },
        phrase: { compact: 13, moyen: 13, grand: 14 },
        /** Hauteur de la tuile du logo (unités de la scène). */
        tuileLogo: { compact: 130, large: 90 },
        /** Marge entre les tuiles et le bord visible du cadre (px). */
        bord: 4,
        /** Écart minimal entre les tuiles ou les textes et les éléments du hero voisins (px). */
        ecartVoisins: 8,
        /** Bord gauche minimal des textes en disposition compacte (px). */
        gaucheCompact: 12,
    },

    /** Mouvements permanents du téléphone et du portefeuille (pixels de la photo, degrés). */
    mouvement: {
        flottement: 12,
        rotationX: 2.2,
        rotationY: 4,
        portefeuille: { flottement: 7, glissement: 5, balancement: 1.1 },
        /** Balayage de lumière sur la vitre (instants de départ, durée). */
        reflet: { departs: [900, 10_200], duree: 1_800 },
        /** Amplitude de la parallaxe au survol (pixels de la photo). */
        parallaxe: 14,
    },
};

/**
 * Scène POS. Les instants sont comptés depuis la fin de la scène téléphone (20 s) :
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

/** Format français : espace fine insécable entre les milliers, espace insécable avant la devise. */
export function formaterMontant(montant: number, signe = false): string {
    const texte = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Math.abs(montant));
    const prefixe = signe ? (montant < 0 ? '− ' : '+ ') : montant < 0 ? '−' : '';
    return `${prefixe}${texte} ${HERO_ANIMATION.devise}`;
}
