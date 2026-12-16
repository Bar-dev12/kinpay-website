import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { usePage } from '@inertiajs/react';
import { ArrowDownLeft, ArrowUpRight, Banknote, Check, Eye, Pause, Play, QrCode } from 'lucide-react';
import { COMPANY } from '@/config/company';
import {
    HERO_ANIMATION,
    LOGOS_ANIMATION,
    SCENE_POS,
    formaterMontant,
    sourcesLogoAnimation,
    tailleTuile,
    type CleChapitre,
    type Disposition,
    type Forme,
    type Posture,
} from '@/config/hero-animation';
import { useLogo } from '@/lib/vitrine';
import { ScenePos, creerRefsPos, miseEnPage, rendrePos, useTextesPos } from './ScenePos';

/**
 * Animation du hero de l'accueil.
 *
 * La photo d'origine a été séparée en calques (téléphone, portefeuille, ombre).
 * Une seule horloge (requestAnimationFrame) pilote toute la scène : à chaque image,
 * la position de chaque élément est calculée à partir du temps de la boucle,
 * ce qui garde tout synchronisé et permet une reprise exacte après une pause.
 * Seules les propriétés transform et opacity sont modifiées.
 *
 * Scène téléphone (voir config/hero-animation.ts) : introduction, quatre chapitres
 * dont les logos tournent en orbite autour du téléphone, puis la grille finale.
 * Ordre des calques, du fond vers l'avant : ombre → portefeuille → logos de l'orbite,
 * plan arrière (plus petits, flous) → téléphone (écran redessiné, reflet) → logos de
 * l'orbite, plan avant → grille, textes. Chaque logo de l'orbite existe dans les deux
 * plans et passe de l'un à l'autre en fondu, comme les pastilles de la v0.23.
 *
 * La même horloge enchaîne ensuite la scène POS (ScenePos.tsx) : après les
 * 20 s du téléphone, celui-ci, le portefeuille et la grille sortent en glissant et
 * en fondu pendant que le terminal entre ; à la fin, le téléphone revient dans
 * l'état du début de la boucle, sans saut.
 */

const CFG = HERO_ANIMATION;
/** Durée de la scène téléphone : ses instants vont de 0 à L. */
const L = CFG.dureeTelephone;
/** Boucle complète : téléphone, transition, POS, transition. */
const BOUCLE = CFG.dureeBoucle;
const POS = SCENE_POS;
const SCENE = 1000; // côté de la scène, en unités de scène
const COMPO = { x: 170, y: 40, echelle: 0.62 }; // placement de la photo dans la scène
const IMAGES = {
    telephone: { src: '/images/hero/scene/telephone.webp', x: 0, y: 0, l: 810, h: 1236 },
    portefeuille: { src: '/images/hero/scene/portefeuille.webp', x: 536, y: 244, l: 700, h: 958 },
    ombre: { src: '/images/hero/scene/ombre.webp', x: 70, y: 1098, l: 1100, h: 275 },
};
const CENTRE_TELEPHONE = { x: 400, y: 615 };
const CENTRE_PORTEFEUILLE = { x: 886, y: 723 };

/** Silhouette extérieure du téléphone (pixels de la photo). */
const CONTOUR_TELEPHONE = [
    [280, 32], [300, 16], [320, 6], [340, 2], [380, 3], [420, 6], [500, 13], [600, 21], [700, 29],
    [740, 37], [760, 49], [775, 60], [793, 80], [801, 100], [804, 120], [803, 140], [799, 160],
    [791, 200], [782, 240], [773, 280], [764, 320], [745, 400], [722, 500], [698, 600], [675, 700],
    [652, 800], [628, 900], [605, 1000], [588, 1060], [578, 1100], [560, 1160], [549, 1180],
    [533, 1200], [503, 1220], [480, 1226], [460, 1227], [400, 1217], [300, 1195], [200, 1172],
    [100, 1150], [60, 1131], [40, 1116], [20, 1089], [14, 1050], [23, 1000], [33, 960], [49, 900],
    [75, 800], [100, 700], [126, 600], [152, 500], [176, 400], [201, 300], [226, 200], [250, 100],
    [256, 80], [263, 60], [274, 40], [293, 20],
];
/** Vitre : la silhouette resserrée de quelques pixels (le cadre métallique est exclu). */
const VITRE = `polygon(${CONTOUR_TELEPHONE.map(([x, y]) => {
    const dx = CENTRE_TELEPHONE.x - x;
    const dy = CENTRE_TELEPHONE.y - y;
    const d = Math.hypot(dx, dy) || 1;
    return `${(x + (dx / d) * 14).toFixed(1)}px ${(y + (dy / d) * 14).toFixed(1)}px`;
}).join(', ')})`;

/**
 * Zone de contenu de l'écran, entre l'en-tête bleu et la barre de navigation
 * de la photo (coins relevés sur les pixels). Elle est entièrement redessinée.
 */
const ECRAN = {
    largeur: 390,
    hauteur: 660,
    coins: [
        [245.8, 209],
        [725.1, 261.8],
        [534, 1083.8],
        [45.3, 992.4],
    ],
};

/** Transformation projective du rectangle de l'écran vers ses quatre coins dans la photo. */
const PROJECTION = (() => {
    const [p0, p1, p2, p3] = ECRAN.coins;
    const sx = p0[0] - p1[0] + p2[0] - p3[0];
    const sy = p0[1] - p1[1] + p2[1] - p3[1];
    const dx1 = p1[0] - p2[0];
    const dx2 = p3[0] - p2[0];
    const dy1 = p1[1] - p2[1];
    const dy2 = p3[1] - p2[1];
    const den = dx1 * dy2 - dx2 * dy1;
    const g = (sx * dy2 - dx2 * sy) / den;
    const h = (dx1 * sy - sx * dy1) / den;
    const a = p1[0] - p0[0] + g * p1[0];
    const b = p3[0] - p0[0] + h * p3[0];
    const d = p1[1] - p0[1] + g * p1[1];
    const e = p3[1] - p0[1] + h * p3[1];
    const W = ECRAN.largeur;
    const H = ECRAN.hauteur;
    return {
        matrice: `matrix3d(${[a / W, d / W, 0, g / W, b / H, e / H, 0, h / H, 0, 0, 1, 0, p0[0], p0[1], 0, 1].join(',')})`,
        projeter(u: number, v: number) {
            const U = u / W;
            const V = v / H;
            const w = g * U + h * V + 1;
            return { x: (a * U + b * V + p0[0]) / w, y: (d * U + e * V + p0[1]) / w };
        },
    };
})();

// ---------- outils de calcul ----------

