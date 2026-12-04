/**
 * Titre révélé ligne par ligne : chaque mot monte derrière un masque, les
 * lignes se suivent en cascade, et un léger flou se résorbe sur l'ensemble.
 *
 * Les mots sont enveloppés le temps de l'animation seulement : à la fin,
 * les nœuds de texte d'origine sont remis à leur place.
 */
import { MOTION } from '@/config/motion';
import { type Contexte, type Effet, lancer, tenir } from './effet';
import { preparerApparition } from './Reveal';

type Remplacement = { original: Text; noeuds: Node[] };

function envelopper(titre: HTMLElement): { remplacements: Remplacement[]; mots: HTMLElement[] } {
    const textes: Text[] = [];
    const parcours = document.createTreeWalker(titre, NodeFilter.SHOW_TEXT);
    for (let n = parcours.nextNode(); n; n = parcours.nextNode()) {
        if (/\S/.test((n as Text).data)) textes.push(n as Text);
    }

    const remplacements: Remplacement[] = [];
    const mots: HTMLElement[] = [];
    for (const texte of textes) {
        const noeuds: Node[] = [];
        for (const morceau of texte.data.split(/(\s+)/)) {
            if (!morceau) continue;
            if (/^\s+$/.test(morceau)) {
                noeuds.push(document.createTextNode(morceau));
                continue;
            }
            const masque = document.createElement('span');
            masque.setAttribute('data-motion-mot', '');
            const mot = document.createElement('span');
            mot.textContent = morceau;
            masque.appendChild(mot);
            noeuds.push(masque);
            mots.push(mot);
        }
        texte.replaceWith(...noeuds);
        remplacements.push({ original: texte, noeuds });
    }
    return { remplacements, mots };
}

function restaurer(remplacements: Remplacement[]) {
    for (const { original, noeuds } of remplacements) {
        const premier = noeuds[0];
        if (!premier?.parentNode) continue;
        premier.parentNode.insertBefore(original, premier);
        noeuds.forEach((n) => n.parentNode?.removeChild(n));
    }
    remplacements.length = 0;
}

/** Numéro de ligne de chaque mot, d'après sa position à l'écran. */
function lignes(mots: HTMLElement[]): number[] {
    let haut = Number.NEGATIVE_INFINITY;
    let ligne = -1;
    return mots.map((mot) => {
        const y = (mot.parentElement ?? mot).getBoundingClientRect().top;
        if (Math.abs(y - haut) > 2) {
            ligne++;
            haut = y;
        }
        return ligne;
    });
}

export function preparerTitre(titre: HTMLElement, ctx: Contexte): Effet {
    if (ctx.reduit) return preparerApparition(titre, ctx);

    const { titres, courbes } = MOTION;
    const { remplacements, mots } = envelopper(titre);
    const animations: Animation[] = [];
    let flou: Animation | null = null;
    let numeros: number[] = [];
    try {
        numeros = lignes(mots);
        for (const mot of mots) {
            animations.push(
                tenir(
                    mot,
                    [{ transform: `translate3d(0, ${titres.depart}%, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
                    { duration: titres.duree, easing: courbes.sortie },
                ),
            );
        }
        if (!ctx.mobile) {
            flou = tenir(
                titre,
                [
                    { filter: `blur(${titres.flou}px)`, opacity: 0.35 },
                    { filter: 'blur(0px)', opacity: 1 },
                ],
                { duration: titres.duree * 0.85, easing: courbes.sortie },
            );
        }
    } catch (erreur) {
        // Le titre est remis tel quel avant de signaler l'échec.
        animations.forEach((a) => a.cancel());
        restaurer(remplacements);
        throw erreur;
    }
    titre.setAttribute('data-motion-etat', 'attente');

    let fini = false;
    const terminer = () => {
        if (fini) return;
        fini = true;
        animations.forEach((a) => a.cancel());
        flou?.cancel();
        restaurer(remplacements);
        titre.removeAttribute('data-motion-etat');
    };

    return {
        jouer: (delai) => {
            titre.setAttribute('data-motion-etat', 'joue');
            const fins = animations.map((a, i) => lancer(a, delai + numeros[i] * titres.cascade));
            if (flou) fins.push(lancer(flou, delai));
            Promise.all(fins).then(terminer);
        },
        annuler: terminer,
    };
}
