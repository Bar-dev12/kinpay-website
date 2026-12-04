import { Link } from '@inertiajs/react';
type Service = {
    title: string;
    description: string;
    icon: string;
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
        <section id="services" className="bg-white py-6 md:py-8">
            <div className="mx-auto max-w-[1280px] px-4 md:px-6">

                <div className="mb-6 flex items-center justify-center gap-4">
                    <div className="h-[2px] w-10 bg-[#0646D8]" />
                    <h2 className="text-lg font-bold text-[#071A4D] md:text-2xl">
                        Nos services
                    </h2>
                    <div className="h-[2px] w-10 bg-[#0646D8]" />
                </div>

                <div className="grid grid-cols-4 gap-2 md:gap-4 lg:grid-cols-8">

                    {services.map((service) => {
                        const picto = PICTOS[service.title.trim()] ?? 'zoom';
                        return (
                            <Link
                                key={service.title}
                                href="/services"
                                className="block rounded-2xl border border-[#EEF2F6] bg-white px-1.5 py-3 text-center md:p-3 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
                            >
                                {/* Une pastille blanche reçoit un filet, pour rester visible sur la carte blanche. */}
                                <div
                                    data-picto={picto}
                                    className={`relative mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full ${service.color} text-white md:h-14 md:w-14 ${
                                        service.color === 'bg-[#fff]' ? 'ring-1 ring-inset ring-[#DCE3F0]' : ''
                                    }`}
                                >
                                    <img
                                        src={service.icon}
                                        alt=""
                                        className="h-5 w-5 md:h-7 md:w-7"
                                    />
                                    {picto === 'signal' && (
                                        <span aria-hidden="true" data-picto-signal="">
                                            <i />
                                            <i />
                                            <i />
                                        </span>
                                    )}
                                </div>

                                <h3 className="text-[12px] font-semibold leading-4 text-[#071A4D] md:text-sm">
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
