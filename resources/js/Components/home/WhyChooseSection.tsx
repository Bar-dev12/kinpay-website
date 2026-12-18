import {
    ShieldCheck,
    Zap,
    Globe,
    Building2,
    Download,
    UserPlus,
    Wallet,
    ArrowRightLeft,
} from 'lucide-react';
import { CARTE, CONTENEUR, TeteSection, bande, type Fond } from '@/Components/Blocs';
import { COMPANY } from '@/config/company';

type Benefit = {
    title: string;
    description: string;
    icon: string;
};

type Step = {
    title: string;
    description: string;
    icon: string;
    /** Lien de l'étape, quand elle mène directement à une action. */
    href?: string;
};

type WhyChooseSectionProps = {
    benefits: Benefit[];
    steps: Step[];
    /** Couleur de la bande, choisie par la page pour garder l'alternance des fonds. */
    fond?: Fond;
};

const benefitIcons = {
    security: ShieldCheck,
    speed: Zap,
    global: Globe,
    business: Building2,
};

const stepIcons = {
    download: Download,
    register: UserPlus,
    fund: Wallet,
    transact: ArrowRightLeft,
};

export default function WhyChooseSection({
    benefits,
    steps,
    fond = 'blanc',
}: WhyChooseSectionProps) {
    return (
        <section data-bloc="" className={bande(fond)}>
            <div className={CONTENEUR}>

                <TeteSection
                    badge={`Pourquoi ${COMPANY.name}`}
                    titre="Une plateforme simple, rapide et sécurisée"
                    texte="Gérez votre argent, effectuez vos paiements et accédez à des services financiers modernes depuis une seule application."
                />

                <div className="grid gap-4 lg:grid-cols-2">

                    {/* Pourquoi choisir {COMPANY.name} */}
                    <div className={`${CARTE} md:p-8`}>

                        <h3 className="titre-carte mb-7 text-marine">
                            Pourquoi choisir {COMPANY.name} ?
                        </h3>

                        <div className="space-y-6">

                            {benefits.map((benefit) => {
                                const Icon =
                                    benefitIcons[
                                        benefit.icon as keyof typeof benefitIcons
                                    ] || ShieldCheck;

                                return (
                                    <div
                                        key={benefit.title}
                                        className="flex gap-4"
                                    >
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-tuile bg-nacre text-marque shadow-relief">
                                            <Icon size={22} />
                                        </div>

                                        <div>
                                            <h4 className="font-semibold text-[#071A4D]">
                                                {benefit.title}
                                            </h4>

                                            <p className="mt-1 text-base leading-6 text-texte">
                                                {benefit.description}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}

                        </div>

                    </div>

                    {/* Comment ça marche */}
                    <div className={`${CARTE} md:p-8`}>

                        <h3 className="titre-carte mb-7 text-marine">
                            Comment ça marche ?
                        </h3>

                        <div className="space-y-6">

                            {steps.map((step, index) => {
                                const Icon =
                                    stepIcons[
                                        step.icon as keyof typeof stepIcons
                                    ] || Download;

                                return (
                                    <div
                                        key={step.title}
                                        className="flex gap-4"
                                    >
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0646D8] text-white font-bold">
                                            {index + 1}
                                        </div>

                                        <div className="flex-1">

                                            <div className="flex items-center gap-3">
                                                <Icon
                                                    size={18}
                                                    className="text-[#0646D8]"
                                                />

                                                <h4 className="font-semibold text-[#071A4D]">
                                                    {step.href ? (
                                                        <a
                                                            href={step.href}
                                                            className="-my-2.5 inline-flex min-h-11 items-center rounded-sm text-[#0646D8] underline decoration-[#0646D8]/35 underline-offset-4 transition hover:decoration-[#0646D8]"
                                                        >
                                                            {step.title}
                                                        </a>
                                                    ) : (
                                                        step.title
                                                    )}
                                                </h4>
                                            </div>

                                            <p className="mt-1 text-base leading-6 text-texte">
                                                {step.description}
                                            </p>

                                        </div>
                                    </div>
                                );
                            })}

                        </div>

                    </div>

                </div>

            </div>
        </section>
    );
}
