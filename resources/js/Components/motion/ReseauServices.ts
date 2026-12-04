/**
 * Nos services, sur l'accueil : les cartes forment un petit réseau de paiement.
 *
 * - Des arcs bleus relient les cartes d'une même rangée, au-dessus de la
 *   première rangée et sous la dernière, dans les marges de la section ; une
 *   particule lumineuse les parcourt.
 * - Le pictogramme de chaque carte bat doucement, entouré d'un halo bleu vif.
 * - Un anneau en dégradé tourne autour de la carte survolée ; sur mobile,
 *   autour de la carte la plus proche du centre de l'écran.
 *
 * Tout est décoratif et posé en position absolue. Les boucles n'animent que
 * transform et opacity, et s'arrêtent hors de l'écran.
 */
import { MOTION } from '@/config/motion';
import { type Nettoyage, suivreDefilement, suivreVisibilite, survolPossible } from '@/lib/mouvement';
import { creerAnneau, decor, echantillonner, retenirStyle, svg, tourner, trajet } from './decor';
import { type Contexte, type Effet, lancer, tenir } from './effet';

type Rangee = { cartes: DOMRect[]; cote: 'haut' | 'bas' };

/**
 * Regroupe les cartes par rangée, d'après leur position dans la grille.
 * Les positions sont lues sans les transformations (les cartes peuvent être
 * tenues dans leur état de départ, plus bas).
 */
function rangees(cartes: HTMLElement[]): Rangee[] {
    const liste: DOMRect[][] = [];
    for (const carte of cartes) {
        const rel = new DOMRect(carte.offsetLeft, carte.offsetTop, carte.offsetWidth, carte.offsetHeight);
        const rangee = liste.find((l) => Math.abs(l[0].top - rel.top) < 4);
        if (rangee) rangee.push(rel);
        else liste.push([rel]);
    }
    return liste.map((cartesRangee, i) => ({
        cartes: cartesRangee.sort((a, b) => a.left - b.left),
        cote: liste.length > 1 && i === 0 ? 'haut' : 'bas',
    }));
}

