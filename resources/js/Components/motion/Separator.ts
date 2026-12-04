/**
 * Séparateur tracé comme une courbe de cours : une petite courbe montante se
 * dessine au-dessus du trait pendant qu'il s'étire, une pointe lumineuse la
 * parcourt, puis tout s'efface et laisse le trait tel qu'il était.
 */
import { MOTION } from '@/config/motion';
import { decor, trajet } from './decor';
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
    let pointe: HTMLElement | null = null;
    let pointes: Animation[] = [];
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
        const couleur = getComputedStyle(trait).backgroundColor;
        const clair = couleur.replace(/\s/g, '').startsWith('rgb(255,255,255');
        ligne.style.stroke = clair ? couleur : MOTION.bleus.electrique;
        dessin.appendChild(ligne);
        trait.appendChild(dessin);

        // Pointe lumineuse : elle suit la courbe, en pixels du trait.
        pointe = decor('data-motion-pointe', clair ? 'clair' : '');
        trait.appendChild(pointe);
        const echelleX = trait.offsetWidth / 40;
        const points = COURBE.split(' ').map((p) => {
            const [x, y] = p.split(',').map(Number);
            return [x * echelleX, y - 14 + trait.offsetHeight] as [number, number];
        });
        const course = tenir(pointe, trajet(points), { duration: separateurs.duree, easing: courbes.douce });
        const eclat = tenir(pointe, [{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], {
            duration: separateurs.duree,
            easing: 'linear',
        });
        pointes = [course, eclat];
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
        pointes.forEach((a) => a.cancel());
        dessin?.remove();
        pointe?.remove();
        if (styleAvant === null) trait.removeAttribute('style');
        else trait.setAttribute('style', styleAvant);
    };

    return {
        jouer: (delai) => {
            const fins = [lancer(etirement, delai)];
            if (traces.length) {
                fins.push(lancer(traces[0], delai + 80));
                pointes.forEach((a) => fins.push(lancer(a, delai + 80)));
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
