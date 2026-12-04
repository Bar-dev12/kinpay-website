import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Check, Pause, Play } from 'lucide-react';
import { COMPANY } from '@/config/company';
import { HERO_ANIMATION, formaterMontant, soldeFinal, type Billet } from '@/config/hero-animation';

/**
 * Animation du hero (ordinateur), superposée à la photo phone-mockup.png.
 *
 * Ordre des calques, du fond vers l'avant :
 * photo → billets → portefeuille (copie découpée de la photo) →
 * téléphone (copie découpée) → effets à l'écran (entrée, lueur, solde).
 * Les copies découpées masquent les billets : ils sortent de derrière la
 * liasse du portefeuille et passent derrière le bord du téléphone.
 * Seules les propriétés transform et opacity sont animées.
 */

const IMAGE = '/images/hero/phone-mockup.png';
const TAILLE = 1254; // dimensions de l'image, en pixels
const COURBE = 'cubic-bezier(0.45, 0, 0.25, 1)';
const L = HERO_ANIMATION.dureeBoucle;
const P = HERO_ANIMATION.phases;

/** Silhouette du téléphone dans l'image (relevée sur les pixels). */
const CONTOUR_TELEPHONE = [
    [280, 32], [300, 16], [320, 6], [340, 2], [380, 3], [420, 6], [500, 13], [600, 21], [700, 29],
    [740, 37], [760, 49], [775, 60], [793, 80], [801, 100], [804, 120], [803, 140], [799, 160],
    [791, 200], [782, 240], [773, 280], [764, 320], [760, 340], [751, 380], [747, 400], [738, 440],
    [729, 480], [723, 560], [711, 680], [674, 860], [600, 1000], [588, 1060], [578, 1100], [560, 1160],
    [549, 1180], [533, 1200], [503, 1220], [480, 1226], [460, 1227], [400, 1217], [300, 1195],
    [200, 1172], [100, 1150], [60, 1131], [40, 1116], [20, 1089], [14, 1050], [23, 1000], [33, 960],
    [49, 900], [75, 800], [100, 700], [126, 600], [152, 500], [176, 400], [201, 300], [226, 200],
    [250, 100], [256, 80], [263, 60], [274, 40], [293, 20],
];

/** Avant de la liasse et du portefeuille, sous le bord supérieur du billet visible. */
const CONTOUR_PORTEFEUILLE = [
    [700, 250], [800, 253], [900, 292], [1000, 336], [1100, 381], [1180, 416], [1200, 460],
    [1222, 555], [1240, 600], [1240, 1180], [700, 1180],
];

const polygone = (points: number[][]) => `polygon(${points.map(([x, y]) => `${x}px ${y}px`).join(', ')})`;

/** Carte du solde posée dans le plan de l'écran (coin, largeur, hauteur, inclinaison). */
const CARTE = { x: 220, y: 297, largeur: 486, hauteur: 130, penteX: 30, penteY: -17 };
const POINT_ENTREE = { x: 712, y: 250 };
const CENTRE_CARTE = {
    x: CARTE.x + CARTE.largeur / 2 + CARTE.penteY / 2,
    y: CARTE.y + CARTE.hauteur / 2 + CARTE.penteX / 2,
};

const dimensions = (b: Billet) => (b.type === 'piece' ? { l: 64, h: 64 } : { l: 170, h: 86 });

function place(b: Billet, x: number, y: number, rotation = 0, echelle = 1, echelleX = 1): string {
    const { l, h } = dimensions(b);
    return `translate(${x - l / 2}px, ${y - h / 2}px) rotate(${rotation}deg) scale(${echelle * echelleX}, ${echelle})`;
}

/** Fin de la traversée : le billet est passé derrière le bord du téléphone. */
const finTraversee = (b: Billet) => b.depart + P.montee + P.traversee;
/** Instant où le montant est crédité (milieu de l'entrée dans l'écran). */
const instantCredit = (b: Billet) => finTraversee(b) + P.entree * 0.6;

