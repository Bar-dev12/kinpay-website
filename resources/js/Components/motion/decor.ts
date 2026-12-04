/**
 * Calques décoratifs partagés par les effets : éléments vides, masqués aux
 * lecteurs d'écran, posés en position absolue (aucun décalage de mise en page).
 */

const SVG = 'http://www.w3.org/2000/svg';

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

/** Crée un élément SVG. */
export function svg<K extends keyof SVGElementTagNameMap>(tag: K, attributs: Record<string, string | number> = {}) {
    const el = document.createElementNS(SVG, tag);
    for (const [cle, valeur] of Object.entries(attributs)) el.setAttribute(cle, String(valeur));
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

/**
 * Anneau en dégradé bleu qui tourne autour d'un élément arrondi.
 * Le dégradé est peint une fois sur un carré qui pivote (transform) ;
 * un masque fixe ne laisse voir que le bord.
 */
export function creerAnneau(cible: HTMLElement): { anneau: HTMLElement; carre: HTMLElement } {
    const anneau = decor('data-motion-anneau');
    const carre = document.createElement('span');
    const cote = Math.ceil(Math.hypot(cible.offsetWidth, cible.offsetHeight)) + 8;
    carre.style.width = carre.style.height = `${cote}px`;
    carre.style.margin = `${-cote / 2}px 0 0 ${-cote / 2}px`;
    anneau.appendChild(carre);
    return { anneau, carre };
}

/** Rotation continue de l'anneau, créée en pause. */
export function tourner(carre: HTMLElement, duree: number): Animation {
    const a = carre.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], {
        duration: duree,
        iterations: Infinity,
        easing: 'linear',
    });
    a.pause();
    return a;
}

/**
 * Images clés d'un déplacement le long d'une ligne brisée, à vitesse
 * constante (translate seulement).
 */
export function trajet(points: [number, number][]): Keyframe[] {
    const longueurs = [0];
    for (let i = 1; i < points.length; i++) {
        longueurs.push(longueurs[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    }
    const total = longueurs[longueurs.length - 1] || 1;
    return points.map(([x, y], i) => ({
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`,
        offset: longueurs[i] / total,
    }));
}

/** Échantillonne un chemin SVG (coordonnées de son repère). */
export function echantillonner(chemin: SVGGeometryElement, nombre: number): [number, number][] {
    const longueur = chemin.getTotalLength();
    const points: [number, number][] = [];
    for (let i = 0; i <= nombre; i++) {
        const p = chemin.getPointAtLength((longueur * i) / nombre);
        points.push([p.x, p.y]);
    }
    return points;
}
