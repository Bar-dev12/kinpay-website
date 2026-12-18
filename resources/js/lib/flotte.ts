import { useEffect, useRef } from 'react';

/**
 * Flottement très lent d'un élément (classe « couverture-flotte », resources/css/motion.css) :
 * pose data-flotte tant qu'il est à l'écran et que l'onglet est visible.
 */
export function useFlotteSiVisible<T extends HTMLElement>(actif: boolean) {
    const ref = useRef<T>(null);
    useEffect(() => {
        const el = ref.current;
        if (!el || !actif || typeof IntersectionObserver !== 'function') return;
        let visible = false;
        const appliquer = () => el.toggleAttribute('data-flotte', visible && document.visibilityState === 'visible');
        const observateur = new IntersectionObserver(([entree]) => {
            visible = entree.isIntersecting;
            appliquer();
        });
        observateur.observe(el);
        document.addEventListener('visibilitychange', appliquer);
        return () => {
            observateur.disconnect();
            document.removeEventListener('visibilitychange', appliquer);
            el.removeAttribute('data-flotte');
        };
    }, [actif]);
    return ref;
}
