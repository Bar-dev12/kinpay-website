import { Link } from '@inertiajs/react';
import { FaFacebook, FaInstagram, FaLinkedin } from 'react-icons/fa';
import { BoutonsBoutiques, useBoutiquesDisponibles } from '@/Components/Blocs';
import { COMPANY } from '@/config/company';
import { useLiensVitrine, useLogo, useVitrine } from '@/lib/vitrine';

/** Lien du pied de page : 44 px de haut pour le toucher, à toutes les largeurs. */
const LIEN = 'inline-flex min-h-11 min-w-11 items-center rounded-sm transition hover:text-white';
const TITRE = 'font-semibold text-white';
const LISTE = 'mt-2 text-sm text-white/90 md:mt-3';

const RESEAUX = [
    { cle: 'facebook', nom: 'Facebook', Icone: FaFacebook },
    { cle: 'instagram', nom: 'Instagram', Icone: FaInstagram },
    { cle: 'linkedin', nom: 'LinkedIn', Icone: FaLinkedin },
    { cle: 'x', nom: 'X', Icone: null },
] as const;

const LEGAL = ['conditions', 'confidentialite', 'mentions'] as const;

/** Lien du pied de page sur mobile : toute la largeur de sa colonne, 44 px de haut par remplissage. */
const LIEN_MOBILE = 'flex min-h-11 items-center rounded-sm transition hover:text-white';

/**
 * Pied de page, commun à toutes les pages.
 *
 * Sous 768 px, il est compact : logo réduit et phrase d'une ligne, un seul
 * bloc de liens sur deux colonnes sans titre, puis la ligne finale (copyright,
 * pages légales). À partir de 768 px, la disposition en colonnes titrées est
 * conservée, avec la ligne « Nous joindre ».
 *
 * Boutiques d'applications, pages légales et réseaux sociaux ne sont affichés
 * que si leur adresse est réglée dans config/vitrine.php.
 */
