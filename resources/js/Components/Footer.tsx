import { Link } from '@inertiajs/react';
import { ChevronRight, Info, KeyRound, LifeBuoy, Lock, MousePointerClick, ShieldCheck, type LucideIcon } from 'lucide-react';
import { FaFacebook, FaInstagram, FaLinkedin } from 'react-icons/fa';
import { BoutonsBoutiques, useBoutiquesDisponibles } from '@/Components/Blocs';
import BandePays from '@/Components/pied/BandePays';
import Partenaires from '@/Components/pied/Partenaires';
import { COMPANY } from '@/config/company';
import { useLiensVitrine, useLogo, useVitrine } from '@/lib/vitrine';

/** Lien du pied de page : 44 px de haut pour le toucher, à toutes les largeurs ; toute la largeur de sa colonne sur mobile. */
const LIEN = 'flex min-h-11 items-center gap-1.5 rounded-sm text-sm text-white/90 transition hover:text-white md:inline-flex';

const RESEAUX = [
    { cle: 'facebook', nom: 'Facebook', Icone: FaFacebook },
    { cle: 'instagram', nom: 'Instagram', Icone: FaInstagram },
    { cle: 'linkedin', nom: 'LinkedIn', Icone: FaLinkedin },
    { cle: 'x', nom: 'X', Icone: null },
] as const;

const LEGAL = ['conditions', 'confidentialite', 'mentions'] as const;

const MENTIONS: LucideIcon[] = [ShieldCheck, Lock, KeyRound];

type LienPied = { libelle: string; href: string };

