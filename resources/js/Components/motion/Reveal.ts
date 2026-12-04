/**
 * Apparition d'un bloc : fondu, court glissement vers le haut et légère mise à l'échelle.
 */
import { MOTION } from '@/config/motion';
import { type Contexte, type Effet, lancer, tenir } from './effet';

export function preparerApparition(el: HTMLElement, ctx: Contexte): Effet {
    const { apparition, reduit, courbes } = MOTION;
    const distance = ctx.mobile ? apparition.distanceMobile : apparition.distance;
    const animation = ctx.reduit
        ? tenir(el, [{ opacity: 0 }, { opacity: 1 }], { duration: reduit.duree, easing: 'linear' })
        : tenir(
              el,
              [
                  { opacity: 0, transform: `translate3d(0, ${distance}px, 0) scale(${apparition.echelle})` },
                  { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
              ],
              { duration: apparition.duree, easing: courbes.sortie },
          );
    el.setAttribute('data-motion-etat', 'attente');

    return {
        jouer: (delai) => {
            el.setAttribute('data-motion-etat', 'joue');
            lancer(animation, ctx.reduit ? 0 : delai).then(() => el.removeAttribute('data-motion-etat'));
        },
        annuler: () => {
            animation.cancel();
            el.removeAttribute('data-motion-etat');
        },
    };
}
