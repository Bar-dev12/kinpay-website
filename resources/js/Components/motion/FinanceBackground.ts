/**
 * Fond financier : courbes de flux qui dérivent lentement, points de données
 * qui s'allument, grille de graphique légère en parallaxe, et une pointe
 * lumineuse qui court sur la première courbe.
 *
 * Sur les bandes bleues (ton « sombre »), s'ajoutent un dégradé bleu qui
 * glisse (calque déplacé en transform, jamais recalculé) et des vagues en
 * parallaxe. Ces calques foncent le bleu plus qu'ils ne l'éclaircissent :
 * le contraste du texte blanc est préservé.
 *
 * Le calque est décoratif (aria-hidden), posé sous le contenu du conteneur.
 * Seuls transform et opacity sont animés. Les boucles s'arrêtent hors de
 * l'écran et quand l'onglet est masqué.
 */
import { MOTION } from '@/config/motion';
import { type Nettoyage, borner, pauserHorsEcran, suivreDefilement } from '@/lib/mouvement';
import { type Contexte } from './effet';

const SVG = 'http://www.w3.org/2000/svg';
const PERIODE = 1_000;
const HAUTEUR = 400;

type Onde = { base: number; amplitudes: [number, number, number]; phases: [number, number, number] };

/** Courbes périodiques : la seconde moitié reprend la première, la dérive boucle sans raccord. */
const ONDES: Onde[] = [
    { base: 250, amplitudes: [42, 18, 9], phases: [0.4, 1.9, 0.7] },
    { base: 300, amplitudes: [30, 24, 6], phases: [2.2, 0.3, 2.8] },
    { base: 190, amplitudes: [26, 12, 14], phases: [4.1, 2.6, 1.2] },
];
const ONDE_LENTE: Onde = { base: 330, amplitudes: [36, 10, 5], phases: [1.1, 3.3, 0.2] };

function hauteurOnde(onde: Onde, x: number): number {
    const t = (x / PERIODE) * Math.PI * 2;
    return onde.base + onde.amplitudes.reduce((y, a, k) => y + a * Math.sin(t * (k + 1) + onde.phases[k]), 0);
}

function chemin(onde: Onde): string {
    let d = '';
    for (let x = 0; x <= PERIODE * 2; x += 20) d += `${x ? 'L' : 'M'}${x} ${hauteurOnde(onde, x).toFixed(1)}`;
    return d;
}

function bande(ondes: Onde[], opacites: number[]): { bande: HTMLDivElement; svg: SVGSVGElement } {
    const div = document.createElement('div');
    div.setAttribute('data-motion-fond-flux', '');
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', `0 0 ${PERIODE * 2} ${HAUTEUR}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    ondes.forEach((onde, i) => {
        const p = document.createElementNS(SVG, 'path');
        p.setAttribute('d', chemin(onde));
        p.setAttribute('opacity', String(opacites[i]));
        svg.appendChild(p);
    });
    div.appendChild(svg);
    return { bande: div, svg };
}

/** Vagues pleines, périodiques, pour le bas des bandes bleues et le haut du pied de page. */
const VAGUES: Onde[] = [
    { base: 150, amplitudes: [34, 12, 6], phases: [0.9, 2.4, 0.3] },
    { base: 185, amplitudes: [26, 16, 5], phases: [3.1, 0.8, 1.7] },
];

/**
 * Calque de vagues : deux surfaces bleu profond et une crête bleu vif, qui
 * dérivent latéralement et glissent en parallaxe au défilement.
 */
