import { type PropsWithChildren, useEffect, useRef } from 'react';
import { MOTION } from '@/config/motion';
import { mouvementDisponible, mouvementReduit, pauserHorsEcran } from '@/lib/mouvement';

/**
 * Bande défilante en boucle continue (logos de partenaires, par exemple) :
 * ralentie au survol, bords fondus par un masque, arrêtée hors de l'écran et
 * quand l'onglet est masqué. En mouvement réduit, la bande reste immobile.
 *
 * La copie qui assure la continuité est masquée aux lecteurs d'écran
 * (aria-hidden) et marquée data-motion-clone.
 */
export default function Marquee({ children, className = '' }: PropsWithChildren<{ className?: string }>) {
    const piste = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = piste.current;
        if (!el || !mouvementDisponible() || mouvementReduit()) return;
        const { vitesse, ralenti, transition } = MOTION.defilant;
        const largeur = el.scrollWidth / 2;
        const animation = el.animate([{ transform: 'translate3d(0, 0, 0)' }, { transform: `translate3d(${-largeur}px, 0, 0)` }], {
            duration: (largeur / vitesse) * 1000,
            iterations: Infinity,
            easing: 'linear',
        });

        // Changement de vitesse progressif au survol.
        let demande = 0;
        const viser = (cible: number) => {
            cancelAnimationFrame(demande);
            const depart = animation.playbackRate;
            const debut = performance.now();
            const pas = (t: number) => {
                const p = Math.min(1, (t - debut) / transition);
                animation.updatePlaybackRate(depart + (cible - depart) * p);
                if (p < 1) demande = requestAnimationFrame(pas);
            };
            demande = requestAnimationFrame(pas);
        };
        const ralentir = () => viser(ralenti);
        const reprendre = () => viser(1);
        el.addEventListener('pointerenter', ralentir);
        el.addEventListener('pointerleave', reprendre);
        const finPause = pauserHorsEcran(el, () => [animation]);

        return () => {
            finPause();
            cancelAnimationFrame(demande);
            el.removeEventListener('pointerenter', ralentir);
            el.removeEventListener('pointerleave', reprendre);
            animation.cancel();
        };
    }, []);

    return (
        <div className={`overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent)] ${className}`}>
            <div ref={piste} className="flex w-max">
                <div className="flex shrink-0">{children}</div>
                {/* La copie ne doit être ni lue ni atteinte au clavier. */}
                <div className="flex shrink-0" aria-hidden="true" inert data-motion-clone="">
                    {children}
                </div>
            </div>
        </div>
    );
}
