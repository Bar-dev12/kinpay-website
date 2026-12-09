/**
 * Pays couverts : section reprise de saspay.me (mise en page, contenu,
 * pagination de six pays), aux couleurs du site. Les textes et la liste
 * viennent de lang/fr/accueil.php (clé « couverture ») ; les drapeaux sont
 * hébergés dans public/images/drapeaux.
 *
 * Mouvement : les cartes flottent doucement et chaque page entre en fondu
 * (resources/css/motion.css), seulement quand le mouvement du site est actif.
 * Une carte ne flotte que lorsqu'elle est à l'écran et que l'onglet est
 * visible, comme les autres boucles du site.
 */
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTextes } from '@/lib/vitrine';

type Pays = { code: string; nom: string; frais: string | null; moyens: string[] };

export type TextesCouverture = {
    badge: string;
    titre_debut: string;
    titre_mot_cle: string;
    titre_fin: string;
    texte: string;
    carte_bancaire: string;
    note: string;
    pagination: string;
    precedente: string;
    suivante: string;
    page: string;
    pays: Pays[];
};

const PAR_PAGE = 6;

const BOUTON_ROND =
    'flex h-11 w-11 items-center justify-center rounded-full border border-[#071A4D]/10 bg-white text-[#071A4D] transition-colors hover:bg-[#EEF4FF] disabled:cursor-not-allowed disabled:opacity-30';

/** Pose data-flotte sur l'élément tant qu'il est à l'écran et que l'onglet est visible. */
function useFlotteSiVisible<T extends HTMLElement>() {
    const ref = useRef<T>(null);
    useEffect(() => {
        const el = ref.current;
        if (!el || typeof IntersectionObserver !== 'function') return;
        let visible = false;
        const appliquer = () => el.toggleAttribute('data-flotte', visible && document.visibilityState === 'visible');
        const observateur = new IntersectionObserver(([entree]) => {
            visible = entree.isIntersecting;
            appliquer();
        });
        observateur.observe(el);
        document.addEventListener('visibilitychange', appliquer);
        return () => {
            observateur.disconnect();
            document.removeEventListener('visibilitychange', appliquer);
        };
    }, []);
    return ref;
}

function CartePays({ pays, rang, carteBancaire }: { pays: Pays; rang: number; carteBancaire: string }) {
    const flotte = useFlotteSiVisible<HTMLDivElement>();
    return (
        <li>
            <div ref={flotte} className="couverture-flotte" style={{ animationDelay: `${(rang % 3) * 0.6}s` }}>
                <div className="group h-full rounded-2xl border border-[#EEF2F6] bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#0646D8]/20 hover:shadow-[0_20px_60px_-15px_rgba(6,70,216,0.25),0_8px_20px_-8px_rgba(6,70,216,0.12)]">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <img
                                src={`/images/drapeaux/${pays.code}.png`}
                                alt=""
                                width={24}
                                height={24}
                                loading="lazy"
                                decoding="async"
                                className="h-6 w-6 shrink-0 rounded-full object-cover transition-transform duration-300 group-hover:scale-110"
                            />
                            <h3 className="font-bold text-[#071A4D]">{pays.nom}</h3>
                        </div>
                        {pays.frais && (
                            <span className="shrink-0 rounded-full bg-[#10B981]/10 px-2.5 py-1 text-[13px] font-bold text-[#047857]">
                                {pays.frais}
                            </span>
                        )}
                    </div>
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                        {pays.moyens.map((moyen) => (
                            <li
                                key={moyen}
                                className="rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[13px] font-medium text-[#0538AD] transition-colors group-hover:bg-[#DCE7FF]"
                            >
                                {moyen}
                            </li>
                        ))}
                        <li className="rounded-full bg-sky-50 px-2.5 py-1 text-[13px] font-medium text-sky-800 transition-colors group-hover:bg-sky-100">
                            {carteBancaire}
                        </li>
                    </ul>
                </div>
            </div>
        </li>
    );
}

export default function SectionCouverture() {
    const textes = useTextes<{ couverture: TextesCouverture }>().couverture;
    const pages = Math.ceil(textes.pays.length / PAR_PAGE);
    const [page, setPage] = useState(0);
    // Change à chaque changement de page : la grille est recréée et rejoue son entrée.
    const [tirage, setTirage] = useState(0);

    const aller = (cible: number) => {
        const suivante = Math.max(0, Math.min(pages - 1, cible));
        if (suivante !== page) {
            setPage(suivante);
            setTirage((t) => t + 1);
        }
    };

    const visibles = textes.pays.slice(page * PAR_PAGE, page * PAR_PAGE + PAR_PAGE);

    return (
        <section id="pays-couverts" data-bloc="" className="scroll-mt-20 bg-[#F7F9FC] py-10 md:py-16">
            <div className="mx-auto max-w-6xl px-4 md:px-6">
                <div className="mx-auto max-w-2xl text-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#071A4D]/10 bg-white px-3 py-1 text-[13px] font-semibold text-[#0646D8]">
                        {textes.badge}
                    </span>
                    <h2 className="mt-4 text-2xl font-bold text-[#071A4D] md:text-4xl">
                        {textes.titre_debut}
                        <span className="text-[#0646D8]">{textes.titre_mot_cle}</span>
                        {textes.titre_fin}
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-[#667085] md:text-lg md:leading-8">{textes.texte}</p>
                </div>

                <ul key={tirage} className="couverture-page mt-10 grid gap-4 sm:grid-cols-2 md:mt-14 lg:grid-cols-3">
                    {visibles.map((pays, rang) => (
                        <CartePays key={pays.code} pays={pays} rang={rang} carteBancaire={textes.carte_bancaire} />
                    ))}
                </ul>

                <nav aria-label={textes.pagination} className="mt-10 flex items-center justify-center gap-2">
                    <button type="button" onClick={() => aller(page - 1)} disabled={page === 0} aria-label={textes.precedente} className={BOUTON_ROND}>
                        <ChevronLeft size={16} aria-hidden="true" />
                    </button>
                    {Array.from({ length: pages }, (_, n) => (
                        <button
                            key={n}
                            type="button"
                            onClick={() => aller(n)}
                            aria-label={textes.page.replace(':numero', String(n + 1))}
                            aria-current={page === n ? 'page' : undefined}
                            className={`flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold transition-all ${
                                page === n
                                    ? 'bg-[#0646D8] text-white shadow-[0_8px_16px_-6px_rgba(6,70,216,0.6)]'
                                    : 'border border-[#071A4D]/10 bg-white text-[#667085] hover:bg-[#EEF4FF]'
                            }`}
                        >
                            {n + 1}
                        </button>
                    ))}
                    <button type="button" onClick={() => aller(page + 1)} disabled={page === pages - 1} aria-label={textes.suivante} className={BOUTON_ROND}>
                        <ChevronRight size={16} aria-hidden="true" />
                    </button>
                </nav>

                <p className="mx-auto mt-8 max-w-3xl text-center text-[13px] leading-5 text-[#667085]">{textes.note}</p>
            </div>
        </section>
    );
}
