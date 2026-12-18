import { type ReactNode } from 'react';

type OuvertureProps = {
    surtitre?: string;
    titre: string;
    texte: string;
    /** Action ou champ placé sous le texte. */
    children?: ReactNode;
};

/** Les mots à trait d'union du titre restent entiers (« pouvons-nous »). */
const sansCoupure = (titre: string) => titre.replace(/(\p{L})-(\p{L})/gu, '$1\u2060-\u2060$2');

/** Haut des pages intérieures : grand titre blanc sur le bleu de marque. */
export default function Ouverture({ surtitre, titre, texte, children }: OuvertureProps) {
    return (
        <section data-sombre="" data-ouverture="" className="bg-marque bg-linear-to-b from-marque-appuye to-marque py-14 text-white md:py-20 lg:py-24">
            <div className="mx-auto max-w-[1280px] px-4 md:px-6">
                {surtitre && <p className="mb-5 text-base font-semibold text-or-clair">{surtitre}</p>}
                <h1 className="max-w-[14em] text-balance text-[40px] font-semibold leading-none tracking-[-0.03em] md:text-[56px] lg:text-[68px]">{sansCoupure(titre)}</h1>
                <p className="mt-6 max-w-[600px] text-lg leading-7 text-white/90 lg:mt-8">{texte}</p>
                {children}
            </div>
        </section>
    );
}
