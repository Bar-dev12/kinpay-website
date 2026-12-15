import PublicLayout from '@/Layouts/PublicLayout';
import {
    ArrowRightLeft,
    CreditCard,
    Smartphone,
    Globe,
    Wallet,
    ShieldCheck,
    Download,
    Landmark,
    Nfc,
    Bitcoin,
    type LucideIcon,
} from 'lucide-react';
import { BoutonsBoutiques, BoutonsCompte, CARTE_CADRE, CONTENEUR, bande, useBoutiquesDisponibles } from '@/Components/Blocs';
import Entete from '@/Components/Entete';
import SectionsTransactions from '@/Components/transactions/SectionsTransactions';
import { COMPANY } from '@/config/company';
import Footer from '@/Components/Footer';
import LogoService, { fondLogo } from '@/Components/LogoService';
import { type CleLogo } from '@/config/logos';

/** Services dont le logo est fourni (public/images/logos) ; les autres gardent leur pictogramme. */
const LOGOS_SERVICES: Partial<Record<string, CleLogo>> = {
    visa: 'visa',
    alibaba: 'alibaba',
    'western-union': 'western-union',
    ria: 'ria',
    paypal: 'paypal',
};

type Transaction = {
    id: string;
    title: string;
    icon: LucideIcon;
    /** Illustration du service ; sans elle, son logo, son image ou son pictogramme est montré à la place. */
    image?: string;
    /** Image du service présente dans le dépôt, montrée quand il n'a ni illustration ni logo. */
    visuel?: string;
    description: string;
    benefits: string[];
};

// Même ordre que « Nos services » sur l'accueil.
const transactions: Transaction[] = [
    {
        id: 'paiement',
        title: 'Paiement',
        icon: CreditCard,
        image: '/images/transactions/paiement-kinpay.png',
        description:
            `Réglez vos factures, achats et services directement depuis votre portefeuille ${COMPANY.name}.`,
        benefits: [
            'Paiement instantané',
            'Historique complet',
            'Sécurité renforcée',
            'Disponible 24h/24',
        ],
    },
    {
        id: 'transfert',
        title: "Transfert d'argent",
        icon: ArrowRightLeft,
        image: '/images/transactions/transfert-kinpay.png',
        description:
            `Envoyez et recevez de l'argent entre utilisateurs ${COMPANY.name} en quelques secondes.`,
        benefits: [
            'Transfert instantané',
            'Notifications en temps réel',
            'Faibles frais',
            'Historique détaillé',
        ],
    },
    {
        id: 'visa',
        title: 'Carte Visa virtuelle',
        icon: CreditCard,
        image: '/images/transactions/carte-visa-virtuelle.png',
        description:
            'Effectuez vos achats en ligne et payez vos abonnements internationaux.',
        benefits: [
            'Netflix',
            'ChatGPT',
            'Hébergement Web',
            'Achats internationaux',
        ],
    },
    {
        id: 'virement-bancaire',
        title: 'Virement bancaire',
        icon: Landmark,
        description: `Payez par virement bancaire depuis ${COMPANY.name}.`,
        benefits: [`Depuis l'application ${COMPANY.name}`, 'Visible dans votre historique'],
    },
    {
        id: 'alibaba',
        title: 'Alibaba & AliExpress',
        icon: Globe,
        image: '/images/transactions/Alibaba&AliExpress2.png',
        description:
            `Payez vos commandes Alibaba et AliExpress directement depuis ${COMPANY.name}.`,
        benefits: [
            'Paiement sécurisé',
            'Commandes internationales',
            'Suivi simplifié',
            'Transactions rapides',
        ],
    },
    {
        id: 'esim',
        title: 'E-SIM Internationale',
        icon: Smartphone,
        image: '/images/transactions/e-sim.png',
        description:
            'Restez connecté partout dans le monde sans carte SIM physique.',
        benefits: [
            'Activation rapide',
            'Voyage',
            'Internet mobile',
            'Couverture mondiale',
        ],
    },
    {
        id: 'mobile-money',
        title: 'Mobile Money',
        icon: Smartphone,
        image: '/images/transactions/services-kinpay.png',
        description:
            'Déposez, retirez et rechargez votre compte grâce aux opérateurs partenaires.',
        benefits: [
            'Dépôt',
            'Retrait',
            'Recharge',
            'Disponibilité permanente',
        ],
    },
    {
        id: 'puce-nfc',
        title: 'Puce NFC',
        icon: Nfc,
        description: `Payez par puce NFC avec ${COMPANY.name}.`,
        benefits: [`Depuis l'application ${COMPANY.name}`, 'Visible dans votre historique'],
    },
    {
        id: 'crypto',
        title: 'Crypto',
        icon: Bitcoin,
        visuel: '/images/paiements/bitcoin.svg',
        description: `Accédez au service Crypto depuis ${COMPANY.name}.`,
        benefits: [`Depuis l'application ${COMPANY.name}`],
    },
    {
        id: 'western-union',
        title: 'Western Union',
        icon: Wallet,
        image: '/images/transactions/Western-Union2.png',
        description:
            "Recevez et envoyez de l'argent à travers le réseau Western Union.",
        benefits: [
            'Portée internationale',
            'Rapide',
            'Sécurisé',
            'Fiable',
        ],
    },
    {
        id: 'ria',
        title: 'Ria Money Transfer',
        icon: Wallet,
        image: '/images/transactions/ria2.png',
        description:
            "Accédez aux services de transfert d'argent internationaux via Ria.",
        benefits: [
            'Transferts mondiaux',
            'Rapidité',
            'Sécurité',
            'Accessibilité',
        ],
    },
    {
        id: 'paypal',
        title: 'PayPal',
        icon: Wallet,
        description: `Utilisez PayPal depuis votre compte ${COMPANY.name}.`,
        benefits: [`Depuis l'application ${COMPANY.name}`, 'Visible dans votre historique'],
    },
];