function trajet(b: Billet): Keyframe[] {
    const d = b.decalage;
    const piece = b.type === 'piece';
    const depart = { x: 940 + d * 0.6, y: 470 + d * 0.3 };
    const milieu = { x: 955 - d * 0.2, y: 300 + d * 0.2 };
    const haut = { x: 900 - d * 0.5, y: 150 + d * 0.4 };
    const bord = { x: 760, y: 215 + d * 0.3 };
    const cache = { x: 640, y: 240 + d * 0.3 };
    const s = b.depart;
    const f = finTraversee(b);
    return [
        { offset: 0, opacity: 1, transform: place(b, depart.x, depart.y, -10) },
        { offset: s, opacity: 1, transform: place(b, depart.x, depart.y, -10), easing: COURBE },
        { offset: s + P.montee * 0.5, opacity: 1, transform: place(b, milieu.x, milieu.y, -2, 1, piece ? 0.35 : 1) },
        { offset: s + P.montee, opacity: 1, transform: place(b, haut.x, haut.y, 6), easing: COURBE },
        { offset: f, opacity: 1, transform: place(b, bord.x, bord.y, -4, 0.96, piece ? 0.4 : 1) },
        { offset: f + 0.03, opacity: 1, transform: place(b, cache.x, cache.y, -4, 0.94) },
        { offset: f + 0.035, opacity: 0, transform: place(b, cache.x, cache.y, -4, 0.94) },
        { offset: 0.99, opacity: 0, transform: place(b, depart.x, depart.y, -10) },
        { offset: 1, opacity: 1, transform: place(b, depart.x, depart.y, -10) },
    ];
}

function entreeEcran(b: Billet): Keyframe[] {
    const f = finTraversee(b) - 0.01;
    const debut = place(b, POINT_ENTREE.x, POINT_ENTREE.y, -4, 0.42);
    return [
        { offset: 0, opacity: 0, transform: debut },
        { offset: f, opacity: 0, transform: debut },
        { offset: f + 0.015, opacity: 0.95, transform: place(b, POINT_ENTREE.x - 8, POINT_ENTREE.y + 4, -4, 0.4), easing: COURBE },
        { offset: f + P.entree, opacity: 0, transform: place(b, CENTRE_CARTE.x, CENTRE_CARTE.y, 0, 0.08) },
        { offset: 1, opacity: 0, transform: place(b, CENTRE_CARTE.x, CENTRE_CARTE.y, 0, 0.08) },
    ];
}

function pulsations(instants: number[], largeur: number, haut: Keyframe, bas: Keyframe): Keyframe[] {
    const images: Keyframe[] = [{ offset: 0, ...bas }];
    const tries = [...instants].sort((a, b) => a - b);
    let precedent = 0;
    tries.forEach((t, i) => {
        const suivant = tries[i + 1];
        const avant = Math.max(t - largeur, precedent, 0.001);
        // Deux pulsations rapprochées s'enchaînent sans se chevaucher.
        const apres = Math.min(t + largeur * 1.6, suivant === undefined ? 0.999 : (t + suivant) / 2);
        images.push({ offset: avant, ...bas }, { offset: t, ...haut }, { offset: apres, ...bas });
        precedent = apres;
    });
    images.push({ offset: 1, ...bas });
    return images;
}

const lisser = (x: number) => 1 - Math.pow(1 - Math.min(Math.max(x, 0), 1), 3);

function soldeA(t: number): number {
    if (t >= P.retour + 0.025) return HERO_ANIMATION.soldeInitial;
    let solde = HERO_ANIMATION.soldeInitial;
    for (const b of HERO_ANIMATION.billets) solde += b.montant * lisser((t - instantCredit(b)) / 0.05);
    return Math.round(solde / 100) * 100;
}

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
            </defs>
            <rect width="170" height="86" rx="10" fill={`url(#${id})`} />
            <rect x="6" y="6" width="158" height="74" rx="7" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="2" />
            <circle cx="128" cy="43" r="21" fill="#FFFFFF" fillOpacity="0.16" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="2" />
            <circle cx="128" cy="43" r="9" fill="#FFFFFF" fillOpacity="0.35" />
            <rect x="18" y="22" width="62" height="7" rx="3.5" fill="#FFFFFF" fillOpacity="0.55" />
            <rect x="18" y="36" width="44" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.35" />
            <rect x="18" y="58" width="74" height="7" rx="3.5" fill="#FFFFFF" fillOpacity="0.45" />
        </svg>
    );
}

