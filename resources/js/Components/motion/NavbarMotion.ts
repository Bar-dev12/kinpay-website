/**
 * Barre de navigation : elle reste en haut, s'efface quand on descend pour
 * lire et revient dès qu'on remonte. Après quelques pixels, son fond passe
 * en verre dépoli. Les barres secondaires collantes se placent dessous.
 */
import { MOTION } from '@/config/motion';
import { type Nettoyage, borner, suivreDefilement } from '@/lib/mouvement';
import { type Contexte } from './effet';
import { REGLES } from './regles';

export function animerBarre(barre: HTMLElement, racine: HTMLElement, ctx: Contexte): Nettoyage {
    const { seuilVerre, seuilMasquage, tolerance, duree } = MOTION.barre;
    const sousNav = racine.querySelector<HTMLElement>(REGLES.sousNavigation);
    const auDessus = sousNav?.previousElementSibling ?? null;
    const styleSousNav = sousNav?.getAttribute('style') ?? null;

    barre.setAttribute('data-motion-barre', 'visible');
    let repere = window.scrollY;
    let cachee = false;
    let decalage = -1;
    const menuOuvert = () => !!barre.querySelector('[aria-expanded="true"]');

    const mettreAJour = () => {
        const y = Math.max(0, window.scrollY);
        barre.toggleAttribute('data-motion-verre', y > seuilVerre);

        let etat = cachee;
        if (ctx.reduit || y < seuilMasquage || menuOuvert()) {
            etat = false;
            repere = y;
        } else if (y > repere + tolerance) {
            etat = true;
            repere = y;
        } else if (y < repere - tolerance) {
            etat = false;
            repere = y;
        }
        const bascule = etat !== cachee;
        cachee = etat;
        barre.setAttribute('data-motion-barre', cachee ? 'cachee' : 'visible');

        if (sousNav && auDessus) {
            const hauteur = barre.offsetHeight;
            const bas = auDessus.getBoundingClientRect().bottom;
            const d = cachee ? 0 : Math.round(borner(hauteur - bas, 0, hauteur));
            if (d !== decalage) {
                sousNav.style.transition = bascule && !ctx.reduit ? `transform ${duree}ms ${MOTION.courbes.douce}` : 'none';
                sousNav.style.transform = d ? `translate3d(0, ${d}px, 0)` : '';
                decalage = d;
            }
        }
    };

    const fin = suivreDefilement(mettreAJour);
    return () => {
        fin();
        barre.removeAttribute('data-motion-barre');
        barre.removeAttribute('data-motion-verre');
        if (sousNav) {
            if (styleSousNav === null) sousNav.removeAttribute('style');
            else sousNav.setAttribute('style', styleSousNav);
        }
    };
}
