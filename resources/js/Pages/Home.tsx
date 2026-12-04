import PublicLayout from '@/Layouts/PublicLayout';
import { Head } from '@inertiajs/react';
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
import { useLiensVitrine } from '@/lib/vitrine';


export default function Home() {
    const liens = useLiensVitrine();
    const services = [
        {
            title: ' Paiement',
            description: 'Payez vos factures, sachats et services en toute sécurité',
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
            description: 'Payer en ligne en toute sécurité avec votre carte virtuelle',
            icon: '/images/services/visa.png',
            color: 'bg-[#0646D8]',
        },
        {
            title: 'Alibaba & AliExpress',
            description: 'Payer facilement vos commandes Alibaba et AliExpress.',
            icon: '/images/services/alibaba.svg',
            color: 'bg-[#F97316]',
        },
        {
            title: 'E-SIM',
            description: 'Rester connecté partout dans le monde avec nos E-SIM',
            icon: '/images/services/carte-sim.png',
            color: 'bg-[#10B981]',
        },
        {
            title: 'Mobile Money',
            description: 'Recharger et utiliser votre Mobile Money facilement',
            icon: '/images/services/mobile-money.png',
            color: 'bg-[#EAB308]',
        },
        {
            title: 'Western Union',
            description: 'Envoyer et recevoir de l\'argent avec Western Union',
            icon: '/images/services/western-union.png',
            color: 'bg-black',
        },
        {
            title: 'Ria',
            description: 'Transfert d\'argent rapide et fiable avec Ria',
            icon: '/images/services/ria-logo.png',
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
            <Head title="Accueil" />

            <PublicLayout>
                {/* HERO */}
                <section className="fond-hero relative overflow-hidden rounded-b-[32px]">
                    <div className="mx-auto max-w-[1280px] px-2 pb-5 pt-3 md:px-6 md:py-6 lg:pb-14 lg:pt-12">

                        {/* Sur mobile, une grille : titre, chapeau et accès au compte à côté de la scène, le reste en pleine largeur. */}
                        <div className="grid grid-cols-[55%_45%] grid-rows-[auto_auto_1fr] md:flex md:items-start">

                            {/* Bloc gauche */}
                            <div className="contents md:block md:w-1/2 md:pr-6">

                                <h1
                                    className="col-start-1 row-start-1 pr-2 text-[28px] font-bold leading-[30px] text-[#071A4D] sm:text-[34px] sm:leading-[38px] md:pr-0 md:text-[52px] md:leading-[58px] lg:text-[62px] lg:leading-[64px]"
                                >
                                    Votre argent,

                                    <span className="block text-[#0646D8]">
                                        partout
                                    </span>

                                    avec vous
                                </h1>

                                <p
                                    className="col-start-1 row-start-2 mt-2 max-w-[480px] pr-2 text-[13px] leading-[18px] text-[#344054] sm:text-[14px] md:text-[#667085] md:mt-4 md:pr-0 md:text-[16px] md:leading-[26px]"
                                >
                                    {COMPANY.name} est l'application simple,
                                    sécurisée et fiable pour gérer votre argent
                                    au quotidien.
                                </p>

                                {/* Accès au compte */}
                                <div className="col-start-1 row-start-3 mt-4 flex flex-col gap-2 self-start pr-6 md:mt-6 md:flex-row md:gap-3 md:pr-0">
                                    <a
                                        href={liens.inscription}
                                        className="flex h-11 items-center justify-center whitespace-nowrap rounded-xl bg-[#0646D8] px-5 text-sm font-semibold text-white transition hover:bg-[#0538AD] md:h-12 md:px-7 md:text-base"
                                    >
                                        Créer un compte
                                    </a>

                                    <a
                                        href={liens.connexion}
                                        className="flex h-11 items-center justify-center whitespace-nowrap rounded-xl border border-[#0646D8]/30 bg-white px-5 text-sm font-semibold text-[#0646D8] transition hover:border-[#0646D8] md:h-12 md:px-7 md:text-base"
                                    >
                                        Se connecter
                                    </a>
                                </div>

                                {/* Avantages */}
                                <div className="col-span-2 row-start-4 mt-16 flex justify-between gap-2 md:mt-8 md:justify-start md:gap-6">

                                    <div className="flex-1 text-center md:flex-none md:border-r-3 border-[#dce3f0] md:pr-6">
                                        <div
                                            className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#0646D8] text-white md:h-14 md:w-14 "
                                        >
                                            <ShieldCheck size={18} />
                                        </div>

                                        <div
                                            className="mt-2 text-[13px] font-semibold text-[#071A4D] md:text-sm"
                                        >
                                            Sécurisé
                                            <p className="mt-0.5 text-[12px] font-normal leading-4 text-[#344054] md:text-[#667085]">
                                                Protection avancée des vos données
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex-1 text-center md:flex-none md:border-r-3 border-[#dce3f0] md:pr-6">
                                        <div
                                            className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#0646D8] text-white md:h-14 md:w-14 "
                                        >
                                            <Zap size={18} />
                                        </div>

                                        <div
                                            className="mt-2 text-[13px] font-semibold text-[#071A4D] md:text-sm"
                                        >
                                            Rapide
                                            <p className="mt-0.5 text-[12px] font-normal leading-4 text-[#344054] md:text-[#667085]">
                                                Transactions instantanées
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex-1 text-center md:flex-none">
                                        <div
                                            className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-[#0646D8] text-white md:h-14 md:w-14 "
                                        >
                                            <Headphones size={18} />
                                        </div>

                                        <div
                                            className="mt-2 text-[13px] font-semibold text-[#071A4D] md:text-sm"
                                        >
                                            Assistance
                                            <p className="mt-0.5 text-[12px] font-normal leading-4 text-[#344054] md:text-[#667085]">
                                                Disponible 24h/24 et 7j/7
                                            </p>
                                        </div>
                                    </div>

                                </div>

                                {/* Téléchargement de l'application */}
                                <div className="col-span-2 row-start-5 mt-6 md:mt-8">

                                    <p
                                        className="mb-2 text-[13px] font-semibold text-[#071A4D] md:mb-3 md:text-sm"
                                    >
                                        Téléchargez{' '}
                                        <span className="text-[#06318F] md:text-[#0646D8]">
                                            {COMPANY.name}
                                        </span>{' '}
                                        dès maintenant
                                    </p>

                                    <div className="flex items-center gap-2 md:gap-3">

                                        {/* Google Play */}
                                        <a
                                            href={APP_LINKS.googlePlay}
                                            aria-label={`Télécharger ${COMPANY.name} sur Google Play (nouvel onglet)`}
                                            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-black px-3 text-white transition-transform hover:scale-[1.03] md:h-12 md:w-[172px] md:flex-none"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <FaGooglePlay
                                                className="shrink-0 text-[20px] md:text-[22px]"
                                            />

                                            <div className="flex flex-col leading-none">
                                                <span className="text-[12px]">
                                                    Disponible sur
                                                </span>

                                                <span className="mt-0.5 text-[15px] font-medium md:text-[16px]">
                                                    Google Play
                                                </span>
                                            </div>
                                        </a>

                                        {/* App Store */}
                                        <a
                                            href={APP_LINKS.appStore}
                                            aria-label={`Télécharger ${COMPANY.name} dans l'App Store (nouvel onglet)`}
                                            className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-black px-3 text-white transition-transform hover:scale-[1.03] md:h-12 md:w-[172px] md:flex-none"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <FaApple
                                                className="shrink-0 text-[21px] md:text-[24px]"
                                            />

                                            <div className="flex flex-col leading-none">
                                                <span className="text-[12px]">
                                                    Disponible sur
                                                </span>

                                                <span className="mt-0.5 text-[15px] font-medium md:text-[16px]">
                                                    App Store
                                                </span>
                                            </div>
                                        </a>

                                    </div>
                                </div>

                            </div>

                            {/*
                                Bloc droite : 60 % de la largeur sur mobile, comme avant, débordement compris.
                                Sur mobile, le bouton pause de la scène se place sous elle, au bord droit de l'écran
                                (left = 15vw + 74 px dans HeroAnimation, déduit de cette géométrie).
                            */}
                            <div className="col-start-2 row-span-3 row-start-1 mt-4 flex w-[133.33%] justify-center md:mt-0 md:w-1/2 md:self-stretch xl:items-center">

                                <HeroAnimation className="h-75 w-60 shrink-0 md:aspect-square md:h-auto md:min-h-full md:w-112.5 md:max-w-full md:shrink xl:min-h-0" />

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

                {/* Trust Bar */}
                <TrustBar />

                {/* Footer */}
                <Footer />

            </PublicLayout>

        </>
    );
}
