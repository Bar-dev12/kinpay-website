/**
 * Chiffre clé qui monte jusqu'à sa valeur, une seule fois, au format français.
 * À la fin, le texte d'origine est remis exactement.
 */
import { MOTION } from '@/config/motion';
import { analyserValeur, formaterNombre } from '@/lib/nombres';
import { type Contexte, type Effet } from './effet';

export function preparerCompteur(el: HTMLElement, ctx: Contexte): Effet | null {
    const noeud = el.firstChild;
    if (ctx.reduit || el.childNodes.length !== 1 || !(noeud instanceof Text)) return null;
    const original = noeud.data;
    const valeur = analyserValeur(original.trim());
    if (!valeur) return null;

    const ecrire = (n: number) => {
        noeud.data = `${valeur.prefixe}${formaterNombre(n, valeur.decimales)}${valeur.suffixe}`;
    };
    let minuterie = 0;
    let demande = 0;
    const finir = () => {
        window.clearTimeout(minuterie);
        cancelAnimationFrame(demande);
        noeud.data = original;
        el.removeAttribute('data-motion-etat');
    };

    return {
        jouer: (delai) => {
            el.setAttribute('data-motion-etat', 'joue');
            ecrire(0);
            minuterie = window.setTimeout(() => {
                const debut = performance.now();
                const pas = (instant: number) => {
                    const p = Math.min(1, (instant - debut) / MOTION.compteurs.duree);
                    if (p >= 1) return finir();
                    ecrire(valeur.nombre * (1 - Math.pow(1 - p, 4)));
                    demande = requestAnimationFrame(pas);
                };
                demande = requestAnimationFrame(pas);
            }, delai);
        },
        annuler: finir,
    };
}