/** Arcs qui relient les cartes d'une rangée, du côté choisi. */
function cheminRangee({ cartes, cote }: Rangee, creux: number): string {
    const ancre = (r: DOMRect): [number, number] => [r.left + r.width / 2, cote === 'haut' ? r.top - 2 : r.bottom + 2];
    const sens = cote === 'haut' ? -1 : 1;
    let d = '';
    cartes.forEach((carte, i) => {
        const [x, y] = ancre(carte);
        if (i === 0) {
            d += `M${x.toFixed(1)} ${y.toFixed(1)}`;
            return;
        }
        const [px, py] = ancre(cartes[i - 1]);
        d += ` Q${((px + x) / 2).toFixed(1)} ${(py + sens * creux * 2).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
    });
    return d;
}

export function animerServices(grille: HTMLElement, ctx: Contexte): { effet: Effet; nettoyage: Nettoyage } {
    const { services, courbes, bleus } = MOTION;
    const cartes = [...grille.children] as HTMLElement[];
    const restaurations: (() => void)[] = [retenirStyle(grille, true)];
    const animations: Animation[] = [];
    const nettoyages: Nettoyage[] = [];
    const calques: Element[] = [];

    // Place disponible au-dessus et au-dessous de la grille, pour la profondeur des arcs.
    const g = grille.getBoundingClientRect();
    const precedent = grille.previousElementSibling?.getBoundingClientRect();
    const section = grille.closest('section')?.getBoundingClientRect();
    const espaceHaut = precedent ? g.top - precedent.bottom : 16;
    const espaceBas = section ? section.bottom - g.bottom : 16;
    const creuxMax = ctx.mobile ? services.creux.mobile : services.creux.ordinateur;

    // 1. Réseau : un chemin par rangée, avec ses nœuds et sa particule.
    const dessin = svg('svg', { 'data-motion-reseau': '', 'data-motion-decor': '', 'aria-hidden': 'true' });
    const defs = svg('defs');
    const degrade = svg('linearGradient', { id: 'motion-reseau-trait', x1: 0, x2: 1, y1: 0, y2: 0 });
    [
        [0, bleus.marque],
        [0.5, bleus.cyan],
        [1, bleus.electrique],
    ].forEach(([offset, couleur]) => degrade.appendChild(svg('stop', { offset, 'stop-color': couleur })));
    defs.appendChild(degrade);
    dessin.appendChild(defs);
    const traces: Animation[] = [];
    const particules: { el: HTMLElement; images: Keyframe[] }[] = [];

    for (const rangee of rangees(cartes)) {
        if (rangee.cartes.length < 2) continue;
        const place = (rangee.cote === 'haut' ? espaceHaut : espaceBas) - 6;
        const creux = Math.max(6, Math.min(creuxMax, place));
        const chemin = svg('path', { d: cheminRangee(rangee, creux), pathLength: 1 });
        dessin.appendChild(chemin);
        rangee.cartes.forEach((r) => {
            const y = rangee.cote === 'haut' ? r.top - 2 : r.bottom + 2;
            dessin.appendChild(svg('circle', { cx: (r.left + r.width / 2).toFixed(1), cy: y.toFixed(1), r: 3 }));
        });
        if (!ctx.reduit) {
            traces.push(
                tenir(chemin, [{ strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDasharray: '1 1', strokeDashoffset: 0 }], {
                    duration: services.trace,
                    easing: courbes.douce,
                }),
            );
        }
        particules.push({ el: decor('data-motion-particule'), images: [] });
        const derniere = particules[particules.length - 1];
        grille.appendChild(derniere.el);
        calques.push(derniere.el);
        // Le chemin doit être dans le document pour être mesuré.
        grille.appendChild(dessin);
        derniere.images = trajet(echantillonner(chemin, 48)).map((image) => ({ ...image, opacity: 1 }));
    }
    if (!dessin.isConnected) grille.appendChild(dessin);
    calques.push(dessin);
    // Les nœuds et les arcs apparaissent avec le tracé.
    if (!ctx.reduit) traces.unshift(tenir(dessin, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'linear' }));

    // 2. Pictogrammes : battement et halo.
    cartes.forEach((carte, i) => {
        restaurations.push(retenirStyle(carte, true));
        carte.style.isolation = 'isolate';
        const picto = carte.firstElementChild as HTMLElement | null;
        if (!picto) return;
        restaurations.push(retenirStyle(picto, true));
        const halo = decor('data-motion-halo');
        picto.appendChild(halo);
        calques.push(halo);
        if (ctx.reduit) return;
        const decalage = (i * services.battement) / cartes.length;
        animations.push(
            halo.animate(
                [
                    { transform: 'scale(0.7)', opacity: 0 },
                    { transform: 'scale(1.1)', opacity: 0.9, offset: 0.25 },
                    { transform: 'scale(1.75)', opacity: 0 },
                ],
                { duration: services.battement, delay: decalage, iterations: Infinity, easing: 'ease-out' },
            ),
            picto.animate(
                [{ transform: 'scale(1)' }, { transform: 'scale(1.08)', offset: 0.25 }, { transform: 'scale(1)', offset: 0.6 }, { transform: 'scale(1)' }],
                { duration: services.battement, delay: decalage, iterations: Infinity, easing: courbes.douce },
            ),
        );
    });

    // 3. Anneau tournant : survol sur ordinateur, carte la plus centrée sur mobile.
    const anneaux = new Map<HTMLElement, Animation>();
    if (!ctx.reduit) {
        cartes.forEach((carte) => {
            const { anneau, carre } = creerAnneau(carte);
            carte.appendChild(anneau);
            calques.push(anneau);
            anneaux.set(carte, tourner(carre, services.anneau));
        });
    }
    let active: HTMLElement | null = null;
    let visible = false;
    let lance = false;
    const boucles: Animation[] = [];
    /** Lit ou suspend les boucles selon la visibilité de la grille et de l'onglet. */
    const appliquer = () => {
        const lire = visible && document.visibilityState === 'visible';
        const enCours = [...animations, ...(lance ? boucles : []), ...(active && anneaux.get(active) ? [anneaux.get(active)!] : [])];
        for (const a of enCours) {
            if (lire && a.playState === 'paused') a.play();
            if (!lire && a.playState === 'running') a.pause();
        }
    };
    const activer = (carte: HTMLElement | null) => {
        if (carte === active) return;
        const precedente = active;
        precedente?.removeAttribute('data-motion-anneau-actif');
        // L'anneau quitté s'arrête une fois effacé.
        if (precedente) window.setTimeout(() => active !== precedente && anneaux.get(precedente)?.pause(), 450);
        active = carte;
        carte?.setAttribute('data-motion-anneau-actif', '');
        appliquer();
    };
    if (!ctx.reduit) {
        if (survolPossible() && !ctx.mobile) {
            const entrer = (e: PointerEvent) => e.pointerType === 'mouse' && activer(e.currentTarget as HTMLElement);
            const sortir = () => activer(null);
            cartes.forEach((c) => {
                c.addEventListener('pointerenter', entrer);
                c.addEventListener('pointerleave', sortir);
            });
            nettoyages.push(() =>
                cartes.forEach((c) => {
                    c.removeEventListener('pointerenter', entrer);
                    c.removeEventListener('pointerleave', sortir);
                }),
            );
        } else {
            nettoyages.push(
                suivreDefilement(() => {
                    const r = grille.getBoundingClientRect();
                    if (r.bottom < 0 || r.top > window.innerHeight) return activer(null);
                    const cx = window.innerWidth / 2;
                    const cy = window.innerHeight / 2;
                    let meilleure: HTMLElement | null = null;
                    let distance = Infinity;
                    for (const carte of cartes) {
                        const c = carte.getBoundingClientRect();
                        // Le centre vertical compte plus : la rangée la plus centrée l'emporte.
                        const d = Math.abs(c.top + c.height / 2 - cy) * 2 + Math.abs(c.left + c.width / 2 - cx);
                        if (d < distance) {
                            distance = d;
                            meilleure = carte;
                        }
                    }
                    activer(meilleure);
                }),
            );
        }
    }

    // Particules : créées en pause, lancées après le tracé du réseau.
    if (!ctx.reduit) {
        particules.forEach(({ el, images }, i) => {
            const a = el.animate(images, {
                duration: services.particule,
                delay: i * (services.particule / 2),
                iterations: Infinity,
                direction: 'alternate',
                easing: courbes.douce,
            });
            a.pause();
            boucles.push(a);
        });
    } else {
        particules.forEach(({ el }) => el.remove());
    }
    animations.forEach((a) => a.pause());

    nettoyages.push(
        suivreVisibilite([grille], (_, v) => {
            visible = v;
            appliquer();
        }, '0px'),
    );
    document.addEventListener('visibilitychange', appliquer);
    nettoyages.push(() => document.removeEventListener('visibilitychange', appliquer));

    let minuterie = 0;
    return {
        effet: {
            jouer: (delai) => {
                traces.forEach((t, i) => lancer(t, delai + 300 + i * 200));
                minuterie = window.setTimeout(() => {
                    lance = true;
                    appliquer();
                }, delai + 300 + services.trace);
            },
            annuler: () => traces.forEach((t) => t.cancel()),
        },
        nettoyage: () => {
            window.clearTimeout(minuterie);
            nettoyages.forEach((n) => n());
            [...animations, ...boucles, ...traces, ...anneaux.values()].forEach((a) => a.cancel());
            calques.forEach((c) => c.remove());
            cartes.forEach((c) => c.removeAttribute('data-motion-anneau-actif'));
            restaurations.reverse().forEach((r) => r());
        },
    };
}
