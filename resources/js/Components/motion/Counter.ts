/**
 * Chiffre clé qui monte jusqu'à sa valeur, une seule fois, au format français,
 * avec une décélération. Une fois la valeur atteinte, un éclat de lumière
 * traverse la carte qui le porte, une seule fois. À la fin, le texte
 * d'origine est remis exactement et l'éclat est retiré.
 */
import { MOTION } from '@/config/motion';
import { ecranEtroit } from '@/lib/mouvement';
import { analyserValeur, formaterNombre } from '@/lib/nombres';
import { decor, retenirStyle } from './decor';
import { type Contexte, type Effet } from './effet';

/** Éclat : une bande de lumière bleu vif glisse sur la carte (transform et opacité). */
function eclat(carte: HTMLElement): () => void {
    const restaurer = retenirStyle(carte, true);
    const cadre = decor('data-motion-eclat');
    const bande = document.createElement('span');
    cadre.appendChild(bande);
    carte.appendChild(cadre);
    const animation = bande.animate(
        [
            { transform: 'translate3d(-100%, 0, 0)', opacity: 0 },
            { opacity: 1, offset: 0.3 },
            { opacity: 1, offset: 0.7 },
            { transform: 'translate3d(250%, 0, 0)', opacity: 0 },
        ],
        { duration: MOTION.compteurs.eclat, easing: MOTION.courbes.douce },
    );
    const retirer = () => {
        animation.cancel();
        cadre.remove();
        restaurer();
    };
    animation.finished.then(retirer, () => {});
    return retirer;
}

export function preparerCompteur(el: HTMLElement, ctx: Contexte): Effet | null {
    const noeud = el.firstChild;
    if (ctx.reduit || el.childNodes.length !== 1 || !(noeud instanceof Text)) return null;
    const original = noeud.data;
    const valeur = analyserValeur(original.trim());
    if (!valeur) return null;
    const carte = el.closest<HTMLElement>('[class*="rounded-"]');

    const ecrire = (n: number) => {
        noeud.data = `${valeur.prefixe}${formaterNombre(n, valeur.decimales)}${valeur.suffixe}`;
    };
    let minuterie = 0;
    let demande = 0;
    let retirerEclat: (() => void) | null = null;
    /**
     * Sous 768 px, les chiffres sont à l'écran dès l'ouverture : pendant la montée, le texte
     * garde le point de départ de sa valeur finale (aligné à gauche, avec le retrait qui le
     * centrait). Sans cela, le passage de 9 à 10 déplacerait le texte centré d'un demi-chiffre.
     */
    const figer = () => {
        if (!ecranEtroit()) return;
        const plage = document.createRange();
        plage.selectNodeContents(el);
        const retrait = plage.getBoundingClientRect().left - el.getBoundingClientRect().left - el.clientLeft;
        el.style.textAlign = 'left';
        el.style.textIndent = `${retrait}px`;
    };
    const remettre = () => {
        window.clearTimeout(minuterie);
        cancelAnimationFrame(demande);
        noeud.data = original;
        el.style.textAlign = '';
        el.style.textIndent = '';
        el.removeAttribute('data-motion-etat');
    };

    return {
        jouer: (delai) => {
            el.setAttribute('data-motion-etat', 'joue');
            figer();
            ecrire(0);
            minuterie = window.setTimeout(() => {
                const debut = performance.now();
                const pas = (instant: number) => {
                    // l'image peut être datée juste avant `debut` : la progression ne descend pas sous 0
                    const p = Math.min(1, Math.max(0, (instant - debut) / MOTION.compteurs.duree));
                    if (p >= 1) {
                        remettre();
                        if (carte) retirerEclat = eclat(carte);
                        return;
                    }
                    ecrire(valeur.nombre * (1 - Math.pow(1 - p, 4)));
                    demande = requestAnimationFrame(pas);
                };
                demande = requestAnimationFrame(pas);
            }, delai);
        },
        annuler: () => {
            remettre();
            retirerEclat?.();
        },
    };
}
