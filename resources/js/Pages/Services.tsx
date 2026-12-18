import LogoService, { fondLogo } from '@/Components/LogoService';
import { estLogo } from '@/config/logos';
import PublicLayout from '@/Layouts/PublicLayout';
import { Link } from '@inertiajs/react';
import { ArrowRight, ArrowRightLeft, Bitcoin, Globe, Landmark, Map, MapPin, Nfc, QrCode, Smartphone, Wifi } from 'lucide-react';
import servicesData from '@/data/services.json';
import type { ServiceCategory, ServiceItem, TextesServices } from '@/types/service';
import Entete from '@/Components/Entete';
import FicheService from '@/Components/services/FicheService';
import TrustBar from '@/Components/TrustBar';
import { COMPANY } from '@/config/company';
import Final from '@/Components/Final';
import Footer from '@/Components/Footer';
import Ouverture from '@/Components/Ouverture';
import { useLiensVitrine, useTextes } from '@/lib/vitrine';
import { Bouton, CARTE, CARTE_CADRE, CONTENEUR, FONDS, RYTHME, Section, TeteSection } from '@/Components/Blocs';

/** Pictogrammes aux couleurs du site, pour les services sans image dans le dépôt. */
const PICTOS = {
    transfert: ArrowRightLeft,
    mobile: Smartphone,
    esim: Wifi,
    local: MapPin,
    regional: Map,
    mondial: Globe,
    activation: QrCode,
    virement: Landmark,
    nfc: Nfc,
    crypto: Bitcoin,
};
const picto = (nom?: string) => PICTOS[nom as keyof typeof PICTOS] ?? Smartphone;

/** Lien « En savoir plus » d'une carte : 44 px de haut pour le toucher. */
const EN_SAVOIR_PLUS = 'mt-2 inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-medium text-[#0646D8]';

const services: ServiceCategory[] = (servicesData as Omit<ServiceCategory, 'desc'>[]).map((category) => ({
    ...category,

    desc : category.description.replace('{appName}', COMPANY.name),
    services: category.services.map((service) => ({
        ...service,

        name: service.name.replace('{appName}', COMPANY.name),

        description: service.description.replace(
            '{appName}',
            COMPANY.name
        ),
    })),
}));

