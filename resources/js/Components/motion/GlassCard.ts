/**
 * Cartes en verre : un reflet intérieur et une bordure lumineuse suivent la
 * souris. Le dessin est en CSS (resources/css/motion.css) ; ce module ne fait
 * que marquer les cartes et transmettre la position du pointeur.
 */
import { MOTION } from '@/config/motion';
import { type Nettoyage, pauserHorsEcran, survolPossible } from '@/lib/mouvement';
import { decor } from './decor';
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

/**
 * Boutons et liens fléchés. Le balayage, la flèche et l'enfoncement au toucher
 * sont dessinés en CSS. Les boutons principaux (bleus, ou blancs sur fond bleu)
 * reçoivent en plus un dégradé bleu vif qui glisse et une lueur qui pulse
 * doucement, dans deux calques vides posés sous leur texte.
 */
export function marquerBoutons(boutons: HTMLElement[], fleches: HTMLElement[], ctx: Contexte): Nettoyage {
    const { boutons: reglages } = MOTION;
    const calques: HTMLElement[] = [];
    const animations: Animation[] = [];
    const nettoyages: Nettoyage[] = [];
    boutons.forEach((b) => {
        const genre = b.classList.contains('bg-white') ? 'clair' : b.classList.contains('bg-black') ? '' : 'principal';
        b.setAttribute('data-motion-bouton', genre);
        if (!genre || ctx.reduit) return;
        const halo = decor('data-motion-bouton-halo');
        const fond = decor('data-motion-bouton-fond');
        const bande = document.createElement('span');
        fond.appendChild(bande);
        b.prepend(halo, fond);
        calques.push(halo, fond);
        const propres = [
            bande.animate([{ transform: 'translate3d(0, 0, 0)' }, { transform: 'translate3d(-50%, 0, 0)' }], {
                duration: reglages.glissement,
                iterations: Infinity,
                easing: 'linear',
            }),
            halo.animate([{ opacity: 0.15 }, { opacity: 0.6, offset: 0.5 }, { opacity: 0.15 }], {
                duration: reglages.pulsation,
                iterations: Infinity,
                easing: MOTION.courbes.douce,
            }),
        ];
        propres.forEach((a) => a.pause());
        animations.push(...propres);
        nettoyages.push(pauserHorsEcran(b, () => propres));
    });
    fleches.forEach((f) => f.setAttribute('data-motion-fleche', ''));
    return () => {
        nettoyages.forEach((n) => n());
        animations.forEach((a) => a.cancel());
        calques.forEach((c) => c.remove());
        boutons.forEach((b) => b.removeAttribute('data-motion-bouton'));
        fleches.forEach((f) => f.removeAttribute('data-motion-fleche'));
    };
}
