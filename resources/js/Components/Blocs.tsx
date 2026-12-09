/**
 * Blocs communs des sections ajoutées au site : section titrée, lien fléché,
 * panneau d'ouverture de compte, boutons des boutiques d'applications.
 *
 * Leur structure suit celle des pages existantes, pour recevoir le même
 * mouvement (Components/motion/regles.ts) : titres révélés, blocs d'une
 * grille en cascade, cartes à projecteur. Textes de 13 px au moins et cibles
 * de toucher de 44 px au moins, à toutes les largeurs.
 */
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { type ReactNode } from 'react';
import { COMPANY } from '@/config/company';
import { useVitrine } from '@/lib/vitrine';

/*
 * Langage visuel des sections, tiré de la section Couverture de l'accueil
 * (règles détaillées dans docs/style-sections/RAPPORT.md) :
 * bandes alternées blanc / brume, même rythme vertical, conteneur de 1152 px,
 * tête centrée (badge facultatif, titre, sous-titre), cartes blanches arrondies
 * à filet clair, ombre légère, élévation bleue au survol.
 */

/** Conteneur des sections. */
export const CONTENEUR = 'mx-auto max-w-6xl px-4 md:px-6';

/** Rythme vertical d'une bande. */
export const RYTHME = 'py-10 md:py-16';

/** Fonds des bandes, à alterner d'une section à la suivante. */
export const FONDS = { blanc: 'bg-white', brume: 'bg-[#F7F9FC]' } as const;
export type Fond = keyof typeof FONDS;

/** Classes d'une bande de section complète. */
export const bande = (fond: Fond = 'blanc') => `scroll-mt-20 ${RYTHME} ${FONDS[fond]}`;

/** Badge de tête de section (petit libellé au-dessus du titre). */
export const BADGE =
    'inline-flex items-center gap-1.5 rounded-full border border-[#071A4D]/10 bg-white px-3 py-1 text-[13px] font-semibold text-[#0646D8]';

/** Puce de texte dans une carte (moyen de paiement, avantage…). */
export const PUCE = 'rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[13px] font-medium text-[#0538AD]';

/** Ombre bleue des cartes survolées. */
const OMBRE_SURVOL = 'hover:shadow-[0_20px_60px_-15px_rgba(6,70,216,0.25),0_8px_20px_-8px_rgba(6,70,216,0.12)]';

/** Cadre d'une carte, sans marge intérieure (pour les cartes à image ou à disposition propre). */
export const CARTE_CADRE = `carte-section rounded-2xl border border-[#EEF2F6] bg-white shadow-sm transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-1.5 hover:border-[#0646D8]/20 ${OMBRE_SURVOL}`;

/** Carte blanche des sections. */
export const CARTE = `${CARTE_CADRE} p-5`;

/** Bouton rond de 44 px (pagination, lecture). */
export const BOUTON_ROND =
    'flex h-11 w-11 items-center justify-center rounded-full border border-[#071A4D]/10 bg-white text-[#071A4D] transition-colors hover:bg-[#EEF4FF] disabled:cursor-not-allowed disabled:opacity-30';

type TeteProps = {
    badge?: ReactNode;
    titre: ReactNode;
    texte?: ReactNode;
    /** Petites tailles sous 768 px (sections serrées sous le hero, où les chiffres clés doivent rester visibles). */
    compacte?: boolean;
    className?: string;
};

/** Tête de section : badge facultatif, titre, sous-titre, centrés. */
export function TeteSection({ badge, titre, texte, compacte = false, className = '' }: TeteProps) {
    return (
        <div className={`tete-section mx-auto max-w-2xl text-center ${compacte ? 'mb-2.5' : 'mb-10'} md:mb-14 ${className}`}>
            {badge && <span className={BADGE}>{badge}</span>}
            <h2
                className={`${badge ? (compacte ? 'mt-2 md:mt-4' : 'mt-4') : ''} font-bold text-[#071A4D] ${
                    compacte ? 'text-lg leading-6 md:text-4xl md:leading-tight' : 'text-2xl md:text-4xl'
                }`}
            >
                {titre}
            </h2>
            {texte && <p className="mt-3 text-sm leading-6 text-[#667085] md:text-lg md:leading-8">{texte}</p>}
        </div>
    );
}

type SectionProps = {
    id?: string;
    /** Fond de la bande : blanc, ou brume (#F7F9FC) pour alterner. */
    fond?: Fond;
    badge?: ReactNode;
    titre: ReactNode;
    texte?: ReactNode;
    children: ReactNode;
};

export function Section({ id, fond = 'blanc', badge, titre, texte, children }: SectionProps) {
    return (
        <section id={id} data-bloc="" className={bande(fond)}>
            <div className={CONTENEUR}>
                <TeteSection badge={badge} titre={titre} texte={texte} />
                {children}
            </div>
        </section>
    );
}

/** Pastille d'un pictogramme, en bleu de marque très clair. */
export function Pastille({ children }: { children: ReactNode }) {
    return (
        <div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0646D8]/10 text-[#0646D8]">
            {children}
        </div>
    );
}

