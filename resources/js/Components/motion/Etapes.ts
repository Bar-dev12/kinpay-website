/**
 * Numéros d'étapes : à l'entrée de leur bloc, chacun s'illumine une fois
 * (un halo bleu vif s'allume autour de la pastille puis s'apaise).
 * Opacité et transform seulement ; le halo est retiré à la fin.
 */
import { MOTION } from '@/config/motion';
import { decor, retenirStyle } from './decor';
import { type Contexte, type Effet } from './effet';

export function preparerEtape(pastille: HTMLElement, ctx: Contexte): Effet | null {
    if (ctx.reduit) return null;
    let halo: HTMLElement | null = null;
    let animation: Animation | null = null;
    let restaurer: (() => void) | null = null;
    const finir = () => {
        animation?.cancel();
        animation = null;
        halo?.remove();
        halo = null;
        restaurer?.();
        restaurer = null;
    };
    return {
        jouer: (delai) => {
            restaurer = retenirStyle(pastille, true);
            halo = decor('data-motion-etape');
            pastille.appendChild(halo);
            animation = halo.animate(
                [
                    { opacity: 0, transform: 'scale(0.85)' },
                    { opacity: 1, transform: 'scale(1.12)', offset: 0.35 },
                    { opacity: 0, transform: 'scale(1.35)' },
                ],
                { duration: MOTION.etapes.duree, delay: delai, easing: MOTION.courbes.sortie, fill: 'backwards' },
            );
            animation.finished.then(finir, () => {});
        },
        annuler: finir,
    };
}
