import { type CSSProperties, type ReactNode } from 'react';
import { usePage } from '@inertiajs/react';
import {
    ChartColumn,
    Check,
    CreditCard,
    Delete,
    Gauge,
    HandCoins,
    History,
    House,
    Nfc,
    Scissors,
    ScrollText,
    Smartphone,
    Wallet,
    X,
} from 'lucide-react';
import { SCENE_POS } from '@/config/hero-animation';
import { BLEUS } from '@/config/motion';
import { useLogo } from '@/lib/vitrine';

/**
 * Seconde scène du hero : l'application marchande sur terminal de paiement (POS).
 *
 * Le terminal est dessiné en CSS, vu de face, puis mis en perspective par une
 * transformation 3D (rotateX, rotateZ). Son écran et le reçu sont en HTML, pour
 * des textes nets. Tout est piloté par l'horloge unique du hero (voir
 * HeroAnimation.tsx) : rendrePos() calcule, pour un instant donné, la position et
 * l'opacité de chaque élément. Seules les propriétés transform et opacity changent.
 *
 * Deux mises en page :
 *   - grand cadre (768 px et plus) : repère de 1000 unités mis à l'échelle du cadre ;
 *     logo et bandeau en haut à gauche, fonctions à gauche, terminal à droite,
 *     caractéristiques en bas à droite ;
 *   - petit cadre (mobile, 240 px dont seule la partie gauche est à l'écran) : en
 *     pixels ; bandeau en haut, terminal agrandi et centré dans la partie visible,
 *     une ligne en bas qui montre une fonction à la fois, puis une caractéristique
 *     à la fois. Aucun texte n'y est plus petit que 10 px : l'écran et le reçu du
 *     terminal y sont dessinés sans texte.
 */

const P = SCENE_POS;

export type Cible = 'nfc' | 'mobile_money' | 'carte' | 'historique' | 'retrait';

export type TextesPos = {
    bandeau: string;
    ecran: {
        marchand: string;
        solde: string;
        montant: string;
        retrait: string;
        tuiles: { nfc: string; mobile_money: string; carte: string };
        navigation: { accueil: string; historique: string; rapports: string };
    };
    recu: { titre: string; lignes: { libelle: string; valeur: string }[]; succes: string };
    fonctions: { cible: Cible; libelle: string }[];
    caracteristiques: { icone: 'vitesse' | 'rouleau' | 'decoupe'; titre: string; valeur: string }[];
    legende: string;
};

/** Libellés de la scène, transmis par le serveur (lang/fr/vitrine.php). */
export function useTextesPos(): TextesPos | null {
    return usePage<{ scenePos?: TextesPos }>().props.scenePos ?? null;
}

// ---------- géométrie ----------

/** Terminal vu de face (pixels du dessin). */
const T = { l: 240, h: 520, fente: 24 };
/** Perspective appliquée au dessin de face. */
const VUE = 'perspective(1000px) rotateX(28deg) rotateZ(-10deg)';
const ECRAN_T = { x: 18, y: 62, l: 204, h: 244 };
const CLAVIER = { x: 18, y: 318, l: 204, h: 190 };

export type Mise = {
    compact: boolean;
    /** Échelle du repère de la scène (unités → pixels du cadre). */
    echelle: number;
    /** Centre et échelle du terminal, dans le repère de la scène. */
    terminal: { x: number; y: number; s: number };
    /** Hauteur du reçu (pixels du dessin). */
    recu: number;
    /** Unité de mouvement : amplitude du flottement et des glissements, dans le repère de la scène. */
    unite: number;
    /** Montée du terminal à son entrée : il reste dans le cadre dès qu'il devient visible. */
    montee: number;
};

/** Mise en page selon le cadre : grand cadre en unités (1000 de large), petit cadre en pixels. */
export function miseEnPage(largeur: number, visible: number): Mise {
    if (largeur < 320) {
        const v = Math.min(largeur, visible);
        return { compact: true, echelle: 1, terminal: { x: v / 2, y: 143, s: 0.283 }, recu: 110, unite: 0.1, montee: 34 };
    }
    return { compact: false, echelle: largeur / 1000, terminal: { x: 650, y: 445, s: 1.12 }, recu: 140, unite: 1, montee: 320 };
}

