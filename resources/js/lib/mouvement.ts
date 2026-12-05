/**
 * Outils communs du mouvement : préférences du visiteur, observation de
 * la visibilité, pause des boucles et lecture du défilement.
 */
import { MOTION } from '@/config/motion';

export type Nettoyage = () => void;

const correspond = (requete: string) => typeof window.matchMedia === 'function' && window.matchMedia(requete).matches;

export const mouvementReduit = () => correspond('(prefers-reduced-motion: reduce)');
export const ecranMobile = () => correspond(MOTION.requeteMobile);
export const ecranEtroit = () => correspond(MOTION.requeteEtroit);
export const survolPossible = () => correspond(MOTION.requeteSurvol);

/** Le navigateur sait-il animer ? Sinon, le contenu reste simplement affiché. */
export const mouvementDisponible = () =>
    typeof window !== 'undefined' &&
    typeof IntersectionObserver === 'function' &&
    typeof Element.prototype.animate === 'function';

/**
 * Appelle `rappel` une seule fois par élément, quand il entre dans l'écran.
 * En bas de page, la marge basse ne peut plus être franchie : ce qui est
 * alors à l'écran est déclenché aussi. Avec `ouverture`, ce qui est déjà à
 * l'écran à l'ouverture de la page (au moins `seuil` de sa hauteur) est
 * déclenché aussitôt, même dans la bande basse que la marge écarte.
 */
export function quandVisible(
    elements: Element[],
    rappel: (entrees: Element[]) => void,
    options: IntersectionObserverInit = { rootMargin: MOTION.apparition.marge, threshold: MOTION.apparition.seuil },
    ouverture = false,
): Nettoyage {
    if (!elements.length) return () => {};
    const restants = new Set(elements);
    const declencher = (liste: Element[]) => {
        liste.forEach((el) => {
            restants.delete(el);
            observateur.unobserve(el);
        });
        rappel(liste);
    };
    const observateur = new IntersectionObserver((entrees) => {
        const visibles = entrees.filter((e) => e.isIntersecting && restants.has(e.target)).map((e) => e.target);
        if (visibles.length) declencher(visibles);
    }, options);
    elements.forEach((el) => observateur.observe(el));

    if (ouverture) {
        const aLOuverture = [...restants].filter((el) => {
            const r = el.getBoundingClientRect();
            const visible = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
            return r.height > 0 && visible >= r.height * MOTION.apparition.seuil;
        });
        if (aLOuverture.length) declencher(aLOuverture);
    }

    const finDefilement = suivreDefilement(() => {
        if (!restants.size) return;
        const racine = document.documentElement;
        if (window.scrollY + window.innerHeight < racine.scrollHeight - 4) return;
        const aLEcran = [...restants].filter((el) => {
            const r = el.getBoundingClientRect();
            return r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
        });
        if (aLEcran.length) declencher(aLEcran);
    });

    return () => {
        observateur.disconnect();
        finDefilement();
    };
}

/**
 * Met en pause des animations en boucle quand leur conteneur sort de l'écran
 * ou quand l'onglet est masqué, et les reprend ensuite.
 */
export function pauserHorsEcran(conteneur: Element, animations: () => Animation[]): Nettoyage {
    let visible = false;
    const appliquer = () => {
        const lire = visible && document.visibilityState === 'visible';
        for (const a of animations()) {
            if (lire && a.playState === 'paused') a.play();
            if (!lire && a.playState === 'running') a.pause();
        }
    };
    const observateur = new IntersectionObserver(([entree]) => {
        visible = entree.isIntersecting;
        appliquer();
    });
    observateur.observe(conteneur);
    document.addEventListener('visibilitychange', appliquer);
    appliquer();
    return () => {
        observateur.disconnect();
        document.removeEventListener('visibilitychange', appliquer);
    };
}

/** Appelle `rappel` au plus une fois par image, au défilement et au redimensionnement. */
export function suivreDefilement(rappel: () => void): Nettoyage {
    let demande = 0;
    const planifier = () => {
        if (!demande) {
            demande = requestAnimationFrame(() => {
                demande = 0;
                rappel();
            });
        }
    };
    window.addEventListener('scroll', planifier, { passive: true });
    window.addEventListener('resize', planifier);
    rappel();
    return () => {
        cancelAnimationFrame(demande);
        window.removeEventListener('scroll', planifier);
        window.removeEventListener('resize', planifier);
    };
}

/** Suit la visibilité d'éléments (entrée et sortie de l'écran). */
export function suivreVisibilite(elements: Element[], rappel: (el: Element, visible: boolean) => void, marge = '10% 0px'): Nettoyage {
    if (!elements.length) return () => {};
    const observateur = new IntersectionObserver(
        (entrees) => entrees.forEach((e) => rappel(e.target, e.isIntersecting)),
        { rootMargin: marge },
    );
    elements.forEach((el) => observateur.observe(el));
    return () => observateur.disconnect();
}

/** Borne `valeur` entre `min` et `max`. */
export const borner = (valeur: number, min: number, max: number) => Math.min(max, Math.max(min, valeur));
