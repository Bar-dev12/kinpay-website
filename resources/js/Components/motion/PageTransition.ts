/**
 * Transitions entre les pages : la page quitte en fondu avec un léger
 * glissement, la suivante arrive de la même façon. Le retour en haut de
 * page se fait pendant que le contenu est masqué : aucun saut n'est visible.
 */
import { router } from '@inertiajs/react';
import { MOTION } from '@/config/motion';
import { type Nettoyage } from '@/lib/mouvement';
import { type Contexte } from './effet';

export function transitionsDePage(main: HTMLElement, ctx: Contexte): Nettoyage {
    const { page, reduit, courbes } = MOTION;
    let actif = true;
    let sortie: Animation | null = null;

    const entrer = () =>
        main.animate(
            ctx.reduit
                ? [{ opacity: 0 }, { opacity: 1 }]
                : [
                      { opacity: 0, transform: `translate3d(0, ${page.distance}px, 0)` },
                      { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                  ],
            { duration: ctx.reduit ? reduit.duree : page.entree, easing: courbes.sortie, fill: 'backwards' },
        );

    let entree: Animation | null = entrer();

    const finDepart = router.on('start', (event) => {
        const visite = event.detail.visit;
        if (visite.prefetch || visite.async || visite.method !== 'get') return;
        entree?.cancel();
        sortie?.cancel();
        sortie = main.animate(
            ctx.reduit
                ? [{ opacity: 1 }, { opacity: 0 }]
                : [
                      { opacity: 1, transform: 'translate3d(0, 0, 0)' },
                      { opacity: 0, transform: `translate3d(0, ${-page.distance / 2}px, 0)` },
                  ],
            { duration: ctx.reduit ? reduit.duree : page.sortie, easing: courbes.entree, fill: 'forwards' },
        );
    });

    // Si la même mise en page reste affichée (visite annulée, en erreur ou
    // vers le même composant), le contenu revient.
    const finFin = router.on('finish', () => {
        if (!sortie) return;
        requestAnimationFrame(() =>
            requestAnimationFrame(() => {
                if (!actif || !sortie || !main.isConnected) return;
                sortie.cancel();
                sortie = null;
                entree = entrer();
            }),
        );
    });

    return () => {
        actif = false;
        finDepart();
        finFin();
        entree?.cancel();
        sortie?.cancel();
    };
}
