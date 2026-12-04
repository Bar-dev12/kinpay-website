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

    /** Grille de Nos services (accueil) : réseau, halos et anneau. */
    reseau: '#services .grid',
    /** Cartes qui entrent en s'élevant. */
    elevation: '#services .grid > *',

    /** Pied de page : vague en parallaxe. */
    pied: 'footer',

    /** Chiffres clés (et leur jauge). */
    compteurs: '[data-motion-compteur]',

    /** Icônes au trait, tracées à leur apparition. */
    icones: '.items-center.justify-center > svg.lucide',

    /** Traits courts qui encadrent les titres, et filets du pied de page. */
    separateurs: '[class~="h-[2px]"], footer [class~="h-px"]',

    /** Grandes images, en parallaxe légère. */
    images: '.overflow-hidden > img.object-cover',

    /** Cartes : reflet de verre et bordure qui suit la souris. */
    cartes: ':is(.rounded-2xl, .rounded-3xl):is(.border, .shadow-sm, .bg-white):not(input, textarea, :has(> img:only-child))',

    /** Boutons et badges : balayage de lumière au survol. */
    boutons: 'a.bg-black, :is(a, button)[class*="bg-[#0646D8]"], :is(a, button).bg-white.rounded-xl',

    /** Liens et boutons avec une flèche, qui glisse au survol. */
    fleches: ':is(a, button):not(.group):has(svg.lucide-arrow-right)',

    /** Panneaux bleus qui reçoivent un fond financier clair sur sombre. */
    fondsSombres: 'section > .mx-auto > [class*="bg-[#0646D8]"][class*="rounded-"]:not(:has(form))',

    /** Barre de navigation secondaire collante (Services, Transactions). */
    sousNavigation: 'section.sticky',

    /** Zones gérées par leur propre animation (la scène du hero et ses commandes). */
    exclus: 'figure:has([data-hero-animation])',
};