/** Colonne de liens : titre à pastille et liens à chevron ; sous 768 px, les liens seuls. */
function Colonne({ titre, Icone, liens, className }: { titre: string; Icone: LucideIcon; liens: LienPied[]; className: string }) {
    return (
        <div className={className}>
            <h3 className="hidden items-center gap-3 text-base font-semibold text-white md:flex">
                <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 ring-1 ring-inset ring-white/25">
                    <Icone size={17} />
                </span>
                {titre}
            </h3>
            <ul aria-label={titre} className="md:mt-3">
                {liens.map(({ libelle, href }) => {
                    const contenu = (
                        <>
                            <ChevronRight size={15} aria-hidden="true" className="hidden shrink-0 text-or-clair md:block" />
                            {libelle}
                        </>
                    );
                    return (
                        <li key={libelle}>
                            {href.startsWith('/') ? (
                                <Link href={href} className={LIEN}>
                                    {contenu}
                                </Link>
                            ) : (
                                <a href={href} className={LIEN}>
                                    {contenu}
                                </a>
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

/**
 * Pied de page, commun à toutes les pages.
 *
 * À partir de 768 px : logo, phrase et présentation, trois colonnes de liens,
 * les moyens de paiement en logos, puis trois mentions et la ligne de droits.
 * Une carte de l'Afrique en points décore le haut à droite dès 1024 px. Sous
 * 768 px, il est compact : logo et phrase, liens sur deux colonnes sans titre,
 * une zone de logos et la ligne de droits.
 *
 * Le dégradé part du bleu de marque, où finit le paysage de fin de page.
 * Il passe au-dessus de la barre de catégories collante (z-20) de Services et
 * Transactions, qui resterait sinon devant ses liens.
 * Boutiques d'applications, pages légales et réseaux sociaux ne sont affichés
 * que si leur adresse est réglée dans config/vitrine.php.
 */
export default function Footer() {
    const logo = useLogo(108);
    const { legal, reseaux, textes } = useVitrine();
    const liens = useLiensVitrine();
    const boutiques = useBoutiquesDisponibles();
    const { pied, compte } = textes;
    const reseauxAffiches = RESEAUX.filter((r) => reseaux[r.cle]);

    const apropos = [
        { libelle: pied.liens.entreprise, href: '/a-propos' },
        { libelle: pied.liens.services, href: '/services' },
    ];
    const aide = [
        { libelle: pied.liens.aide, href: '/help' },
        { libelle: pied.liens.faq, href: '/#questions' },
        { libelle: pied.liens.contact, href: '/help#contact' },
        { libelle: pied.liens.securite, href: '/#securite' },
    ];
    const rapides = [
        { libelle: compte.creer, href: liens.inscription },
        { libelle: compte.connexion, href: liens.connexion },
        ...LEGAL.flatMap((cle) => (legal[cle] ? [{ libelle: pied.legal[cle], href: legal[cle] }] : [])),
    ];

    return (
        <footer className="relative z-30 overflow-x-clip bg-marine bg-linear-to-b from-marque via-marque-appuye via-35% to-marine text-white">
            <div className="relative mx-auto max-w-[1280px] px-4 pb-3 pt-5 md:px-6 md:pb-8 md:pt-14">
                <img
                    src="/images/decor/afrique-points.svg"
                    alt=""
                    aria-hidden="true"
                    width={422}
                    height={437}
                    loading="lazy"
                    decoding="async"
                    data-pied-carte=""
                    className="pointer-events-none absolute right-0 top-2 hidden h-[400px] w-auto opacity-[0.16] lg:block"
                />

                <div className="relative md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-10 lg:grid-cols-[1.7fr_1fr_1fr_1fr]">
                    <div>
                        <div className="flex items-center gap-3 md:block">
                            <img
                                src={logo.src}
                                srcSet={logo.srcSet}
                                sizes="(min-width: 768px) 108px, 60px"
                                alt={COMPANY.name}
                                width={108}
                                height={72}
                                className="h-10 w-auto shrink-0 md:h-18"
                            />
                            <p className="text-sm text-white md:mt-4 md:text-lg md:font-semibold md:leading-6">{pied.accroche}</p>
                        </div>
                        <p className="mt-3 hidden max-w-[380px] text-sm leading-6 text-white/90 md:block">{pied.presentation}</p>
                    </div>

                    <nav
                        aria-label={pied.navigation}
                        className="mt-2 grid grid-cols-2 grid-rows-[auto_1fr] gap-x-6 md:contents"
                    >
                        <Colonne titre={pied.colonnes.apropos} Icone={Info} liens={apropos} className="" />
                        <Colonne titre={pied.colonnes.aide} Icone={LifeBuoy} liens={aide} className="max-md:col-start-2 max-md:row-span-2 max-md:row-start-1" />
                        <Colonne titre={pied.colonnes.rapides} Icone={MousePointerClick} liens={rapides} className="" />
                    </nav>
                </div>

                {/* Fin filet jaune, estompé vers les bords. */}
                <div aria-hidden="true" data-pied-filet="" className="relative mt-3 h-px bg-linear-to-r from-[#EAB308]/0 via-[#EAB308] to-[#EAB308]/0 md:mt-12" />

                <div className="relative">
                    <Partenaires />
                    <BandePays />
                </div>

                {(boutiques || reseauxAffiches.length > 0) && (
                    <div className="relative mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 md:mt-10">
                        {boutiques && <BoutonsBoutiques />}
                        {reseauxAffiches.length > 0 && (
                            <ul aria-label={pied.reseaux} className="flex flex-wrap gap-x-6">
                                {reseauxAffiches.map(({ cle, nom, Icone }) => (
                                    <li key={cle}>
                                        <a href={reseaux[cle]} target="_blank" rel="noopener noreferrer" aria-label={`${nom} ${pied.nouvel_onglet}`} className={`${LIEN} min-w-11`}>
                                            {Icone && <Icone size={18} aria-hidden="true" />}
                                            <span>{nom}</span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}

                <div className="relative mt-3 flex flex-col gap-5 border-t border-white/15 pt-3 text-[13px] leading-5 text-white/90 md:mt-12 md:pt-6 md:text-sm lg:flex-row lg:items-center lg:justify-between">
                    <ul className="hidden flex-wrap gap-x-7 gap-y-3 md:flex">
                        {pied.mentions.map((mention, i) => {
                            const Icone = MENTIONS[i] ?? ShieldCheck;
                            return (
                                <li key={mention} className="flex items-center gap-2">
                                    <Icone size={18} aria-hidden="true" className="shrink-0 text-or-clair" />
                                    {mention}
                                </li>
                            );
                        })}
                    </ul>
                    <p>{pied.droits.replace(':annee', String(new Date().getFullYear()))}</p>
                </div>
            </div>
        </footer>
    );
}
