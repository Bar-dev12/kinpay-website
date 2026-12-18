import { BoutonsBoutiques, BoutonsCompte, useBoutiquesDisponibles } from '@/Components/Blocs';
import DeuxRives from '@/Components/visuels/DeuxRives';
import { useVitrine } from '@/lib/vitrine';

/**
 * Fin de page : ouverture de compte, boutiques d'applications quand elles ont
 * une adresse, puis le paysage dont le bas se fond dans le pied de page. Sans
 * titre ni texte propres, ceux de lang/fr/commun.php (compte).
 */
export default function Final({ titre, texte }: { titre?: string; texte?: string }) {
    const { compte } = useVitrine().textes;
    const boutiques = useBoutiquesDisponibles();
    return (
        <section data-bloc="" data-final="" className="relative overflow-hidden bg-brume">
            <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col items-center px-4 pt-14 text-center md:px-6 lg:pt-24">
                <h2 className="titre-section max-w-2xl text-marine">{titre ?? compte.titre}</h2>
                <p className="mt-5 max-w-xl text-lg leading-7 text-texte">{texte ?? compte.texte}</p>
                <BoutonsCompte className="mt-7 w-full justify-center" />
                {boutiques && (
                    <div className="mt-7">
                        <p className="text-sm font-semibold text-marine">{compte.boutiques}</p>
                        <BoutonsBoutiques className="mt-3 justify-center" />
                    </div>
                )}
            </div>
            <DeuxRives className="-mt-6 block h-[260px] w-full md:h-[440px] lg:-mt-20 lg:h-[600px]" />
        </section>
    );
}
