/**
 * Mot clé bleu d'un titre : une lumière bleu vif le traverse une fois.
 */
import { MOTION } from '@/config/motion';
import { decor, retenirStyle } from './decor';
import { type Contexte, type Effet } from './effet';

/**
 * Balayage lumineux du mot clé bleu d'un titre.
 *
 * Une copie du mot, en bleu vif, est posée exactement sur lui (même boîte,
 * même retour à la ligne) ; elle n'est visible qu'à travers une fenêtre aux
 * bords fondus qui glisse de gauche à droite. La fenêtre et la copie glissent
 * en sens inverse (transform), si bien que la copie reste immobile sous la
 * fenêtre. La copie est marquée data-motion-clone et masquée aux lecteurs
 * d'écran ; elle est retirée à la fin.
 */
export function preparerMotCle(mot: HTMLElement, ctx: Contexte): Effet | null {
    if (ctx.reduit) return null;
    const { motCle, courbes } = MOTION;
    let fenetre: HTMLElement | null = null;
    let animations: Animation[] = [];
    let restaurer: (() => void) | null = null;
    let minuterie = 0;

    const finir = () => {
        window.clearTimeout(minuterie);
        animations.forEach((a) => a.cancel());
        animations = [];
        fenetre?.remove();
        fenetre = null;
        restaurer?.();
        restaurer = null;
    };

    return {
        jouer: (delai) => {
            // Mesuré au moment de jouer : le titre a alors retrouvé son texte d'origine.
            minuterie = window.setTimeout(() => {
                const bloc = getComputedStyle(mot).display === 'block';
                if (!bloc && mot.getClientRects().length > 1) return;
                restaurer = retenirStyle(mot, true);
                const largeur = mot.offsetWidth;
                // Étendue réelle du texte (un bloc centré est plus large que ses mots).
                const plage = document.createRange();
                plage.selectNodeContents(mot);
                const boite = mot.getBoundingClientRect();
                const texte = plage.getBoundingClientRect();
                const debut = texte.left - boite.left;
                const fin = texte.right - boite.left;
                const ouverture = Math.max(90, (fin - debut) * 0.4);
                fenetre = decor('data-motion-balayage');
                fenetre.setAttribute('data-motion-clone', '');
                fenetre.style.width = `${ouverture}px`;
                const copie = document.createElement('span');
                copie.textContent = mot.textContent;
                copie.style.width = `${largeur}px`;
                fenetre.appendChild(copie);
                mot.appendChild(fenetre);
                const options = { duration: motCle.duree, easing: courbes.douce, fill: 'backwards' as const };
                animations = [
                    fenetre.animate(
                        [{ transform: `translate3d(${debut - ouverture}px, 0, 0)` }, { transform: `translate3d(${fin}px, 0, 0)` }],
                        options,
                    ),
                    copie.animate(
                        [{ transform: `translate3d(${ouverture - debut}px, 0, 0)` }, { transform: `translate3d(${-fin}px, 0, 0)` }],
                        options,
                    ),
                ];
                Promise.all(animations.map((a) => a.finished)).then(finir, () => {});
            }, delai);
        },
        annuler: finir,
    };
}
