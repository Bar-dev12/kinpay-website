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
        <section className="bg-[#F7F9FC] pb-6 pt-2 md:py-8">
            <div className="mx-auto max-w-[1280px] px-4 md:px-6">

                <div className="mb-2 flex items-center justify-center gap-3 md:mb-6">
                    <div className="h-[2px] w-10 bg-[#0646D8]" />
                    <h2 className="text-lg leading-6 font-bold text-[#071A4D] md:text-2xl md:leading-8">
                        Chiffres clés
                    </h2>
                    <div className="h-[2px] w-10 bg-[#0646D8]" />
                </div>

                <div className="grid grid-cols-4 gap-2 md:gap-4">
                    {stats.map((stat) => (
                        <div key={stat.id} className="rounded-2xl bg-white px-3 py-2 text-center shadow-sm md:p-5">
                            <div className="text-xl font-bold tabular-nums text-[#0646D8] md:text-3xl" data-motion-compteur="">
                                {stat.value}
                            </div>

                            <h3 className="mt-1 text-[11px] font-semibold text-[#071A4D] md:text-sm">
                                {stat.label}
                            </h3>

                            {stat.description && (
                                <p className="mt-1 hidden text-xs leading-4 text-[#667085] md:block lg:text-[13px]">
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
