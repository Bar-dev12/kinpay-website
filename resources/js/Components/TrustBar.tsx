import { ShieldCheck, Lock } from 'lucide-react';
import { BoutonsBoutiques, useBoutiquesDisponibles } from '@/Components/Blocs';
import { COMPANY } from '@/config/company';

export default function TrustBar() {
    const boutiques = useBoutiquesDisponibles();
    return (
        <section className="pb-8 md:pb-12">
            <div className="mx-auto max-w-[1280px] px-4 md:px-6">

                <div className={`flex flex-col gap-6 rounded-2xl bg-[#0646D8] px-5 py-5 text-white lg:flex-row lg:items-center ${boutiques ? 'lg:justify-between' : 'lg:justify-center lg:gap-12'}`}>

                    {/* Bloc 1 */}
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10">
                            <ShieldCheck size={24} />
                        </div>

                        <div>
                            <h3 className="font-semibold">
                                Sécurisée. Fiable. Rapide.
                            </h3>

                            <p className="text-sm text-white/90">
                                {COMPANY.name}, votre solution financière de confiance.
                            </p>
                        </div>
                    </div>

                    <div className="hidden h-12 w-px bg-white/20 lg:block" />

                    {/* Bloc 2 */}
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10">
                            <Lock size={24} />
                        </div>

                        <div>
                            <h3 className="font-semibold">
                                Vos données sont protégées
                            </h3>

                            <p className="text-sm text-white/90">
                                Chiffrement avancé et sécurité renforcée.
                            </p>
                        </div>
                    </div>

                    {/* Bloc 3 : boutiques d'applications, affiché seulement si une adresse est réglée */}
                    {boutiques && (
                        <>
                            <div className="hidden h-12 w-px bg-white/20 lg:block" />

                            <div>
                                <p className="mb-3 text-sm font-semibold">
                                    Téléchargez l'application
                                </p>

                                <BoutonsBoutiques />
                            </div>
                        </>
                    )}

                </div>

            </div>
        </section>
    );
}
