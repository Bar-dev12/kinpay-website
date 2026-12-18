import { CONTENEUR, FONDS, TeteSection } from '@/Components/Blocs';

type Stat = {
    id: number | string;
    value: string;
    label: string;
    description?: string;
};

type StatsSectionProps = {
    stats: Stat[];
};

export default function StatsSection({ stats }: StatsSectionProps) {
    return (
        <section className={`${FONDS.brume} pb-6 pt-2 md:py-20 lg:py-24`}>
            <div className={CONTENEUR}>

                {/* Tête compacte sous 768 px : les chiffres restent visibles à l'ouverture. */}
                <TeteSection compacte titre="Chiffres clés" className="max-md:mb-2" />

                <div className="grid grid-cols-4 gap-2 md:gap-4">
                    {stats.map((stat) => (
                        <div key={stat.id} className="carte-chiffre rounded-2xl border border-[#DCE7FD] bg-white px-3 py-2 text-center shadow-sm md:rounded-carte md:border-transparent md:bg-nacre md:px-3 md:py-8 md:shadow-relief">
                            <div className="text-xl font-bold tabular-nums text-marque md:text-[44px] md:font-semibold md:leading-none md:tracking-[-0.045em] md:text-marine lg:text-[58px]" data-motion-compteur="">
                                {stat.value}
                            </div>

                            <h3 className="mt-1 text-[11px] font-semibold text-[#071A4D] md:mt-4 md:text-base">
                                {stat.label}
                            </h3>

                            {stat.description && (
                                <p className="mt-1 hidden text-sm leading-5 text-texte md:block">
                                    {stat.description}
                                </p>
                            )}
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
}
