/**
 * Questions de l'aide : ouverture et fermeture fluides.
 *
 * La page affiche ou retire la réponse d'un coup ; ce module observe ces
 * changements et anime la hauteur de la question, une fois, pendant que la
 * réponse arrive en fondu. Rien n'est joué en boucle.
 */
import { MOTION } from '@/config/motion';
import { type Nettoyage } from '@/lib/mouvement';
import { type Contexte } from './effet';

const QUESTION = '[id^="faq-"]';

export function accordeons(main: HTMLElement, ctx: Contexte): Nettoyage {
    if (typeof MutationObserver !== 'function') return () => {};
    const { accordeon, courbes, reduit } = MOTION;
    const hauteurs = new WeakMap<HTMLElement, number>();
    const memoriser = () => main.querySelectorAll<HTMLElement>(QUESTION).forEach((q) => hauteurs.set(q, q.offsetHeight));
    memoriser();

    const observateur = new MutationObserver((changements) => {
        for (const changement of changements) {
            const question = changement.target instanceof HTMLElement && changement.target.matches(QUESTION) ? changement.target : null;
            if (!question) continue;
            const avant = hauteurs.get(question);
            const apres = question.offsetHeight;
            hauteurs.set(question, apres);
            if (avant === undefined || avant === apres) continue;
            const duree = ctx.reduit ? reduit.duree : accordeon.duree;
            question.animate([{ height: `${avant}px` }, { height: `${apres}px` }], { duration: duree, easing: courbes.sortie });
            changement.addedNodes.forEach((n) => {
                if (!(n instanceof HTMLElement)) return;
                n.animate(
                    ctx.reduit
                        ? [{ opacity: 0 }, { opacity: 1 }]
                        : [
                              { opacity: 0, transform: 'translate3d(0, -10px, 0)' },
                              { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                          ],
                    { duration: duree * 1.2, easing: courbes.sortie },
                );
            });
        }
        // Les autres questions ont pu changer de taille (largeur, police).
        memoriser();
    });
    observateur.observe(main, { childList: true, subtree: true });
    return () => observateur.disconnect();
}
