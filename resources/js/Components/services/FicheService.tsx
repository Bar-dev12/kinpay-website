import { Check, Info } from 'lucide-react';
import { CARTE } from '@/Components/Blocs';
import type { FicheService as Fiche, TextesServices } from '@/types/service';

type FicheServiceProps = {
    id: string;
    fiche: Fiche;
    rubriques: TextesServices['rubriques'];
};

const TITRE = 'text-xl font-semibold leading-6 tracking-tight text-marine';
const TEXTE = 'text-base leading-6 text-texte';

/**
 * Fiche détaillée d'un service : à quoi il sert, comment l'utiliser en trois
 * étapes, ce qu'il faut avoir, les moyens pris en charge et les points
 * d'attention. Textes de lang/fr/services.php.
 */
export default function FicheService({ id, fiche, rubriques }: FicheServiceProps) {
    return (
        <div id={`${id}-details`} data-motion-apparition="" data-bloc="" className={`mt-8 scroll-mt-28 ${CARTE} md:p-8`}>
            <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">

                <div>
                    <h3 className={TITRE}>{rubriques.sert}</h3>
                    <p className={`mt-2 ${TEXTE}`}>{fiche.sert}</p>

                    <h3 className={`mt-8 ${TITRE}`}>{rubriques.etapes}</h3>
                    <ol className="mt-3 space-y-3">
                        {fiche.etapes.map((etape, index) => (
                            <li key={etape} className="flex gap-3">
                                <span
                                    aria-hidden="true"
                                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0646D8] text-sm font-bold text-white"
                                >
                                    {index + 1}
                                </span>
                                <span className={`pt-1 ${TEXTE} text-marine`}>{etape}</span>
                            </li>
                        ))}
                    </ol>
                </div>

                <div>
                    <h3 className={TITRE}>{rubriques.prerequis}</h3>
                    <ul className="mt-3 space-y-2">
                        {fiche.prerequis.map((ligne) => (
                            <li key={ligne} className="flex gap-3">
                                <Check size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[#0646D8]" />
                                <span className={TEXTE}>{ligne}</span>
                            </li>
                        ))}
                    </ul>

                    <h3 className={`mt-8 ${TITRE}`}>{rubriques.moyens}</h3>
                    <p className={`mt-2 ${TEXTE}`}>{fiche.moyens}</p>

                    <h3 className={`mt-8 ${TITRE}`}>{rubriques.savoir}</h3>
                    <ul className="mt-3 space-y-2">
                        {fiche.savoir.map((ligne) => (
                            <li key={ligne} className="flex gap-3">
                                <Info size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-[#0646D8]" />
                                <span className={TEXTE}>{ligne}</span>
                            </li>
                        ))}
                    </ul>
                </div>

            </div>
        </div>
    );
}
