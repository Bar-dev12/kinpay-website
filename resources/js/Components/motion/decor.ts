/**
 * Calques décoratifs partagés par les effets : éléments vides, masqués aux
 * lecteurs d'écran, posés en position absolue (aucun décalage de mise en page).
 */

/**
 * Crée un élément décoratif vide portant l'attribut `nom`. Tous portent aussi
 * data-motion-decor, ce qui permet de les retirer d'un coup en cas d'échec.
 */
export function decor(nom: string, valeur = '', tag = 'span'): HTMLElement {
    const el = document.createElement(tag);
    el.setAttribute(nom, valeur);
    el.setAttribute('data-motion-decor', '');
    el.setAttribute('aria-hidden', 'true');
    return el;
}

/**
 * Retient l'attribut style d'un élément et renvoie de quoi le rendre tel quel.
 * `relatif` place l'élément en position relative s'il était statique.
 */
export function retenirStyle(el: HTMLElement, relatif = false): () => void {
    const avant = el.getAttribute('style');
    if (relatif && getComputedStyle(el).position === 'static') el.style.position = 'relative';
    return () => {
        if (avant === null) el.removeAttribute('style');
        else el.setAttribute('style', avant);
    };
}