export default function Services() {
    const textes = useTextes<TextesServices>();
    const liens = useLiensVitrine();
    return (
        <PublicLayout>
            <Entete />

            <Ouverture surtitre={textes.ouverture.surtitre} titre={textes.ouverture.titre} texte={textes.ouverture.texte}>
                <div className="mt-8">
                    <Bouton href={liens.inscription} style="or">
                        {textes.ouverture.creer}
                    </Bouton>
                </div>
            </Ouverture>

            {/* Navigation rapide */}
            <section className="sticky top-0 z-20 border-b border-marine/10 bg-white/95 backdrop-blur">
                <div className="mx-auto max-w-[1280px] overflow-x-auto px-4 md:px-6">
                    <div className="flex min-w-max gap-8">

                        {services.map((category) => (
                            <a
                                key={category.id}
                                href={`#${category.id}`}
                                className="inline-flex min-h-[52px] items-center whitespace-nowrap text-sm font-medium text-[#071A4D] hover:text-[#0646D8]"
                            >
                                {category.title}
                            </a>
                        ))}

                    </div>
                </div>
            </section>

            {/* Catégories : une bande chacune, fonds alternés */}
            {services.map((category, rang) => {
                const fiche = textes.fiches[category.id];
                const PictoCategorie = picto(category.picto);

                return (
                    <section
                        key={category.id}
                        id={category.id}
                        data-bloc=""
                        className={`scroll-mt-28 ${RYTHME} ${rang % 2 ? FONDS.brume : FONDS.blanc}`}
                    >
                        <div className={CONTENEUR}>
                            <TeteSection titre={category.title} texte={category.desc} />

                            {/* Bannière catégorie : image du dépôt, ou pictogramme quand il n'y en a pas */}
                            {category.image ? (
                                <div className="mb-8 overflow-hidden rounded-carte">
                                    <img
                                        src={category.image}
                                        alt={category.title}
                                        className="h-[220px] w-full object-cover md:h-[350px]"
                                    />
                                </div>
                            ) : (
                                <div
                                    aria-hidden="true"
                                    className="mb-8 flex h-[120px] items-center justify-center rounded-carte bg-linear-to-br from-azur via-marque to-profond text-white md:h-[160px]"
                                >
                                    <PictoCategorie size={56} strokeWidth={1.5} />
                                </div>
                            )}

                            {/* Services */}
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">

                                {category.services.map((service: ServiceItem) => {
                                    const PictoService = picto(service.picto);

                                    return (
                                        <div
                                            key={service.name}
                                            className={`group overflow-hidden ${CARTE_CADRE}`}
                                        >

                                            <div
                                                className="flex h-[200px] items-center justify-center overflow-hidden border-b border-[#DCE7FD] bg-nacre"
                                            >
                                                {estLogo(service.logo) ? (
                                                    // Logo du service sur sa tuile, à ses proportions ; le nom est écrit juste en dessous.
                                                    <span
                                                        className={`flex h-[132px] w-[176px] max-w-[90%] items-center justify-center overflow-hidden rounded-2xl ${fondLogo(service.logo)}`}
                                                    >
                                                        <LogoService logo={service.logo} largeur={144} className="h-[108px] w-[144px]" />
                                                    </span>
                                                ) : service.image ? (
                                                    <img
                                                        src={service.image}
                                                        alt={service.name}
                                                        className="max-h-[160px] max-w-[90%] object-contain rounded-2xl"
                                                    />
                                                ) : (
                                                    <span
                                                        aria-hidden="true"
                                                        className="flex h-24 w-24 items-center justify-center rounded-3xl bg-[#0646D8]/10 text-[#0646D8]"
                                                    >
                                                        <PictoService size={44} strokeWidth={1.5} />
                                                    </span>
                                                )}
                                            </div>

                                            <div className="p-5">

                                                <h3 className="text-lg font-semibold leading-6 text-marine">
                                                    {service.name}
                                                </h3>

                                                <p className="mt-2 text-base leading-6 text-texte">
                                                    {service.description}
                                                </p>

                                                {/* Vers la fiche détaillée du service, ou vers l'aide quand il n'en a pas. */}
                                                {fiche ? (
                                                    <a
                                                        href={`#${category.id}-details`}
                                                        aria-label={`En savoir plus : ${service.name}`}
                                                        className={EN_SAVOIR_PLUS}
                                                    >
                                                        En savoir plus
                                                        <ArrowRight size={16} aria-hidden="true" />
                                                    </a>
                                                ) : (
                                                    <Link
                                                        href={category.lien ?? `/help#${category.id}`}
                                                        aria-label={`En savoir plus : ${service.name}`}
                                                        className={EN_SAVOIR_PLUS}
                                                    >
                                                        En savoir plus
                                                        <ArrowRight size={16} aria-hidden="true" />
                                                    </Link>
                                                )}

                                            </div>

                                        </div>
                                    );
                                })}

                            </div>

                            {fiche && <FicheService id={category.id} fiche={fiche} rubriques={textes.rubriques} />}
                        </div>
                    </section>
                );
            })}

            {/* Pourquoi {COMPANY.name} */}
            <Section
                fond={services.length % 2 ? 'brume' : 'blanc'}
                titre={`Pourquoi choisir ${COMPANY.name} ?`}
                texte="Une plateforme moderne conçue pour simplifier vos transactions locales et internationales."
            >
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <div className={`${CARTE} text-center`}>
                        <h3 className="text-lg font-semibold leading-6 text-marine">Sécurisé</h3>
                        <p className="mt-2 text-base leading-6 text-texte">Protection avancée de vos données.</p>
                    </div>
                    <div className={`${CARTE} text-center`}>
                        <h3 className="text-lg font-semibold leading-6 text-marine">Rapide</h3>
                        <p className="mt-2 text-base leading-6 text-texte">Transactions quasi instantanées.</p>
                    </div>
                    <div className={`${CARTE} text-center`}>
                        <h3 className="text-lg font-semibold leading-6 text-marine">International</h3>
                        <p className="mt-2 text-base leading-6 text-texte">Services disponibles partout.</p>
                    </div>
                    <div className={`${CARTE} text-center`}>
                        <h3 className="text-lg font-semibold leading-6 text-marine">Accessible</h3>
                        <p className="mt-2 text-base leading-6 text-texte">Une seule application pour tout faire.</p>
                    </div>
                </div>
            </Section>

            {/* Trust Bar */}
            <TrustBar marge />

            <Final />

            {/* Footer */}
            <Footer />

        </PublicLayout>
    );
}
