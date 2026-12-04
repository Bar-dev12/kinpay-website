/**
 * Fonds bleus (bandes, panneaux, pied de page) : une lumière douce et lente.
 * Deux grands dégradés radiaux, l'un bleu vif, l'autre bleu profond, peints
 * une fois sur des calques qui se déplacent à peine (transform seulement).
 * Aucun motif : ni ligne, ni point, ni grille. Le bleu profond fonce le fond
 * sous le texte autant que le bleu vif l'éclaire : le contraste reste AA.
 *
 * Les calques sont arrêtés hors de l'écran et quand l'onglet est masqué ;
 * en mouvement réduit, la lumière reste immobile.
 */
import { MOTION } from '@/config/motion';
import { type Nettoyage, pauserHorsEcran } from '@/lib/mouvement';
import { decor, retenirStyle } from './decor';
import { type Contexte } from './effet';

/** Trajets des deux lumières, en pourcentage de leur taille : de petits écarts. */
const TRAJETS = [
    ['translate3d(0, 0, 0) scale(1)', 'translate3d(6%, 4%, 0) scale(1.06)', 'translate3d(-3%, 6%, 0) scale(1.02)'],
    ['translate3d(0, 0, 0) scale(1.04)', 'translate3d(-5%, -4%, 0) scale(1)', 'translate3d(4%, -2%, 0) scale(1.05)'],
];

export function poserLumiere(panneau: HTMLElement, ctx: Contexte): Nettoyage {
    const restaurations = [retenirStyle(panneau, true)];
    panneau.style.isolation = 'isolate';
    for (const enfant of [...panneau.children] as HTMLElement[]) {
        restaurations.push(retenirStyle(enfant, true));
        enfant.style.zIndex = '1';
    }
    const calque = decor('data-motion-lumiere');
    const taches = ['vive', 'profonde'].map((genre) => {
        const tache = document.createElement('span');
        tache.setAttribute('data-motion-lumiere-tache', genre);
        calque.appendChild(tache);
        return tache;
    });
    panneau.prepend(calque);

    const { duree, decalage } = MOTION.lumiere;
    const animations = ctx.reduit
        ? []
        : taches.map((tache, i) =>
              tache.animate(
                  TRAJETS[i].concat(TRAJETS[i][0]).map((transform) => ({ transform })),
                  { duration: duree + i * decalage, iterations: Infinity, easing: MOTION.courbes.douce },
              ),
          );
    animations.forEach((a) => a.pause());
    const finPause = animations.length ? pauserHorsEcran(panneau, () => animations) : () => {};

    return () => {
        finPause();
        animations.forEach((a) => a.cancel());
        calque.remove();
        restaurations.reverse().forEach((r) => r());
    };
}
