/**
 * Mouvement du site : durées (ms), courbes, délais et intensités.
 *
 * Tout le système de resources/js/Components/motion lit ses valeurs ici.
 * Le rythme est retenu : des entrées courtes et nettes, des décélérations
 * douces, jamais de rebond ; une seule chose bouge franchement à la fois.
 */

export const COURBES = {
    /** Décélération longue, pour les entrées. */
    sortie: 'cubic-bezier(0.16, 1, 0.3, 1)',
    /** Accélération puis décélération, pour les changements d'état. */
    douce: 'cubic-bezier(0.65, 0, 0.35, 1)',
    /** Départ rapide, pour les sorties de page. */
    entree: 'cubic-bezier(0.4, 0, 1, 1)',
} as const;

/**
 * Bleus vifs des effets. Aucun gris : les reflets sont blancs ou bleus.
 * Le cyan et le bleu clair ne passent jamais sous un texte (contraste).
 * Les mêmes valeurs sont reprises en variables CSS dans resources/css/motion.css,
 * avec les dégradés qui en sont tirés.
 */
export const BLEUS = {
    marque: '#0646D8',
    electrique: '#1D6BFF',
    clair: '#3D8BFF',
    cyan: '#19B5FE',
    profond: '#0A2A8F',
} as const;

export const MOTION = {
    courbes: COURBES,
    bleus: BLEUS,

    /** Petits écrans ou écrans tactiles : intensité réduite. */
    requeteMobile: '(max-width: 767px), (pointer: coarse)',
    /** Écran de moins de 768 px, quel que soit le pointeur. */
    requeteEtroit: '(max-width: 767px)',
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

    /** Apparition des blocs au défilement : fondu et glissement court, sans mise à l'échelle. */
    apparition: {
        duree: 700,
        distance: 24,
        distanceMobile: 16,
        /** Écart entre deux blocs entrés ensemble, plafonné. */
        cascade: 70,
        cascadeMax: 6,
        /** Blocs du hero, après le titre. */
        delaiHero: 380,
        marge: '0px 0px -8% 0px',
        seuil: 0.08,
    },

    /** Cartes de Nos services : entrée en cascade, nette. */
    cartes: { duree: 600, distance: 24, cascade: 60 },

    /** Chiffres clés : montée avec décélération, puis un éclat de lumière traverse la carte. */
    compteurs: { duree: 1_600, delai: 150, eclat: 900 },

    /** Numéros d'étapes qui s'illuminent à leur entrée. */
    etapes: { duree: 1_100, delai: 300, cascade: 140 },

    /** Mot clé bleu des titres : balayage lumineux, une fois. */
    motCle: { duree: 1_500, delai: 1_900 },

    /** Ouverture des questions de l'aide. */
    accordeon: { duree: 420 },

    /** Lumière douce des fonds bleus : grands dégradés qui se déplacent à peine. */
    lumiere: { duree: 22_000, decalage: 7_000 },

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

    /** Parallaxe des grandes images (ordinateur seulement). */
    parallaxe: { amplitude: 18, echelle: 1.06 },

    /** Section Couverture : slides de pays qui défilent d'elles-mêmes. */
    couverture: {
        /** Durée d'affichage d'une slide avant la suivante. */
        intervalle: 5000,
        /** Glissement d'une slide à la suivante (courbe : COURBES.douce). */
        glissement: 550,
        /** Délai avant la reprise, après le survol, le focus clavier ou le toucher. */
        reprise: 1500,
        /** Après une action de la personne (pagination, glissement du doigt), la slide reste ce temps. */
        pauseApresAction: 10_000,
        /** Glissement horizontal du doigt, en px, à partir duquel la slide change. */
        seuilSwipe: 40,
        /** Part de la section qui doit être à l'écran pour que le défilement tourne. */
        seuilVisible: 0.25,
    },
} as const;
