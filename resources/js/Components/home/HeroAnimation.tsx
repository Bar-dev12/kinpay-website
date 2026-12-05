import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowDownLeft, ArrowUpRight, Banknote, Check, Eye, Pause, Play, QrCode } from 'lucide-react';
import { COMPANY } from '@/config/company';
import { HERO_ANIMATION, SCENE_POS, formaterMontant, soldeFinal, type Billet, type Moyen } from '@/config/hero-animation';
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
 * Ordre des calques, du fond vers l'avant :
 * ombre → billets → portefeuille → logos à l'arrière → téléphone (écran
 * redessiné, reflet) → logos à l'avant.
 *
 * La même horloge enchaîne ensuite la scène POS (ScenePos.tsx) : après les
 * 16 s du téléphone, celui-ci et le portefeuille sortent en glissant et en
 * fondu pendant que le terminal entre ; à la fin, le téléphone revient dans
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

const POINT_ENTREE = PROJECTION.projeter(372, 16);
const CIBLE_SOLDE = PROJECTION.projeter(120, 112);
const HAUTEUR_LIGNE = 54;
const NOUVELLES = CFG.operations.filter((o) => o.apparition !== null).length;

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
const fenetre = (t: number, debut: number, fin: number) => lisse((t - debut) / (fin - debut));
const onde = (t: number, periode: number, phase = 0) => Math.sin((2 * Math.PI * t) / periode + phase);
const n2 = (v: number) => Math.round(v * 100) / 100;

type Cle = { t: number; x: number; y: number; r?: number; s?: number; sx?: number; o?: number; lisse?: boolean };

function interpoler(cles: Cle[], t: number) {
    let i = 0;
    while (i < cles.length - 2 && t >= cles[i + 1].t) i++;
    const a = cles[i];
    const b = cles[i + 1];
    let u = b.t === a.t ? 1 : borne((t - a.t) / (b.t - a.t));
    if (a.lisse) u = entreeSortie(u);
    const m = (p: number | undefined, q: number | undefined, def: number) => (p ?? def) + ((q ?? def) - (p ?? def)) * u;
    return { x: m(a.x, b.x, 0), y: m(a.y, b.y, 0), r: m(a.r, b.r, 0), s: m(a.s, b.s, 1), sx: m(a.sx, b.sx, 1), o: m(a.o, b.o, 1) };
}

const dimensions = (b: Billet) => (b.type === 'piece' ? { l: 64, h: 64 } : { l: 170, h: 86 });
const finTraversee = (b: Billet) => b.depart + CFG.trajet.montee + CFG.trajet.traversee;
const instantCredit = (b: Billet) => finTraversee(b) + CFG.trajet.entree * 0.6;

function trajet(b: Billet): Cle[] {
    const d = b.decalage;
    const piece = b.type === 'piece';
    const T = CFG.trajet;
    const depart = { x: 940 + d * 0.6, y: 470 + d * 0.3 };
    const f = finTraversee(b);
    return [
        { t: 0, ...depart, r: -10, o: 1 },
        { t: b.depart, ...depart, r: -10, o: 1, lisse: true },
        { t: b.depart + T.montee * 0.5, x: 955 - d * 0.2, y: 300 + d * 0.2, r: -2, sx: piece ? 0.35 : 1, o: 1 },
        { t: b.depart + T.montee, x: 900 - d * 0.5, y: 150 + d * 0.4, r: 6, o: 1, lisse: true },
        { t: f, x: 760, y: 215 + d * 0.3, r: -4, s: 0.96, sx: piece ? 0.4 : 1, o: 1 },
        { t: f + 260, x: 640, y: 240 + d * 0.3, r: -4, s: 0.94, o: 1 },
        { t: f + 280, x: 640, y: 240 + d * 0.3, r: -4, s: 0.94, o: 0 },
        { t: L, ...depart, r: -10, o: 0 },
    ];
}

function entreeEcran(b: Billet): Cle[] {
    const f = finTraversee(b) - 120;
    const e = CFG.trajet.entree;
    const p = POINT_ENTREE;
    return [
        { t: 0, x: p.x, y: p.y, r: -4, s: 0.42, o: 0 },
        { t: f, x: p.x, y: p.y, r: -4, s: 0.42, o: 0 },
        { t: f + 140, x: p.x - 8, y: p.y + 4, r: -4, s: 0.4, o: 0.95, lisse: true },
        { t: f + e, x: CIBLE_SOLDE.x, y: CIBLE_SOLDE.y, r: 0, s: 0.08, o: 0 },
        { t: L, x: CIBLE_SOLDE.x, y: CIBLE_SOLDE.y, r: 0, s: 0.08, o: 0 },
    ];
}

const TRAJETS = CFG.billets.map(trajet);
const ENTREES = CFG.billets.map(entreeEcran);

