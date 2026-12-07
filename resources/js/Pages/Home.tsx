import PublicLayout from '@/Layouts/PublicLayout';
import Entete from '@/Components/Entete';
import {
    ShieldCheck,
    Zap,
    Headphones,
} from 'lucide-react';
import {
    FaGooglePlay,
    FaApple,
} from 'react-icons/fa';
import ServicesSection from '@/Components/home/ServicesSection';
import StatsSection from '@/Components/StatsSection';
import WhyChooseSection from '@/Components/home/WhyChooseSection';
import TrustBar from '@/Components/TrustBar';
import { APP_LINKS } from '@/config/app-links';
import { COMPANY } from '@/config/company';
import Footer from '@/Components/Footer';
import HeroAnimation from '@/Components/home/HeroAnimation';
import SectionsAccueil from '@/Components/home/SectionsAccueil';
import { useLiensVitrine } from '@/lib/vitrine';


export default function Home() {
    const liens = useLiensVitrine();
    const services = [
        {
            title: 'Paiement',
            description: 'Payez vos factures, achats et services en toute sécurité',
            icon: '/images/services/carte-de-credit.png',
            color: 'bg-[#0646D8]',
        },
        {
            title: 'Transfert',
            description: "Envoyez et recevez de l'argent en toute sécurité",
            icon: '/images/services/transaction.png',
            color: 'bg-[#0646D8]',
        },
        {
            title: 'Carte Visa',
            description: 'Payez en ligne en toute sécurité avec votre carte virtuelle',
            icon: '/images/services/visa.png',
            logo: 'visa',
            color: 'bg-[#0646D8]',
        },
        {
            title: 'Alibaba & AliExpress',
            description: 'Payez facilement vos commandes Alibaba et AliExpress.',
            icon: '/images/services/alibaba.svg',
            logo: 'alibaba',
            color: 'bg-[#F97316]',
        },
        {
            title: 'E-SIM',
            description: 'Restez connecté partout dans le monde avec nos E-SIM',
            icon: '/images/services/carte-sim.png',
            color: 'bg-[#10B981]',
        },
        {
            title: 'Mobile Money',
            description: 'Rechargez et utilisez votre Mobile Money facilement',
            icon: '/images/services/mobile-money.png',
            color: 'bg-[#EAB308]',
        },
        {
            title: 'Western Union',
            description: 'Envoyez et recevez de l\'argent avec Western Union',
            icon: '/images/services/western-union.png',
            logo: 'western-union',
            color: 'bg-black',
        },
        {
            title: 'Ria',
            description: 'Transfert d\'argent rapide et fiable avec Ria',
            icon: '/images/services/ria-logo.png',
            logo: 'ria',
            color: 'bg-[#fff]',
        },
    ];

    const stats = [
        { id: 1, value: '25K+', label: 'Utilisateurs', description: 'Utilisateurs actifs' },
        { id: 2, value: '1M+', label: 'Transactions', description: 'Transactions réalisées' },
        { id: 3, value: '99,9%', label: 'Disponibilité', description: 'Service disponible' },
        { id: 4, value: '24/7', label: 'Assistance', description: 'Support disponible' },
    ];

    const benefits = [
        {
            title: 'Sécurité avancée',
            description: 'Protection renforcée de vos transactions et de vos données.',
            icon: 'security',
        },
        {
            title: 'Rapidité',
            description: 'Envoyez, recevez et payez en quelques secondes.',
            icon: 'speed',
        },
        {
            title: 'Services internationaux',
            description: 'Visa virtuelle, E-SIM et services financiers internationaux.',
            icon: 'global',
        },
        {
            title: 'Particuliers et entreprises',
            description: 'Une solution adaptée aux particuliers comme aux professionnels.',
            icon: 'business',
        },
    ];

    const steps = [
        {
            title: `Téléchargez ${COMPANY.name}`,
            description: "Installez l'application depuis Google Play ou l'App Store.",
            icon: 'download',
        },
        {
            title: 'Créez votre compte',
            description: 'Inscrivez-vous rapidement et sécurisez votre accès.',
            icon: 'register',
            href: liens.inscription,
        },
        {
            title: 'Alimentez votre portefeuille',
            description: 'Ajoutez des fonds via les méthodes disponibles.',
            icon: 'fund',
        },
        {
            title: 'Effectuez vos transactions',
            description: `Transférez, payez et utilisez les services ${COMPANY.name}.`,
            icon: 'transact',
        },
    ];

    return (
        <>
            <Entete />

            <PublicLayout>
                {/* HERO */}
                <section className="fond-hero relative overflow-hidden rounded-b-[32px]">
                    <div className="mx-auto max-w-[1280px] px-2 py-2 md:px-6 md:py-6 lg:pb-14 lg:pt-12">

                        {/* Sur mobile, hero compact : textes à gauche (55 %), scène à droite (60 %, coupée par le bord de l'écran). */}
                        <div className="flex items-start">

                            {/* Bloc gauche */}
                            <div className="w-[55%] pr-2 md:w-1/2 md:pr-6">

                                <h1
                                    className="text-[20px] font-bold leading-[20px] text-[#071A4D] sm:text-[34px] sm:leading-[38px] md:text-[52px] md:leading-[58px] lg:text-[62px] lg:leading-[64px]"
                                >
                                    Votre argent,

                                    <span className="block text-[#0646D8]">
                                        partout
                                    </span>

                                    avec vous
                                </h1>

                                {/* Marge droite négative entre 768 et 1024 px : le nom, plus long, tient sur le même nombre de lignes qu'avant, sans rien déplacer. */}
                                <p
                                    className="mt-2 max-w-[480px] text-[11px] leading-4 text-[#667085] sm:text-[14px] md:mt-4 md:text-[16px] md:leading-[26px] md:max-lg:-mr-3"
                                >
                                    {COMPANY.name} est l'application simple,
                                    sécurisée et fiable pour gérer votre argent
                                    au quotidien.
                                </p>

                                {/* Avantages : 32 px sous le chapeau sur ordinateur, comme sous les avantages. */}
                                <div className="mt-2 flex justify-between md:mt-8 md:justify-start md:gap-6">

                                    <div className="text-center md:flex-none md:border-r-3 border-[#dce3f0] md:pr-6">
                                        <div
                                            className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-[#0646D8] text-white md:h-14 md:w-14 "
                                        >
                                            <ShieldCheck size={18} className="size-4 md:size-[18px]" />
                                        </div>

                                        <div
                                            className="mt-2 text-[10px] font-semibold text-[#071A4D] md:text-sm"
                                        >
                                            Sécurisé
                                            <p className="text-[7px] text-[#667085] md:mt-0.5 md:text-[12px] md:font-normal md:leading-4">
                                                Protection avancée des vos données
                                            </p>
                                        </div>
                                    </div>

                                    <div className="text-center md:flex-none md:border-r-3 border-[#dce3f0] md:pr-6">
                                        <div
                                            className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-[#0646D8] text-white md:h-14 md:w-14 "
                                        >
                                            <Zap size={18} className="size-4 md:size-[18px]" />
                                        </div>

                                        <div
                                            className="mt-2 text-[10px] font-semibold text-[#071A4D] md:text-sm"
                                        >
                                            Rapide
                                            <p className="text-[7px] text-[#667085] md:mt-0.5 md:text-[12px] md:font-normal md:leading-4">
                                                Transactions instantanées
                                            </p>
                                        </div>
                                    </div>

                                    <div className="text-center md:flex-none">
                                        <div
                                            className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-[#0646D8] text-white md:h-14 md:w-14 "
                                        >
                                            <Headphones size={18} className="size-4 md:size-[18px]" />
                                        </div>

                                        <div
                                            className="mt-2 text-[10px] font-semibold text-[#071A4D] md:text-sm"
                                        >
                                            Assistance
                                            <p className="text-[7px] text-[#667085] md:mt-0.5 md:text-[12px] md:font-normal md:leading-4">
                                                Disponible 24h/24 et 7j/7
                                            </p>
                                        </div>
                                    </div>

                                </div>

                                {/* Téléchargement de l'application */}
                                <div className="mt-3 md:mt-8">

                                    {/* Même principe sous 640 px : la ligne déborde de quelques pixels dans l'espace libre à sa droite. */}
                                    <p
                                        className="mb-2 text-[11px] font-semibold text-[#071A4D] max-sm:-mr-5 sm:text-xs md:mb-3 md:text-sm"
                                    >
                                        Téléchargez{' '}
                                        <span className="text-[#0646D8]">
                                            {COMPANY.name}
                                        </span>{' '}
                                        dès maintenant
                                    </p>

                                    <div className="flex items-center gap-2 md:gap-3">

                                        {/* Google Play */}
                                        <a
                                            href={APP_LINKS.googlePlay}
                                            aria-label={`Télécharger ${COMPANY.name} sur Google Play (nouvel onglet)`}
                                            className="flex h-[25px] w-[115px] items-center gap-2 rounded-[6px] bg-black px-1 text-white transition-transform hover:scale-[1.03] md:h-12 md:w-[172px] md:flex-none md:justify-center md:rounded-lg md:px-3"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <FaGooglePlay
                                                className="shrink-0 text-[19px] md:text-[22px]"
                                            />

                                            <div className="flex flex-col leading-none">
                                                <span className="text-[7px] md:text-[12px]">
                                                    Disponible sur
                                                </span>

                                                <span className="mt-0.5 text-[9px] font-medium md:text-[16px]">
                                                    Google Play
                                                </span>
                                            </div>
                                        </a>

                                        {/* App Store */}
                                        <a
                                            href={APP_LINKS.appStore}
                                            aria-label={`Télécharger ${COMPANY.name} dans l'App Store (nouvel onglet)`}
                                            className="flex h-[25px] w-[115px] items-center gap-2 rounded-[6px] bg-black px-1 text-white transition-transform hover:scale-[1.03] md:h-12 md:w-[172px] md:flex-none md:justify-center md:rounded-lg md:px-3"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <FaApple
                                                className="shrink-0 text-[20px] md:text-[24px]"
                                            />

                                            <div className="flex flex-col leading-none">
                                                <span className="text-[7px] md:text-[12px]">
                                                    Disponible sur
                                                </span>

                                                <span className="mt-0.5 text-[9px] font-medium md:text-[16px]">
                                                    App Store
                                                </span>
                                            </div>
                                        </a>

                                    </div>
                                </div>

                            </div>

                            {/*
                                Bloc droite : 60 % de la largeur sur mobile, débordement compris (la scène de 240 px
                                est coupée par le bord droit de l'écran). La commande de pause de la scène se place
                                en bas, dans la partie visible (left = 15vw + 77 px dans HeroAnimation, déduit de
                                cette géométrie).
                            */}
                            <div className="mt-4 flex w-[60%] justify-center md:mt-0 md:w-1/2 md:self-stretch xl:items-center">

                                <HeroAnimation className="h-60 w-60 shrink-0 md:aspect-square md:h-auto md:min-h-full md:w-112.5 md:max-w-full md:shrink xl:min-h-0" />

                            </div>

                        </div>

                    </div>
                </section>

                {/* Services Section */}
                <ServicesSection services={services} />

                {/* Stats Section */}
                <StatsSection stats={stats} />

                {/* Transactions Section */}
                <WhyChooseSection
                    benefits={benefits}
                    steps={steps}
                />

                {/* Sections ajoutées : opération, publics, moyens de paiement, sécurité, questions, contact, compte */}
                <SectionsAccueil />

                {/* Trust Bar */}
                <TrustBar />

                {/* Footer */}
                <Footer />

            </PublicLayout>

        </>
    );
}
