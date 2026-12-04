/**
 * Icône au trait, dessinée à son apparition.
 */
import { MOTION } from '@/config/motion';
import { type Contexte, type Effet, lancer, tenir } from './effet';

const FORMES = 'path, line, polyline, polygon, circle, rect, ellipse';

export function preparerIcone(svg: SVGSVGElement, ctx: Contexte): Effet | null {
    if (ctx.reduit) return null;
    const formes = [...svg.querySelectorAll<SVGGeometryElement>(FORMES)];
    if (!formes.length) return null;

    formes.forEach((f) => f.setAttribute('pathLength', '1'));
    const animations = formes.map((f) =>
        tenir(
            f,
            [
                { strokeDasharray: '1 1', strokeDashoffset: 1 },
                { strokeDasharray: '1 1', strokeDashoffset: 0 },
            ],
            { duration: MOTION.icones.duree, easing: MOTION.courbes.douce },
        ),
    );

    let fini = false;
    const terminer = () => {
        if (fini) return;
        fini = true;
        animations.forEach((a) => a.cancel());
        formes.forEach((f) => f.removeAttribute('pathLength'));
    };

    return {
        jouer: (delai) => {
            Promise.all(animations.map((a, i) => lancer(a, delai + i * 70))).then(terminer);
        },
        annuler: terminer,
    };
}
