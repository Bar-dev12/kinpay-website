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
import { FaApple, FaGooglePlay } from 'react-icons/fa';
import { COMPANY } from '@/config/company';
import { useVitrine } from '@/lib/vitrine';

type SectionProps = {
    id?: string;
    /** Fond de la section : blanc, ou brume (#F7F9FC) pour alterner. */
    fond?: 'blanc' | 'brume';
    titre: string;
    texte?: string;
    children: ReactNode;
};

export function Section({ id, fond = 'blanc', titre, texte, children }: SectionProps) {
    return (
        <section id={id} data-bloc="" className={`scroll-mt-20 py-10 md:py-16 ${fond === 'brume' ? 'bg-[#F7F9FC]' : 'bg-white'}`}>
            <div className="mx-auto max-w-[1280px] px-4 md:px-6">
                <div className="mx-auto mb-7 max-w-3xl text-center md:mb-10">
                    <h2 className="text-2xl font-bold text-[#071A4D] md:text-4xl">{titre}</h2>
                    {texte && <p className="mt-3 text-sm leading-6 text-[#667085] md:text-lg md:leading-8">{texte}</p>}
                </div>
                {children}
            </div>
        </section>
    );
}

/** Carte blanche des nouvelles sections. */
export const CARTE = 'rounded-2xl border border-[#EEF2F6] bg-white p-5 shadow-sm md:p-6';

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

const BOUTIQUES = [
    { cle: 'google_play', nom: 'Google Play', Icone: FaGooglePlay },
    { cle: 'app_store', nom: 'App Store', Icone: FaApple },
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
            {boutiques.map(({ cle, nom, Icone }) => (
                <a
                    key={cle}
                    href={telechargement[cle]}
                    aria-label={textes.compte.boutique_libelle.replace(':marque', COMPANY.name).replace(':boutique', nom)}
                    className="flex h-11 min-w-[150px] items-center justify-center gap-2 rounded-lg bg-black px-4 text-sm font-medium text-white"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <Icone size={16} aria-hidden="true" />
                    {nom}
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
        <section data-bloc="" className="bg-white py-10 md:py-16">
            <div className="mx-auto max-w-[1280px] px-4 md:px-6">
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