// ---------- outils de calcul ----------

const borne = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lisse = (u: number) => {
    const x = borne(u);
    return x * x * (3 - 2 * x);
};
/** Décélération douce, sans rebond. */
const decel = (u: number) => 1 - Math.pow(1 - borne(u), 3);
const n2 = (v: number) => Math.round(v * 100) / 100;

// ---------- éléments graphiques ----------

const ANIME = 'group-data-[etat=lecture]/scene:will-change-transform';

/** Anneau de lueur posé sur une cible de l'écran ; il s'illumine avec la fonction correspondante. */
function Lueur({ cible, rayon, refs }: { cible: Cible; rayon: number; refs: RefsPos }) {
    return (
        <span
            ref={(el) => {
                refs.lueurs.current[cible] = el;
            }}
            data-lueur={cible}
            className={`pointer-events-none absolute opacity-0 ${ANIME}`}
            style={{
                inset: -4,
                borderRadius: rayon + 4,
                boxShadow: `0 0 0 2.5px ${BLEUS.clair}, 0 0 16px 5px rgba(25,181,254,0.75), inset 0 0 10px rgba(61,139,255,0.45)`,
            }}
        />
    );
}

/** Barre qui tient lieu de texte sur le petit cadre. */
function Barre({ l, h = 6, couleur, className = '' }: { l: number | string; h?: number; couleur: string; className?: string }) {
    return <span className={`block rounded-full ${className}`} style={{ width: l, height: h, background: couleur }} />;
}

function Tuile({ cible, libelle, couleur, icone, refs, texte }: { cible: Cible; libelle: string; couleur: string; icone: ReactNode; refs: RefsPos; texte: boolean }) {
    return (
        <div data-cible={cible} className="relative flex flex-col items-center justify-center gap-1 rounded-[12px] text-white" style={{ background: couleur, height: 62 }}>
            <Lueur cible={cible} rayon={12} refs={refs} />
            {icone}
            {texte ? <span className="px-1 text-center text-[9px] font-semibold leading-[1.1]">{libelle}</span> : <Barre l={34} h={5} couleur="rgba(255,255,255,0.7)" />}
        </div>
    );
}

/** Écran de l'application marchande (204 × 244 px du dessin). */
function EcranPos({ textes, refs, texte }: { textes: TextesPos; refs: RefsPos; texte: boolean }) {
    const e = textes.ecran;
    const icone = { size: 20, strokeWidth: 2.2 };
    return (
        <div className="flex h-full w-full flex-col gap-2 rounded-[15px] bg-[#F3F7FF] p-2 text-[#071A4D]">
            <div className="flex h-[22px] items-center gap-1.5 px-0.5">
                <span className="flex h-[18px] w-[18px] items-center justify-center rounded-[6px] bg-[#0646D8] text-white">
                    <Wallet size={11} strokeWidth={2.4} />
                </span>
                {texte ? <span className="text-[11px] font-bold">{e.marchand}</span> : <Barre l={70} couleur="#071A4D" />}
                <span className="ml-auto h-2 w-2 rounded-full bg-[#10B981]" />
            </div>

            <div className="relative flex h-[64px] flex-col justify-between rounded-[12px] bg-[linear-gradient(135deg,#0646D8,#1D6BFF_70%,#3D8BFF)] px-2.5 py-2 text-white">
                {texte ? <span className="text-[9px] font-medium text-white/85">{e.solde}</span> : <Barre l={60} h={5} couleur="rgba(255,255,255,0.6)" />}
                <div className="flex items-end justify-between gap-1">
                    {texte ? (
                        <span className="whitespace-nowrap text-[20px] font-bold leading-none tracking-tight tabular-nums">{e.montant}</span>
                    ) : (
                        <Barre l={96} h={11} couleur="#FFFFFF" />
                    )}
                    <span data-cible="retrait" className="relative flex h-[18px] items-center gap-0.5 rounded-full bg-white px-1.5 text-[8.5px] font-bold text-[#0646D8]">
                        <Lueur cible="retrait" rayon={9} refs={refs} />
                        <HandCoins size={10} strokeWidth={2.4} />
                        {texte ? e.retrait : <Barre l={18} h={4} couleur="#0646D8" />}
                    </span>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
                <Tuile cible="nfc" libelle={e.tuiles.nfc} couleur={BLEUS.electrique} icone={<Nfc {...icone} />} refs={refs} texte={texte} />
                <Tuile cible="mobile_money" libelle={e.tuiles.mobile_money} couleur="#F97316" icone={<Smartphone {...icone} />} refs={refs} texte={texte} />
                <Tuile cible="carte" libelle={e.tuiles.carte} couleur="#7C3AED" icone={<CreditCard {...icone} />} refs={refs} texte={texte} />
            </div>

            <div className="mt-auto grid h-[40px] grid-cols-3 rounded-[12px] bg-white shadow-[0_2px_8px_rgba(6,70,216,0.10)]">
                {(
                    [
                        ['accueil', <House key="a" size={14} />, e.navigation.accueil],
                        ['historique', <History key="h" size={14} />, e.navigation.historique],
                        ['rapports', <ChartColumn key="r" size={14} />, e.navigation.rapports],
                    ] as const
                ).map(([cle, icon, libelle]) => (
                    <span
                        key={cle}
                        data-cible={cle === 'historique' ? 'historique' : undefined}
                        className={`relative m-0.5 flex flex-col items-center justify-center gap-0.5 rounded-[10px] ${cle === 'accueil' ? 'text-[#0646D8]' : 'text-[#33456E]'}`}
                    >
                        {cle === 'historique' && <Lueur cible="historique" rayon={10} refs={refs} />}
                        {icon}
                        {texte ? <span className="text-[8px] font-semibold leading-none">{libelle}</span> : <Barre l={22} h={4} couleur="currentColor" />}
                    </span>
                ))}
            </div>
        </div>
    );
}

