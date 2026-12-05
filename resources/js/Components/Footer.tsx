import { Link } from '@inertiajs/react';
import { COMPANY } from '@/config/company';
import { APP_LINKS } from '@/config/app-links';
import { useLogo } from '@/lib/vitrine';
import {
    FaGooglePlay,
    FaApple,
    FaLinkedin,
    FaInstagram,
    FaFacebook
} from 'react-icons/fa';
// import {
//     Facebook,
//     Instagram,
// } from 'lucide-react';

/** Lien du pied de page : 44 px de haut pour le toucher, à partir de 768 px. */
const LIEN = 'inline-flex items-center rounded-sm transition hover:text-white md:min-h-11 md:min-w-11';

/**
 * Pied de page. Sur mobile, une seule colonne : logo, Produits, Entreprise et
 * Télécharger l'un sous l'autre, boutons de téléchargement empilés.
 */
export default function Footer() {
    const logo = useLogo(108);
    return (
        <footer className="bg-[#0646D8] text-white">
            <div className="mx-auto max-w-[1280px] px-4 pb-16 pt-12 md:px-6">

                <div className="grid gap-10 md:grid-cols-2 md:gap-x-6 md:gap-y-10 lg:grid-cols-5">

                    {/* Logo */}
                    <div className="md:col-span-2">

                        <img
                            src={logo.src}
                            srcSet={logo.srcSet}
                            sizes="108px"
                            alt={COMPANY.name}
                            width={108}
                            height={72}
                            className="h-18 w-auto"
                        />

                        <p className="mt-5 max-w-md text-sm leading-7 text-white/70 md:text-white/90">
                            {COMPANY.name} simplifie les paiements,
                            transferts d'argent, Mobile Money,
                            cartes virtuelles et E-SIM dans une
                            seule application.
                        </p>

                    </div>

                    {/* Produits */}
                    <div>

                        <h3 className="font-semibold">
                            Produits
                        </h3>

                        <ul className="mt-5 space-y-3 text-sm text-white/70 md:mt-3 md:space-y-0 md:text-white/90">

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

                        <h3 className="font-semibold">
                            Entreprise
                        </h3>

                        <ul className="mt-5 space-y-3 text-sm text-white/70 md:mt-3 md:space-y-0 md:text-white/90">

                            <li>
                                <Link href="/about" className={LIEN}>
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

                    {/* Application */}
                    <div className="md:col-span-2 lg:col-span-1">

                        <h3 className="font-semibold">
                            Télécharger
                        </h3>

                        <div className="mt-5 space-y-3 md:mt-4 md:flex md:flex-wrap md:gap-3 md:space-y-0 lg:flex-col">

                            {/* Google Play */}
                            <a
                                href={APP_LINKS.googlePlay}
                                className="flex h-11 w-[160px] items-center justify-center gap-2 rounded-lg bg-black px-3 text-sm text-white transition hover:scale-[1.03]"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <FaGooglePlay size={16} />
                                Google Play
                            </a>

                            {/* App Store */}
                            <a
                                href={APP_LINKS.appStore}
                                className="flex h-11 w-[160px] items-center justify-center gap-2 rounded-lg bg-black px-3 text-sm text-white transition hover:scale-[1.03]"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <FaApple size={16} />
                                App Store
                            </a>

                        </div>

                    </div>

                </div>

                <div className="my-10 h-px bg-white/10" />

                <div className="flex flex-col gap-4 text-sm text-white/60 md:flex-row md:items-center md:justify-between md:text-white/90">

                    <p>
                        © {new Date().getFullYear()} {COMPANY.name}.
                        Tous droits réservés.
                    </p>

                    <div className="flex gap-6 md:-my-3 md:flex-wrap md:gap-x-6 md:gap-y-0">

                        <a
                            href={COMPANY.facebook}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 rounded-sm transition hover:text-white md:min-h-11 md:py-3"
                        >
                            <FaFacebook size={18} />
                            <span>Facebook</span>
                        </a>

                        <a
                            href={COMPANY.instagram}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 rounded-sm transition hover:text-white md:min-h-11 md:py-3"
                        >
                            <FaInstagram size={18} />
                            <span>Instagram</span>
                        </a>

                        <a
                            href={COMPANY.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 rounded-sm transition hover:text-white md:min-h-11 md:py-3"
                        >
                            <FaLinkedin size={18} />
                            <span>LinkedIn</span>
                        </a>

                    </div>

                </div>

            </div>
        </footer>
    );
}