function soldeA(t: number): number {
    if (t >= CFG.retour.bascule) return CFG.soldeInitial;
    let solde = CFG.soldeInitial;
    for (const b of CFG.billets) solde += b.montant * lisse((t - instantCredit(b)) / 380);
    solde += CFG.receptionMobile.montant * lisse((t - CFG.receptionMobile.instant) / 420);
    return Math.round(solde / 100) * 100;
}

/** Angle parcouru sur l'orbite : accélération douce, vitesse constante, décélération douce. */
function angleOrbite(t: number, debut: number, fin: number): number {
    const w = (2 * Math.PI * CFG.orbite.vitesse) / 1000;
    const D = CFG.orbite.rampe;
    if (t <= debut) return 0;
    const primitive = (u: number) => u * u * u - (u * u * u * u) / 2; // intégrale de la courbe en S
    if (t < debut + D) return w * D * primitive((t - debut) / D);
    const plein = w * (D / 2);
    if (t < fin - D) return plein + w * (t - debut - D);
    const croisiere = plein + w * (fin - debut - 2 * D);
    if (t < fin) {
        const u = (t - (fin - D)) / D;
        return croisiere + w * D * (u - primitive(u));
    }
    return croisiere + w * (D / 2);
}

type Groupe = typeof CFG.mobileMoney | typeof CFG.crypto;

/** Fin de l'orbite d'un groupe : sa descente sous le téléphone, ou sa sortie sur petit écran. */
function finOrbite(groupe: Groupe, compact: boolean) {
    if (!compact) return groupe.descente;
    return groupe === CFG.crypto ? groupe.sortie : CFG.orbite.compact.sortieMobileMoney;
}

/**
 * Position d'un logo sur l'orbite à l'instant t. Sur grand écran, c'est sa position
 * avant la descente vers l'espace sous le téléphone. Sur petit écran, le logo reste sur
 * l'orbite et, à sa sortie, rétrécit et glisse vers l'extérieur.
 */
function positionOrbite(t: number, groupe: Groupe, index: number, compact: boolean, centre: { x: number; y: number }) {
    const o = CFG.orbite;
    const rx = compact ? o.compact.rayonX : o.rayonX;
    const ry = compact ? o.compact.rayonY : o.rayonY;
    const fin = finOrbite(groupe, compact);
    const phi = angleOrbite(t, groupe.debut, fin.fin);
    const decalage = groupe === CFG.crypto ? Math.PI / 4 : 0;
    const theta = Math.PI / 2 + decalage + (index * Math.PI) / 2 + phi;
    const entree = fenetre(t, groupe.debut, groupe.debut + groupe.entree);
    const sortie = compact ? fenetre(t, fin.debut, fin.fin) : 0;
    // à l'entrée, les logos s'écartent du téléphone
    const etirement = 0.72 + 0.28 * entree + 0.22 * sortie;
    const ex = rx * etirement * Math.cos(theta);
    const ey = ry * etirement * Math.sin(theta) + 40 * sortie;
    const inc = (o.inclinaison * Math.PI) / 180;
    const x = centre.x + ex * Math.cos(inc) - ey * Math.sin(inc);
    const y = centre.y + ex * Math.sin(inc) + ey * Math.cos(inc);
    const profondeur = Math.sin(theta); // 1 devant, -1 derrière
    const p = (profondeur + 1) / 2;
    return {
        x,
        y,
        echelle: (0.74 + 0.34 * p) * (0.35 + 0.65 * entree) * (1 - 0.6 * sortie),
        opacite: entree * (1 - sortie) * (compact ? 0.5 + 0.5 * p : 0.55 + 0.45 * p),
        devant: lisse((profondeur + 0.14) / 0.28),
    };
}

/** Espace libre sous le téléphone, en pixels du cadre. */
type Zone = {
    /** Centres des quatre emplacements, de gauche à droite. */
    places: { x: number; y: number }[];
    /** Diamètre des pastilles alignées (px). */
    diametre: number;
    /** Haut du libellé, centré sur `x`. */
    libelle: { x: number; y: number };
};

/**
 * Dispose les quatre pastilles sous le téléphone : en rangée (arc léger) si la
 * largeur visible le permet, sinon en arc plus marqué. La zone évite les
 * textes et les boutons voisins (`gauche`) et la partie du cadre hors de
 * l'écran (`visible`).
 */
