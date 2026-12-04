/**
 * Apparition d'un bloc : fondu et glissement court vers le haut, sans mise à
 * l'échelle ni rotation. La variante « carte » (Nos services) est un peu plus
 * vive, pour une cascade nette.
 */
import { MOTION } from '@/config/motion';
import { type Contexte, type Effet, lancer, tenir } from './effet';

export type Variante = 'simple' | 'carte';

export function preparerApparition(el: HTMLElement, ctx: Contexte, variante: Variante = 'simple'): Effet {
    const { apparition, cartes, reduit, courbes } = MOTION;
    const carte = variante === 'carte';
    const distance = carte ? cartes.distance : ctx.mobile ? apparition.distanceMobile : apparition.distance;
    const animation = ctx.reduit
        ? tenir(el, [{ opacity: 0 }, { opacity: 1 }], { duration: reduit.duree, easing: 'linear' })
        : tenir(
              el,
              [
                  { opacity: 0, transform: `translate3d(0, ${distance}px, 0)` },
                  { opacity: 1, transform: 'translate3d(0, 0, 0)' },
              ],
              { duration: carte ? cartes.duree : apparition.duree, easing: courbes.sortie },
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
