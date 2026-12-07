import { Link } from '@inertiajs/react';
import LogoService, { fondLogo } from '@/Components/LogoService';
import { estLogo, largeurDansCercle } from '@/config/logos';

type Service = {
    title: string;
    description: string;
    /** Pictogramme du service, utilisé quand aucun logo n'est fourni. */
    icon: string;
    /** Logo du service (config/logos.ts), quand il existe. */
    logo?: string;
    color: string;
};

type ServicesSectionProps = {
    services: Service[];
};

/** Micro-interaction du pictogramme au survol, d'après le service. */
const PICTOS: Record<string, 'carte' | 'echange' | 'signal' | 'vibration'> = {
    Paiement: 'carte',
    Transfert: 'echange',
    'E-SIM': 'signal',
    'Mobile Money': 'vibration',
};

export default function ServicesSection({
    services,
}: ServicesSectionProps) {
    return (
        <section id="services" className="bg-white pb-2 pt-2.5 md:py-8">
            <div className="mx-auto max-w-[1280px] px-4 md:px-6">

                <div className="mb-2.5 flex items-center justify-center gap-4 md:mb-6">
                    <div className="h-[2px] w-10 bg-[#0646D8]" />
                    <h2 className="text-lg leading-6 font-bold text-[#071A4D] md:text-2xl md:leading-8">
                        Nos services
                    </h2>
                    <div className="h-[2px] w-10 bg-[#0646D8]" />
                </div>

                <div className="grid grid-cols-4 gap-x-2 gap-y-1.5 md:gap-4 lg:grid-cols-8">

                    {services.map((service) => {
                        const picto = PICTOS[service.title.trim()] ?? 'zoom';
                        return (
                            <Link
                                key={service.title}
                                href="/services"
                                className="flex flex-col justify-center rounded-2xl border border-[#EEF2F6] bg-white px-1 py-2 text-center shadow-sm md:block md:p-3 transition-all hover:-translate-y-1 hover:shadow-md"
                            >
                                {/* Une pastille blanche reçoit un filet, pour rester visible sur la carte blanche. */}
                                {/* Avec un logo : pastille au fond du logo, qui y tient en entier, sans être rogné. */}
                                <div
                                    data-picto={picto}
                                    className={`relative mx-auto mb-1.5 flex h-10 w-10 items-center justify-center rounded-full text-white md:mb-3 md:h-14 md:w-14 ${
                                        estLogo(service.logo)
                                            ? fondLogo(service.logo)
                                            : `${service.color} ${service.color === 'bg-[#fff]' ? 'ring-1 ring-inset ring-[#DCE3F0]' : ''}`
                                    }`}
                                >
                                    {estLogo(service.logo) ? (
                                        <LogoService logo={service.logo} largeur={48} className="h-auto" style={{ width: `${largeurDansCercle(service.logo)}%` }} />
                                    ) : (
                                        <img
                                            src={service.icon}
                                            alt=""
                                            className="h-5 w-5 md:h-7 md:w-7"
                                        />
                                    )}
                                    {picto === 'signal' && (
                                        <span aria-hidden="true" data-picto-signal="">
                                            <i />
                                            <i />
                                            <i />
                                        </span>
                                    )}
                                </div>

                                <h3 className="text-[11px] font-semibold text-[#071A4D] md:text-sm md:leading-4">
                                    {service.title}
                                </h3>

                                <p className="mt-1 hidden text-xs leading-4 text-[#667085] md:block lg:text-[13px] lg:leading-[18px]">
                                    {service.description}
                                </p>
                            </Link>
                        );
                    })}

                </div>

            </div>
        </section>
    );
}