function calculerZone(largeur: number, hauteur: number, visible: number, gauche: number): Zone {
    const Z = CFG.zone;
    const k = largeur / SCENE;
    const haut = (COMPO.y + COMPO.echelle * Z.basTelephone) * k + Z.marge;
    const droite = Math.min(largeur, visible) - 4;
    const debut = Math.max(4, gauche);
    const utile = Math.max(0, droite - debut);
    const libelle = largeur < 320 ? Z.libelle.compact : Z.libelle.large;
    const disponible = hauteur - haut - libelle - 2;

    const disposer = (d: number) => {
        const ecart = d * Z.ecart;
        const rangee = 4 * d + 3 * ecart;
        if (rangee <= utile) return { pas: d + ecart, exterieur: d + ecart, dy: d * Z.arc, l: rangee };
        const pas = d + 3;
        const exterieur = Math.max((utile - pas - d) / 2, 0);
        const dy = exterieur < pas ? Math.sqrt(pas * pas - exterieur * exterieur) : 0;
        return { pas, exterieur, dy, l: 2 * exterieur + pas + d };
    };
    let d = Math.round(borne(largeur * Z.pastille.part, Z.pastille.min, Z.pastille.max));
    let a = disposer(d);
    while (d > Z.pastille.min && d + a.dy > disponible) a = disposer(--d);

    const sousComposition = (COMPO.x + COMPO.echelle * 620) * k;
    const cx = borne(sousComposition, debut + a.l / 2, droite - a.l / 2);
    const y0 = haut + d / 2 + Math.min(0, disponible - d - a.dy);
    const interieur = a.pas / 2;
    return {
        places: [
            { x: cx - interieur - a.exterieur, y: y0 + a.dy },
            { x: cx - interieur, y: y0 },
            { x: cx + interieur, y: y0 },
            { x: cx + interieur + a.exterieur, y: y0 + a.dy },
        ],
        diametre: d,
        libelle: { x: cx, y: y0 + d / 2 + a.dy + 2 },
    };
}

// ---------- éléments graphiques ----------