export function creerVagues(ctx: Contexte, cote: 'haut' | 'bas'): { calque: HTMLDivElement; animations: Animation[]; parallaxe: (p: number) => void } {
    const { fond, vague } = MOTION;
    const calque = document.createElement('div');
    calque.setAttribute('data-motion-vagues', cote);
    calque.setAttribute('data-motion-decor', '');
    calque.setAttribute('aria-hidden', 'true');
    const flux = document.createElement('div');
    flux.setAttribute('data-motion-fond-flux', '');
    const dessin = document.createElementNS(SVG, 'svg');
    dessin.setAttribute('viewBox', `0 0 ${PERIODE * 2} 260`);
    dessin.setAttribute('preserveAspectRatio', 'none');
    VAGUES.forEach((onde, i) => {
        let d = '';
        for (let x = 0; x <= PERIODE * 2; x += 25) d += `${x ? 'L' : 'M'}${x} ${hauteurOnde(onde, x).toFixed(1)}`;
        const surface = document.createElementNS(SVG, 'path');
        surface.setAttribute('d', `${d} L${PERIODE * 2} 260 L0 260 Z`);
        surface.setAttribute('data-motion-vague', String(i));
        dessin.appendChild(surface);
        if (i === 0) {
            const crete = document.createElementNS(SVG, 'path');
            crete.setAttribute('d', d);
            crete.setAttribute('data-motion-crete', '');
            dessin.appendChild(crete);
        }
    });
    flux.appendChild(dessin);
    calque.appendChild(flux);
    const animations = ctx.reduit
        ? []
        : [
              flux.animate([{ transform: 'translate3d(0, 0, 0)' }, { transform: 'translate3d(-50%, 0, 0)' }], {
                  duration: cote === 'haut' ? vague.derive : fond.vagues,
                  iterations: Infinity,
                  easing: 'linear',
              }),
          ];
    const amplitude = (ctx.mobile ? 0.5 : 1) * vague.parallaxe;
    const parallaxe = (p: number) => {
        if (ctx.reduit) return;
        calque.style.transform = `translate3d(0, ${((0.5 - p) * amplitude).toFixed(1)}px, 0)`;
    };
    return { calque, animations, parallaxe };
}

/**
 * Images clés de la pointe lumineuse : elle traverse l'écran de gauche à
 * droite sur la courbe telle qu'elle est affichée, alors que la courbe dérive.
 * Une animation couvre un cycle complet de dérive, pour rester synchronisée.
 */
function imagesPointe(largeur: number, hauteur: number, derive: number, traversee: number): Keyframe[] {
    const passages = Math.max(1, Math.round(derive / traversee));
    const pas = 24;
    const images: Keyframe[] = [];
    for (let k = 0; k < passages; k++) {
        for (let i = 0; i <= pas; i++) {
            const t = (k + i / pas) / passages;
            const xEcran = (i / pas) * PERIODE;
            const decalage = t * PERIODE;
            const y = hauteurOnde(ONDES[0], xEcran + decalage);
            const opacite = i === 0 || i === pas ? 0 : Math.min(1, Math.sin((Math.PI * i) / pas) * 1.6);
            images.push({
                offset: Math.min(1, t),
                transform: `translate3d(${((xEcran / PERIODE) * largeur).toFixed(1)}px, ${((y / HAUTEUR) * hauteur).toFixed(1)}px, 0)`,
                opacity: opacite,
            });
        }
    }
    return images;
}

/**
 * Masque le calque `reserve` derrière les blocs de texte du conteneur, pour
 * qu'aucune courbe ne passe sous une ligne de texte. Chaque réserve est un
 * rectangle un peu plus grand que le bloc, fondu sur ses bords gauche et droit.
 */
