import { CARTE_CADRE, CONTENEUR, FONDS, TeteSection } from '@/Components/Blocs';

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
        <section className={`${FONDS.brume} pb-6 pt-2 md:py-16`}>
            <div className={CONTENEUR}>

                {/* Tête compacte sous 768 px : les chiffres restent visibles à l'ouverture. */}
                <TeteSection compacte titre="Chiffres clés" className="max-md:mb-2" />

                <div className="grid grid-cols-4 gap-2 md:gap-4">
                    {stats.map((stat) => (
                        <div key={stat.id} className={`${CARTE_CADRE} px-3 py-2 text-center md:p-5`}>
                            <div className="text-xl font-bold tabular-nums text-[#0646D8] md:text-3xl" data-motion-compteur="">
                                {stat.value}
                            </div>

                            <h3 className="mt-1 text-[11px] font-semibold text-[#071A4D] md:text-sm">
                                {stat.label}
                            </h3>

                            {stat.description && (
                                <p className="mt-1 hidden text-[13px] leading-4 text-[#667085] md:block">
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