/** Clavier : chiffres blancs, touches d'annulation (rouge), de correction (orange) et de validation (vert). */
function Clavier({ texte }: { texte: boolean }) {
    const touche = 'flex items-center justify-center rounded-[10px] bg-[linear-gradient(180deg,#FFFFFF,#EEF3FF)] shadow-[0_2px_0_#C6D6F7,0_3px_6px_rgba(6,70,216,0.10)] text-[17px] font-bold text-[#0A2A8F]';
    const fonction = 'flex items-center justify-center rounded-[10px] text-white shadow-[0_2px_0_rgba(7,26,77,0.18)]';
    const chiffres = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
    return (
        <div className="grid h-full w-full gap-[6px]" style={{ gridTemplateColumns: 'repeat(4, 1fr)', gridTemplateRows: 'repeat(4, 1fr)' }}>
            {chiffres.map((c, i) => (
                <span key={c} className={touche} style={{ gridColumn: (i % 3) + 1, gridRow: Math.floor(i / 3) + 1 }}>
                    {texte ? c : <span className="h-1.5 w-1.5 rounded-full bg-[#0A2A8F]/60" />}
                </span>
            ))}
            <span className={`${fonction} bg-[#EF4444]`} style={{ gridColumn: 4, gridRow: 1 }}>
                <X size={18} strokeWidth={3} />
            </span>
            <span className={`${fonction} bg-[#F59E0B]`} style={{ gridColumn: 4, gridRow: 2 }}>
                <Delete size={17} strokeWidth={2.6} />
            </span>
            <span className={`${fonction} bg-[#10B981]`} style={{ gridColumn: 4, gridRow: '3 / span 2' }}>
                <Check size={20} strokeWidth={3.2} />
            </span>
        </div>
    );
}

