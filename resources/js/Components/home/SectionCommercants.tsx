import { Bouton, LienSimple } from '@/Components/Blocs';
import SceneCommerce from '@/Components/visuels/SceneCommerce';
import { useLiensVitrine, useTextes } from '@/lib/vitrine';

export type TextesCommercants = { titre: string; texte: string; creer: string; lien: string };

/**
 * Bande sombre, pleine largeur, adressée aux commerçants. Sous 1024 px, le
 * comptoir est au-dessus du texte ; au-delà, il occupe tout le fond, assombri
 * à gauche sous le texte. Textes de lang/fr/accueil.php (commercants).
 */
export default function SectionCommercants() {
    const { commercants } = useTextes<{ commercants: TextesCommercants }>();
    const liens = useLiensVitrine();
    return (
        <section
            id="commercants"
            data-sombre=""
            data-bloc=""
            className="relative isolate scroll-mt-20 overflow-hidden bg-nuit text-white lg:flex lg:min-h-[700px] lg:items-center"
        >
            <SceneCommerce className="block w-full max-lg:aspect-[6/5] lg:absolute lg:inset-0 lg:-z-10 lg:h-full" />
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 hidden bg-linear-to-r from-nuit from-25% via-nuit/80 via-38% to-transparent to-50% lg:block"
            />
            <div className="mx-auto w-full max-w-[1280px] px-4 py-12 md:px-6 lg:py-20">
                <div className="max-w-[500px]">
                    <h2 className="titre-section">{commercants.titre}</h2>
                    <p className="mt-6 text-lg leading-7 text-white/90 lg:mt-8">{commercants.texte}</p>
                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
                        <Bouton href={liens.inscription} style="or">
                            {commercants.creer}
                        </Bouton>
                        <LienSimple href="/services#paiement" clair>
                            {commercants.lien}
                        </LienSimple>
                    </div>
                </div>
            </div>
        </section>
    );
}