const borne = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lisse = (u: number) => {
    const x = borne(u);
    return x * x * (3 - 2 * x);
};
const entreeSortie = (u: number) => {
    const x = borne(u);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const fenetre = (t: number, debut: number, duree: number) => lisse((t - debut) / duree);
const onde = (t: number, periode: number, phase = 0) => Math.sin((2 * Math.PI * t) / periode + phase);
const n2 = (v: number) => Math.round(v * 100) / 100;

/** Place du téléphone à l'instant t : repos, puis place des chapitres, puis finale. */
function posture(t: number, d: Disposition): Posture {
    const P = CFG.posture;
    const u = entreeSortie((t - P.depart) / P.entree);
    const v = entreeSortie((t - CFG.finale.debut) / CFG.finale.posture);
    const a = P.repos;
    const b = P.chapitres[d === 'compact' ? 'compact' : 'large'];
    const c = P.finale[d];
    const m = (k: keyof Posture) => a[k] + (b[k] - a[k]) * u + (c[k] - b[k]) * v;
    return { echelle: m('echelle'), x: m('x'), y: m('y') };
}

// ---------- disposition des tuiles et des textes ----------

/** Tuile placée dans le cadre : coin haut gauche et dimensions, en pixels du cadre. */
type Place = { nom: string; forme: Forme; x: number; y: number; l: number; h: number };
/** Élément du hero (texte, icône, bouton) qui avance dans le cadre, en pixels du cadre. */
type Obstacle = { x: number; y: number; droite: number; bas: number };
/** Tuile de l'orbite : dimensions en pixels de la photo (elle est dessinée dans son repère). */
type TuileOrbite = { nom: string; forme: Forme; l: number; h: number };
type ChapitrePlace = { cle: CleChapitre; debut: number; fin: number; tuiles: TuileOrbite[] };
/** Orbite retenue pour la disposition : centre et demi-axes en pixels de la photo, inclinaison en radians. */
type OrbitePlan = {
    cx: number;
    cy: number;
    rx: number;
    ry: number;
    inclinaison: number;
    /** Réduction appliquée aux demi-axes de la v0.23 (1 : aucune) et décalage du centre (pixels de la photo). */
    reduction: number;
    decalage: { x: number; y: number };
    /** Pixels du cadre par pixel de la photo, pendant les chapitres. */
    f: number;
    /** Centre de l'orbite dans le cadre (px), pendant les chapitres. */
    centreCadre: { x: number; y: number };
    flou: number;
    opaciteArriere: number;
};
type Plan = {
    disposition: Disposition;
    chapitres: ChapitrePlace[];
    orbite: OrbitePlan;
    grille: (Place & { rangee: number; rang: number })[];
    /** Largeur affichée de chaque logo dans sa tuile de chapitre (px), pour choisir le fichier. */
    tailles: Record<string, number>;
    marge: number;
    gauche: number;
    titre: number;
    phrase: number;
    tuileLogo: number;
    /** Largeur utile des textes (px). */
    largeurTextes: number;
    /** Haut de la phrase et de la légende, sous le carré de la scène (disposition haute), ou null : en bas du carré. */
    hautPhrase: number | null;
    legende: boolean;
};

/** Marge intérieure du logo dans sa tuile (px). */
const marge = (forme: Forme, l: number, h: number) => (forme === 'rond' ? l * 0.12 : forme === 'rect' ? h * 0.16 : l * 0.1);

/** Point de la photo (pixels) vers le cadre (px), pendant les chapitres : composition, posture, échelle. */
function versCadre(x: number, y: number, d: Disposition, k: number) {
    const C = CFG.posture.centre;
    const q = CFG.posture.chapitres[d === 'compact' ? 'compact' : 'large'];
    const sx = COMPO.x + COMPO.echelle * x;
    const sy = COMPO.y + COMPO.echelle * y;
    return { x: (C.x + (sx - C.x) * q.echelle + q.x) * k, y: (C.y + (sy - C.y) * q.echelle + q.y) * k, f: COMPO.echelle * q.echelle * k };
}

/** Position sur l'orbite (pixels de la photo) et profondeur (1 devant, −1 derrière) à l'angle `theta`. */
function surOrbite(o: { cx: number; cy: number; rx: number; ry: number; inclinaison: number }, theta: number) {
    const ex = o.rx * Math.cos(theta);
    const ey = o.ry * Math.sin(theta);
    return {
        x: o.cx + ex * Math.cos(o.inclinaison) - ey * Math.sin(o.inclinaison),
        y: o.cy + ex * Math.sin(o.inclinaison) + ey * Math.cos(o.inclinaison),
        profondeur: Math.sin(theta),
    };
}

/**
 * Orbite de la v0.23, réduite et décalée seulement si nécessaire : sur tout le tour, à
 * leur taille selon la profondeur et avec la parallaxe au survol, les tuiles restent dans
 * la partie visible du cadre, à l'écart des textes de l'animation et des éléments du hero
 * (`interdits`, en px du cadre), et deux tuiles voisines devant le téléphone ne se
 * recouvrent pas. On garde la plus faible réduction, puis le plus petit décalage.
 */
function ajusterOrbite(d: Disposition, largeur: number, hauteur: number, visible: number, interdits: Obstacle[], chapitres: ChapitrePlace[]): OrbitePlan {
    const O = CFG.orbite;
    const M = CFG.mise;
    const k = largeur / SCENE;
    const compact = d === 'compact';
    const rx0 = compact ? O.compact.rayonX : O.rayonX;
    const ry0 = compact ? O.compact.rayonY : O.rayonY;
    const inclinaison = (O.inclinaison * Math.PI) / 180;
    const f = versCadre(0, 0, d, k).f;
    const parallaxe = { x: CFG.mouvement.parallaxe * O.parallaxe.x * f, y: CFG.mouvement.parallaxe * O.parallaxe.y * f };
    const droite = Math.min(largeur, visible) - M.bord;
    const bas = hauteur - M.bord;
    const E = M.ecartVoisins;
    // tailles distinctes des tuiles (pixels de la photo)
    const tailles = [...new Map(chapitres.flatMap((ch) => ch.tuiles).map((t) => [`${t.l}x${t.h}`, t])).values()];
    const pas = (2 * Math.PI) / 90;
    const valide = (cx: number, cy: number, rx: number, ry: number) => {
        for (let a = 0; a < 2 * Math.PI; a += pas) {
            const pt = surOrbite({ cx, cy, rx, ry, inclinaison }, a);
            const e = O.profondeur.echelle.min + O.profondeur.echelle.ecart * ((pt.profondeur + 1) / 2);
            const c = versCadre(pt.x, pt.y, d, k);
            for (const t of tailles) {
                const dl = (t.l / 2) * e * f + parallaxe.x;
                const dh = (t.h / 2) * e * f + parallaxe.y;
                const g = c.x - dl;
                const dr = c.x + dl;
                const h = c.y - dh;
                const b = c.y + dh;
                if (g < M.bord || dr > droite || h < M.bord || b > bas) return false;
                for (const o of interdits) if (g < o.droite + E && dr > o.x - E && h < o.bas + E && b > o.y - E) return false;
            }
        }
        return true;
    };
    // Deux tuiles voisines devant le téléphone (dessinées surtout dans le plan avant) ne se
    // recouvrent jamais : relevé degré par degré sur tout le tour, chapitre par chapitre.
    const fin = (2 * Math.PI) / 360;
    const G = O.ecartTuiles;
    const voisinesLibres = (cx: number, cy: number, rx: number, ry: number) => {
        for (const ch of chapitres) {
            const n = ch.tuiles.length;
            for (let rotation = 0; rotation < 2 * Math.PI; rotation += fin) {
                const avant = ch.tuiles.flatMap((t, i) => {
                    const pt = surOrbite({ cx, cy, rx, ry, inclinaison }, rotation + (2 * Math.PI * i) / n);
                    if (pt.profondeur < 0) return [];
                    const e = O.profondeur.echelle.min + O.profondeur.echelle.ecart * ((pt.profondeur + 1) / 2);
                    const c = versCadre(pt.x, pt.y, d, k);
                    return [{ x: c.x, y: c.y, dl: (t.l / 2) * e * f, dh: (t.h / 2) * e * f }];
                });
                for (let i = 0; i < avant.length; i++) {
                    for (let j = i + 1; j < avant.length; j++) {
                        const a = avant[i];
                        const b = avant[j];
                        if (Math.abs(a.x - b.x) < a.dl + b.dl + G && Math.abs(a.y - b.y) < a.dh + b.dh + G) return false;
                    }
                }
            }
        }
        return true;
    };
    const decalages = [0];
    for (let v = 10; v <= O.decalageMax; v += 10) decalages.push(-v, v);
    let choix = { reduction: O.reductionMin, x: 0, y: 0 };
    recherche: for (let reduction = 1; reduction >= O.reductionMin - 1e-9; reduction -= 0.02) {
        for (const dy of decalages) {
            for (const dx of decalages) {
                const cx = O.centre.x + dx;
                const cy = O.centre.y + dy;
                if (valide(cx, cy, rx0 * reduction, ry0 * reduction) && voisinesLibres(cx, cy, rx0 * reduction, ry0 * reduction)) {
                    choix = { reduction: Math.round(reduction * 100) / 100, x: dx, y: dy };
                    break recherche;
                }
            }
        }
    }
    const cx = O.centre.x + choix.x;
    const cy = O.centre.y + choix.y;
    const c = versCadre(cx, cy, d, k);
    return {
        cx,
        cy,
        rx: rx0 * choix.reduction,
        ry: ry0 * choix.reduction,
        inclinaison,
        reduction: choix.reduction,
        decalage: { x: choix.x, y: choix.y },
        f,
        centreCadre: { x: n2(c.x), y: n2(c.y) },
        flou: compact ? O.flou.compact : O.flou.large,
        opaciteArriere: compact ? O.profondeur.opacite.compact : O.profondeur.opacite.large,
    };
}

/**
 * Calcule l'orbite, la grille finale et la place des textes pour un cadre de
 * `largeur` × `hauteur` px, dont `visible` px sont à l'écran (le cadre compact déborde
 * du bord droit). Une rangée de la grille qui toucherait un élément voisin du hero
 * (`obstacles`) est décalée vers la droite ; l'orbite évite aussi les blocs entiers des
 * titres et paragraphes du hero (`blocs`), et les lignes des titres et des phrases (`textes`).
 */
function planifier(largeur: number, hauteur: number, visible: number, obstacles: Obstacle[], blocs: Obstacle[], textes: Obstacle[]): Plan {
    const d: Disposition = largeur < 320 ? 'compact' : hauteur >= largeur * 1.2 ? 'haut' : 'large';
    const k = largeur / SCENE;
    const M = CFG.mise;
    const E = M.ecartVoisins;
    const taille = d === 'compact' ? 'compact' : largeur < 400 ? 'moyen' : 'grand';
    const droite = Math.min(largeur, visible) - M.bord;
    /** Bord gauche d'un rectangle, décalé à droite des voisins qu'il toucherait. */
    const ecarter = (x: number, y: number, l: number, h: number) => {
        for (let n = 0; n < obstacles.length; n++) {
            const o = obstacles.find((o) => x < o.droite + E && x + l > o.x - E && y < o.bas + E && y + h > o.y - E);
            if (!o) break;
            x = o.droite + E;
        }
        return Math.max(M.bord, Math.min(x, droite - l));
    };

    // Chapitres : logos de l'orbite, aux tailles de la v0.23 (pixels de la photo).
    const O = CFG.orbite;
    const tuileOrbite = d === 'compact' ? O.compact.tuile : O.tuile;
    // Taille d'une tuile de l'orbite (pixels de la photo), jamais sous `tuileMin` px de côté à l'échelle 1.
    const fOrbite = versCadre(0, 0, d, k).f;
    const tuileDe = (forme: Forme) => {
        let l = forme === 'rect' ? tuileOrbite.rect : tuileOrbite.carre;
        while (Math.min(tailleTuile(forme, l).l, tailleTuile(forme, l).h) * fOrbite < O.tuileMin) l += 1;
        return tailleTuile(forme, l);
    };
    const chapitres: ChapitrePlace[] = CFG.chapitres.map((ch, i) => ({
        cle: ch.cle,
        debut: ch.debut,
        fin: CFG.chapitres[i + 1]?.debut ?? CFG.finale.debut,
        tuiles: ch.logos[d === 'compact' ? 'compact' : 'large'].map((nom) => {
            const forme = LOGOS_ANIMATION[nom].forme;
            return { nom, forme, ...tuileDe(forme) };
        }),
    }));
    const orbite = ajusterOrbite(d, largeur, hauteur, visible, [...obstacles, ...blocs, ...textes], chapitres);
    const tailles: Record<string, number> = {};
    const E1 = O.profondeur.echelle.min + O.profondeur.echelle.ecart;
    for (const ch of chapitres) {
        for (const p of ch.tuiles) tailles[p.nom] = Math.max(tailles[p.nom] ?? 0, Math.round((p.l - 2 * marge(p.forme, p.l, p.h)) * orbite.f * E1));
    }

    // Grille finale : rangées centrées sous le téléphone (sur l'espace libre en compact),
    // chaque rangée décalée d'un bloc si elle touche un élément voisin.
    const G = CFG.finale.grille[d];
    const gauche = d === 'compact' ? CFG.finale.grille.compact.gauche : 0;
    const centre = d === 'compact' ? (gauche + droite) / 2 : (SCENE / 2) * k;
    const grille: Plan['grille'] = [];
    G.rangees.forEach((noms, rangee) => {
        const dims = noms.map((nom) => {
            const forme = LOGOS_ANIMATION[nom].forme;
            return tailleTuile(forme, forme === 'rect' ? G.tuile.rect : G.tuile.carre);
        });
        const largeurRangee = (dims.reduce((s, x) => s + x.l, 0) + G.ecart * (noms.length - 1)) * k;
        const hauteurRangee = Math.max(...dims.map((x) => x.h)) * k;
        const haut = (G.y + rangee * (G.tuile.carre + G.ecart)) * k;
        let x = ecarter(Math.max(gauche, centre - largeurRangee / 2), haut, largeurRangee, hauteurRangee);
        noms.forEach((nom, rang) => {
            const forme = LOGOS_ANIMATION[nom].forme;
            const l = dims[rang].l * k;
            const h = dims[rang].h * k;
            grille.push({ nom, forme, x: n2(x), y: n2(haut + (hauteurRangee - h) / 2), l: n2(l), h: n2(h), rangee, rang });
            x += l + G.ecart * k;
        });
    });

    // Textes : en compact, à droite des éléments du hero qui avancent dans le haut du cadre.
    const m = M.marge[taille];
    const voisins = obstacles.filter((o) => o.y < largeur * 0.4).map((o) => o.droite + M.gaucheCompact);
    const g = d === 'compact' ? Math.max(M.gaucheCompact, ...voisins) : m;
    for (const g of grille) tailles[g.nom] = Math.max(tailles[g.nom] ?? 0, Math.round(g.l - 2 * marge(g.forme, g.l, g.h)));
    return {
        disposition: d,
        chapitres,
        orbite,
        grille,
        tailles,
        marge: m,
        gauche: g,
        titre: M.titre[taille],
        phrase: M.phrase[taille],
        tuileLogo: Math.round(M.tuileLogo[d === 'compact' ? 'compact' : 'large'] * k),
        largeurTextes: Math.floor((d === 'compact' ? droite : largeur - m) - g),
        hautPhrase: d === 'haut' ? largeur + 24 : null,
        legende: d !== 'compact',
    };
}

// ---------- éléments graphiques ----------

/**
 * Tuile blanche aux coins arrondis (ronde pour la crypto), avec une ombre douce,
 * portant un logo entier : ni recadré, ni recoloré, posé avec une marge.
 */
function TuileLogo({ place, taille, charger, flou = 0 }: { place: Pick<Place, 'nom' | 'forme' | 'l' | 'h'>; taille: number; charger: boolean; flou?: number }) {
    const { forme, l, h, nom } = place;
    const sources = sourcesLogoAnimation(nom);
    const noir = LOGOS_ANIMATION[nom].fond === 'noir';
    return (
        <div
            data-fond={noir ? 'noir' : 'blanc'}
            className={`h-full w-full shadow-[0_10px_24px_rgba(7,26,77,0.16),0_2px_6px_rgba(7,26,77,0.08)] ${noir ? 'bg-black' : 'bg-white ring-1 ring-[#E6ECF5]'} ${forme === 'rond' ? 'rounded-full' : ''}`}
            style={{
                borderRadius: forme === 'rond' ? undefined : Math.round(Math.min(l, h) * 0.22),
                padding: n2(noir ? l * 0.05 : marge(forme, l, h)),
                filter: flou ? `blur(${flou}px)` : undefined,
            }}
        >
            {charger && (
                <img
                    src={sources.src}
                    srcSet={sources.srcSet}
                    sizes={sources.srcSet ? `${taille}px` : undefined}
                    alt=""
                    decoding="async"
                    draggable={false}
                    className="h-full w-full object-contain"
                />
            )}
        </div>
    );
}

function Action({ icone, libelle }: { icone: ReactNode; libelle: string }) {
    return (
        <div className="flex flex-col items-center gap-1.5">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF3FF] text-[#0646D8]">{icone}</span>
            <span className="text-[12px] font-medium text-[#344054]">{libelle}</span>
        </div>
    );
}

/** Écran redessiné (390 × 660 px d'application), projeté dans le plan de l'écran de la photo. Il est fixe. */
function Ecran() {
    return (
        <div className="flex h-full w-full flex-col bg-[#F6F7FA] px-4 pt-3 font-sans text-[#071A4D]">
            <div className="flex gap-2">
                <span className="flex h-10 flex-1 items-center justify-center rounded-full bg-[#0646D8] text-[14px] font-semibold text-white">
                    Monnaie fiduciaire
                </span>
                <span className="flex h-10 flex-1 items-center justify-center rounded-full border border-[#E1E5EC] bg-white text-[14px] font-medium text-[#344054]">
                    Crypto-monnaie
                </span>
            </div>

            <div className="mt-3 rounded-[22px] bg-white px-5 py-4 shadow-[0_8px_24px_rgba(7,26,77,0.07)] ring-1 ring-[#EEF1F6]">
                <div className="flex items-center justify-between">
                    <span className="text-[13px] font-medium text-[#667085]">{CFG.libelleSolde}</span>
                    <Eye size={16} className="text-[#98A2B3]" />
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                    <div className="origin-left">
                        <span className="whitespace-nowrap text-[29px] font-bold tabular-nums tracking-tight" data-montant="">
                            {formaterMontant(CFG.solde)}
                        </span>
                    </div>
                    <div
                        data-confirmation=""
                        className="flex shrink-0 items-center gap-1 rounded-full bg-[#E7F8F1] py-1 pl-1 pr-2.5 text-[13px] font-semibold text-[#0E9F6E]"
                    >
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#10B981] text-white">
                            <Check size={13} strokeWidth={3} />
                        </span>
                        {CFG.confirmation}
                    </div>
                </div>
                <div className="mt-1 text-[12px] text-[#98A2B3]">Compte principal · {CFG.devise}</div>
            </div>

            <div className="mt-4 grid grid-cols-4">
                <Action icone={<ArrowUpRight size={22} />} libelle="Envoyer" />
                <Action icone={<ArrowDownLeft size={22} />} libelle="Recevoir" />
                <Action icone={<Banknote size={22} />} libelle="Retirer" />
                <Action icone={<QrCode size={22} />} libelle="Payer" />
            </div>

            <div className="mt-5 flex items-center justify-between">
                <span className="text-[15px] font-semibold">Opérations récentes</span>
                <span className="text-[12px] font-medium text-[#0646D8]">Voir tout</span>
            </div>

            <div className="relative mt-2 min-h-0 flex-1 overflow-hidden">
                <div data-liste="">
                    {CFG.operations.map((op) => (
                        <div key={op.titre} className="flex h-[54px] items-center gap-3 border-b border-[#EEF1F6]">
                            <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${op.montant > 0 ? 'bg-[#E7F8F1] text-[#0E9F6E]' : 'bg-[#F1F3F7] text-[#667085]'}`}
                            >
                                {op.montant > 0 ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-[14px] font-semibold">{op.titre}</span>
                                <span className="block text-[12px] text-[#98A2B3]">{op.detail}</span>
                            </span>
                            <span
                                className={`whitespace-nowrap text-[14px] font-semibold tabular-nums ${op.montant > 0 ? 'text-[#0E9F6E]' : 'text-[#071A4D]'}`}
                            >
                                {formaterMontant(op.montant, true)}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// ---------- composant ----------

type TextesAnimation = {
    accroche: string;
    chapitres: Record<CleChapitre, { titre: string; phrase: string }>;
    legende: string;
};

/** Accroche, titres, phrases et légende de la scène, tirés de lang/fr/vitrine.php. */
function useTextesAnimation(): TextesAnimation | null {
    return usePage<{ animationHero?: TextesAnimation }>().props.animationHero ?? null;
}

type Etat = 'lecture' | 'pause' | 'fixe';

const CALQUE: CSSProperties = { position: 'absolute', left: 0, top: 0 };
/** Les calques animés ne sont promus (will-change) que pendant la lecture. */
const ANIME = 'group-data-[etat=lecture]/scene:will-change-transform';
/**
 * Textes de la scène : bleu nuit pour les titres, gris bleu foncé pour les phrases. Le gris
 * bleu #667085 n'atteint pas le contraste AA (4,5:1) sur le fond du hero, ni sur la vague
 * bleue (2,2:1) ni sur sa partie la plus claire (4,2:1) : #344054, de la même gamme, l'atteint.
 */
const TITRE = 'font-bold leading-[1.2] tracking-tight text-[#071A4D]';
const PHRASE = 'font-normal leading-[1.25] text-[#344054]';

export default function HeroAnimation({ className = '' }: { className?: string }) {
    const cadreRef = useRef<HTMLDivElement>(null);
    const postureRef = useRef<HTMLDivElement>(null);
    const telephoneRef = useRef<HTMLDivElement>(null);
    const portefeuilleRef = useRef<HTMLDivElement>(null);
    const ombreRef = useRef<HTMLImageElement>(null);
    const refletRef = useRef<HTMLDivElement>(null);
    const calqueRef = useRef<HTMLDivElement>(null);
    const tuilesRef = useRef<Record<string, HTMLDivElement | null>>({});
    const grilleRef = useRef<(HTMLDivElement | null)[]>([]);
    const enteteRef = useRef<HTMLDivElement>(null);
    const titresRef = useRef<(HTMLElement | null)[]>([]);
    const phrasesRef = useRef<(HTMLElement | null)[]>([]);
    const legendeRef = useRef<HTMLParagraphElement>(null);
    const tempsRef = useRef(0);
    const parallaxeRef = useRef({ x: 0, y: 0, cx: 0, cy: 0 });
    const valeursRef = useRef(new WeakMap<HTMLElement, { t?: string; o?: string }>());
    const sceneTelephoneRef = useRef<HTMLDivElement>(null);
    const refsPos = useMemo(creerRefsPos, []);
    const textesPos = useTextesPos();
    const textes = useTextesAnimation();
    const logo = useLogo(84);

    // Dimensions du cadre, part visible à l'écran (le cadre compact déborde du bord droit)
    // et éléments voisins du hero qui avancent dans le cadre.
    const [geometrie, setGeometrie] = useState({ largeur: 450, hauteur: 450, visible: 450, obstacles: [] as Obstacle[], blocs: [] as Obstacle[] });
    const { largeur } = geometrie;
    const [visible, setVisible] = useState(false);
    const [ongletVisible, setOngletVisible] = useState(true);
    const [pauseUtilisateur, setPauseUtilisateur] = useState(false);
    const [logosCharges, setLogosCharges] = useState(false);
    const [mouvementReduit, setMouvementReduit] = useState(
        () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );

    const etat: Etat = mouvementReduit ? 'fixe' : visible && ongletVisible && !pauseUtilisateur ? 'lecture' : 'pause';
    const fixe = etat === 'fixe';
    const mise = useMemo(() => miseEnPage(geometrie.largeur, geometrie.visible), [geometrie.largeur, geometrie.visible]);
    // Zones des titres et des phrases (px du cadre), que l'orbite doit éviter : relevées après l'affichage.
    const [zonesTextes, setZonesTextes] = useState<Obstacle[]>([]);
    const plan = useMemo(
        () => planifier(geometrie.largeur, geometrie.hauteur, geometrie.visible, geometrie.obstacles, geometrie.blocs, zonesTextes),
        [geometrie, zonesTextes],
    );
    const compact = plan.disposition === 'compact';

    // Mise à l'échelle de la scène : le cadre a des dimensions fixées par la mise en page, rien ne bouge autour.
    useLayoutEffect(() => {
        const cadre = cadreRef.current;
        if (!cadre) return;
        const maj = () => {
            if (cadre.clientWidth <= 0) return;
            const r = cadre.getBoundingClientRect();
            // Textes, icônes, liens et images du hero (hors de l'animation) qui avancent dans le cadre.
            const obstacles: Obstacle[] = [];
            // Blocs entiers des titres et paragraphes du hero : l'orbite reste hors de leur boîte.
            const blocs: Obstacle[] = [];
            const figure = cadre.closest('figure');
            const section = cadre.closest('section');
            const noter = (b: DOMRect) => {
                if (b.width > 0 && b.right > r.left && b.left < r.right && b.bottom > r.top && b.top < r.bottom) {
                    obstacles.push({ x: Math.round(b.left - r.left), y: Math.round(b.top - r.top), droite: Math.round(b.right - r.left), bas: Math.round(b.bottom - r.top) });
                }
            };
            if (section) {
                const textes = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
                const plage = document.createRange();
                while (textes.nextNode()) {
                    const n = textes.currentNode;
                    if (figure?.contains(n) || !n.textContent?.trim()) continue;
                    plage.selectNodeContents(n);
                    for (const b of plage.getClientRects()) noter(b);
                }
                section.querySelectorAll('svg, img, a, button').forEach((el) => {
                    if (!figure?.contains(el)) noter(el.getBoundingClientRect());
                });
                const nObstacles = obstacles.length;
                section.querySelectorAll('h1, p').forEach((el) => {
                    if (!figure?.contains(el)) noter(el.getBoundingClientRect());
                });
                blocs.push(...obstacles.splice(nObstacles));
            }
            const suivante = {
                largeur: cadre.clientWidth,
                hauteur: cadre.clientHeight,
                visible: Math.round(Math.min(r.width, document.documentElement.clientWidth - r.left)),
                obstacles,
                blocs,
            };
            setGeometrie((g) =>
                g.largeur === suivante.largeur && g.hauteur === suivante.hauteur && g.visible === suivante.visible && JSON.stringify(g.obstacles) === JSON.stringify(obstacles) && JSON.stringify(g.blocs) === JSON.stringify(blocs)
                    ? g
                    : suivante,
            );
        };
        maj();
        // Les voisins du hero entrent avec un léger glissement : on remesure une fois arrivés.
        const reprises = [1_400, 2_600].map((ms) => window.setTimeout(maj, ms));
        const obs = new ResizeObserver(maj);
        obs.observe(cadre);
        window.addEventListener('resize', maj);
        return () => {
            reprises.forEach((id) => window.clearTimeout(id));
            obs.disconnect();
            window.removeEventListener('resize', maj);
        };
    }, []);

    // Relevé des lignes des titres et des phrases (sans leur léger glissement d'entrée).
    useLayoutEffect(() => {
        const cadre = cadreRef.current;
        if (!cadre) return;
        const r = cadre.getBoundingClientRect();
        const zones: Obstacle[] = [];
        const plage = document.createRange();
        cadre.querySelectorAll<HTMLElement>('[data-titre], [data-phrase]').forEach((el) => {
            const glissement = new DOMMatrixReadOnly(getComputedStyle(el).transform === 'none' ? undefined : getComputedStyle(el).transform).m42;
            plage.selectNodeContents(el);
            for (const b of plage.getClientRects()) {
                if (b.width <= 0) continue;
                zones.push({ x: Math.floor(b.left - r.left), y: Math.floor(b.top - r.top - glissement), droite: Math.ceil(b.right - r.left), bas: Math.ceil(b.bottom - r.top - glissement) });
            }
        });
        setZonesTextes((z) => (JSON.stringify(z) === JSON.stringify(zones) ? z : zones));
    }, [geometrie, textes]);

    useEffect(() => {
        const requete = window.matchMedia('(prefers-reduced-motion: reduce)');
        const maj = () => setMouvementReduit(requete.matches);
        requete.addEventListener('change', maj);
        return () => requete.removeEventListener('change', maj);
    }, []);

    useEffect(() => {
        const cadre = cadreRef.current;
        if (!cadre) return;
        if (!('IntersectionObserver' in window)) {
            setVisible(true);
            return;
        }
        const obs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.1 });
        obs.observe(cadre);
        return () => obs.disconnect();
    }, []);

    useEffect(() => {
        const maj = () => setOngletVisible(document.visibilityState !== 'hidden');
        maj();
        document.addEventListener('visibilitychange', maj);
        return () => document.removeEventListener('visibilitychange', maj);
    }, []);

    // Logos chargés après le premier affichage, quand le navigateur est disponible.
    useEffect(() => {
        const charger = () => setLogosCharges(true);
        if ('requestIdleCallback' in window) {
            const id = window.requestIdleCallback(charger, { timeout: 2500 });
            return () => window.cancelIdleCallback(id);
        }
        const id = globalThis.setTimeout(charger, 1200);
        return () => globalThis.clearTimeout(id);
    }, []);

    // Parallaxe au survol (souris uniquement, jamais en mouvement réduit).
    useEffect(() => {
        const cadre = cadreRef.current;
        if (!cadre || fixe) return;
        const bouger = (e: PointerEvent) => {
            if (e.pointerType !== 'mouse') return;
            const r = cadre.getBoundingClientRect();
            parallaxeRef.current.cx = borne(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
            parallaxeRef.current.cy = borne(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
        };
        const sortir = () => {
            parallaxeRef.current.cx = 0;
            parallaxeRef.current.cy = 0;
        };
        cadre.addEventListener('pointermove', bouger);
        cadre.addEventListener('pointerleave', sortir);
        return () => {
            cadre.removeEventListener('pointermove', bouger);
            cadre.removeEventListener('pointerleave', sortir);
            sortir();
        };
    }, [fixe]);

    // Horloge unique de la scène.
    useEffect(() => {
        const cadre = cadreRef.current;
        if (!cadre) return;
        cadre.dataset.etat = etat;

        const poser = (el: HTMLElement | null | undefined, transform: string | null, opacite: number | null) => {
            if (!el) return;
            const v = valeursRef.current.get(el) ?? {};
            if (transform !== null && v.t !== transform) {
                el.style.transform = transform;
                v.t = transform;
            }
            if (opacite !== null) {
                const o = opacite < 0.002 ? '0' : opacite > 0.998 ? '1' : opacite.toFixed(3);
                if (v.o !== o) {
                    el.style.opacity = o;
                    v.o = o;
                }
            }
            valeursRef.current.set(el, v);
        };

        const T = CFG.tuiles;
        const vitesseOrbite = (2 * Math.PI * CFG.orbite.vitesse) / 1000;
        const X = CFG.textes;
        const F = CFG.finale;

        const rendre = (temps: number) => {
            // Instant dans la boucle complète, et instant dans la partie POS (négatif pendant le téléphone).
            const pos = temps - L;
            const S = POS.sortie;
            // Pendant la scène POS, le contenu du téléphone reste figé : sur l'état final (la grille)
            // pendant sa sortie, puis sur l'instant 0 de la boucle à partir du retour, pendant que le
            // téléphone est entièrement masqué ; il revient ainsi sans saut. Ses mouvements
            // périodiques continuent, puis reprennent à rebours avant le retour.
            const t = temps < L ? temps : pos < S.debut ? L - 1 : 0;
            const tm = temps < (L + BOUCLE) / 2 ? temps : temps - BOUCLE;
            const telephone = fixe || temps < L
                ? 1
                : pos < S.debut
                  ? 1 - lisse(pos / POS.entree.fonduTelephone)
                  : lisse((pos - (S.debut + S.duree - S.fonduTelephone)) / S.fonduTelephone);
            // glissement de sortie (0 en place, 1 sorti)
            const ecart = fixe || temps < L ? 0 : pos < S.debut ? lisse(pos / POS.entree.duree) : 1 - entreeSortie((pos - S.debut) / S.duree);

            if (textesPos) rendrePos(pos, refsPos, mise, textesPos, poser, fixe);
            poser(sceneTelephoneRef.current, null, telephone);
            poser(calqueRef.current, null, telephone);
            const scene = fixe || temps < L ? 'telephone' : pos < POS.entree.duree || pos >= S.debut ? 'transition' : 'pos';
            if (cadre.dataset.scene !== scene) cadre.dataset.scene = scene;
            const centieme = String(Math.round(temps / 100) * 100);
            if (cadre.dataset.temps !== centieme) cadre.dataset.temps = centieme;
            // téléphone entièrement masqué : rien à recalculer
            if (telephone === 0) return;

            const M = CFG.mouvement;
            const p = parallaxeRef.current;
            if (fixe) {
                p.x = 0;
                p.y = 0;
            } else {
                p.x += (p.cx - p.x) * 0.08;
                p.y += (p.cy - p.y) * 0.08;
            }
            const ampl = fixe ? 0 : 1;

            // place du téléphone (avec le portefeuille et l'ombre) : repos, chapitres, finale
            const q = fixe ? CFG.posture.repos : posture(t, plan.disposition);
            poser(postureRef.current, `translate(${n2(q.x)}px, ${n2(q.y)}px) scale(${q.echelle.toFixed(4)})`, null);

            // téléphone : flottement, légère rotation 3D, parallaxe
            const hauteur = onde(tm, L / 2) * ampl;
            const ty = -M.flottement * hauteur + p.y * M.parallaxe * 0.5;
            const tx = p.x * M.parallaxe * 0.6;
            const rx = (M.rotationX * onde(tm, L / 2, 1.1) - p.y * 2) * ampl;
            const ry = (M.rotationY * onde(tm, L, 0.4) + p.x * 3) * ampl;
            poser(
                telephoneRef.current,
                `translate(${n2(tx - 30 * ecart)}px, ${n2(ty + 40 * ecart)}px) perspective(2600px) rotateX(${n2(rx)}deg) rotateY(${n2(ry)}deg)`,
                null,
            );

            // portefeuille : mouvement propre et déphasé (parallaxe avec le téléphone)
            const P = M.portefeuille;
            const pty = (-P.flottement * onde(tm, L / 2, 1.9) + p.y * M.parallaxe * 0.25) * ampl + 40 * ecart;
            const ptx = (P.glissement * onde(tm, L, 2.4) + p.x * M.parallaxe * 0.3) * ampl + 20 * ecart;
            const prot = P.balancement * onde(tm, L / 2, 2.8) * ampl;
            const pech = 1 + 0.008 * onde(tm, L, 0.9) * ampl;
            poser(portefeuilleRef.current, `translate(${n2(ptx)}px, ${n2(pty)}px) rotate(${n2(prot)}deg) scale(${pech.toFixed(4)})`, null);

            // ombre au sol : plus petite et plus pâle quand le téléphone monte
            const h = (hauteur + 1) / 2;
            poser(ombreRef.current, `translateX(${n2(p.x * 4)}px) scale(${(1 - 0.07 * h).toFixed(4)}, ${(1 - 0.12 * h).toFixed(4)})`, 0.9 - 0.25 * h);

            // reflet de lumière sur la vitre
            let reflet = -1;
            for (const d of M.reflet.departs) if (t >= d && t <= d + M.reflet.duree) reflet = (t - d) / M.reflet.duree;
            poser(
                refletRef.current,
                `translateX(${n2(-700 + 1900 * entreeSortie(Math.max(reflet, 0)))}px) rotate(18deg)`,
                reflet < 0 || fixe ? 0 : Math.sin(Math.PI * reflet),
            );
            if (fixe) return;

            // chapitres : les logos tournent sur l'orbite, à vitesse constante pendant toute la
            // scène téléphone ; entrée en fondu et léger zoom, en cascade, puis sortie en fondu.
            const O = plan.orbite;
            const PR = CFG.orbite.profondeur;
            const centre = { x: O.cx + p.x * M.parallaxe * CFG.orbite.parallaxe.x, y: O.cy + p.y * M.parallaxe * CFG.orbite.parallaxe.y };
            // une seule rotation pour toute la scène téléphone : jamais d'arrêt ni de remise à zéro
            const rotation = CFG.orbite.angleDepart + vitesseOrbite * t;
            plan.chapitres.forEach((ch, c) => {
                const n = ch.tuiles.length;
                ch.tuiles.forEach((tuile, i) => {
                    const avant = tuilesRef.current[`${c}-${i}-avant`];
                    const arriere = tuilesRef.current[`${c}-${i}-arriere`];
                    const a = ch.debut + T.decalage + i * T.cascade;
                    const b = ch.debut + T.sortie.debut + i * T.sortie.cascade;
                    const entree = (t - a) / T.entree;
                    const sortie = lisse((t - b) / T.sortie.duree);
                    const presence = lisse(entree) * (1 - sortie);
                    if (presence <= 0) {
                        poser(avant, null, 0);
                        poser(arriere, null, 0);
                        return;
                    }
                    const pt = surOrbite({ ...O, cx: centre.x, cy: centre.y }, rotation + (2 * Math.PI * i) / n);
                    const pr = (pt.profondeur + 1) / 2;
                    const echelle = (PR.echelle.min + PR.echelle.ecart * pr) * (T.echelleEntree + (1 - T.echelleEntree) * entreeSortie(entree)) * (1 - 0.06 * sortie);
                    const opacite = presence * (O.opaciteArriere + (1 - O.opaciteArriere) * pr);
                    const devant = lisse((pt.profondeur + PR.bascule) / (2 * PR.bascule));
                    const transform = `translate(${n2(pt.x - tuile.l / 2)}px, ${n2(pt.y - tuile.h / 2)}px) scale(${echelle.toFixed(4)})`;
                    poser(avant, transform, opacite * devant);
                    poser(arriere, transform, opacite * (1 - devant));
                });
                // titre et phrase : entrée en fondu avec un léger glissement, sortie avant le chapitre suivant
                const depart = fenetre(t, ch.fin - X.sortie.avance, X.sortie.duree);
                const titre = fenetre(t, ch.debut, X.entree) * (1 - depart);
                const phrase = fenetre(t, ch.debut + X.decalagePhrase, X.entree) * (1 - depart);
                poser(titresRef.current[c], `translateY(${n2((1 - titre) * 6)}px)`, titre);
                poser(phrasesRef.current[c], `translateY(${n2((1 - phrase) * 6)}px)`, phrase);
            });

            // tuile du logo et accroche : introduction, puis retour à la finale
            const I = CFG.intro;
            const intro = fenetre(t, I.entree.debut, I.entree.duree) * (1 - fenetre(t, I.sortie.debut, I.sortie.duree));
            const entete = Math.max(intro, fenetre(t, F.debut + F.entete.debut, F.entete.duree));
            poser(enteteRef.current, `translateY(${n2((1 - entete) * 6)}px)`, entete);

            // grille finale, rangée par rangée, puis la légende
            const G = F.grille;
            plan.grille.forEach((g, i) => {
                const u = fenetre(t, F.debut + G.debut + g.rangee * G.rangee + g.rang * G.cascade, G.entree);
                poser(grilleRef.current[i], `translateY(${n2((1 - u) * 8)}px) scale(${(0.9 + 0.1 * u).toFixed(4)})`, u);
            });
            const legende = fenetre(t, F.debut + F.legende.debut, F.legende.duree);
            poser(legendeRef.current, `translateY(${n2((1 - legende) * 6)}px)`, legende);
        };

        if (etat !== 'lecture') {
            rendre(tempsRef.current);
            return;
        }
        let id = 0;
        let precedent = performance.now();
        const image = (maintenant: number) => {
            const dt = Math.min(Math.max(maintenant - precedent, 0), 50);
            precedent = maintenant;
            tempsRef.current = (tempsRef.current + dt) % BOUCLE;
            rendre(tempsRef.current);
            id = requestAnimationFrame(image);
        };
        id = requestAnimationFrame(image);
        return () => cancelAnimationFrame(id);
    }, [etat, fixe, plan, largeur, mise, refsPos, textesPos]);

    const echelle = largeur / SCENE;
    const C = CFG.posture.centre;
    // Logos de l'orbite, dans le repère de la photo : plan arrière (sous le téléphone, flous) ou avant.
    const orbite = (planOrbite: 'avant' | 'arriere') =>
        textes &&
        !fixe &&
        plan.chapitres.map((ch, c) =>
            ch.tuiles.map((tuile, i) => (
                <div
                    key={`${ch.cle}-${tuile.nom}-${planOrbite}`}
                    ref={(el) => {
                        tuilesRef.current[`${c}-${i}-${planOrbite}`] = el;
                    }}
                    data-tuile={tuile.nom}
                    data-chapitre={ch.cle}
                    data-plan={planOrbite}
                    className={`opacity-0 ${ANIME}`}
                    style={{ ...CALQUE, width: tuile.l, height: tuile.h }}
                >
                    <TuileLogo place={tuile} taille={plan.tailles[tuile.nom]} charger={logosCharges} flou={planOrbite === 'arriere' ? plan.orbite.flou : 0} />
                </div>
            )),
        );
    const tuileLogo = plan.tuileLogo;
    // logo de l'application : même fichier que la barre de navigation, déjà chargé
    const hauteurLogo = Math.round(tuileLogo * 0.84);
    const largeurLogo = Math.round(hauteurLogo * 1.5);

    const entete = textes && (
        <div
            ref={enteteRef}
            data-entete=""
            className={`absolute flex flex-col gap-1.5 opacity-0 ${compact ? 'items-start' : 'items-center text-center'} ${ANIME}`}
            style={compact ? { left: plan.gauche, top: plan.marge, width: plan.largeurTextes } : { left: plan.marge, right: plan.marge, top: plan.marge }}
        >
            <span
                data-tuile-application=""
                className="inline-flex items-center justify-center rounded-[10px] bg-[#0646D8] shadow-[0_6px_16px_rgba(6,70,216,0.25)]"
                style={{ height: tuileLogo, width: largeurLogo + (tuileLogo - hauteurLogo) }}
            >
                <img src={logo.src} srcSet={logo.srcSet} sizes={`${largeurLogo}px`} alt="" width={largeurLogo} height={hauteurLogo} decoding="async" draggable={false} />
            </span>
            <p className={PHRASE} style={{ fontSize: plan.phrase }}>
                {textes.accroche}
            </p>
        </div>
    );

    // Légende pour lecteurs d'écran : accroche, chapitres et logos affichés, scène POS.
    const legende = textes
        ? [
              `${COMPANY.name}, deux scènes animées. Application sur téléphone : ${textes.accroche}`,
              ...plan.chapitres.map((ch) => `${textes.chapitres[ch.cle].titre}. ${textes.chapitres[ch.cle].phrase} : ${ch.tuiles.map((p) => p.nom).join(', ')}.`),
              textesPos?.legende ?? '',
          ]
              .join(' ')
              .trim()
        : '';

    return (
        <figure className={`relative m-0 ${className}`}>
            <div
                ref={cadreRef}
                aria-hidden="true"
                data-hero-animation=""
                data-etat={etat}
                data-scene="telephone"
                className="group/scene relative h-full w-full overflow-hidden"
            >
                <div ref={sceneTelephoneRef} aria-hidden="true" style={{ ...CALQUE, width: SCENE, height: SCENE, transform: `scale(${echelle})`, transformOrigin: '0 0' }}>
                    <div ref={postureRef} className={ANIME} style={{ ...CALQUE, width: SCENE, height: SCENE, transformOrigin: `${C.x}px ${C.y}px` }}>
                        <div
                            style={{
                                ...CALQUE,
                                width: 1254,
                                height: 1254,
                                transform: `translate(${COMPO.x}px, ${COMPO.y}px) scale(${COMPO.echelle})`,
                                transformOrigin: '0 0',
                            }}
                        >
                            <img
                                ref={ombreRef}
                                src={IMAGES.ombre.src}
                                alt=""
                                decoding="async"
                                draggable={false}
                                className={ANIME}
                                style={{ ...CALQUE, left: IMAGES.ombre.x, top: IMAGES.ombre.y, width: IMAGES.ombre.l, height: IMAGES.ombre.h }}
                            />

                            <div
                                ref={portefeuilleRef}
                                className={ANIME}
                                style={{ ...CALQUE, width: 1254, height: 1254, transformOrigin: `${CENTRE_PORTEFEUILLE.x}px ${CENTRE_PORTEFEUILLE.y}px` }}
                            >
                                <img
                                    src={IMAGES.portefeuille.src}
                                    alt=""
                                    decoding="async"
                                    draggable={false}
                                    data-calque="portefeuille"
                                    style={{ ...CALQUE, left: IMAGES.portefeuille.x, top: IMAGES.portefeuille.y, width: IMAGES.portefeuille.l, height: IMAGES.portefeuille.h }}
                                />
                            </div>

                            {orbite('arriere')}

                            <div
                                ref={telephoneRef}
                                className={ANIME}
                                style={{ ...CALQUE, width: 1254, height: 1254, transformOrigin: `${CENTRE_TELEPHONE.x}px ${CENTRE_TELEPHONE.y}px` }}
                            >
                                <img
                                    src={IMAGES.telephone.src}
                                    alt=""
                                    decoding="async"
                                    draggable={false}
                                    data-calque="telephone"
                                    style={{ ...CALQUE, left: IMAGES.telephone.x, top: IMAGES.telephone.y, width: IMAGES.telephone.l, height: IMAGES.telephone.h }}
                                />
                                <div
                                    data-ecran=""
                                    className="overflow-hidden"
                                    style={{ ...CALQUE, width: ECRAN.largeur, height: ECRAN.hauteur, transform: PROJECTION.matrice, transformOrigin: '0 0' }}
                                >
                                    <Ecran />
                                </div>
                                <div className="pointer-events-none" style={{ ...CALQUE, width: 1254, height: 1254, clipPath: VITRE }}>
                                    <div
                                        ref={refletRef}
                                        className={`bg-[linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,0.26)_45%,rgba(255,255,255,0.08)_60%,rgba(255,255,255,0))] opacity-0 ${ANIME}`}
                                        style={{ ...CALQUE, top: -300, width: 260, height: 1900 }}
                                    />
                                </div>
                            </div>

                            {orbite('avant')}
                        </div>
                    </div>
                </div>

                {/* Tuiles des logos et textes : jamais en mouvement réduit (image fixe du téléphone). */}
                {textes && !fixe && (
                    <div
                        ref={calqueRef}
                        data-calque-logos=""
                        data-orbite={JSON.stringify({
                            centre: plan.orbite.centreCadre,
                            rx: n2(plan.orbite.rx * plan.orbite.f),
                            ry: n2(plan.orbite.ry * plan.orbite.f),
                            inclinaison: CFG.orbite.inclinaison,
                            reduction: plan.orbite.reduction,
                            decalage: plan.orbite.decalage,
                            vitesse: CFG.orbite.vitesse,
                            angleDepart: Math.round(CFG.orbite.angleDepart * 1e6) / 1e6,
                        })}
                        className="pointer-events-none"
                        style={{ ...CALQUE, width: largeur, height: geometrie.hauteur }}
                    >
                        {plan.grille.map((place, i) => (
                            <div
                                key={`grille-${place.nom}`}
                                ref={(el) => {
                                    grilleRef.current[i] = el;
                                }}
                                data-grille={place.nom}
                                data-rangee={place.rangee + 1}
                                className={`absolute opacity-0 ${ANIME}`}
                                style={{ left: place.x, top: place.y, width: place.l, height: place.h }}
                            >
                                <TuileLogo place={place} taille={plan.tailles[place.nom]} charger={logosCharges} />
                            </div>
                        ))}

                        {entete}

                        {/* Titres (en haut à gauche) ; phrases en bas à gauche, ou sous le titre en compact. */}
                        <div className="absolute grid" style={{ left: plan.gauche, top: plan.marge, width: plan.largeurTextes }}>
                            {plan.chapitres.map((ch, c) => (
                                <div key={ch.cle} className="col-start-1 row-start-1 flex flex-col gap-1">
                                    <p
                                        ref={(el) => {
                                            titresRef.current[c] = el;
                                        }}
                                        data-titre={ch.cle}
                                        className={`opacity-0 ${TITRE} ${ANIME}`}
                                        style={{ fontSize: plan.titre }}
                                    >
                                        {textes.chapitres[ch.cle].titre}
                                    </p>
                                    {compact && (
                                        <p
                                            ref={(el) => {
                                                phrasesRef.current[c] = el;
                                            }}
                                            data-phrase={ch.cle}
                                            className={`opacity-0 ${PHRASE} ${ANIME}`}
                                            style={{ fontSize: plan.phrase }}
                                        >
                                            {textes.chapitres[ch.cle].phrase}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                        {!compact && (
                            <div
                                className="absolute grid"
                                style={plan.hautPhrase === null ? { left: plan.gauche, bottom: plan.marge, width: plan.largeurTextes } : { left: plan.gauche, top: plan.hautPhrase, width: plan.largeurTextes }}
                            >
                                {plan.chapitres.map((ch, c) => (
                                    <p
                                        key={ch.cle}
                                        ref={(el) => {
                                            phrasesRef.current[c] = el;
                                        }}
                                        data-phrase={ch.cle}
                                        className={`col-start-1 row-start-1 self-end opacity-0 ${PHRASE} ${ANIME}`}
                                        style={{ fontSize: plan.phrase }}
                                    >
                                        {textes.chapitres[ch.cle].phrase}
                                    </p>
                                ))}
                            </div>
                        )}
                        {plan.legende && (
                            <p
                                ref={legendeRef}
                                data-legende-finale=""
                                className={`absolute text-center font-medium text-[#071A4D] opacity-0 ${ANIME}`}
                                style={{
                                    left: plan.marge,
                                    right: plan.marge,
                                    ...(plan.hautPhrase === null ? { bottom: plan.marge } : { top: plan.hautPhrase }),
                                    fontSize: plan.phrase,
                                }}
                            >
                                {textes.legende}
                            </p>
                        )}
                    </div>
                )}

                {/* Seconde scène : application marchande sur terminal de paiement (jamais en mouvement réduit). */}
                {textesPos && !fixe && <ScenePos textes={textesPos} refs={refsPos} mise={mise} largeurVisible={geometrie.visible} />}
            </div>

            {/* Légende unique, lue une fois : elle décrit les deux scènes. */}
            <figcaption className="sr-only">{legende}</figcaption>

            {/* Commande de pause : invisible, elle n'apparaît qu'au focus clavier (44 px, contour de focus). */}
            {!fixe && (
                <button
                    type="button"
                    onClick={() => setPauseUtilisateur((v) => !v)}
                    aria-label={pauseUtilisateur ? "Reprendre l'animation" : "Mettre l'animation en pause"}
                    aria-pressed={pauseUtilisateur}
                    className="pointer-events-none absolute bottom-0 left-[calc(15vw+77px)] flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#0646D8] opacity-0 shadow-sm focus-visible:pointer-events-auto focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-[#0646D8] md:left-auto md:right-0"
                >
                    {pauseUtilisateur ? <Play size={16} /> : <Pause size={16} />}
                </button>
            )}
        </figure>
    );
}
