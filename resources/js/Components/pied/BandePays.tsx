import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { useVitrine } from '@/lib/vitrine';

/**
 * Bande des pays : leur nombre, leurs drapeaux et un lien vers la section Pays
 * couverts. Désactivée par défaut (config/vitrine.php, « bande_pays ») : tant
 * que la liste des pays n'est pas confirmée, rien n'est affiché. Le nombre
 * annoncé est toujours celui de la liste.
 */
export default function BandePays() {
    const { bande_pays: pays, textes } = useVitrine();
    if (!pays.length) return null;
    const { titre, lien } = textes.pied.bande_pays;
    return (
        <div role="group" aria-labelledby="pied-pays" data-pied-pays="" className="mt-10 hidden border-t border-white/15 pt-8 text-center md:block">
            <h3 id="pied-pays" className="text-base font-semibold text-white">
                {titre.replace(':nombre', String(pays.length))}
            </h3>
            <ul role="list" className="mt-5 flex flex-wrap justify-center gap-3">
                {pays.map(({ code, nom }) => (
                    <li key={code}>
                        <img src={`/images/drapeaux/${code}.png`} alt={nom} width={28} height={28} loading="lazy" decoding="async" className="size-7 rounded-full object-cover" />
                    </li>
                ))}
            </ul>
            <Link href="/#pays-couverts" className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-semibold text-white underline decoration-white/50 underline-offset-4">
                {lien}
                <ChevronRight size={16} aria-hidden="true" />
            </Link>
        </div>
    );
}