function reserverTexte(conteneur: HTMLElement, reserve: HTMLElement): Nettoyage {
    const MARGE_X = 28;
    const MARGE_Y = 8;
    // Position hors transformations : les blocs peuvent être en cours d'apparition.
    const position = (el: HTMLElement) => {
        let x = 0;
        let y = 0;
        for (let n: HTMLElement | null = el; n && n !== conteneur; n = n.offsetParent as HTMLElement | null) {
            x += n.offsetLeft;
            y += n.offsetTop;
        }
        return { x, y };
    };
    const blocs = () =>
        [...conteneur.querySelectorAll<HTMLElement>('h1, h2, h3, h4, p, li')].filter(
            (el) => !el.closest('[data-motion-fond]') && el.offsetParent !== null,
        );
    const appliquer = () => {
        const couches: string[] = [];
        const positions: string[] = [];
        const tailles: string[] = [];
        for (const bloc of blocs()) {
            if (!bloc.offsetWidth || !bloc.offsetHeight) continue;
            const { x, y } = position(bloc);
            couches.push(`linear-gradient(to right, transparent, #000 ${MARGE_X}px, #000 calc(100% - ${MARGE_X}px), transparent)`);
            positions.push(`${x - MARGE_X}px ${y - MARGE_Y}px`);
            tailles.push(`${bloc.offsetWidth + MARGE_X * 2}px ${bloc.offsetHeight + MARGE_Y * 2}px`);
        }
        if (!couches.length) {
            reserve.style.removeProperty('mask-image');
            return;
        }
        reserve.style.setProperty('mask-image', ['linear-gradient(#000 0 0)', ...couches].join(', '));
        reserve.style.setProperty('mask-position', ['0 0', ...positions].join(', '));
        reserve.style.setProperty('mask-size', ['100% 100%', ...tailles].join(', '));
        reserve.style.setProperty('mask-repeat', 'no-repeat');
        reserve.style.setProperty('mask-composite', ['subtract', ...couches.map(() => 'add')].join(', '));
    };
    appliquer();
    const observateur = new ResizeObserver(appliquer);
    observateur.observe(conteneur);
    blocs().forEach((bloc) => observateur.observe(bloc));
    document.fonts?.ready.then(appliquer);
    return () => observateur.disconnect();
}

