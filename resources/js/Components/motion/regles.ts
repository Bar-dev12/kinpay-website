/**
 * Où s'applique chaque effet. Les règles suivent la structure commune des
 * pages publiques, si bien qu'aucune page n'a besoin d'être modifiée.
 *
 * Pour un contenu nouveau, les attributs data-motion-apparition,
 * data-motion-titre et data-motion-compteur permettent de demander un
 * effet explicitement.
 */
export const REGLES = {
    /** Blocs qui entrent au défilement. Un bloc contenu dans un autre suit son parent. */
    apparitions: [
        '.grid > *',
        '.space-y-3 > *',
        '.space-y-8 > *',
        'section > .mx-auto > [class*="rounded-"]',
        '.overflow-hidden[class*="rounded-"]:has(> img.object-cover)',
        'footer > div > :last-child',
        '[data-motion-apparition]',
    ].join(', '),

    /** Titres de section révélés ligne par ligne (le h1 du hero l'est au chargement). */
    titres: 'h2, [data-motion-titre]',

    /** Mot clé bleu d'un titre, balayé par une lumière bleue. */
    motsCles: ':is(h1, h2) [class*="text-[#0646D8]"]',

    /** Cartes de Nos services (accueil) : entrée en cascade, plus nette. */
    cartesServices: '#services .grid > *',

    /** Chiffres clés : compteur, puis éclat de lumière sur la carte. */
    compteurs: '[data-motion-compteur]',

    /** Numéros d'étapes, illuminés à leur entrée. */
    etapes: '.rounded-full.font-bold[class*="bg-[#0646D8]"]',

    /** Grandes images, en parallaxe légère. */
    images: '.overflow-hidden > img.object-cover',

    /** Cartes : éclairage projecteur qui suit la souris ; élévation pour celles qui sont des liens. */
    cartes: ':is(.carte-section, .ligne-service), :is(.rounded-2xl, .rounded-3xl):is(.border, .shadow-sm, .bg-white):not(input, textarea, :has(> img:only-child))',

    /** Boutons et badges : survol et pression nets. */
    boutons: 'a.bg-black, :is(a, button)[class*="bg-[#0646D8]"], :is(a, button):is(.bg-white, .bg-or).rounded-xl',

    /** Liens et boutons avec une flèche, qui glisse au survol. */
    fleches: ':is(a, button):not(.group):has(svg.lucide-arrow-right)',

    /** Fonds bleus qui reçoivent une lumière douce : panneaux arrondis et pied de page. */
    fondsBleus: 'section > .mx-auto > [class*="bg-[#0646D8]"][class*="rounded-"]:not(:has(form)), footer',

    /** Barre de navigation secondaire collante (Services, Transactions). */
    sousNavigation: 'section.sticky',

    /** Zones gérées par leur propre animation (la scène du hero et ses commandes). */
    exclus: 'figure:has([data-hero-animation])',
};
