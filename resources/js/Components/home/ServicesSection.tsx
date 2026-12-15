import { Link } from '@inertiajs/react';
import { type LucideIcon } from 'lucide-react';
import { CARTE_CADRE, CONTENEUR, FONDS, TeteSection } from '@/Components/Blocs';
import LogoService, { fondLogo } from '@/Components/LogoService';
import { estLogo, largeurDansCercle } from '@/config/logos';

type Service = {
    title: string;
    description: string;
    /** Pictogramme du service (image), utilisé quand aucun logo n'est fourni. */
    icon?: string;
    /** Logo du service (config/logos.ts), quand il existe. */
    logo?: string;
    /** Pictogramme de la bibliothèque d'icônes, pour un service sans image dans le dépôt. */
    picto?: LucideIcon;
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
        <section id="services" className={`${FONDS.blanc} pb-2 pt-2.5 md:py-16`}>
            <div className={CONTENEUR}>

                {/* Tête compacte sous 768 px : les chiffres clés restent visibles à l'ouverture. */}
                <TeteSection compacte titre="Nos services" />

                {/* Douze services : trois rangées de quatre sur mobile, deux rangées de six à partir de 1024 px.
                    Sous 768 px, cartes resserrées (pastille de 28 px) : les trois rangées tiennent dans la hauteur
                    des deux rangées de huit services, et les chiffres clés restent visibles à l'ouverture. */}
                <div className="grid grid-cols-4 gap-x-2 gap-y-1 md:gap-4 lg:grid-cols-6">

                    {services.map((service) => {
                        const picto = PICTOS[service.title.trim()] ?? 'zoom';
                        return (
                            <Link
                                key={service.title}
                                href="/services"
                                className={`${CARTE_CADRE} flex flex-col justify-center px-1 py-1 text-center md:block md:p-3`}
                            >
                                {/* Une pastille blanche reçoit un filet, pour rester visible sur la carte blanche. */}
                                {/* Avec un logo : pastille au fond du logo, qui y tient en entier, sans être rogné. */}
                                <div
                                    data-picto={picto}
                                    className={`relative mx-auto mb-0.5 flex h-7 w-7 items-center justify-center rounded-full text-white md:mb-3 md:h-14 md:w-14 ${
                                        estLogo(service.logo)
                                            ? fondLogo(service.logo)
                                            : `${service.color} ${service.color === 'bg-[#fff]' ? 'ring-1 ring-inset ring-[#DCE3F0]' : ''}`
                                    }`}
                                >
                                    {estLogo(service.logo) ? (
                                        <LogoService logo={service.logo} largeur={48} className="h-auto" style={{ width: `${largeurDansCercle(service.logo)}%` }} />
                                    ) : service.picto ? (
                                        <service.picto aria-hidden="true" strokeWidth={2} className="h-4 w-4 md:h-7 md:w-7" />
                                    ) : (
                                        <img
                                            src={service.icon}
                                            alt=""
                                            className="h-4 w-4 md:h-7 md:w-7"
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

                                <h3 className="text-[11px] leading-3 font-semibold text-[#071A4D] md:text-sm md:leading-4">
                                    {service.title}
                                </h3>

                                <p className="mt-1 hidden text-[13px] leading-[18px] text-[#667085] md:block">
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
