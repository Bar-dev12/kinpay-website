/**
 * Titres : deux touches lumineuses, jouées une fois.
 *
 * - Mot clé bleu : une bande de lumière bleue le traverse. La bande est
 *   fondue sur le texte (mode « screen ») : sur le fond clair elle ne se voit
 *   pas, sur le mot elle l'éclaircit vers un bleu vif. Elle glisse par
 *   transform dans une fenêtre posée sur chaque ligne du mot.
 * - Trait sous le titre : il se trace depuis le bord du titre, suivi d'une
 *   pointe lumineuse, puis reste en place.
 */
import { MOTION } from '@/config/motion';
import { decor, retenirStyle } from './decor';
import { type Contexte, type Effet, lancer, tenir } from './effet';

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

/** Trait tracé sous un titre de section, avec une pointe lumineuse. */
export function preparerSouligne(titre: HTMLElement, ctx: Contexte): { effet: Effet | null; retirer: () => void } {
    const { souligne, courbes } = MOTION;
    const restaurer = retenirStyle(titre, true);
    const clair = parseInt(getComputedStyle(titre).color.match(/\d+/)?.[0] ?? '0', 10) > 200;
    const cadre = decor('data-motion-souligne', clair ? 'clair' : '');
    const largeur = ctx.mobile ? souligne.largeur * 0.75 : souligne.largeur;
    cadre.style.width = `${largeur}px`;
    const alignement = getComputedStyle(titre).textAlign;
    if (alignement === 'center') cadre.style.left = `calc(50% - ${largeur / 2}px)`;
    else if (alignement === 'right' || alignement === 'end') cadre.style.right = '0';
    else cadre.style.left = '0';
    const trait = document.createElement('span');
    const pointe = document.createElement('span');
    cadre.append(trait, pointe);
    titre.appendChild(cadre);

    const retirer = () => {
        cadre.remove();
        restaurer();
    };
    if (ctx.reduit) return { effet: null, retirer };

    const etirement = tenir(trait, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
        duration: souligne.duree,
        easing: courbes.sortie,
    });
    // La pointe, posée au bout du trait, avance avec lui.
    const course = tenir(
        pointe,
        [
            { transform: `translate3d(${-largeur}px, 0, 0)`, opacity: 0 },
            { opacity: 1, offset: 0.15 },
            { transform: 'translate3d(0, 0, 0)', opacity: 1, offset: 0.75 },
            { transform: 'translate3d(0, 0, 0)', opacity: 0 },
        ],
        { duration: souligne.duree * 1.2, easing: courbes.sortie },
    );
    return {
        effet: {
            jouer: (delai) => {
                lancer(etirement, delai + souligne.delai);
                lancer(course, delai + souligne.delai);
            },
            annuler: () => {
                etirement.cancel();
                course.cancel();
            },
        },
        retirer,
    };
}
