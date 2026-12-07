import { Link } from '@inertiajs/react';
import { FaFacebook, FaInstagram, FaLinkedin } from 'react-icons/fa';
import { BoutonsBoutiques, useBoutiquesDisponibles } from '@/Components/Blocs';
import { COMPANY } from '@/config/company';
import { useLogo, useVitrine } from '@/lib/vitrine';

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

/**
 * Pied de page, commun à toutes les pages.
 *
 * Sur mobile : logo et phrase d'accroche, puis les liens sur deux colonnes
 * (Produits, Entreprise), le compte, le contact, les informations légales et
 * le copyright. Sur ordinateur, la disposition en cinq colonnes est conservée.
 *
 * Boutiques d'applications, pages légales et réseaux sociaux ne sont affichés
 * que si leur adresse est réglée dans config/vitrine.php.
 */
export default function Footer() {
    const logo = useLogo(108);
    const { liens, legal, reseaux, textes } = useVitrine();
    const boutiques = useBoutiquesDisponibles();
    const pied = textes.pied;
    const pagesLegales = LEGAL.filter((cle) => legal[cle]);
    const reseauxAffiches = RESEAUX.filter((r) => reseaux[r.cle]);

    return (
        <footer className="bg-[#0646D8] text-white">
            <div className="mx-auto max-w-[1280px] px-4 pb-10 pt-10 md:px-6 md:pb-16 md:pt-12">

                <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:gap-y-10 lg:grid-cols-5">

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
                <div className="mt-8 grid gap-x-6 gap-y-6 border-t border-white/15 pt-6 md:grid-cols-2">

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

                <div className="mt-6 flex flex-col gap-2 border-t border-white/15 pt-5 text-sm text-white/90 md:flex-row md:items-center md:justify-between">

                    <p>
                        © {new Date().getFullYear()} {COMPANY.name}.
                        Tous droits réservés.
                    </p>

                    {reseauxAffiches.length > 0 && (
                        <ul aria-label={pied.reseaux} className="flex flex-wrap gap-x-6">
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