/** Reçu (168 px de large, hauteur selon la mise en page). */
function Recu({ textes, refs, hauteur, texte }: { textes: TextesPos; refs: RefsPos; hauteur: number; texte: boolean }) {
    const r = textes.recu;
    const ligne = (i: number) => (el: HTMLDivElement | null) => {
        refs.lignesRecu.current[i] = el;
    };
    const dents = 'polygon(' + Array.from({ length: 22 }, (_, i) => `${(i / 21) * 100}% ${i % 2 ? 0 : 5}px`).join(', ') + ', 100% 100%, 0 100%)';
    return (
        <div
            ref={refs.papier}
            data-recu=""
            className={`absolute inset-x-0 top-0 flex flex-col bg-[linear-gradient(180deg,#FFFFFF,#F7FAFF)] px-3 pb-2 pt-3 text-[#071A4D] shadow-[0_6px_18px_rgba(6,70,216,0.16)] ${ANIME}`}
            style={{ height: hauteur, clipPath: dents, transform: `translateY(${hauteur}px)` }}
        >
            {texte ? (
                <>
                    <div ref={ligne(0)} data-recu-ligne="0" className={`text-center text-[14px] font-bold leading-tight opacity-0 ${ANIME}`}>
                        {r.titre}
                    </div>
                    <div className="my-1.5 border-t border-dashed border-[#9DB6EA]" />
                    {r.lignes.map((l, i) => (
                        <div key={l.libelle} ref={ligne(i + 1)} data-recu-ligne={i + 1} className={`flex justify-between gap-2 text-[10px] leading-[17px] opacity-0 ${ANIME}`}>
                            <span className="text-[#41557F]">{l.libelle}</span>
                            <span className="whitespace-nowrap font-semibold">{l.valeur}</span>
                        </div>
                    ))}
                    <div className="my-1.5 border-t border-dashed border-[#9DB6EA]" />
                </>
            ) : (
                <>
                    <div ref={ligne(0)} data-recu-ligne="0" className={`flex justify-center opacity-0 ${ANIME}`}>
                        <Barre l={84} h={9} couleur="#071A4D" />
                    </div>
                    {r.lignes.map((l, i) => (
                        <div key={l.libelle} ref={ligne(i + 1)} data-recu-ligne={i + 1} className={`mt-2 flex justify-between opacity-0 ${ANIME}`}>
                            <Barre l={44} couleur="#7F97C9" />
                            <Barre l={52} couleur="#071A4D" />
                        </div>
                    ))}
                </>
            )}
            <div
                ref={ligne(r.lignes.length + 1)}
                data-recu-ligne={r.lignes.length + 1}
                className={`mt-auto flex items-center justify-center gap-1.5 opacity-0 ${ANIME}`}
            >
                <span ref={refs.coche} data-coche="" className={`relative flex h-[18px] w-[18px] items-center justify-center overflow-hidden rounded-full bg-[#10B981] text-white ${ANIME}`}>
                    <Check size={12} strokeWidth={3.4} />
                    {/* cache qui glisse vers la droite : la coche se dessine de gauche à droite */}
                    <span ref={refs.cacheCoche} className={`absolute inset-0 origin-right bg-[#10B981] ${ANIME}`} />
                </span>
                {texte ? <span className="text-[11px] font-bold text-[#0E9F6E]">{r.succes}</span> : <Barre l={64} h={8} couleur="#10B981" />}
            </div>
        </div>
    );
}

/** Terminal de paiement vu de face, avec sa fente, son écran, son clavier et le reçu qui en sort. */
function Terminal({ textes, refs, mise }: { textes: TextesPos; refs: RefsPos; mise: Mise }) {
    const texte = !mise.compact;
    const largeurRecu = 168;
    return (
        <div style={{ position: 'absolute', left: 0, top: 0, width: T.l, height: T.h }}>
            {/* épaisseur du boîtier */}
            <div className="absolute inset-0 rounded-[30px_30px_46px_46px] bg-[linear-gradient(160deg,#B8CDF6,#8EADEB)]" style={{ transform: 'translate(6px, 10px)' }} />
            {/* boîtier */}
            <div className="absolute inset-0 rounded-[30px_30px_46px_46px] bg-[linear-gradient(165deg,#FFFFFF_0%,#F4F7FF_45%,#E2EBFF_100%)] shadow-[inset_0_2px_0_#FFFFFF,inset_0_-8px_16px_rgba(29,107,255,0.10),inset_3px_0_0_rgba(255,255,255,0.9)]" />
            {/* tête d'impression et fente */}
            <div className="absolute inset-x-0 top-0 h-[54px] rounded-t-[30px] bg-[linear-gradient(180deg,#FFFFFF,#EDF2FF)]" />
            <div className="absolute rounded-full bg-[#0A1A4A]" style={{ left: 30, top: T.fente - 4, width: T.l - 60, height: 8 }} />
            <div className="absolute rounded-full bg-white/90" style={{ left: 34, top: T.fente + 5, width: T.l - 68, height: 2 }} />
            {/* reçu : il sort de la fente, au bas du masque, devant l'arrière de la tête d'impression */}
            <div className="absolute overflow-hidden" style={{ left: (T.l - largeurRecu) / 2, top: T.fente - mise.recu, width: largeurRecu, height: mise.recu }}>
                <Recu textes={textes} refs={refs} hauteur={mise.recu} texte={texte} />
            </div>
            {/* écran */}
            <div className="absolute rounded-[20px] bg-[#071A4D] p-[5px] shadow-[0_2px_0_rgba(255,255,255,0.8)]" style={{ left: ECRAN_T.x, top: ECRAN_T.y, width: ECRAN_T.l, height: ECRAN_T.h }}>
                <EcranPos textes={textes} refs={refs} texte={texte} />
                <div className="pointer-events-none absolute inset-[5px] rounded-[15px] bg-[linear-gradient(115deg,rgba(255,255,255,0.22),rgba(255,255,255,0)_38%)]" />
            </div>
            {/* clavier */}
            <div className="absolute" style={{ left: CLAVIER.x, top: CLAVIER.y, width: CLAVIER.l, height: CLAVIER.h }}>
                <Clavier texte={texte} />
            </div>
        </div>
    );
}

