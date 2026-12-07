import { Menu, UserCircle, X } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Globe, ChevronDown } from 'lucide-react';
import { FaGooglePlay, FaApple } from 'react-icons/fa';
import { COMPANY } from '@/config/company';
import { useLiensVitrine, useLogo, useVitrine } from '@/lib/vitrine';
import MenuDeroulant from './MenuDeroulant';

const navigation = [
    { label: 'Accueil', href: '/' },
    { label: 'Services', href: '/services' },
    { label: 'Transactions', href: '/transactions' },
    { label: 'Aide', href: '/help' },
    { label: 'À propos', href: '/a-propos' },
];

type MenuOuvert = 'telecharger' | 'compte' | 'langue' | null;

/** Panneau blanc des menus déroulants. */
const PANNEAU = 'absolute top-full z-10 mt-2 overflow-hidden rounded-xl border border-[#EEF2F6] bg-white text-[#0646D8] shadow-lg';
/** Entrée d'un menu déroulant : 44 px de haut au moins. */
const ENTREE = 'flex min-h-11 w-full items-center gap-3 px-4 py-3 text-left text-sm font-semibold transition hover:bg-[#0646D8]/[0.06]';

export default function Navbar() {
    const { url } = usePage();
    const liens = useLiensVitrine();
    const { telechargement } = useVitrine();
    const logo = useLogo(84);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [menu, setMenu] = useState<MenuOuvert>(null);
    const fermer = useCallback(() => setMenu(null), []);
    const basculer = (nom: Exclude<MenuOuvert, null>) => () => setMenu((m) => (m === nom ? null : nom));
    const isActive = (href: string) => {
        if (href === '/') {
            return url === '/';
        }

        return url.startsWith(href);
    };

    // Boutiques d'applications : seules celles dont l'adresse est réglée (config/vitrine.php).
    // Sans aucune adresse, le menu « Télécharger l'app » n'est pas affiché.
    const boutiques = [
        { nom: 'Google Play', href: telechargement.google_play, Icone: FaGooglePlay },
        { nom: 'App Store', href: telechargement.app_store, Icone: FaApple },
    ].filter((b) => b.href);
    const telechargements = boutiques.map(({ nom, href, Icone }) => (
        <a key={nom} href={href} className={ENTREE} target="_blank" rel="noopener noreferrer">
            <Icone className="text-[#0646D8]" aria-hidden="true" />
            <span>{nom}</span>
        </a>
    ));

    return (
        <header className="relative z-50 bg-[#0646D8] text-white">
            <div className="mx-auto flex h-[60px] max-w-[1280px] items-center justify-between px-4 sm:px-6">

                {/* Logo */}
                <Link
                    href="/"
                    className="shrink-0 rounded-md"
                    aria-label="KinPay Cash - Accueil"
                >
                    <img
                        src={logo.src}
                        srcSet={logo.srcSet}
                        sizes="84px"
                        alt={COMPANY.name}
                        width={84}
                        height={56}
                        className="h-14 w-auto sm:h-14"
                    />
                </Link>

                {/* Desktop / tablette / mobile large navigation */}
                <nav className="hidden items-center gap-5 md:flex lg:gap-8">
                    {navigation.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={isActive(item.href) ? 'page' : undefined}
                            className={`relative whitespace-nowrap py-1 text-sm font-semibold transition after:absolute after:inset-x-0 after:-bottom-2 after:h-0.5 after:rounded-full after:transition-opacity ${
                                isActive(item.href)
                                    ? 'text-white after:bg-white'
                                    : 'text-white/90 after:bg-white/50 after:opacity-0 hover:text-white hover:after:opacity-100'
                            }`}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="hidden items-center gap-3 md:flex lg:gap-4">
                    {boutiques.length > 0 && (
                        <MenuDeroulant
                            ouvert={menu === 'telecharger'}
                            basculer={basculer('telecharger')}
                            fermer={fermer}
                            boutonClassName="flex h-11 items-center gap-2 whitespace-nowrap rounded-xl border border-white/40 px-4 text-sm font-semibold text-white transition hover:border-white hover:bg-white/10"
                            panneauClassName={`${PANNEAU} right-0 w-max min-w-44`}
                            declencheur={
                                <>
                                    Télécharger l'app
                                    <ChevronDown size={16} aria-hidden="true" />
                                </>
                            }
                        >
                            {telechargements}
                        </MenuDeroulant>
                    )}

                    <MenuDeroulant
                        ouvert={menu === 'compte'}
                        basculer={basculer('compte')}
                        fermer={fermer}
                        boutonClassName="flex h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-white transition hover:bg-white/10"
                        panneauClassName={`${PANNEAU} right-0 w-48`}
                        declencheur={
                            <>
                                <UserCircle size={18} aria-hidden="true" />
                                <span>Compte</span>
                                <ChevronDown size={14} aria-hidden="true" />
                            </>
                        }
                    >
                        <a href={liens.connexion} className={ENTREE}>
                            Se connecter
                        </a>

                        <a href={liens.inscription} className={ENTREE}>
                            Créer un compte
                        </a>
                    </MenuDeroulant>

                    {/* Accès direct au compte, quand la barre a la place de l'afficher. */}
                    <a
                        href={liens.connexion}
                        className="hidden h-11 items-center whitespace-nowrap rounded-xl px-3 text-sm font-semibold text-white transition hover:bg-white/10 xl:flex"
                    >
                        Se connecter
                    </a>

                    <a
                        href={liens.inscription}
                        className="hidden h-11 items-center whitespace-nowrap rounded-xl bg-white px-5 text-sm font-semibold text-[#0646D8] transition hover:bg-[#EEF4FF] xl:flex"
                    >
                        Créer un compte
                    </a>
                </div>


                {/* Très petit écran : bouton hamburger */}
                <button
                    type="button"
                    aria-label={
                        mobileMenuOpen
                            ? 'Fermer le menu'
                            : 'Ouvrir le menu'
                    }
                    aria-expanded={mobileMenuOpen}
                    aria-controls="menu-mobile"
                    onClick={() => {
                        setMobileMenuOpen(!mobileMenuOpen);
                        setMenu(null);
                    }}
                    className="-mr-1 rounded-lg p-2 transition hover:bg-white/10 md:hidden"
                >
                    {mobileMenuOpen ? (
                        <X size={28} strokeWidth={2} aria-hidden="true" />
                    ) : (
                        <Menu size={28} strokeWidth={2} aria-hidden="true" />
                    )}
                </button>
            </div>

            {/* Ligne dorée sous la barre : décorative, hors du flux. */}
            <span aria-hidden="true" className="ligne-doree" />

            {/* Menu très petit écran */}
            {mobileMenuOpen && (
                <div
                    id="menu-mobile"
                    className="border-t border-white/15 bg-[#06318F] md:hidden"
                    onKeyDown={(e) => {
                        if (e.key === 'Escape' && !menu) {
                            setMobileMenuOpen(false);
                            document.querySelector<HTMLElement>('[aria-controls="menu-mobile"]')?.focus();
                        }
                    }}
                >
                    <nav className="mx-auto max-w-[1280px] px-4 pb-4">
                        <div className="flex flex-col">
                            {navigation.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    aria-current={isActive(item.href) ? 'page' : undefined}
                                    onClick={() =>
                                        setMobileMenuOpen(false)
                                    }
                                    className={`border-b border-white/10 py-4 text-sm font-semibold transition ${
                                        isActive(item.href)
                                            ? 'text-white'
                                            : 'text-white/85 hover:text-white'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            ))}

                            {/* Compte : mêmes liens que la barre sur ordinateur. */}
                            <div className="mt-4 flex flex-col gap-3">
                                <a
                                    href={liens.inscription}
                                    className="flex h-12 items-center justify-center rounded-xl bg-white px-5 text-base font-semibold text-[#0646D8] transition hover:bg-[#EEF4FF]"
                                >
                                    Créer un compte
                                </a>

                                <a
                                    href={liens.connexion}
                                    className="flex h-12 items-center justify-center rounded-xl border border-white/50 px-5 text-base font-semibold text-white transition hover:border-white hover:bg-white/10"
                                >
                                    Se connecter
                                </a>
                            </div>

                            <div className={`mt-3 flex items-center gap-4 ${boutiques.length > 0 ? 'justify-between' : 'justify-end'}`}>
                                {boutiques.length > 0 && (
                                    <MenuDeroulant
                                        ouvert={menu === 'telecharger'}
                                        basculer={basculer('telecharger')}
                                        fermer={fermer}
                                        boutonClassName="flex h-11 items-center gap-2 rounded-xl text-sm font-semibold text-white transition"
                                        panneauClassName={`${PANNEAU} left-0 w-48`}
                                        declencheur={
                                            <>
                                                Télécharger l'app
                                                <ChevronDown size={16} aria-hidden="true" />
                                            </>
                                        }
                                    >
                                        {telechargements}
                                    </MenuDeroulant>
                                )}

                                <MenuDeroulant
                                    ouvert={menu === 'langue'}
                                    basculer={basculer('langue')}
                                    fermer={fermer}
                                    boutonClassName="flex h-11 min-w-16 items-center justify-center gap-1 rounded-xl px-2 text-sm font-semibold text-white"
                                    panneauClassName={`${PANNEAU} right-0 w-40`}
                                    declencheur={
                                        <>
                                            <Globe size={16} aria-hidden="true" />
                                            <span>FR</span>
                                            <ChevronDown size={14} aria-hidden="true" />
                                        </>
                                    }
                                >
                                    <button type="button" className={ENTREE}>
                                        Français
                                    </button>

                                    <button type="button" className={ENTREE}>
                                        English
                                    </button>

                                    <button type="button" className={ENTREE}>
                                        Lingala
                                    </button>
                                </MenuDeroulant>
                            </div>
                        </div>
                    </nav>
                </div>
            )}
        </header>
    );
}
