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
        duree: 900,
        distance: 44,
        distanceMobile: 26,
        echelle: 0.95,
        /** Écart entre deux blocs entrés ensemble, plafonné. */
        cascade: 75,
        cascadeMax: 6,
        /** Blocs du hero, après le titre. */
        delaiHero: 380,
        marge: '0px 0px -8% 0px',
        seuil: 0.08,
    },

    /** Cartes qui entrent en s'élevant (Nos services). */
    elevation: { distance: 90, distanceMobile: 48, echelle: 0.82, rotation: 22, duree: 1_100, cascade: 90 },

    /** Nos services : anneau, pictogrammes et réseau entre les cartes. */
    services: {
        /** Tour complet de l'anneau. */
        anneau: 3_200,
        /** Battement du halo des pictogrammes. */
        battement: 2_600,
        /** Trajet de la particule sur une rangée de cartes. */
        particule: 3_400,
        /** Tracé des lignes du réseau. */
        trace: 1_400,
        /** Creux des arcs entre deux cartes (px). */
        creux: { ordinateur: 22, mobile: 14 },
    },

    /** Chiffres clés. */
    compteurs: { duree: 1_800, delai: 150 },
    /** Jauges des chiffres clés et éclat final. */
    jauges: { eclat: 700, particules: 6 },

    /** Icônes tracées au trait, avec un halo. */
    icones: { duree: 1_000, delai: 180, halo: 1_400 },

    /** Séparateurs tracés comme une courbe de cours, avec une pointe lumineuse. */
    separateurs: { duree: 1_100, effacement: 700 },

    /** Mot clé bleu des titres : balayage lumineux, une fois. */
    motCle: { duree: 1_500, delai: 1_900 },
    /** Trait sous les titres de section. */
    souligne: { duree: 1_100, delai: 350, largeur: 64 },

    /** Liseré lumineux d'une carte à son entrée. */
    lisere: { duree: 1_500 },

    /** Boutons principaux. */
    boutons: { glissement: 6_000, pulsation: 2_800 },

    /** Ouverture des questions de l'aide. */
    accordeon: { duree: 420 },

    /** Vague du pied de page. */
    vague: { derive: 38_000, parallaxe: 40 },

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
        points: { ordinateur: 9, mobile: 5 },
        /** Dérive du dégradé des bandes bleues. */
        bande: 18_000,
        /** Vagues des bandes bleues. */
        vagues: 26_000,
        /** Pointe lumineuse qui parcourt une courbe. */
        pointe: 7_000,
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