const LIEN_FLECHE =
    'inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-[#0646D8] underline decoration-[#0646D8]/30 underline-offset-4 transition hover:decoration-[#0646D8]';

/** Lien fléché : vers une page du site (navigation sans rechargement) ou vers une adresse extérieure. */
export function LienFleche({ href, externe = false, children }: { href: string; externe?: boolean; children: ReactNode }) {
    const contenu = (
        <>
            {children}
            <ArrowRight size={16} aria-hidden="true" />
        </>
    );
    return externe ? (
        <a href={href} className={LIEN_FLECHE}>
            {contenu}
        </a>
    ) : (
        <Link href={href} className={LIEN_FLECHE}>
            {contenu}
        </Link>
    );
}

/**
 * Badges des boutiques (« Télécharger sur Google Play / App Store »), fournis
 * par le client : public/images/appstore.PNG et playstore.PNG, détourés et
 * déclinés en WebP dans public/images/boutiques. Le texte du badge est dans
 * l'image : le lien qui l'entoure porte le libellé accessible.
 */
const BADGES = {
    'google-play': { largeur: 480, hauteur: 129 },
    'app-store': { largeur: 480, hauteur: 126 },
} as const;

export function BadgeBoutique({ boutique, className = '' }: { boutique: keyof typeof BADGES; className?: string }) {
    const { largeur, hauteur } = BADGES[boutique];
    const chemin = (l: number) => `/images/boutiques/${boutique}-${l}.webp`;
    return (
        <img
            src={chemin(320)}
            srcSet={[160, 320, 480].map((l) => `${chemin(l)} ${l}w`).join(', ')}
            sizes="(min-width: 768px) 185px, 100px"
            width={largeur}
            height={hauteur}
            alt=""
            decoding="async"
            className={className}
        />
    );
}

const BOUTIQUES = [
    { cle: 'google_play', nom: 'Google Play', badge: 'google-play' },
    { cle: 'app_store', nom: 'App Store', badge: 'app-store' },
] as const;

/**
 * Boutons des boutiques d'applications. Seules les boutiques dont l'adresse
 * est réglée (config/vitrine.php) sont affichées ; sans aucune adresse, rien
 * n'est rendu.
 */
export function BoutonsBoutiques({ className = '' }: { className?: string }) {
    const { telechargement, textes } = useVitrine();
    const boutiques = BOUTIQUES.filter((b) => telechargement[b.cle]);
    if (!boutiques.length) return null;
    return (
        <div className={`flex flex-wrap gap-3 ${className}`}>
            {boutiques.map(({ cle, nom, badge }) => (
                <a
                    key={cle}
                    href={telechargement[cle]}
                    aria-label={textes.compte.boutique_libelle.replace(':marque', COMPANY.name).replace(':boutique', nom)}
                    className="inline-flex h-11 rounded-lg transition-transform hover:scale-[1.03]"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <BadgeBoutique boutique={badge} className="h-full w-auto" />
                </a>
            ))}
        </div>
    );
}

/** Vrai quand au moins une boutique d'applications a une adresse réglée. */
export function useBoutiquesDisponibles(): boolean {
    const { telechargement } = useVitrine();
    return BOUTIQUES.some((b) => telechargement[b.cle]);
}

/** Boutons « Créer un compte » et « Se connecter », sur fond bleu. */
export function BoutonsCompte({ className = '' }: { className?: string }) {
    const { liens, textes } = useVitrine();
    return (
        <div className={`flex flex-col gap-3 sm:flex-row ${className}`}>
            <a
                href={liens.inscription}
                className="flex h-12 items-center justify-center rounded-xl bg-white px-6 text-base font-semibold text-[#0646D8] transition hover:bg-[#EEF4FF]"
            >
                {textes.compte.creer}
            </a>
            <a
                href={liens.connexion}
                className="flex h-12 items-center justify-center rounded-xl border border-white/60 px-6 text-base font-semibold text-white transition hover:border-white hover:bg-white/10"
            >
                {textes.compte.connexion}
            </a>
        </div>
    );
}

/**
 * Panneau bleu d'ouverture de compte : titre, texte, les deux boutons du
 * compte, puis les boutiques d'applications quand elles ont une adresse.
 */
export function PanneauCompte({ titre, texte }: { titre: string; texte?: string }) {
    const { textes } = useVitrine();
    const boutiques = useBoutiquesDisponibles();
    return (
        <section data-bloc="" className={bande('blanc')}>
            <div className={CONTENEUR}>
                <div className="rounded-3xl bg-[#0646D8] px-6 py-10 text-center text-white md:px-12 md:py-14">
                    <h2 className="text-2xl font-bold md:text-4xl">{titre}</h2>
                    {texte && <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-white/90 md:text-lg md:leading-8">{texte}</p>}
                    <BoutonsCompte className="mt-7 justify-center" />
                    {boutiques && (
                        <div className="mt-8 border-t border-white/20 pt-6">
                            <p className="text-sm font-semibold">{textes.compte.boutiques}</p>
                            <BoutonsBoutiques className="mt-3 justify-center" />
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