export default function Transactions() {
    const boutiques = useBoutiquesDisponibles();
    return (
        <PublicLayout>
            <Entete />

            {/* HERO */}
            <section className="bg-[#F7F9FC] py-14 md:py-20 relative overflow-hidden"
                    style={{backgroundImage: "url('/images/transactions/transaction-bg.png')",
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat',
                    }}>
                <div className="mx-auto max-w-[1280px] px-4 md:px-6 text-center">

                    {/* <span className="inline-flex rounded-full bg-[#0646D8]/10 px-4 py-2 text-sm font-medium text-[#0646D8]">
                        Transactions {COMPANY.name}
                    </span> */}

                    <h1 className="mt-6 text-4xl font-bold text-[#071A4D] md:text-6xl">
                        Toutes vos transactions
                        <span className="block text-[#0646D8]">
                            dans une seule application
                        </span>
                    </h1>

                    <p className="mx-auto mt-6 max-w-3xl text-lg text-[#667085]">
                        Transférez, payez, recevez, achetez en ligne et
                        accédez à des services financiers internationaux
                        depuis {COMPANY.name}.
                    </p>

                </div>
            </section>

            {/* NAVIGATION */}
            <section className="sticky top-0 z-20 border-b bg-white/95 backdrop-blur">
                <div className="mx-auto max-w-[1280px] overflow-x-auto px-4 md:px-6">
                    <div className="flex min-w-max gap-6 py-4">
                        {transactions.map((item) => (
                            <a
                                key={item.id}
                                href={`#${item.id}`}
                                className="whitespace-nowrap text-sm font-medium text-[#071A4D] hover:text-[#0646D8]"
                            >
                                {item.title}
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            {/* SECTIONS */}
            <section data-bloc="" className={bande('blanc')}>
                <div className={CONTENEUR}>

                    <div className="space-y-4">

                        {transactions.map((item, index) => {
                            const Icon = item.icon;
                            const logo = LOGOS_SERVICES[item.id];

                            return (
                                <div
                                    id={item.id}
                                    key={item.id}
                                    className={`scroll-mt-28 ${CARTE_CADRE} p-5 md:p-8`}
                                >
                                    <div className="grid gap-8 md:grid-cols-2 md:items-center">

                                        <div className={index % 2 ? 'md:order-2' : ''}>

                                            {/* Pastille du service : son logo quand il existe, sinon un pictogramme. */}
                                            {logo ? (
                                                <div className={`mb-5 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl ${fondLogo(logo)}`}>
                                                    <LogoService logo={logo} largeur={44} className="h-11 w-11" />
                                                </div>
                                            ) : (
                                                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0646D8] text-white">
                                                    <Icon size={26} />
                                                </div>
                                            )}

                                            <h2 className="text-3xl font-bold text-[#071A4D]">
                                                {item.title}
                                            </h2>

                                            <p className="mt-4 text-[#667085] leading-7">
                                                {item.description}
                                            </p>

                                            <div className="mt-6 grid gap-3 sm:grid-cols-2">
                                                {item.benefits.map((benefit) => (
                                                    <div
                                                        key={benefit}
                                                        className="flex items-center gap-3 rounded-xl bg-[#F8FAFC] p-3"
                                                    >
                                                        <ShieldCheck
                                                            size={18}
                                                            className="text-[#0646D8]"
                                                        />
                                                        <span className="text-sm font-medium text-[#071A4D]">
                                                            {benefit}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>

                                        </div>

                                        <div className={index % 2 ? 'md:order-1' : ''}>
                                            {item.image ? (
                                                <div className="overflow-hidden rounded-2xl border border-[#EEF2F6] bg-[#F8FAFC]">
                                                    <img
                                                        src={item.image}
                                                        alt={item.title}
                                                        className="h-[280px] w-full object-cover"
                                                    />
                                                </div>
                                            ) : (
                                                // Sans illustration : le logo, l'image ou le pictogramme du service, comme sur la page Services.
                                                <div className="flex h-[280px] items-center justify-center overflow-hidden rounded-2xl border border-[#EEF2F6] bg-[#F8FAFC]">
                                                    {logo ? (
                                                        <span className={`flex h-[132px] w-[176px] max-w-[90%] items-center justify-center overflow-hidden rounded-2xl ${fondLogo(logo)}`}>
                                                            <LogoService logo={logo} largeur={144} className="h-[108px] w-[144px]" />
                                                        </span>
                                                    ) : item.visuel ? (
                                                        <img src={item.visuel} alt="" width={160} height={160} loading="lazy" decoding="async" className="h-40 w-40 object-contain" />
                                                    ) : (
                                                        <span aria-hidden="true" className="flex h-24 w-24 items-center justify-center rounded-3xl bg-[#0646D8]/10 text-[#0646D8]">
                                                            <Icon size={44} strokeWidth={1.5} />
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                    </div>
                                </div>
                            );
                        })}

                    </div>

                </div>
            </section>

            {/* Sections ajoutées : opérations, déroulement, statuts, historique, sécurité, problème */}
            <SectionsTransactions />

            {/* CTA FINAL */}
            <section data-bloc="" className={bande('blanc')}>
                <div className={CONTENEUR}>

                    <div className="rounded-3xl bg-[#0646D8] px-6 py-10 text-center text-white md:px-12 md:py-16">

                        <Download size={48} className="mx-auto" />

                        <h2 className="mt-6 text-3xl font-bold md:text-5xl">
                            Prêt à commencer ?
                        </h2>

                        <p className="mx-auto mt-4 max-w-2xl text-white/80">
                            Téléchargez {COMPANY.name} aujourd'hui et gérez votre argent partout.
                        </p>

                        {/* Boutiques d'applications si leur adresse est réglée ; sinon, les boutons du compte. */}
                        {boutiques ? (
                            <BoutonsBoutiques className="mt-8 justify-center" />
                        ) : (
                            <BoutonsCompte className="mt-8 justify-center" />
                        )}

                    </div>

                </div>
            </section>

            {/* Footer */}
            <Footer />

        </PublicLayout>
    );
}