export default function Footer() {
    const logo = useLogo(108);
    const { legal, reseaux, textes } = useVitrine();
    const liens = useLiensVitrine();
    const boutiques = useBoutiquesDisponibles();
    const pied = textes.pied;
    const pagesLegales = LEGAL.filter((cle) => legal[cle]);
    const reseauxAffiches = RESEAUX.filter((r) => reseaux[r.cle]);

    return (
        <footer className="bg-[#0646D8] text-white">
            <div className="mx-auto max-w-[1280px] px-4 pb-6 pt-6 md:px-6 md:pb-16 md:pt-12">

                {/* Mobile : logo, phrase, liens sur deux colonnes */}
                <div className="md:hidden">

                    <div className="flex items-center gap-3">
                        <img
                            src={logo.src}
                            srcSet={logo.srcSet}
                            sizes="60px"
                            alt={COMPANY.name}
                            width={60}
                            height={40}
                            className="h-10 w-auto shrink-0"
                        />
                        <p className="text-sm text-white/90">
                            {pied.accroche}
                        </p>
                    </div>

                    <nav aria-label={pied.navigation} className="mt-3 grid grid-cols-2 gap-x-6 text-sm text-white/90">
                        <ul>
                            <li>
                                <Link href="/services" className={LIEN_MOBILE}>
                                    {pied.liens.services}
                                </Link>
                            </li>
                            <li>
                                <Link href="/transactions" className={LIEN_MOBILE}>
                                    {pied.liens.transactions}
                                </Link>
                            </li>
                            <li>
                                <Link href="/a-propos" className={LIEN_MOBILE}>
                                    {pied.liens.apropos}
                                </Link>
                            </li>
                        </ul>
                        <ul>
                            <li>
                                <Link href="/help" className={LIEN_MOBILE}>
                                    {pied.liens.aide}
                                </Link>
                            </li>
                            <li>
                                <Link href="/help#contact" className={LIEN_MOBILE}>
                                    {pied.liens.contact}
                                </Link>
                            </li>
                            <li>
                                <a href={liens.inscription} className={LIEN_MOBILE}>
                                    {textes.compte.creer}
                                </a>
                            </li>
                            <li>
                                <a href={liens.connexion} className={LIEN_MOBILE}>
                                    {textes.compte.connexion}
                                </a>
                            </li>
                        </ul>
                    </nav>

                    {boutiques && <BoutonsBoutiques className="mt-3" />}

                </div>

                {/* À partir de 768 px : colonnes titrées */}
                <div className="hidden grid-cols-2 gap-x-6 gap-y-8 md:grid md:gap-y-10 lg:grid-cols-5">

                    {/* Logo */}
                    <div className="col-span-2">

                        <img
                            src={logo.src}
                            srcSet={logo.srcSet}
                            sizes="108px"
                            alt={COMPANY.name}
                            width={108}
                            height={72}
                            className="h-18 w-auto"
                        />

                        <p className="mt-4 max-w-md text-sm leading-6 text-white/90 md:mt-5 md:leading-7">
                            {COMPANY.name} simplifie les paiements,
                            transferts d'argent, Mobile Money,
                            cartes virtuelles et E-SIM dans une
                            seule application.
                        </p>

                    </div>

                    {/* Produits */}
                    <div>

                        <h3 className={TITRE}>
                            Produits
                        </h3>

                        <ul className={LISTE}>

                            <li>
                                <Link href="/services" className={LIEN}>
                                    Paiements
                                </Link>
                            </li>

                            <li>
                                <Link href="/services" className={LIEN}>
                                    Transferts
                                </Link>
                            </li>

                            <li>
                                <Link href="/services" className={LIEN}>
                                    Mobile Money
                                </Link>
                            </li>

                            <li>
                                <Link href="/services" className={LIEN}>
                                    E-SIM
                                </Link>
                            </li>

                        </ul>

                    </div>

                    {/* Entreprise */}
                    <div>

                        <h3 className={TITRE}>
                            Entreprise
                        </h3>

                        <ul className={LISTE}>

                            <li>
                                <Link href="/a-propos" className={LIEN}>
                                    À propos
                                </Link>
                            </li>

                            <li>
                                <Link href="/help#contact" className={LIEN}>
                                    Contact
                                </Link>
                            </li>

                            <li>
                                <Link href="/help" className={LIEN}>
                                    Centre d'aide
                                </Link>
                            </li>

                        </ul>

                    </div>

                    {/* Compte, puis boutiques d'applications quand elles ont une adresse */}
                    <div className="col-span-2 lg:col-span-1">

                        <h3 className={TITRE}>
                            {pied.compte.titre}
                        </h3>

                        <ul className={`${LISTE} flex gap-x-6 lg:block`}>
                            <li>
                                <a href={liens.inscription} className={LIEN}>
                                    {textes.compte.creer}
                                </a>
                            </li>
                            <li>
                                <a href={liens.connexion} className={LIEN}>
                                    {textes.compte.connexion}
                                </a>
                            </li>
                        </ul>

                        {boutiques && (
                            <>
                                <h3 className={`${TITRE} mt-5`}>
                                    Télécharger
                                </h3>
                                <BoutonsBoutiques className="mt-3 lg:flex-col" />
                            </>
                        )}

                    </div>

                </div>

                {/* Contact et informations légales */}
                <div className="mt-8 hidden gap-x-6 gap-y-6 border-t border-white/15 pt-6 md:grid md:grid-cols-2">

                    <div>
                        <h3 className={TITRE}>
                            {pied.contact.titre}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-white/90">
                            {pied.contact.texte}
                        </p>
                        <Link href="/help#contact" className={`${LIEN} text-sm font-semibold text-white underline decoration-white/50 underline-offset-4`}>
                            {pied.contact.lien}
                        </Link>
                    </div>

                    {pagesLegales.length > 0 && (
                        <div>
                            <h3 className={TITRE}>
                                {pied.legal.titre}
                            </h3>
                            <ul className={LISTE}>
                                {pagesLegales.map((cle) => (
                                    <li key={cle}>
                                        <a href={legal[cle]} className={LIEN}>
                                            {pied.legal[cle]}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                </div>

                {/* Ligne finale : copyright, pages légales (mobile) et réseaux sociaux qui ont une adresse */}
                <div className="mt-6 flex flex-col gap-2 border-t border-white/15 pt-5 text-sm text-white/90 max-md:mt-3 max-md:gap-0 max-md:pt-3 max-md:text-[13px] md:flex-row md:items-center md:justify-between">

                    <p>
                        © {new Date().getFullYear()} {COMPANY.name}.
                        Tous droits réservés.
                    </p>

                    {pagesLegales.length > 0 && (
                        <ul aria-label={pied.legal.titre} className="flex flex-wrap gap-x-5 md:hidden">
                            {pagesLegales.map((cle) => (
                                <li key={cle}>
                                    <a href={legal[cle]} className={LIEN}>
                                        {pied.legal[cle]}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}

                    {reseauxAffiches.length > 0 && (
                        <ul aria-label={pied.reseaux} className="flex flex-wrap gap-x-6 text-sm">
                            {reseauxAffiches.map(({ cle, nom, Icone }) => (
                                <li key={cle}>
                                    <a
                                        href={reseaux[cle]}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`${nom} ${pied.nouvel_onglet}`}
                                        className={`${LIEN} gap-2`}
                                    >
                                        {Icone && <Icone size={18} aria-hidden="true" />}
                                        <span>{nom}</span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}

                </div>

            </div>
        </footer>
    );
}