const ICONES = { vitesse: Gauge, rouleau: ScrollText, decoupe: Scissors };

// ---------- références ----------

type Ref<T> = { current: T };
export type RefsPos = {
    racine: Ref<HTMLDivElement | null>;
    fond: Ref<HTMLDivElement | null>;
    terminal: Ref<HTMLDivElement | null>;
    ombre: Ref<HTMLDivElement | null>;
    logo: Ref<HTMLDivElement | null>;
    bandeau: Ref<HTMLDivElement | null>;
    papier: Ref<HTMLDivElement | null>;
    lignesRecu: Ref<(HTMLDivElement | null)[]>;
    coche: Ref<HTMLSpanElement | null>;
    cacheCoche: Ref<HTMLSpanElement | null>;
    fonctions: Ref<(HTMLDivElement | null)[]>;
    coches: Ref<(HTMLSpanElement | null)[]>;
    lueurs: Ref<Partial<Record<Cible, HTMLSpanElement | null>>>;
    caracteristiques: Ref<(HTMLDivElement | null)[]>;
};

export function creerRefsPos(): RefsPos {
    return {
        racine: { current: null },
        fond: { current: null },
        terminal: { current: null },
        ombre: { current: null },
        logo: { current: null },
        bandeau: { current: null },
        papier: { current: null },
        lignesRecu: { current: [] },
        coche: { current: null },
        cacheCoche: { current: null },
        fonctions: { current: [] },
        coches: { current: [] },
        lueurs: { current: {} },
        caracteristiques: { current: [] },
    };
}

// ---------- scène ----------

const CALQUE: CSSProperties = { position: 'absolute', left: 0, top: 0 };

