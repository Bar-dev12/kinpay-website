/**
 * Blocs communs des sections ajoutées au site : section titrée, lien fléché,
 * boutons du compte et des boutiques d'applications.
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
 * Langage visuel des sections :
 * bandes alternées blanc / brume, même rythme vertical, conteneur de 1152 px,
 * tête centrée (badge facultatif, titre, sous-titre), cartes blanches arrondies
 * à ombre pleine décalée, pastilles et tuiles en relief. Couleurs, rayons et
 * ombres : jetons de resources/css/app.css.
 */

/** Conteneur des sections. */
export const CONTENEUR = 'mx-auto max-w-6xl px-4 md:px-6';

/** Rythme vertical d'une bande. */
export const RYTHME = 'py-14 md:py-20 lg:py-24';

/** Fonds des bandes, à alterner d'une section à la suivante. */
export const FONDS = { blanc: 'bg-white', brume: 'bg-brume' } as const;
export type Fond = keyof typeof FONDS;

/** Classes d'une bande de section complète. La lumière qui traverse un mot clé du titre est coupée au bord de la bande. */
export const bande = (fond: Fond = 'blanc') => `scroll-mt-20 overflow-x-clip ${RYTHME} ${FONDS[fond]}`;

/** Badge de tête de section (petit libellé au-dessus du titre). */
export const BADGE =
    'inline-flex items-center gap-1.5 rounded-full border border-marine/10 bg-white px-3 py-1 text-[13px] font-semibold text-marque';

/** Puce de texte dans une carte (moyen de paiement, avantage…). */
export const PUCE = 'rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[13px] font-medium text-[#0538AD]';

/** Cadre d'une carte, sans marge intérieure (pour les cartes à image ou à disposition propre). */
export const CARTE_CADRE =
    'carte-section rounded-carte border border-[#DCE7FD] bg-white shadow-carte transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-marque/20 hover:shadow-carte-survol';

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
    /** Classes ajoutées au titre (couleur sur un panneau sombre). */
    classeTitre?: string;
};

/** Tête de section : badge facultatif, titre, sous-titre, centrés. */
export function TeteSection({ badge, titre, texte, compacte = false, className = '', classeTitre = '' }: TeteProps) {
    return (
        <div className={`tete-section mx-auto max-w-3xl text-center ${compacte ? 'mb-2.5' : 'mb-10'} md:mb-14 ${className}`}>
            {badge && <span className={`${BADGE} mb-4`}>{badge}</span>}
            <h2 className={`${compacte ? 'titre-section-compact' : 'titre-section'} text-marine ${classeTitre}`}>{titre}</h2>
            {texte && <p className="mx-auto mt-4 max-w-2xl text-base leading-6 text-texte md:mt-5 md:text-lg md:leading-7">{texte}</p>}
        </div>
    );
}

type SectionProps = {
    id?: string;
    /** Fond de la bande : blanc, ou brume (#EAF1FF) pour alterner. */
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

/** Pastille d'un pictogramme : tuile claire en relief. */
export function Pastille({ children }: { children: ReactNode }) {
    return (
        <div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-tuile bg-nacre text-marque shadow-relief">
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

const STYLES_BOUTON = {
    /** Action principale sur fond clair. */
    marque: 'bg-[#0646D8] text-white hover:bg-electrique active:bg-marque-appuye',
    /** Action secondaire sur fond clair. */
    contour: 'border border-marque/40 bg-white text-marque hover:border-marque hover:bg-[#EEF4FF]',
    /** Action principale sur fond sombre. */
    or: 'bg-or text-nuit hover:bg-or-clair',
} as const;

/** Bouton vers l'application de compte (adresse extérieure, réglée dans config/vitrine.php). */
export function Bouton({ href, style = 'marque', children }: { href: string; style?: keyof typeof STYLES_BOUTON; children: ReactNode }) {
    return (
        <a
            href={href}
            className={`inline-flex h-12 items-center justify-center whitespace-nowrap rounded-xl px-6 text-base font-semibold transition-colors ${STYLES_BOUTON[style]}`}
        >
            {children}
        </a>
    );
}

/** Action secondaire : lien simple à côté d'un bouton, vers une page du site. */
export function LienSimple({ href, clair = false, libelle, children }: { href: string; clair?: boolean; libelle?: string; children: ReactNode }) {
    return (
        <Link
            href={href}
            aria-label={libelle}
            className={`inline-flex min-h-11 items-center rounded-sm text-base font-semibold underline decoration-2 underline-offset-[6px] transition-[text-decoration-color] duration-200 hover:decoration-current ${
                clair ? 'text-white decoration-white/35' : 'text-marque decoration-marque/30'
            }`}
        >
            {children}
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

/** Boutons « Créer un compte » et « Se connecter », sur fond clair. */
export function BoutonsCompte({ className = '' }: { className?: string }) {
    const { liens, textes } = useVitrine();
    return (
        <div className={`flex flex-col gap-3 sm:flex-row ${className}`}>
            <Bouton href={liens.inscription}>{textes.compte.creer}</Bouton>
            <Bouton href={liens.connexion} style="contour">
                {textes.compte.connexion}
            </Bouton>
        </div>
    );
}
