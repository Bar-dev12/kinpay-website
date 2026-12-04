/**
 * Apparition d'un bloc : fondu, glissement vers le haut et mise à l'échelle.
 *
 * Variante « élévation » (cartes de Nos services) : la carte monte de plus
 * bas, en se redressant légèrement en perspective.
 * Une carte peut aussi recevoir, à son entrée, un liseré lumineux qui fait
 * le tour de son bord puis s'efface.
 */
import { MOTION } from '@/config/motion';
import { creerAnneau } from './decor';
import { type Contexte, type Effet, lancer, tenir } from './effet';

export type Variante = 'simple' | 'elevation';

function images(ctx: Contexte, variante: Variante): Keyframe[] {
    const { apparition, elevation } = MOTION;
    if (variante === 'elevation') {
        const d = ctx.mobile ? elevation.distanceMobile : elevation.distance;
        const r = ctx.mobile ? elevation.rotation * 0.6 : elevation.rotation;
        return [
            { opacity: 0, transform: `perspective(900px) translate3d(0, ${d}px, 0) rotateX(${r}deg) scale(${elevation.echelle})` },
            { opacity: 1, offset: 0.45 },
            { opacity: 1, transform: 'perspective(900px) translate3d(0, 0, 0) rotateX(0deg) scale(1)' },
        ];
    }
    const d = ctx.mobile ? apparition.distanceMobile : apparition.distance;
    return [
        { opacity: 0, transform: `translate3d(0, ${d}px, 0) scale(${apparition.echelle})` },
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
    ];
}

export function preparerApparition(el: HTMLElement, ctx: Contexte, variante: Variante = 'simple', lisere = false): Effet {
    const { apparition, elevation, reduit, courbes } = MOTION;
    const animation = ctx.reduit
        ? tenir(el, [{ opacity: 0 }, { opacity: 1 }], { duration: reduit.duree, easing: 'linear' })
        : tenir(el, images(ctx, variante), {
              duration: variante === 'elevation' ? elevation.duree : apparition.duree,
              easing: courbes.sortie,
          });
    el.setAttribute('data-motion-etat', 'attente');

    // Liseré : l'anneau en dégradé fait un demi-tour en s'allumant puis s'éteint.
    // Il est créé au moment de jouer, quand la carte est déjà marquée (position relative).
    let tour: Animation[] = [];
    let anneau: HTMLElement | null = null;
    const retirerAnneau = () => {
        tour.forEach((a) => a.cancel());
        tour = [];
        anneau?.remove();
        anneau = null;
    };
    const lancerLisere = (delai: number) => {
        if (!lisere || ctx.reduit || !el.hasAttribute('data-motion-carte')) return;
        const cree = creerAnneau(el);
        anneau = cree.anneau;
        anneau.setAttribute('data-motion-anneau', 'lisere');
        el.appendChild(anneau);
        const options = { duration: MOTION.lisere.duree, delay: delai, easing: courbes.douce, fill: 'both' as const };
        tour = [
            cree.carre.animate([{ transform: 'rotate(-90deg)' }, { transform: 'rotate(200deg)' }], options),
            anneau.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0.9, offset: 0.6 }, { opacity: 0 }], options),
        ];
        Promise.all(tour.map((a) => a.finished)).then(retirerAnneau, () => {});
    };

    return {
        jouer: (delai) => {
            el.setAttribute('data-motion-etat', 'joue');
            lancer(animation, ctx.reduit ? 0 : delai).then(() => el.removeAttribute('data-motion-etat'));
            lancerLisere((ctx.reduit ? 0 : delai) + apparition.duree * 0.35);
        },
        annuler: () => {
            animation.cancel();
            retirerAnneau();
            el.removeAttribute('data-motion-etat');
        },
    };
}
