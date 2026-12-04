/**
 * Animation du hero de l'accueil (ordinateur) : des billets sortent du
 * portefeuille, entrent dans le téléphone et créditent le solde affiché.
 *
 * Les positions sont exprimées en pixels de l'image
 * public/images/hero/phone-mockup.png (1254 × 1254) : si l'image change,
 * les coordonnées de la géométrie doivent être reprises.
 */

export type Billet = {
    /** Début de la sortie du portefeuille, en fraction de la boucle (0 à 1). */
    depart: number;
    /** Montant crédité à l'entrée dans l'écran, en CDF. */
    montant: number;
    type: 'billet' | 'piece';
    couleur: 'bleu' | 'marine' | 'or';
    /** Décalage du trajet (pixels de l'image), pour varier les billets. */
    decalage: number;
};

export const HERO_ANIMATION = {
    /** Durée d'une boucle complète, en millisecondes. */
    dureeBoucle: 7000,

    devise: 'CDF',
    libelleSolde: 'Solde disponible',
    confirmation: 'Reçu',
    soldeInitial: 1_250_000,

    billets: [
        { depart: 0.04, montant: 50_000, type: 'billet', couleur: 'bleu', decalage: 0 },
        { depart: 0.1, montant: 5_000, type: 'piece', couleur: 'or', decalage: 30 },
        { depart: 0.13, montant: 50_000, type: 'billet', couleur: 'marine', decalage: 40 },
        { depart: 0.22, montant: 50_000, type: 'billet', couleur: 'bleu', decalage: 75 },
    ] satisfies Billet[] as Billet[],

    /** Phases de la boucle (fractions de 0 à 1). */
    phases: {
        /** Durée de la montée hors du portefeuille. */
        montee: 0.2,
        /** Durée du trajet jusqu'au bord du téléphone. */
        traversee: 0.14,
        /** Durée de l'entrée dans l'écran. */
        entree: 0.13,
        /** Apparition de la coche « Reçu ». */
        confirmation: 0.74,
        /** Retour au solde initial, en fondu, avant la boucle suivante. */
        retour: 0.93,
    },

    /** Amplitude du flottement de la photo, en pixels de l'image. */
    flottement: 10,
};

export function soldeFinal(): number {
    return HERO_ANIMATION.soldeInitial + HERO_ANIMATION.billets.reduce((total, b) => total + b.montant, 0);
}

/** Format français : espace fine insécable entre les milliers, espace insécable avant la devise. */
export function formaterMontant(montant: number): string {
    return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(montant)} ${HERO_ANIMATION.devise}`;
}
