/**
 * Socle commun des effets : un effet est préparé (état de départ tenu),
 * puis joué avec un délai, ou annulé, ce qui rend l'élément tel qu'il était.
 *
 * L'état de départ est tenu par une animation en pause, jamais par une
 * classe ou un style : sans script, ou si une animation échoue, tout le
 * contenu reste visible.
 */

export type Contexte = {
    /** Le visiteur a demandé moins de mouvement. */
    reduit: boolean;
    /** Petit écran ou écran tactile : intensité réduite. */
    mobile: boolean;
};

export type Effet = {
    jouer: (delai: number) => void;
    annuler: () => void;
};

/** Animations tenues en attente, pour pouvoir toutes les libérer en cas d'échec. */
const tenues = new Set<Animation>();

/** Prépare une animation et la tient sur sa première image, en pause. */
export function tenir(el: Element, images: Keyframe[], options: KeyframeEffectOptions): Animation {
    const animation = el.animate(images, { ...options, fill: 'backwards' });
    animation.pause();
    tenues.add(animation);
    animation.addEventListener('cancel', () => tenues.delete(animation));
    return animation;
}

/** Libère toutes les animations encore tenues : les éléments reprennent leur état normal. */
export function libererTout() {
    [...tenues].forEach((a) => a.cancel());
    tenues.clear();
}

/** Lance une animation tenue, après `delai` ms. Elle se retire d'elle-même à la fin. */
export function lancer(animation: Animation, delai: number): Promise<void> {
    animation.effect?.updateTiming({ delay: Math.max(0, Math.round(delai)) });
    animation.currentTime = 0;
    animation.play();
    return animation.finished.then(
        () => animation.cancel(),
        () => {},
    );
}