export function ScenePos({ textes, refs, mise, largeurVisible }: { textes: TextesPos; refs: RefsPos; mise: Mise; largeurVisible: number }) {
    const logo = useLogo(168);
    const { compact } = mise;
    const t = mise.terminal;
    return (
        <div ref={refs.racine} data-scene-pos="" aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0">
            {/* fond : dégradé bleu clair, doux, sans bord visible */}
            <div
                ref={refs.fond}
                className={`absolute inset-0 opacity-0 ${ANIME}`}
                style={{
                    background: `radial-gradient(closest-side at ${compact ? `${Math.round((largeurVisible / 240) * 50)}% 55%` : '62% 50%'}, rgba(61,139,255,0.30), rgba(29,107,255,0.14) 55%, rgba(25,181,254,0))`,
                }}
            />

            <div style={{ ...CALQUE, width: compact ? 240 : 1000, height: compact ? 240 : 1000, transform: `scale(${mise.echelle})`, transformOrigin: '0 0' }}>
                {/* ombre portée */}
                <div
                    ref={refs.ombre}
                    className={`absolute rounded-[50%] bg-[radial-gradient(closest-side,rgba(10,42,143,0.34),rgba(29,107,255,0.12)_60%,rgba(29,107,255,0))] opacity-0 ${ANIME}`}
                    style={{
                        left: t.x - 170 * t.s + 30 * t.s,
                        top: t.y + 250 * t.s,
                        width: 340 * t.s,
                        height: 64 * t.s,
                    }}
                />

                {/* terminal : positionné par son centre, mis en perspective */}
                <div
                    ref={refs.terminal}
                    data-terminal=""
                    className={`opacity-0 ${ANIME}`}
                    style={{ ...CALQUE, left: t.x - T.l / 2, top: t.y - T.h / 2, width: T.l, height: T.h, transformOrigin: '50% 50%' }}
                >
                    <Terminal textes={textes} refs={refs} mise={mise} />
                </div>

                {compact ? (
                    <>
                        {/* bandeau en haut, avec le logo */}
                        <div className="absolute flex items-center gap-1" style={{ left: 4, top: 6 }}>
                            <div ref={refs.logo} data-pos-logo="" className={`flex h-[30px] w-[36px] items-center justify-center rounded-[8px] bg-[#0646D8] opacity-0 ${ANIME}`}>
                                <img src={logo.src} srcSet={logo.srcSet} sizes="27px" alt="" width={27} height={18} decoding="async" draggable={false} />
                            </div>
                            <div
                                ref={refs.bandeau}
                                data-bandeau=""
                                className={`max-w-[124px] rounded-[8px] bg-[#0646D8] px-[7px] py-[3px] text-[10px] font-semibold leading-[12px] text-white opacity-0 ${ANIME}`}
                            >
                                {textes.bandeau}
                            </div>
                        </div>
                        {/* ligne du bas : une fonction à la fois, puis une caractéristique à la fois */}
                        <div className="absolute" style={{ left: 0, top: 216, width: Math.min(240, largeurVisible), height: 20 }}>
                            {textes.fonctions.map((f, i) => (
                                <div
                                    key={f.cible}
                                    ref={(el) => {
                                        refs.fonctions.current[i] = el;
                                    }}
                                    data-fonction={i}
                                    className={`absolute inset-0 flex items-center justify-center gap-1 whitespace-nowrap text-[10px] font-semibold text-[#071A4D] opacity-0 ${ANIME}`}
                                >
                                    <span
                                        ref={(el) => {
                                            refs.coches.current[i] = el;
                                        }}
                                        className="flex h-3 w-3 shrink-0 items-center justify-center rounded-full bg-[#10B981] text-white"
                                    >
                                        <Check size={8} strokeWidth={3.6} />
                                    </span>
                                    {f.libelle}
                                </div>
                            ))}
                            {textes.caracteristiques.map((c, i) => {
                                const Icone = ICONES[c.icone];
                                return (
                                    <div
                                        key={c.icone}
                                        ref={(el) => {
                                            refs.caracteristiques.current[i] = el;
                                        }}
                                        data-caracteristique={i}
                                        className={`absolute inset-0 flex items-center justify-center gap-1 whitespace-nowrap text-[10px] font-medium text-[#0A2A8F] opacity-0 ${ANIME}`}
                                    >
                                        <Icone size={11} strokeWidth={2.2} className="shrink-0 text-[#0646D8]" />
                                        {c.titre} {c.valeur}
                                    </div>
                                );
                            })}
                        </div>
                    </>
                ) : (
                    <>
                        {/* logo et bandeau, en haut à gauche */}
                        <div
                            ref={refs.logo}
                            data-pos-logo=""
                            className={`absolute flex items-center justify-center rounded-[24px] bg-[linear-gradient(135deg,#0646D8,#1D6BFF)] opacity-0 shadow-[0_10px_24px_rgba(6,70,216,0.28)] ${ANIME}`}
                            style={{ left: 36, top: 40, width: 150, height: 104 }}
                        >
                            <img src={logo.src} srcSet={logo.srcSet} sizes="54px" alt="" width={114} height={76} decoding="async" draggable={false} />
                        </div>
                        <div
                            ref={refs.bandeau}
                            data-bandeau=""
                            className={`absolute whitespace-nowrap rounded-full bg-[#0646D8] font-semibold text-white opacity-0 shadow-[0_8px_20px_rgba(6,70,216,0.25)] ${ANIME}`}
                            style={{ left: 36, top: 162, fontSize: 28, lineHeight: '34px', padding: '9px 22px' }}
                        >
                            {textes.bandeau}
                        </div>

                        {/* fonctions, à gauche */}
                        {textes.fonctions.map((f, i) => (
                            <div
                                key={f.cible}
                                ref={(el) => {
                                    refs.fonctions.current[i] = el;
                                }}
                                data-fonction={i}
                                className={`absolute flex items-center whitespace-nowrap font-semibold text-[#071A4D] opacity-0 ${ANIME}`}
                                style={{ left: 40, top: 276 + i * 62, height: 46, gap: 14, fontSize: 28 }}
                            >
                                <span
                                    ref={(el) => {
                                        refs.coches.current[i] = el;
                                    }}
                                    className={`flex shrink-0 items-center justify-center rounded-full bg-[#10B981] text-white shadow-[0_4px_10px_rgba(16,185,129,0.35)] ${ANIME}`}
                                    style={{ width: 34, height: 34 }}
                                >
                                    <Check size={22} strokeWidth={3.4} />
                                </span>
                                {f.libelle}
                            </div>
                        ))}

                        {/* caractéristiques, en bas à droite */}
                        {textes.caracteristiques.map((c, i) => {
                            const Icone = ICONES[c.icone];
                            return (
                                <div
                                    key={c.icone}
                                    ref={(el) => {
                                        refs.caracteristiques.current[i] = el;
                                    }}
                                    data-caracteristique={i}
                                    className={`absolute flex items-center opacity-0 ${ANIME}`}
                                    style={{ right: 28, top: 758 + i * 74, width: 336, height: 68, gap: 12 }}
                                >
                                    <span className="flex shrink-0 items-center justify-center rounded-[14px] bg-white text-[#0646D8] shadow-[0_6px_14px_rgba(6,70,216,0.16)]" style={{ width: 48, height: 48 }}>
                                        <Icone size={26} strokeWidth={2.2} />
                                    </span>
                                    <span className="flex flex-col whitespace-nowrap" style={{ fontSize: 28, lineHeight: '32px' }}>
                                        <span className="font-semibold text-[#071A4D]">{c.titre}</span>
                                        <span className="font-bold text-[#0646D8]">{c.valeur}</span>
                                    </span>
                                </div>
                            );
                        })}
                    </>
                )}
            </div>
        </div>
    );
}

