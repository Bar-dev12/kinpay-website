/**
 * Séparateur tracé comme une courbe de cours : une petite courbe montante se
 * dessine au-dessus du trait pendant qu'il s'étire, puis s'efface et laisse
 * le trait tel qu'il était.
 */
import { MOTION } from '@/config/motion';
import { type Contexte, type Effet, lancer, tenir } from './effet';

const SVG = 'http://www.w3.org/2000/svg';
/** Courbe montante, sur une boîte de 40 × 14. */
const COURBE = '0,13 6,10 11,11.5 17,6.5 23,8 30,3 35,4.5 40,1';

export function preparerSeparateur(trait: HTMLElement, ctx: Contexte): Effet | null {
    if (ctx.reduit) return null;
    const { separateurs, courbes } = MOTION;

    // Le trait s'étire depuis le côté du titre qu'il encadre.
    const versSuivant = !!trait.nextElementSibling && !trait.nextElementSibling.matches('[class~="h-[2px]"]');
    const court = trait.offsetWidth <= 64;
    const origine = court ? (versSuivant ? 'right' : 'left') : 'left';

    const styleAvant = trait.getAttribute('style');
    trait.style.transformOrigin = `${origine} center`;
    const etirement = tenir(trait, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
        duration: separateurs.duree,
        easing: courbes.sortie,
    });

    let dessin: SVGSVGElement | null = null;
    let traces: Animation[] = [];
    if (court) {
        if (getComputedStyle(trait).position === 'static') trait.style.position = 'relative';
        dessin = document.createElementNS(SVG, 'svg');
        dessin.setAttribute('aria-hidden', 'true');
        dessin.setAttribute('viewBox', '0 0 40 14');
        dessin.setAttribute('preserveAspectRatio', 'none');
        dessin.setAttribute('data-motion-courbe', '');
        const ligne = document.createElementNS(SVG, 'polyline');
        ligne.setAttribute('points', COURBE);
        ligne.setAttribute('pathLength', '1');
        ligne.style.stroke = getComputedStyle(trait).backgroundColor;
        dessin.appendChild(ligne);
        trait.appendChild(dessin);
        traces = [
            tenir(ligne, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], {
                duration: separateurs.duree,
                easing: courbes.douce,
            }),
            tenir(dessin, [{ opacity: 1 }, { opacity: 0 }], {
                duration: separateurs.effacement,
                easing: 'linear',
            }),
        ];
        // L'effacement garde la courbe invisible une fois terminé.
        traces[1].effect?.updateTiming({ fill: 'both' });
    }

    let fini = false;
    const terminer = () => {
        if (fini) return;
        fini = true;
        etirement.cancel();
        traces.forEach((a) => a.cancel());
        dessin?.remove();
        if (styleAvant === null) trait.removeAttribute('style');
        else trait.setAttribute('style', styleAvant);
    };

    return {
        jouer: (delai) => {
            const fins = [lancer(etirement, delai)];
            if (traces.length) {
                fins.push(lancer(traces[0], delai + 80));
                traces[1].effect?.updateTiming({ delay: delai + separateurs.duree * 0.9 });
                traces[1].currentTime = 0;
                traces[1].play();
                fins.push(traces[1].finished.then(() => {}, () => {}));
            }
            Promise.all(fins).then(terminer);
        },
        annuler: terminer,
    };
}
