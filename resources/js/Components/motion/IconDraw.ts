/**
 * Icône au trait, dessinée à son apparition, pendant qu'un halo bleu vif
 * s'allume derrière sa pastille puis s'apaise.
 */
import { MOTION } from '@/config/motion';
import { decor, retenirStyle } from './decor';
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

    // Halo : un anneau lumineux qui s'élargit autour de la pastille qui porte l'icône.
    const pastille = svg.parentElement as HTMLElement | null;
    let halo: HTMLElement | null = null;
    let restaurer: (() => void) | null = null;
    if (pastille) {
        restaurer = retenirStyle(pastille, true);
        halo = decor('data-motion-halo', 'icone');
        pastille.appendChild(halo);
        animations.push(
            tenir(
                halo,
                [
                    { opacity: 0, transform: 'scale(0.6)' },
                    { opacity: 1, transform: 'scale(1.25)', offset: 0.35 },
                    { opacity: 0, transform: 'scale(1.7)' },
                ],
                { duration: MOTION.icones.halo, easing: MOTION.courbes.sortie },
            ),
        );
    }

    let fini = false;
    const terminer = () => {
        if (fini) return;
        fini = true;
        animations.forEach((a) => a.cancel());
        formes.forEach((f) => f.removeAttribute('pathLength'));
        halo?.remove();
        restaurer?.();
    };

    return {
        jouer: (delai) => {
            Promise.all(animations.map((a, i) => lancer(a, delai + i * 70))).then(terminer);
        },
        annuler: terminer,
    };
}
