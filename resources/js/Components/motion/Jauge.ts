/**
 * Jauge d'un chiffre clé : une barre en dégradé bleu s'étire en bas de la
 * carte pendant que le chiffre monte. Une lueur suit sa pointe, puis un
 * petit éclat marque la valeur atteinte.
 *
 * La barre est posée dans le rembourrage de la carte, en position absolue :
 * la mise en page ne bouge pas. Seuls transform et opacity sont animés.
 */
import { MOTION } from '@/config/motion';
import { analyserValeur } from '@/lib/nombres';
import { decor, retenirStyle } from './decor';
import { type Contexte, type Effet, lancer, tenir } from './effet';

/** Même allure que la montée du compteur (décélération d'ordre 4). */
const MONTEE = 'cubic-bezier(0.25, 1, 0.5, 1)';

export function preparerJauge(valeur: HTMLElement, ctx: Contexte): Effet | null {
    const carte = valeur.parentElement;
    if (!carte) return null;
    const { compteurs, jauges } = MOTION;

    // Remplissage : la part du chiffre quand c'est un pourcentage, sinon la jauge entière.
    const lu = analyserValeur((valeur.textContent ?? '').trim());
    const part = lu && lu.suffixe.includes('%') ? Math.min(1, lu.nombre / 100) : 1;

    const restaurer = retenirStyle(carte, true);
    const jauge = decor('data-motion-jauge');
    const barre = decor('data-motion-jauge-barre');
    const pointe = decor('data-motion-jauge-pointe');
    const eclat = decor('data-motion-jauge-eclat');
    barre.style.transform = `scaleX(${part})`;
    pointe.style.left = `${part * 100}%`;
    eclat.style.left = `${part * 100}%`;
    for (let i = 0; i < jauges.particules; i++) eclat.appendChild(document.createElement('i'));
    jauge.append(barre, pointe, eclat);
    carte.appendChild(jauge);

    let animations: Animation[] = [];
    if (!ctx.reduit) {
        const largeur = jauge.offsetWidth * part;
        animations = [
            tenir(barre, [{ transform: 'scaleX(0)' }, { transform: `scaleX(${part})` }], {
                duration: compteurs.duree,
                easing: MONTEE,
            }),
            tenir(
                pointe,
                [
                    { transform: `translate3d(${-largeur}px, 0, 0) scale(0.6)`, opacity: 0 },
                    { transform: `translate3d(${-largeur * 0.9}px, 0, 0) scale(1)`, opacity: 1, offset: 0.08 },
                    { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1, offset: 0.97 },
                    { transform: 'translate3d(0, 0, 0) scale(0.7)', opacity: 0.55 },
                ],
                { duration: compteurs.duree, easing: MONTEE },
            ),
            ...[...eclat.children].map((p, i) => {
                const angle = (i / jauges.particules) * Math.PI * 2 - Math.PI / 2;
                const x = Math.cos(angle) * 16;
                const y = Math.sin(angle) * 12;
                return tenir(
                    p,
                    [
                        { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 0 },
                        { transform: `translate3d(${x * 0.4}px, ${y * 0.4}px, 0) scale(1)`, opacity: 1, offset: 0.2 },
                        { transform: `translate3d(${x}px, ${y}px, 0) scale(0.3)`, opacity: 0 },
                    ],
                    { duration: jauges.eclat, easing: MOTION.courbes.sortie },
                );
            }),
        ];
        // La pointe et les particules restent dans leur état final (lueur posée, éclat éteint).
        animations.slice(1).forEach((a) => a.effect?.updateTiming({ fill: 'both' }));
    }

    let fini = false;
    return {
        jouer: (delai) => {
            if (!animations.length) return;
            lancer(animations[0], delai);
            animations[1].effect?.updateTiming({ delay: delai });
            animations[1].play();
            animations.slice(2).forEach((a) => {
                a.effect?.updateTiming({ delay: delai + compteurs.duree * 0.72 });
                a.play();
            });
        },
        annuler: () => {
            if (fini) return;
            fini = true;
            animations.forEach((a) => a.cancel());
            jauge.remove();
            restaurer();
        },
    };
}