export function poserFond(conteneur: HTMLElement, ctx: Contexte, ton: 'clair' | 'sombre', discret = false): Nettoyage {
    const { fond, courbes } = MOTION;

    // Le conteneur devient le repère du calque ; son contenu passe au-dessus.
    const stylesAvant = new Map<HTMLElement, string | null>();
    const retenir = (el: HTMLElement) => stylesAvant.set(el, el.getAttribute('style'));
    retenir(conteneur);
    if (getComputedStyle(conteneur).position === 'static') conteneur.style.position = 'relative';
    conteneur.style.isolation = 'isolate';
    if (getComputedStyle(conteneur).overflow === 'visible') conteneur.style.overflow = 'hidden';
    for (const enfant of [...conteneur.children] as HTMLElement[]) {
        const position = getComputedStyle(enfant).position;
        if (position === 'absolute' || position === 'fixed') continue;
        retenir(enfant);
        if (position === 'static') enfant.style.position = 'relative';
        enfant.style.zIndex = '1';
    }

    const calque = document.createElement('div');
    calque.setAttribute('data-motion-fond', ton);
    calque.setAttribute('aria-hidden', 'true');
    if (discret) calque.setAttribute('data-motion-discret', '');

    const grille = document.createElement('div');
    grille.setAttribute('data-motion-fond-grille', '');
    calque.appendChild(grille);

    const principale = bande(ONDES, [1, 0.7, 0.45]);
    const lente = bande([ONDE_LENTE], [0.5]);
    lente.bande.setAttribute('data-motion-fond-flux', 'lent');
    calque.append(lente.bande, principale.bande);

    // Points de données, posés sur la première courbe, répétés sur les deux moitiés.
    const nombre = discret || ctx.mobile ? fond.points.mobile : fond.points.ordinateur;
    const points: HTMLSpanElement[] = [];
    for (let i = 0; i < nombre; i++) {
        const x = ((i + 0.5) / nombre) * PERIODE + (i % 2 ? 40 : -25);
        for (const decalage of [0, PERIODE]) {
            const point = document.createElement('span');
            point.setAttribute('data-motion-fond-point', '');
            point.style.left = `${((x + decalage) / (PERIODE * 2)) * 100}%`;
            point.style.top = `${(hauteurOnde(ONDES[0], x) / HAUTEUR) * 100}%`;
            principale.bande.appendChild(point);
            points.push(point);
        }
    }

    // Bandes bleues : dégradé qui glisse et vagues.
    let degrade: HTMLDivElement | null = null;
    let vagues: ReturnType<typeof creerVagues> | null = null;
    if (ton === 'sombre') {
        degrade = document.createElement('div');
        degrade.setAttribute('data-motion-fond-degrade', '');
        calque.prepend(degrade);
        vagues = creerVagues(ctx, 'bas');
        calque.appendChild(vagues.calque);
    }

    // Pointe lumineuse sur la première courbe (sauf sur le hero de l'accueil, où la scène prime).
    let pointe: HTMLSpanElement | null = null;
    if (!discret) {
        pointe = document.createElement('span');
        pointe.setAttribute('data-motion-fond-pointe', '');
        calque.appendChild(pointe);
    }

    const nettoyages: Nettoyage[] = [];

    // Panneaux sombres : les courbes, les points et la grille s'effacent sous le texte.
    if (ton === 'sombre') {
        const reserve = document.createElement('div');
        reserve.setAttribute('data-motion-fond-reserve', '');
        reserve.append(...[...calque.children].filter((el) => el !== degrade));
        calque.appendChild(reserve);
        nettoyages.push(reserverTexte(conteneur, reserve));
    }

    conteneur.appendChild(calque);

    const animations: Animation[] = [];
    if (!ctx.reduit) {
        if (degrade) {
            animations.push(
                degrade.animate([{ transform: 'translate3d(0, 0, 0)' }, { transform: 'translate3d(-50%, 0, 0)' }], {
                    duration: fond.bande,
                    iterations: Infinity,
                    easing: 'linear',
                }),
            );
        }
        if (vagues) animations.push(...vagues.animations);
        if (pointe) {
            const course = pointe.animate(imagesPointe(calque.offsetWidth, calque.offsetHeight, fond.derive, fond.pointe), {
                duration: fond.derive,
                iterations: Infinity,
                easing: 'linear',
            });
            animations.push(course);
            const redimensionner = () =>
                (course.effect as KeyframeEffect | null)?.setKeyframes(
                    imagesPointe(calque.offsetWidth, calque.offsetHeight, fond.derive, fond.pointe),
                );
            window.addEventListener('resize', redimensionner);
            nettoyages.push(() => window.removeEventListener('resize', redimensionner));
        }
        animations.push(
            principale.bande.animate([{ transform: 'translate3d(0, 0, 0)' }, { transform: 'translate3d(-50%, 0, 0)' }], {
                duration: fond.derive,
                iterations: Infinity,
                easing: 'linear',
            }),
            lente.bande.animate([{ transform: 'translate3d(-50%, 0, 0)' }, { transform: 'translate3d(0, 0, 0)' }], {
                duration: fond.deriveLente,
                iterations: Infinity,
                easing: 'linear',
            }),
        );
        points.forEach((point, i) => {
            animations.push(
                point.animate(
                    [
                        { opacity: 0, transform: 'scale(0.4)', offset: 0 },
                        { opacity: 1, transform: 'scale(1)', offset: 0.12 },
                        { opacity: 0.35, transform: 'scale(1)', offset: 0.45 },
                        { opacity: 0, transform: 'scale(0.6)', offset: 0.7 },
                        { opacity: 0, transform: 'scale(0.4)', offset: 1 },
                    ],
                    {
                        duration: fond.impulsion,
                        delay: ((i % nombre) / nombre) * fond.impulsion + (i >= nombre ? fond.impulsion / 2 : 0),
                        iterations: Infinity,
                        easing: courbes.douce,
                    },
                ),
            );
        });
        nettoyages.push(pauserHorsEcran(calque, () => animations));

        // Parallaxe de la grille : elle glisse plus lentement que la page.
        const amplitude = ctx.mobile ? fond.parallaxe.mobile : fond.parallaxe.ordinateur;
        nettoyages.push(
            suivreDefilement(() => {
                const rect = conteneur.getBoundingClientRect();
                const vue = window.innerHeight;
                if (rect.bottom < 0 || rect.top > vue) return;
                const progression = borner((vue - rect.top) / (vue + rect.height), 0, 1);
                grille.style.transform = `translate3d(0, ${((progression - 0.5) * amplitude).toFixed(1)}px, 0)`;
                vagues?.parallaxe(progression);
            }),
        );
    }

    return () => {
        nettoyages.forEach((n) => n());
        animations.forEach((a) => a.cancel());
        calque.remove();
        for (const [el, style] of stylesAvant) {
            if (style === null) el.removeAttribute('style');
            else el.setAttribute('style', style);
        }
    };
}
