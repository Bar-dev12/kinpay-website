/**
 * Mouvement du site : durées (ms), courbes, délais et intensités.
 *
 * Tout le système de resources/js/Components/motion lit ses valeurs ici.
 * Le rythme est lent et retenu : des décélérations longues, jamais de rebond.
 */

export const COURBES = {
    /** Décélération longue, pour les entrées. */
    sortie: 'cubic-bezier(0.16, 1, 0.3, 1)',
    /** Accélération puis décélération, pour les changements d'état. */
    douce: 'cubic-bezier(0.65, 0, 0.35, 1)',
    /** Départ rapide, pour les sorties de page. */
    entree: 'cubic-bezier(0.4, 0, 1, 1)',
} as const;

export const MOTION = {
    courbes: COURBES,

    /** Petits écrans ou écrans tactiles : intensité réduite. */
    requeteMobile: '(max-width: 767px), (pointer: coarse)',
    /** Survol possible : souris ou pavé tactile. */
    requeteSurvol: '(hover: hover) and (pointer: fine)',

    /** Mouvement réduit : un fondu très court remplace tout le reste. */
    reduit: { duree: 160 },

    /** Arrivée du contenu au chargement et après une navigation. */
    page: {
        entree: 420,
        sortie: 160,
        distance: 10,
    },

    /** Titres révélés ligne par ligne derrière un masque. */
    titres: {
        duree: 950,
        /** Écart entre deux lignes. */
        cascade: 110,
        /** Départ de chaque ligne, en pourcentage de sa hauteur. */
        depart: 115,
        /** Flou initial du titre, résorbé pendant l'entrée (ordinateur seulement). */
        flou: 6,
        /** Délai du titre principal après l'arrivée de la page. */
        delaiPrincipal: 60,
    },

    /** Apparition des blocs au défilement. */
    apparition: {
        duree: 800,
        distance: 26,
        distanceMobile: 14,
        echelle: 0.985,
        /** Écart entre deux blocs entrés ensemble, plafonné. */
        cascade: 75,
        cascadeMax: 6,
        /** Blocs du hero, après le titre. */
        delaiHero: 380,
        marge: '0px 0px -8% 0px',
        seuil: 0.08,
    },

    /** Chiffres clés. */
    compteurs: { duree: 1_600, delai: 150 },

    /** Icônes tracées au trait. */
    icones: { duree: 900, delai: 180 },

    /** Séparateurs tracés comme une courbe de cours. */
    separateurs: { duree: 900, effacement: 500 },

    /** Barre de navigation. */
    barre: {
        /** Défilement à partir duquel le fond passe en verre dépoli. */
        seuilVerre: 8,
        /** Défilement à partir duquel la barre peut s'effacer. */
        seuilMasquage: 160,
        /** Mouvement minimal pour changer d'état. */
        tolerance: 6,
        duree: 380,
    },

    /** Fond financier : courbes de flux, points de données, grille. */
    fond: {
        /** Durée d'une dérive complète des courbes. */
        derive: 56_000,
        deriveLente: 84_000,
        points: { ordinateur: 7, mobile: 3 },
        /** Cycle d'allumage d'un point. */
        impulsion: 4_200,
        /** Parallaxe de la grille (pixels sur la traversée de l'écran). */
        parallaxe: { ordinateur: 48, mobile: 18 },
    },

    /** Parallaxe des grandes images (ordinateur seulement). */
    parallaxe: { amplitude: 18, echelle: 1.06 },

    /** Bandes défilantes. */
    defilant: { vitesse: 40, ralenti: 0.3, transition: 600 },
} as const;
