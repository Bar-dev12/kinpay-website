import { Link } from '@inertiajs/react';
import { ArrowUpRight, type LucideIcon } from 'lucide-react';
import { type CSSProperties } from 'react';
import { FONDS, TeteSection } from '@/Components/Blocs';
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
        <section id="services" className={`scroll-mt-20 ${FONDS.blanc} pb-2 pt-2.5 md:py-12`}>
            <div className="px-4 md:px-6">
                {/* À partir de 768 px, panneau bleu ; sous 768 px, cartes serrées sur le fond de la page.
                    Le panneau n'entre pas lui-même au défilement : ce sont ses douze lignes qui entrent en cascade. */}
                <div
                    data-panneau-services=""
                    className="mx-auto max-w-[1232px] md:rounded-[32px] md:bg-marque md:bg-linear-to-b md:from-marque-appuye md:to-marque md:px-10 md:pb-8 md:pt-14 lg:px-14 lg:pb-12 lg:pt-20"
                >

                    {/* Tête compacte sous 768 px : les chiffres clés restent visibles à l'ouverture. */}
                    <TeteSection compacte titre="Nos services" classeTitre="md:text-white" className="md:mb-10" />

                    {/* Douze services : trois rangées de quatre sur mobile, puis des lignes sur deux ou trois colonnes.
                        Sous 768 px, cartes resserrées (pastille de 28 px) : les trois rangées tiennent dans la hauteur
                        des deux rangées de huit services, et les chiffres clés restent visibles à l'ouverture. */}
                    <div className="grid grid-cols-4 gap-x-2 gap-y-1 md:grid-cols-2 md:gap-x-12 md:gap-y-0 lg:grid-cols-3 lg:gap-x-14">

                        {services.map((service) => {
                            const picto = PICTOS[service.title.trim()] ?? 'zoom';
                            return (
                                <Link
                                    key={service.title}
                                    href="/services"
                                    className="ligne-service group flex flex-col justify-center rounded-2xl border border-[#DCE7FD] bg-white px-1 py-1 text-center shadow-sm md:flex-row md:items-center md:justify-start md:gap-4 md:rounded-none md:border-0 md:border-t md:border-white/25 md:bg-transparent md:px-0 md:py-4 md:text-left md:shadow-none md:focus-visible:outline-white"
                                >
                                    {/* Tuile claire en relief à partir de 768 px ; à l'intérieur, la pastille du service.
                                        Avec un logo : pastille au fond du logo, qui y tient en entier, sans être rogné. */}
                                    <span className="relative mx-auto mb-0.5 flex shrink-0 items-center justify-center md:m-0 md:size-[52px] md:rounded-tuile md:bg-nacre md:shadow-relief">
                                        <span
                                            data-picto={picto}
                                            className={`relative flex h-7 w-7 items-center justify-center rounded-full text-white md:size-10 md:rounded-lg ${
                                                estLogo(service.logo)
                                                    ? fondLogo(service.logo)
                                                    : `${service.color} ${service.color === 'bg-[#fff]' ? 'ring-1 ring-inset ring-[#DCE3F0]' : ''}`
                                            }`}
                                        >
                                            {estLogo(service.logo) ? (
                                                <LogoService logo={service.logo} largeur={48} className="h-auto w-(--cercle) md:w-[92%]" style={{ '--cercle': `${largeurDansCercle(service.logo)}%` } as CSSProperties} />
                                            ) : service.picto ? (
                                                <service.picto aria-hidden="true" strokeWidth={2} className="h-4 w-4 md:h-6 md:w-6" />
                                            ) : (
                                                <img
                                                    src={service.icon}
                                                    alt=""
                                                    className="h-4 w-4 md:h-6 md:w-6"
                                                />
                                            )}
                                            {picto === 'signal' && (
                                                <span aria-hidden="true" data-picto-signal="">
                                                    <i />
                                                    <i />
                                                    <i />
                                                </span>
                                            )}
                                        </span>
                                    </span>

                                    <div className="relative min-w-0 md:flex-1">
                                        <h3 className="text-[11px] leading-3 font-semibold text-[#071A4D] md:text-lg md:leading-6 md:text-white">
                                            {service.title}
                                        </h3>

                                        <p className="mt-0.5 hidden text-[15px] leading-5 text-white/90 md:block">
                                            {service.description}
                                        </p>
                                    </div>

                                    <ArrowUpRight
                                        size={22}
                                        strokeWidth={1.75}
                                        aria-hidden="true"
                                        className="relative hidden shrink-0 text-white transition-transform duration-200 group-hover:rotate-45 md:block"
                                    />
                                </Link>
                            );
                        })}

                    </div>

                </div>
            </div>
        </section>
    );
}
