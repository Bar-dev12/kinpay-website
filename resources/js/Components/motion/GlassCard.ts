/**
 * Cartes en verre : un reflet intérieur et une bordure lumineuse suivent la
 * souris. Le dessin est en CSS (resources/css/motion.css) ; ce module ne fait
 * que marquer les cartes et transmettre la position du pointeur.
 */
import { type Nettoyage, survolPossible } from '@/lib/mouvement';
import { type Contexte } from './effet';

export function cartesEnVerre(racine: HTMLElement, cartes: HTMLElement[], ctx: Contexte): Nettoyage {
    cartes.forEach((c) => c.setAttribute('data-motion-carte', ''));
    const retirer = () => cartes.forEach((c) => c.removeAttribute('data-motion-carte'));
    if (ctx.reduit || !survolPossible()) return retirer;

    let cible: HTMLElement | null = null;
    let x = 0;
    let y = 0;
    let demande = 0;
    const bouger = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        const carte = (e.target as Element | null)?.closest?.<HTMLElement>('[data-motion-carte]');
        if (!carte) return;
        cible = carte;
        x = e.clientX;
        y = e.clientY;
        if (!demande) {
            demande = requestAnimationFrame(() => {
                demande = 0;
                if (!cible) return;
                const r = cible.getBoundingClientRect();
                cible.style.setProperty('--motion-x', `${Math.round(x - r.left)}px`);
                cible.style.setProperty('--motion-y', `${Math.round(y - r.top)}px`);
            });
        }
    };
    racine.addEventListener('pointermove', bouger, { passive: true });

    return () => {
        racine.removeEventListener('pointermove', bouger);
        cancelAnimationFrame(demande);
        cartes.forEach((c) => {
            c.style.removeProperty('--motion-x');
            c.style.removeProperty('--motion-y');
        });
        retirer();
    };
}

/** Boutons et liens fléchés : le balayage et la flèche sont dessinés en CSS. */
export function marquerBoutons(boutons: HTMLElement[], fleches: HTMLElement[]): Nettoyage {
    boutons.forEach((b) => b.setAttribute('data-motion-bouton', b.classList.contains('bg-white') ? 'clair' : ''));
    fleches.forEach((f) => f.setAttribute('data-motion-fleche', ''));
    return () => {
        boutons.forEach((b) => b.removeAttribute('data-motion-bouton'));
        fleches.forEach((f) => f.removeAttribute('data-motion-fleche'));
    };
}