// ---------- rendu à un instant donné ----------

type Poser = (el: HTMLElement | null | undefined, transform: string | null, opacite: number | null) => void;

/** Durée totale de la partie POS, transitions comprises (ms). */
export const DUREE_POS = P.sortie.debut + P.sortie.duree;

/**
 * Pose la scène POS à l'instant p (ms depuis la fin de la scène téléphone).
 * Hors de [0, DUREE_POS], ou en mouvement réduit, la scène est masquée.
 */
export function rendrePos(p: number, refs: RefsPos, mise: Mise, textes: TextesPos, poser: Poser, masquee: boolean) {
    if (masquee || p < 0 || p >= DUREE_POS) {
        poser(refs.racine.current, null, 0);
        return;
    }
    const u = mise.unite;
    const sortie = lisse((p - P.sortie.debut) / P.sortie.fonduPos);
    poser(refs.racine.current, null, (1 - sortie) * lisse(p / 200));
    poser(refs.fond.current, null, lisse(p / P.entree.fond));

    // terminal : montée depuis le bas avec un léger grossissement, puis flottement
    const E = P.entree.terminal;
    const v = (p - E.debut) / (E.fin - E.debut);
    const e = decel(v);
    const pose = lisse((p - E.fin) / 600);
    const flotte = Math.sin((2 * Math.PI * (p - E.fin)) / P.flottement.periode) * P.flottement.amplitude * pose;
    const dy = mise.montee * (1 - e) + flotte * (mise.compact ? 0.3 : 1) + 60 * u * sortie;
    const s = mise.terminal.s * (0.88 + 0.12 * e) * (1 - 0.03 * sortie);
    poser(refs.terminal.current, `translate(0px, ${n2(dy)}px) scale(${s.toFixed(4)}) ${VUE}`, lisse((v - 0.1) / 0.45));
    const h = (flotte / P.flottement.amplitude + 1) / 2; // 1 en haut
    poser(refs.ombre.current, `scale(${(0.85 + 0.15 * e - 0.05 * h).toFixed(4)})`, e * (0.95 - 0.2 * h));

    // logo et bandeau
    const glisse = (debut: number, duree: number) => decel((p - debut) / duree);
    const l = glisse(P.logo.debut, P.logo.duree);
    poser(refs.logo.current, `translateX(${n2(-40 * u * (1 - l))}px)`, lisse((p - P.logo.debut) / (P.logo.duree * 0.7)));
    const b = glisse(P.bandeau.debut, P.bandeau.duree);
    poser(refs.bandeau.current, `translateX(${n2(-48 * u * (1 - b))}px)`, lisse((p - P.bandeau.debut) / (P.bandeau.duree * 0.7)));

    // reçu : le papier sort de la fente, les lignes s'impriment une à une, puis la coche se dessine
    const R = P.recu;
    const papier = decel((p - R.debut) / R.papier);
    poser(refs.papier.current, `translateY(${n2(mise.recu * (1 - papier))}px)`, null);
    const nLignes = textes.recu.lignes.length + 2;
    for (let i = 0; i < nLignes; i++) {
        const debut = i === nLignes - 1 ? R.succes : R.lignes + i * R.cascade;
        const a = lisse((p - debut) / 220);
        poser(refs.lignesRecu.current[i], `translateY(${n2(4 * (1 - a))}px)`, a);
    }
    const c = lisse((p - R.succes) / 260);
    poser(refs.coche.current, `scale(${(0.4 + 0.6 * c).toFixed(4)})`, null);
    poser(refs.cacheCoche.current, `scaleX(${(1 - decel((p - R.coche) / 380)).toFixed(4)})`, null);

    // fonctions : une par pas, avec la cible correspondante de l'écran illuminée
    const F = P.fonctions;
    const n = textes.fonctions.length;
    textes.fonctions.forEach((f, i) => {
        const a = F.debut + i * F.pas;
        const entree = decel((p - a) / 450);
        if (mise.compact) {
            // une à la fois sur la ligne du bas
            const fin = i < n - 1 ? a + F.pas : P.caracteristiques.debut;
            const depart = lisse((p - (fin - 220)) / 220);
            poser(refs.fonctions.current[i], `translateY(${n2(6 * (1 - entree) - 6 * depart)}px)`, lisse((p - a) / 260) * (1 - depart));
        } else {
            poser(refs.fonctions.current[i], `translateX(${n2(-28 * (1 - entree))}px)`, lisse((p - a) / 320));
            poser(refs.coches.current[i], `scale(${(0.5 + 0.5 * decel((p - a - 140) / 260)).toFixed(4)})`, null);
        }
        const L = F.lueur;
        const montee = lisse((p - a - L.entree) / L.monte);
        const descente = lisse((p - a - L.entree - L.monte - L.maintien) / L.sortie);
        const g = montee * (1 - descente);
        poser(refs.lueurs.current[f.cible], `scale(${(0.94 + 0.06 * g).toFixed(4)})`, g);
    });

    // caractéristiques : en cascade (grand cadre), une à la fois sur la ligne du bas (mobile)
    const C = P.caracteristiques;
    const nc = textes.caracteristiques.length;
    textes.caracteristiques.forEach((_, i) => {
        if (mise.compact) {
            const a = C.debut + i * C.pasMobile;
            const fin = i < nc - 1 ? a + C.pasMobile : Infinity;
            const depart = lisse((p - (fin - 200)) / 200);
            const entree = decel((p - a) / 400);
            poser(refs.caracteristiques.current[i], `translateY(${n2(6 * (1 - entree) - 6 * depart)}px)`, lisse((p - a) / 240) * (1 - depart));
        } else {
            const a = C.debut + i * C.cascade;
            const entree = decel((p - a) / 480);
            poser(refs.caracteristiques.current[i], `translateY(${n2(16 * (1 - entree))}px)`, lisse((p - a) / 340));
        }
    });
}