function DessinBillet({ billet }: { billet: Billet }) {
    if (billet.type === 'piece') {
        return (
            <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
                <defs>
                    <linearGradient id="kp-piece" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#F8D66D" />
                        <stop offset="0.55" stopColor="#EAB308" />
                        <stop offset="1" stopColor="#B7860B" />
                    </linearGradient>
                </defs>
                <circle cx="32" cy="32" r="30" fill="url(#kp-piece)" />
                <circle cx="32" cy="32" r="23" fill="none" stroke="#FFF3C4" strokeOpacity="0.7" strokeWidth="2" />
                <circle cx="32" cy="32" r="9" fill="#FFF3C4" fillOpacity="0.45" />
            </svg>
        );
    }
    const [debut, fin] = billet.couleur === 'marine' ? ['#071A4D', '#1E3A8A'] : ['#0646D8', '#3B74FF'];
    const id = `kp-billet-${billet.couleur}`;
    return (
        <svg viewBox="0 0 170 86" width="170" height="86" aria-hidden="true">
            <defs>
                <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor={debut} />
                    <stop offset="1" stopColor={fin} />
                </linearGradient>
                <linearGradient id={`${id}-eclat`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
                    <stop offset="0.5" stopColor="#FFFFFF" stopOpacity="0.18" />
                    <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
            </defs>
            <rect width="170" height="86" rx="10" fill={`url(#${id})`} />
            <rect x="6" y="6" width="158" height="74" rx="7" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2" />
            <path d="M0 70 L60 0 H96 L36 86 H0 Z" fill={`url(#${id}-eclat)`} />
            <circle cx="128" cy="43" r="21" fill="#FFFFFF" fillOpacity="0.16" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="2" />
            <circle cx="128" cy="43" r="9" fill="#FFFFFF" fillOpacity="0.35" />
            <rect x="18" y="22" width="62" height="7" rx="3.5" fill="#FFFFFF" fillOpacity="0.55" />
            <rect x="18" y="36" width="44" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.35" />
            <rect x="18" y="58" width="74" height="7" rx="3.5" fill="#FFFFFF" fillOpacity="0.45" />
        </svg>
    );
}

/**
 * Pastille blanche portant un logo (ou le nom, si aucun logo officiel n'est disponible).
 * Sur petit écran (`compact`), pastille sobre : ombre et filet gris, nom en gris sur fond clair.
 */
function Pastille({
    moyen,
    diametre,
    flou,
    charger,
    compact,
    reflet,
}: {
    moyen: Moyen;
    diametre: number;
    flou?: boolean;
    charger: boolean;
    compact: boolean;
    reflet?: (el: HTMLDivElement | null) => void;
}) {
    const marge = (moyen.marge ?? 0.2) * diametre;
    const lignes = compact ? moyen.nom.split(' ') : (moyen.lignes ?? moyen.nom.split(' '));
    return (
        <div
            className={`relative h-full w-full rounded-full bg-white ${
                compact
                    ? `shadow-[0_14px_30px_rgba(7,26,77,0.24),0_2px_6px_rgba(7,26,77,0.12)] ring-1 ring-[#E4E9F2] ${flou ? 'blur-[3px]' : ''}`
                    : `shadow-[0_12px_26px_rgba(6,70,216,0.28),0_2px_6px_rgba(6,70,216,0.18)] ring-1 ring-[#D6E2FF] ${flou ? 'blur-[2px]' : ''}`
            }`}
        >
            {moyen.logo ? (
                charger && (
                    <img
                        src={moyen.logo}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="absolute inset-0 h-full w-full object-contain"
                        style={{ padding: marge }}
                    />
                )
            ) : (
                <div
                    data-emplacement={moyen.nom}
                    className={`absolute flex flex-col items-center justify-center rounded-full text-center ${
                        compact
                            ? 'bg-[#F1F3F7] font-semibold leading-[1.05] text-[#5B6475]'
                            : 'bg-white font-bold leading-[1.02] tracking-tight text-[#0646D8]'
                    }`}
                    style={
                        compact
                            ? { inset: diametre * 0.08, fontSize: diametre * 0.17 }
                            : { inset: diametre * 0.06, fontSize: diametre * (lignes.length > 1 ? 0.22 : 0.25) }
                    }
                >
                    {lignes.map((mot) => (
                        <span key={mot} className="block">
                            {mot}
                        </span>
                    ))}
                </div>
            )}
            <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(120%_80%_at_30%_8%,rgba(255,255,255,0.75),rgba(255,255,255,0)_45%)]" />
            {reflet && (
                <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
                    <div
                        ref={reflet}
                        className={`absolute inset-y-0 left-0 w-[60%] bg-[linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,0.9)_50%,rgba(255,255,255,0))] opacity-0 ${ANIME}`}
                    />
                </div>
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

// ---------- composant ----------

type Ref<T> = { current: T };
type Refs = {
    blocMontant: Ref<HTMLDivElement | null>;
    montant: Ref<HTMLSpanElement | null>;
    confirmation: Ref<HTMLDivElement | null>;
    liste: Ref<HTMLDivElement | null>;
    lignes: Ref<(HTMLDivElement | null)[]>;
};

/** Écran redessiné (390 × 660 px d'application), projeté dans le plan de l'écran de la photo. */
function Ecran({ refs, fixe }: { refs: Refs; fixe: boolean }) {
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
                    <div ref={refs.blocMontant} className="origin-left">
                        <span ref={refs.montant} className="whitespace-nowrap text-[29px] font-bold tabular-nums tracking-tight" data-montant="">
                            {formaterMontant(fixe ? soldeFinal() : CFG.soldeInitial)}
                        </span>
                    </div>
                    <div
                        ref={refs.confirmation}
                        data-confirmation=""
                        className={`flex shrink-0 items-center gap-1 rounded-full bg-[#E7F8F1] py-1 pl-1 pr-2.5 text-[13px] font-semibold text-[#0E9F6E] ${fixe ? '' : 'opacity-0'}`}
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
                <div ref={refs.liste} data-liste="">
                    {CFG.operations.map((op, i) => (
                        <div
                            key={op.titre}
                            ref={(el) => {
                                refs.lignes.current[i] = el;
                            }}
                            className="flex h-[54px] items-center gap-3 border-b border-[#EEF1F6]"
                        >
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

type Etat = 'lecture' | 'pause' | 'fixe';

const CALQUE: CSSProperties = { position: 'absolute', left: 0, top: 0 };
/** Les calques animés ne sont promus (will-change) que pendant la lecture. */
const ANIME = 'group-data-[etat=lecture]/scene:will-change-transform';

export default function HeroAnimation({ className = '' }: { className?: string }) {
    const cadreRef = useRef<HTMLDivElement>(null);
    const telephoneRef = useRef<HTMLDivElement>(null);
    const portefeuilleRef = useRef<HTMLDivElement>(null);
    const billetsGroupeRef = useRef<HTMLDivElement>(null);
    const ombreRef = useRef<HTMLImageElement>(null);
    const refletRef = useRef<HTMLDivElement>(null);
    const lueurRef = useRef<HTMLDivElement>(null);
    const billetsRef = useRef<(HTMLDivElement | null)[]>([]);
    const entreesRef = useRef<(HTMLDivElement | null)[]>([]);
    const logosRef = useRef<Record<string, HTMLDivElement | null>>({});
    const refletsLogosRef = useRef<Record<string, HTMLDivElement | null>>({});
    const libelleMobileRef = useRef<HTMLDivElement>(null);
    const libelleCryptoRef = useRef<HTMLDivElement>(null);
    const blocMontantRef = useRef<HTMLDivElement>(null);
    const montantRef = useRef<HTMLSpanElement>(null);
    const confirmationRef = useRef<HTMLDivElement>(null);
    const listeRef = useRef<HTMLDivElement>(null);
    const lignesRef = useRef<(HTMLDivElement | null)[]>([]);
    const refs: Refs = { blocMontant: blocMontantRef, montant: montantRef, confirmation: confirmationRef, liste: listeRef, lignes: lignesRef };
    const tempsRef = useRef(0);
    const parallaxeRef = useRef({ x: 0, y: 0, cx: 0, cy: 0 });
    const valeursRef = useRef(new WeakMap<HTMLElement, { t?: string; o?: string }>());
    const soldeAfficheRef = useRef<number | null>(null);
    const sceneTelephoneRef = useRef<HTMLDivElement>(null);
    const refsPos = useMemo(creerRefsPos, []);
    const textesPos = useTextesPos();

    // Dimensions du cadre, part visible à l'écran et bord gauche libre (après les textes voisins).
    const [geometrie, setGeometrie] = useState({ largeur: 450, hauteur: 450, visible: 450, gauche: 0 });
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
    const compact = largeur < 320;
    const mise = useMemo(() => miseEnPage(geometrie.largeur, geometrie.visible), [geometrie.largeur, geometrie.visible]);
    // Diamètre des pastilles, en pixels de la photo (les logos sont dessinés dans le repère de la photo).
    const diametre = compact ? CFG.orbite.compact.diametre : CFG.orbite.diametre;
    const final = formaterMontant(soldeFinal());

    const zone = useMemo(
        () => calculerZone(geometrie.largeur, geometrie.hauteur, geometrie.visible, geometrie.gauche),
        [geometrie],
    );
    // Rang d'arrivée de chaque logo dans l'espace, d'après sa position au début de la descente : aucun croisement.
    const rangs = useMemo(() => {
        const ranger = (groupe: Groupe) => {
            const xs = groupe.moyens.map((_, i) => positionOrbite(groupe.descente.debut, groupe, i, compact, CFG.orbite.centre).x);
            const ordre = xs.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
            return groupe.moyens.map((_, i) => ordre.indexOf(i));
        };
        return { mm: ranger(CFG.mobileMoney), crypto: ranger(CFG.crypto) };
    }, [compact]);

    // Mise à l'échelle de la scène : le cadre a des dimensions fixées par la mise en page, rien ne bouge autour.
    useLayoutEffect(() => {
        const cadre = cadreRef.current;
        if (!cadre) return;
        const maj = () => {
            if (cadre.clientWidth <= 0) return;
            const r = cadre.getBoundingClientRect();
            const visible = Math.min(r.width, document.documentElement.clientWidth - r.left);
            // Textes et boutons du hero qui descendent à hauteur de l'espace sous le téléphone.
            const haut = r.top + (COMPO.y + COMPO.echelle * CFG.zone.basTelephone) * (r.width / SCENE);
            let gauche = 0;
            const section = cadre.closest('section');
            section?.querySelectorAll('h1, p, a, img, button').forEach((el) => {
                // les calques décoratifs (fond, icônes) ne comptent pas
                if (cadre.closest('figure')?.contains(el) || el.closest('[aria-hidden="true"]')) return;
                const b = el.getBoundingClientRect();
                if (b.width > 0 && b.bottom > haut && b.top < r.bottom && b.right > r.left) gauche = Math.max(gauche, b.right - r.left + 10);
            });
            const suivante = { largeur: cadre.clientWidth, hauteur: cadre.clientHeight, visible: Math.round(visible), gauche: Math.round(gauche) };
            setGeometrie((g) =>
                g.largeur === suivante.largeur && g.hauteur === suivante.hauteur && g.visible === suivante.visible && g.gauche === suivante.gauche ? g : suivante,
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

        const rendre = (temps: number) => {
            // Instant dans la boucle complète, et instant dans la partie POS (négatif pendant le téléphone).
            const pos = temps - L;
            // Après la scène téléphone, son contenu reste figé sur son état final, identique à
            // celui du début de la boucle ; ses mouvements périodiques (période de 16 s) continuent,
            // puis reprennent à rebours avant le retour, pour arriver sans saut à l'instant 0.
            const t = temps < L ? temps : L - 1;
            const tm = temps < (L + BOUCLE) / 2 ? temps : temps - BOUCLE;
            const S = POS.sortie;
            const telephone = fixe || temps < L
                ? 1
                : pos < S.debut
                  ? 1 - lisse(pos / POS.entree.fonduTelephone)
                  : lisse((pos - (S.debut + S.duree - S.fonduTelephone)) / S.fonduTelephone);
            // glissement de sortie (0 en place, 1 sorti)
            const ecart = fixe || temps < L ? 0 : pos < S.debut ? lisse(pos / POS.entree.duree) : 1 - entreeSortie((pos - S.debut) / S.duree);

            if (textesPos) rendrePos(pos, refsPos, mise, textesPos, poser, fixe);
            poser(sceneTelephoneRef.current, null, telephone);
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
            const tPortefeuille = `translate(${n2(ptx)}px, ${n2(pty)}px) rotate(${n2(prot)}deg) scale(${pech.toFixed(4)})`;
            poser(portefeuilleRef.current, tPortefeuille, null);
            poser(billetsGroupeRef.current, tPortefeuille, null);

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

            // temps 1 : billets
            CFG.billets.forEach((b, i) => {
                const { l, h: hb } = dimensions(b);
                const v = interpoler(TRAJETS[i], t);
                poser(
                    billetsRef.current[i],
                    `translate(${n2(v.x - l / 2)}px, ${n2(v.y - hb / 2)}px) rotate(${n2(v.r)}deg) scale(${n2(v.s * v.sx)}, ${n2(v.s)})`,
                    fixe ? 0 : v.o,
                );
                const e = interpoler(ENTREES[i], t);
                poser(
                    entreesRef.current[i],
                    `translate(${n2(e.x - l / 2)}px, ${n2(e.y - hb / 2)}px) rotate(${n2(e.r)}deg) scale(${n2(e.s)})`,
                    fixe ? 0 : e.o,
                );
            });
            let lueur = 0;
            for (const b of CFG.billets) {
                const c = finTraversee(b) + 40;
                lueur = Math.max(lueur, t < c ? lisse((t - c + 160) / 160) : 1 - lisse((t - c) / 360));
            }
            poser(lueurRef.current, `scale(${(0.6 + 0.4 * lueur).toFixed(3)})`, fixe ? 0 : lueur * 0.9);

            // écran : solde, coche, opérations
            const solde = fixe ? soldeFinal() : soldeA(t);
            if (soldeAfficheRef.current !== solde && montantRef.current) {
                montantRef.current.textContent = formaterMontant(solde);
                soldeAfficheRef.current = solde;
                cadre.dataset.solde = String(solde);
            }
            const R = CFG.retour;
            const retour = fixe ? 1 : t < R.bascule ? 1 - fenetre(t, R.debut, R.bascule) : fenetre(t, R.bascule, R.fin);
            let pulsation = 0;
            for (const c of [...CFG.billets.map(instantCredit), CFG.receptionMobile.instant + 200]) {
                pulsation = Math.max(pulsation, 1 - Math.abs(t - c) / 260);
            }
            poser(blocMontantRef.current, `scale(${(1 + 0.05 * borne(pulsation) * ampl).toFixed(4)})`, retour);
            const coche = fixe ? 1 : fenetre(t, CFG.confirmationA, CFG.confirmationA + 320) * (1 - fenetre(t, R.debut, R.bascule));
            const rebond = 1 - Math.abs(t - (CFG.receptionMobile.instant + 250)) / 300;
            poser(confirmationRef.current, `scale(${(0.7 + 0.3 * coche + 0.12 * borne(rebond) * ampl).toFixed(4)})`, coche);

            let decalageListe = NOUVELLES;
            CFG.operations.forEach((op, i) => {
                if (op.apparition === null) return;
                const arrivee = fixe ? 1 : t < R.bascule ? fenetre(t, op.apparition, op.apparition + 450) : 0;
                decalageListe -= arrivee;
                poser(lignesRef.current[i], null, 0.15 + 0.85 * arrivee);
            });
            poser(listeRef.current, `translateY(${n2(-decalageListe * HAUTEUR_LIGNE)}px)`, retour);

            // temps 2 et 3 : orbite, descente sous le téléphone, alignement, puis départ
            const o = CFG.orbite;
            const Z = CFG.zone;
            const k = (largeur / SCENE) * COMPO.echelle; // pixels du cadre par pixel de la photo
            const versPhotoX = (x: number) => (x / (largeur / SCENE) - COMPO.x) / COMPO.echelle;
            const versPhotoY = (y: number) => (y / (largeur / SCENE) - COMPO.y) / COMPO.echelle;
            const echelleZone = zone.diametre / (diametre * k);
            const dZone = zone.diametre / k; // diamètre aligné, en pixels de la photo
            const centre = { x: o.centre.x + p.x * M.parallaxe * 1.2, y: o.centre.y + p.y * M.parallaxe * 0.7 };
            for (const [cle, groupe] of [
                ['mm', CFG.mobileMoney],
                ['crypto', CFG.crypto],
            ] as const) {
                groupe.moyens.forEach((_, i) => {
                    const avant = logosRef.current[`${cle}-${i}-avant`];
                    const arriere = logosRef.current[`${cle}-${i}-arriere`];
                    if (compact) {
                        // petit écran : les logos restent sur l'orbite ; image fixe, en rangée au pied du téléphone
                        if (fixe) {
                            const x = CENTRE_TELEPHONE.x + 40 + (i - 1.5) * (diametre + 34);
                            poser(avant, `translate(${n2(x - diametre / 2)}px, ${n2(1300 - diametre / 2)}px)`, cle === 'mm' ? 1 : 0);
                            poser(arriere, null, 0);
                            return;
                        }
                        const pos = positionOrbite(t, groupe, i, true, centre);
                        const transform = `translate(${n2(pos.x - diametre / 2)}px, ${n2(pos.y - diametre / 2)}px) scale(${pos.echelle.toFixed(4)})`;
                        poser(avant, transform, pos.opacite * pos.devant);
                        poser(arriere, transform, pos.opacite * (1 - pos.devant));
                        return;
                    }
                    const rang = rangs[cle][i];
                    const place = zone.places[rang];
                    const px = versPhotoX(place.x);
                    const py = versPhotoY(place.y);
                    if (fixe) {
                        poser(avant, `translate(${n2(px - diametre / 2)}px, ${n2(py - diametre / 2)}px) scale(${echelleZone.toFixed(4)})`, cle === 'mm' ? 1 : 0);
                        poser(arriere, null, 0);
                        return;
                    }
                    const orbite = positionOrbite(t, groupe, i, compact, centre);
                    const decalage = rang * Z.cascade;
                    const u = entreeSortie(fenetre(t, groupe.descente.debut + decalage, groupe.descente.fin + decalage));
                    const depart = fenetre(t, groupe.sortie.debut, groupe.sortie.fin);
                    const flotte = onde(t, Z.periode, rang * 1.3) * Z.flottement * dZone * u;
                    const x = orbite.x + (px - orbite.x) * u;
                    const y = orbite.y + (py - orbite.y) * u + flotte + depart * dZone * 0.5;
                    const echelle = (orbite.echelle + (echelleZone - orbite.echelle) * u) * (1 - 0.18 * depart);
                    const opacite = (orbite.opacite + (1 - orbite.opacite) * u) * (1 - depart);
                    // devant dès que la pastille est descendue sous le téléphone
                    const sous = lisse((y - (Z.basTelephone - diametre * 0.1)) / (diametre * 0.5));
                    const devant = Math.max(orbite.devant, sous);
                    const transform = `translate(${n2(x - diametre / 2)}px, ${n2(y - diametre / 2)}px) scale(${echelle.toFixed(4)})`;
                    poser(avant, transform, opacite * devant);
                    poser(arriere, transform, opacite * (1 - devant));

                    // reflet qui traverse les pastilles alignées, de gauche à droite
                    const r = (t - (groupe.reflet + rang * Z.reflet.cascade)) / Z.reflet.duree;
                    const dansReflet = r > 0 && r < 1;
                    poser(
                        refletsLogosRef.current[`${cle}-${i}`],
                        `translateX(${n2(-100 + 270 * (dansReflet ? entreeSortie(r) : 0))}%)`,
                        dansReflet ? Math.sin(Math.PI * r) : 0,
                    );
                });
            }

            // libellés sous le téléphone (apparition par glissement dans un masque) ;
            // sur petit écran, ils suivent l'orbite, sur grand écran, la descente
            const mm = CFG.mobileMoney;
            const cr = CFG.crypto;
            const sortieMm = fixe
                ? 0
                : compact
                  ? fenetre(t, o.compact.sortieMobileMoney.debut, o.compact.sortieMobileMoney.debut + 500)
                  : fenetre(t, mm.sortie.debut, mm.sortie.debut + 450);
            const lm = fixe ? 1 : fenetre(t, mm.debut + 400, mm.debut + 1000) * (1 - sortieMm);
            poser(libelleMobileRef.current, `translateY(${n2((1 - lm) * 100 * (sortieMm > 0 ? -1 : 1))}%)`, lm);
            const sortieCr = fenetre(t, cr.sortie.debut + 200, cr.sortie.fin);
            const arriveeCr = compact ? cr.debut + 500 : cr.descente.debut + 300;
            const lc = fixe ? 0 : fenetre(t, arriveeCr, arriveeCr + (compact ? 600 : 450)) * (1 - sortieCr);
            poser(libelleCryptoRef.current, `translateY(${n2((1 - lc) * 100 * (sortieCr > 0 ? -1 : 1))}%)`, lc);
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
    }, [etat, compact, diametre, zone, rangs, largeur, mise, refsPos, textesPos]);

    const echelle = largeur / SCENE;
    const logos = (plan: 'avant' | 'arriere') =>
        (
            [
                ['mm', CFG.mobileMoney.moyens],
                ['crypto', CFG.crypto.moyens],
            ] as const
        ).flatMap(([cle, moyens]) =>
            moyens.map((moyen, i) => (
                <div
                    key={`${cle}-${i}-${plan}`}
                    ref={(el) => {
                        logosRef.current[`${cle}-${i}-${plan}`] = el;
                    }}
                    data-logo={moyen.nom}
                    data-plan={plan}
                    className={`absolute left-0 top-0 opacity-0 ${ANIME}`}
                    style={{ width: diametre, height: diametre }}
                >
                    <Pastille
                        moyen={moyen}
                        diametre={diametre}
                        flou={plan === 'arriere'}
                        charger={logosCharges}
                        compact={compact}
                        reflet={
                            plan === 'avant' && !compact
                                ? (el) => {
                                      refletsLogosRef.current[`${cle}-${i}`] = el;
                                  }
                                : undefined
                        }
                    />
                </div>
            )),
        );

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

                        {/* billets : derrière le portefeuille, qui les masque au départ */}
                        <div
                            ref={billetsGroupeRef}
                            className={ANIME}
                            style={{ ...CALQUE, width: 1254, height: 1254, transformOrigin: `${CENTRE_PORTEFEUILLE.x}px ${CENTRE_PORTEFEUILLE.y}px` }}
                        >
                            {CFG.billets.map((b, i) => (
                                <div
                                    key={`billet-${i}`}
                                    ref={(el) => {
                                        billetsRef.current[i] = el;
                                    }}
                                    data-billet={i}
                                    className={`absolute left-0 top-0 opacity-0 drop-shadow-[0_10px_14px_rgba(7,26,77,0.28)] ${ANIME}`}
                                >
                                    <DessinBillet billet={b} />
                                </div>
                            ))}
                        </div>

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

                        {logos('arriere')}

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
                                <Ecran refs={refs} fixe={fixe} />
                            </div>
                            <div
                                ref={lueurRef}
                                className={`rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.95),rgba(59,116,255,0.45)_45%,rgba(59,116,255,0))] opacity-0 ${ANIME}`}
                                style={{ ...CALQUE, left: POINT_ENTREE.x - 80, top: POINT_ENTREE.y - 80, width: 160, height: 160 }}
                            />
                            {CFG.billets.map((b, i) => (
                                <div
                                    key={`entree-${i}`}
                                    ref={(el) => {
                                        entreesRef.current[i] = el;
                                    }}
                                    className={`absolute left-0 top-0 opacity-0 ${ANIME}`}
                                >
                                    <DessinBillet billet={b} />
                                </div>
                            ))}
                            <div className="pointer-events-none" style={{ ...CALQUE, width: 1254, height: 1254, clipPath: VITRE }}>
                                <div
                                    ref={refletRef}
                                    className={`bg-[linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,0.26)_45%,rgba(255,255,255,0.08)_60%,rgba(255,255,255,0))] opacity-0 ${ANIME}`}
                                    style={{ ...CALQUE, top: -300, width: 260, height: 1900 }}
                                />
                            </div>
                        </div>

                        {logos('avant')}
                    </div>
                </div>

                {/* Seconde scène : application marchande sur terminal de paiement (jamais en mouvement réduit). */}
                {textesPos && !fixe && <ScenePos textes={textesPos} refs={refsPos} mise={mise} largeurVisible={geometrie.visible} />}

                {/* Libellé du groupe : au pied du téléphone sur petit écran, sous les logos alignés sinon. */}
                <div
                    className={`pointer-events-none absolute flex -translate-x-1/2 justify-center ${compact ? 'bottom-[3%] left-[44%]' : ''}`}
                    style={compact ? undefined : { left: Math.round(zone.libelle.x), top: Math.round(zone.libelle.y) }}
                    aria-hidden="true"
                >
                    <div className={`grid overflow-hidden ${compact ? 'h-7' : 'h-[26px] md:h-[30px]'}`}>
                        <div
                            ref={libelleMobileRef}
                            data-libelle="mobile-money"
                            className={`col-start-1 row-start-1 flex items-center justify-center whitespace-nowrap text-[13px] font-semibold tracking-tight text-[#071A4D] md:text-[15px] ${fixe ? '' : 'opacity-0'} ${ANIME}`}
                        >
                            {CFG.mobileMoney.libelle}
                        </div>
                        <div
                            ref={libelleCryptoRef}
                            data-libelle="crypto"
                            className={`col-start-1 row-start-1 flex items-center justify-center gap-1.5 whitespace-nowrap text-[13px] font-semibold tracking-tight text-[#071A4D] opacity-0 md:text-[15px] ${ANIME}`}
                        >
                            {CFG.crypto.libelle}
                            <span className="rounded-full bg-[#E8EEFB] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#0646D8] md:text-[11px]">
                                {CFG.crypto.mention}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Légende unique, lue une fois : elle décrit les deux scènes (le téléphone seul en mouvement réduit). */}
            <figcaption className="sr-only">
                {textesPos && !fixe ? `${COMPANY.name}, deux scènes animées. Application sur téléphone : ` : ''}
                {CFG.libelleSolde} : {final}, {CFG.confirmation.toLowerCase()}. {CFG.mobileMoney.libelle} :{' '}
                {CFG.mobileMoney.moyens.map((m) => m.nom).join(', ')}. {CFG.crypto.libelle} ({CFG.crypto.mention.toLowerCase()}) :{' '}
                {CFG.crypto.moyens.map((m) => m.nom).join(', ')}.{textesPos && !fixe ? ` ${textesPos.legende}` : ''}
            </figcaption>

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