type Etat = 'lecture' | 'pause' | 'fixe';

export default function HeroAnimation({ className = '' }: { className?: string }) {
    const cadreRef = useRef<HTMLDivElement>(null);
    const sceneRef = useRef<HTMLDivElement>(null);
    const flotteRef = useRef<HTMLDivElement>(null);
    const ombreRef = useRef<HTMLDivElement>(null);
    const billetsRef = useRef<(HTMLDivElement | null)[]>([]);
    const entreesRef = useRef<(HTMLDivElement | null)[]>([]);
    const lueurRef = useRef<HTMLDivElement>(null);
    const montantRef = useRef<HTMLSpanElement>(null);
    const blocMontantRef = useRef<HTMLDivElement>(null);
    const confirmationRef = useRef<HTMLDivElement>(null);
    const animationsRef = useRef<Animation[]>([]);

    const [echelle, setEchelle] = useState(450 / TAILLE);
    const [visible, setVisible] = useState(false);
    const [ongletVisible, setOngletVisible] = useState(true);
    const [pauseUtilisateur, setPauseUtilisateur] = useState(false);
    const [mouvementReduit, setMouvementReduit] = useState(
        () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );

    const etat: Etat = mouvementReduit ? 'fixe' : visible && ongletVisible && !pauseUtilisateur ? 'lecture' : 'pause';
    const final = formaterMontant(soldeFinal());

    // Mise à l'échelle de la scène (dimensions réservées par le cadre : aucun saut de mise en page).
    useLayoutEffect(() => {
        const cadre = cadreRef.current;
        if (!cadre) return;
        const maj = () => cadre.clientWidth > 0 && setEchelle(cadre.clientWidth / TAILLE);
        maj();
        const obs = new ResizeObserver(maj);
        obs.observe(cadre);
        return () => obs.disconnect();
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

    // Création des animations (une seule fois, toutes de la même durée : elles restent synchronisées).
    useEffect(() => {
        if (mouvementReduit) {
            animationsRef.current.forEach((a) => a.cancel());
            animationsRef.current = [];
            return;
        }
        const options: KeyframeAnimationOptions = { duration: L, iterations: Infinity };
        const liste: Animation[] = [];
        const ajouter = (el: Element | null | undefined, images: Keyframe[], easing = 'linear') => {
            if (el && typeof el.animate === 'function') liste.push(el.animate(images, { ...options, easing }));
        };
        const a = HERO_ANIMATION.flottement;
        ajouter(
            flotteRef.current,
            [{ transform: 'translateY(0)' }, { transform: `translateY(${-a}px)` }, { transform: 'translateY(0)' }],
            'ease-in-out',
        );
        ajouter(
            ombreRef.current,
            [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0.75, transform: 'scale(0.94)' }, { opacity: 1, transform: 'scale(1)' }],
            'ease-in-out',
        );
        HERO_ANIMATION.billets.forEach((b, i) => {
            ajouter(billetsRef.current[i], trajet(b));
            ajouter(entreesRef.current[i], entreeEcran(b));
        });
        const entrees = HERO_ANIMATION.billets.map((b) => finTraversee(b) + 0.01);
        ajouter(
            lueurRef.current,
            pulsations(entrees, 0.02, { opacity: 0.9, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.6)' }),
        );
        ajouter(
            blocMontantRef.current,
            [
                ...pulsations(
                    HERO_ANIMATION.billets.map(instantCredit),
                    0.02,
                    { opacity: 1, transform: 'scale(1.06)' },
                    { opacity: 1, transform: 'scale(1)' },
                ).filter((k) => (k.offset as number) < P.retour),
                { offset: P.retour, opacity: 1, transform: 'scale(1)' },
                { offset: P.retour + 0.025, opacity: 0, transform: 'scale(1)' },
                { offset: Math.min(P.retour + 0.05, 1), opacity: 1, transform: 'scale(1)' },
                { offset: 1, opacity: 1, transform: 'scale(1)' },
            ],
        );
        ajouter(confirmationRef.current, [
            { offset: 0, opacity: 0, transform: 'scale(0.6)' },
            { offset: P.confirmation, opacity: 0, transform: 'scale(0.6)', easing: COURBE },
            { offset: P.confirmation + 0.04, opacity: 1, transform: 'scale(1)' },
            { offset: P.retour, opacity: 1, transform: 'scale(1)' },
            { offset: P.retour + 0.025, opacity: 0, transform: 'scale(0.9)' },
            { offset: 1, opacity: 0, transform: 'scale(0.6)' },
        ]);
        liste.forEach((anim) => anim.pause());
        animationsRef.current = liste;
        return () => {
            liste.forEach((anim) => anim.cancel());
            animationsRef.current = [];
        };
    }, [mouvementReduit]);

    // Lecture, pause et compteur du solde (lu sur l'horloge des animations).
    useEffect(() => {
        const cadre = cadreRef.current;
        const liste = animationsRef.current;
        if (cadre) cadre.dataset.etat = etat;
        const afficher = (solde: number) => {
            if (montantRef.current) montantRef.current.textContent = formaterMontant(solde);
            if (cadre) cadre.dataset.solde = String(solde);
        };
        if (etat === 'fixe') {
            afficher(soldeFinal());
            return;
        }
        if (etat !== 'lecture') {
            liste.forEach((a) => a.pause());
            return;
        }
        liste.forEach((a) => a.play());
        let id = 0;
        const image = () => {
            const temps = Number(liste[0]?.currentTime ?? 0);
            const t = (temps % L) / L;
            if (cadre) cadre.dataset.temps = String(Math.round(temps % L));
            afficher(soldeA(t));
            id = requestAnimationFrame(image);
        };
        id = requestAnimationFrame(image);
        return () => cancelAnimationFrame(id);
    }, [etat]);

    const fixe = etat === 'fixe';
    const calque: CSSProperties = { position: 'absolute', left: 0, top: 0, width: TAILLE, height: TAILLE };
    const anime: CSSProperties = { position: 'absolute', left: 0, top: 0, willChange: fixe ? undefined : 'transform, opacity' };
    const matrice = `matrix(1, ${CARTE.penteX / CARTE.largeur}, ${CARTE.penteY / CARTE.hauteur}, 1, ${CARTE.x}, ${CARTE.y})`;

    return (
        <figure className={`relative m-0 ${className}`}>
            <div
                ref={cadreRef}
                role="img"
                aria-label={`Application ${COMPANY.name} : des billets sortent du portefeuille et entrent dans le téléphone, le solde augmente.`}
                data-hero-animation=""
                data-etat={etat}
                className="relative aspect-square w-full overflow-hidden"
            >
                <div
                    ref={sceneRef}
                    aria-hidden="true"
                    style={{ ...calque, transform: `scale(${echelle})`, transformOrigin: '0 0' }}
                >
                    <div
                        ref={ombreRef}
                        style={{
                            position: 'absolute',
                            left: 130,
                            top: 1196,
                            width: 1000,
                            height: 56,
                            borderRadius: '50%',
                            background: 'radial-gradient(closest-side, rgba(7, 26, 77, 0.22), rgba(7, 26, 77, 0))',
                        }}
                    />

                    <div ref={flotteRef} style={{ ...calque, willChange: fixe ? undefined : 'transform' }}>
                        <img src={IMAGE} alt="" width={TAILLE} height={TAILLE} decoding="async" draggable={false} style={calque} />

                        {HERO_ANIMATION.billets.map((b, i) => (
                            <div
                                key={`billet-${i}`}
                                ref={(el) => {
                                    billetsRef.current[i] = el;
                                }}
                                data-billet={i}
                                style={{
                                    ...anime,
                                    opacity: fixe ? 0 : 1,
                                    transform: trajet(b)[0].transform as string,
                                    filter: 'drop-shadow(0 10px 14px rgba(7, 26, 77, 0.28))',
                                }}
                            >
                                <DessinBillet billet={b} />
                            </div>
                        ))}

                        <img
                            src={IMAGE}
                            alt=""
                            width={TAILLE}
                            height={TAILLE}
                            decoding="async"
                            draggable={false}
                            data-calque="portefeuille"
                            style={{ ...calque, clipPath: polygone(CONTOUR_PORTEFEUILLE) }}
                        />
                        <img
                            src={IMAGE}
                            alt=""
                            width={TAILLE}
                            height={TAILLE}
                            decoding="async"
                            draggable={false}
                            data-calque="telephone"
                            style={{ ...calque, clipPath: polygone(CONTOUR_TELEPHONE) }}
                        />

                        {/* Carte du solde, dans le plan de l'écran */}
                        <div
                            style={{
                                position: 'absolute',
                                left: 0,
                                top: 0,
                                width: CARTE.largeur,
                                height: CARTE.hauteur,
                                transform: matrice,
                                transformOrigin: '0 0',
                            }}
                        >
                            <div
                                className="flex h-full w-full items-center justify-between bg-white"
                                style={{
                                    borderRadius: 24,
                                    padding: '14px 26px',
                                    border: '2px solid #EEF2F6',
                                    boxShadow: '0 6px 18px rgba(7, 26, 77, 0.08)',
                                }}
                            >
                                <div ref={blocMontantRef} style={{ transformOrigin: 'left center' }}>
                                    <div style={{ fontSize: 22, color: '#667085', fontWeight: 500 }}>{HERO_ANIMATION.libelleSolde}</div>
                                    <span
                                        ref={montantRef}
                                        data-montant=""
                                        style={{ fontSize: 46, lineHeight: 1.15, fontWeight: 700, color: '#071A4D', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}
                                    >
                                        {fixe ? final : formaterMontant(HERO_ANIMATION.soldeInitial)}
                                    </span>
                                </div>
                                <div
                                    ref={confirmationRef}
                                    data-confirmation=""
                                    className="flex items-center"
                                    style={{
                                        gap: 6,
                                        padding: '8px 14px',
                                        borderRadius: 999,
                                        background: '#E7F8F1',
                                        color: '#0E9F6E',
                                        fontSize: 24,
                                        fontWeight: 600,
                                        opacity: fixe ? 1 : 0,
                                    }}
                                >
                                    <span
                                        className="flex items-center justify-center"
                                        style={{ width: 30, height: 30, borderRadius: 999, background: '#10B981', color: '#FFFFFF' }}
                                    >
                                        <Check size={20} strokeWidth={3} />
                                    </span>
                                    {HERO_ANIMATION.confirmation}
                                </div>
                            </div>
                        </div>

                        {/* Lueur au point d'entrée dans l'écran */}
                        <div
                            ref={lueurRef}
                            style={{
                                ...anime,
                                left: POINT_ENTREE.x + 18 - 90,
                                top: POINT_ENTREE.y - 90,
                                width: 180,
                                height: 180,
                                borderRadius: '50%',
                                opacity: 0,
                                background: 'radial-gradient(closest-side, rgba(255, 255, 255, 0.95), rgba(59, 116, 255, 0.45) 45%, rgba(59, 116, 255, 0))',
                            }}
                        />

                        {HERO_ANIMATION.billets.map((b, i) => (
                            <div
                                key={`entree-${i}`}
                                ref={(el) => {
                                    entreesRef.current[i] = el;
                                }}
                                style={{ ...anime, opacity: 0, transform: entreeEcran(b)[0].transform as string }}
                            >
                                <DessinBillet billet={b} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <figcaption className="sr-only">
                {HERO_ANIMATION.libelleSolde} : {final}, {HERO_ANIMATION.confirmation.toLowerCase()}.
            </figcaption>

            {!fixe && (
                <button
                    type="button"
                    onClick={() => setPauseUtilisateur((p) => !p)}
                    aria-label={pauseUtilisateur ? "Reprendre l'animation" : "Mettre l'animation en pause"}
                    aria-pressed={pauseUtilisateur}
                    className="absolute bottom-1 right-1 flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-[#0646D8] shadow-sm transition hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0646D8]"
                >
                    {pauseUtilisateur ? <Play size={16} /> : <Pause size={16} />}
                </button>
            )}
        </figure>
    );
}
