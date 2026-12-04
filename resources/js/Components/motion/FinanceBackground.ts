/**
 * Fond financier : fines courbes de flux qui dérivent lentement, points de
 * données qui s'allument, grille de graphique très légère en parallaxe.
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

    conteneur.appendChild(calque);

    const animations: Animation[] = [];
    const nettoyages: Nettoyage[] = [];
    if (!ctx.reduit) {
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
