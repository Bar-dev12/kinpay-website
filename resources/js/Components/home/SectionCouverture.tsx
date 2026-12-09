/**
 * Pays couverts : section reprise de saspay.me (mise en page, contenu,
 * pagination de six pays), aux couleurs du site. Les textes et la liste
 * viennent de lang/fr/accueil.php (clé « couverture ») ; les drapeaux sont
 * hébergés dans public/images/drapeaux. Son langage visuel (Components/Blocs)
 * est celui de toutes les sections du site.
 *
 * Défilement automatique (réglages : MOTION.couverture, config/motion.ts) :
 * les pages se suivent en boucle, seulement quand la section est à l'écran et
 * l'onglet visible. Il se suspend au survol, au focus et pendant un toucher, et
 * reprend peu après. Un clic sur la pagination l'arrête, jusqu'à ce que la
 * personne le relance avec le bouton Lecture. Aucun défilement automatique en
 * mouvement réduit.
 *
 * Toutes les pages sont posées dans la même cellule de grille : la section
 * garde la hauteur de la plus haute, si bien que changer de page ne déplace
 * rien (une page de quatre pays laisse simplement de l'espace).
 *
 * Mouvement : les cartes de la page affichée flottent doucement et chaque page
 * entre en fondu (resources/css/motion.css), seulement quand le mouvement du
 * site est actif.
 */
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BOUTON_ROND, CARTE, PUCE, Section, type Fond } from '@/Components/Blocs';
import { MOTION } from '@/config/motion';
import { mouvementReduit } from '@/lib/mouvement';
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
    pause: string;
    lecture: string;
    annonce_page: string;
    annonce_pause: string;
    annonce_lecture: string;
    pays: Pays[];
};

const PAR_PAGE = 6;

/** Pose data-flotte sur l'élément tant qu'il est à l'écran et que l'onglet est visible. */
function useFlotteSiVisible<T extends HTMLElement>(actif: boolean) {
    const ref = useRef<T>(null);
    useEffect(() => {
        const el = ref.current;
        if (!el || !actif || typeof IntersectionObserver !== 'function') return;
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
            el.removeAttribute('data-flotte');
        };
    }, [actif]);
    return ref;
}

function CartePays({ pays, rang, actif, carteBancaire }: { pays: Pays; rang: number; actif: boolean; carteBancaire: string }) {
    const flotte = useFlotteSiVisible<HTMLDivElement>(actif);
    return (
        <li>
            <div ref={flotte} className="couverture-flotte" style={{ animationDelay: `${(rang % 3) * 0.6}s` }}>
                <div className={`group h-full ${CARTE}`}>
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
                            <li key={moyen} className={`${PUCE} transition-colors group-hover:bg-[#DCE7FF]`}>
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

/** fond : couleur de la bande, choisie par la page pour garder l'alternance des fonds. */
export default function SectionCouverture({ fond = 'brume' }: { fond?: Fond }) {
    const textes = useTextes<{ couverture: TextesCouverture }>().couverture;
    const pages = Math.ceil(textes.pays.length / PAR_PAGE);
    const [page, setPage] = useState(0);
    // Le défilement automatique est voulu (bouton Lecture / Pause) ; faux d'office en mouvement réduit.
    const [lecture, setLecture] = useState(false);
    const [autoDisponible, setAutoDisponible] = useState(false);
    // Conditions du moment : section à l'écran, onglet visible, ni survol, ni focus, ni toucher.
    const [aLEcran, setALEcran] = useState(false);
    const [ongletVisible, setOngletVisible] = useState(true);
    const [suspendu, setSuspendu] = useState(false);
    // Annonce aux lecteurs d'écran : muette pendant le défilement automatique.
    const [annonce, setAnnonce] = useState({ texte: '', vivante: false });
    const zone = useRef<HTMLDivElement>(null);
    const reprise = useRef<number | undefined>(undefined);

    useEffect(() => {
        const disponible = !mouvementReduit();
        setAutoDisponible(disponible);
        setLecture(disponible);
    }, []);

    // Section à l'écran et onglet visible.
    useEffect(() => {
        const el = zone.current;
        if (!el || typeof IntersectionObserver !== 'function') return;
        const observateur = new IntersectionObserver(([entree]) => setALEcran(entree.isIntersecting), {
            threshold: MOTION.couverture.seuilVisible,
        });
        observateur.observe(el);
        const onglet = () => setOngletVisible(document.visibilityState === 'visible');
        document.addEventListener('visibilitychange', onglet);
        return () => {
            observateur.disconnect();
            document.removeEventListener('visibilitychange', onglet);
        };
    }, []);

    // Suspension pendant le survol, le focus ou un toucher ; reprise après un court délai.
    const suspendre = useCallback(() => {
        window.clearTimeout(reprise.current);
        setSuspendu(true);
    }, []);
    const reprendre = useCallback(() => {
        window.clearTimeout(reprise.current);
        reprise.current = window.setTimeout(() => setSuspendu(false), MOTION.couverture.reprise);
    }, []);
    useEffect(() => () => window.clearTimeout(reprise.current), []);

    // Page suivante au bout de l'intervalle, tant que toutes les conditions sont réunies.
    const tourne = autoDisponible && lecture && aLEcran && ongletVisible && !suspendu;
    useEffect(() => {
        if (!tourne) return;
        const minuterie = window.setTimeout(() => {
            setPage((p) => (p + 1) % pages);
            setAnnonce((a) => ({ ...a, vivante: false }));
        }, MOTION.couverture.intervalle);
        return () => window.clearTimeout(minuterie);
    }, [tourne, page, pages]);

    const texteDePage = (n: number) => textes.annonce_page.replace(':numero', String(n + 1)).replace(':total', String(pages));

    // Action de la personne sur la pagination : la main lui revient, le défilement s'arrête.
    const aller = (cible: number) => {
        const suivante = Math.max(0, Math.min(pages - 1, cible));
        setLecture(false);
        setPage(suivante);
        setAnnonce({ texte: texteDePage(suivante), vivante: true });
    };

    const basculerLecture = () => {
        const relancer = !lecture;
        setLecture(relancer);
        setAnnonce({ texte: relancer ? textes.annonce_lecture : textes.annonce_pause, vivante: true });
    };

    const titre = (
        <>
            {textes.titre_debut}
            <span className="text-[#0646D8]">{textes.titre_mot_cle}</span>
            {textes.titre_fin}
        </>
    );

    return (
        <Section id="pays-couverts" fond={fond} badge={textes.badge} titre={titre} texte={textes.texte}>
            <div
                ref={zone}
                onPointerEnter={(e) => e.pointerType !== 'touch' && suspendre()}
                onPointerLeave={(e) => e.pointerType !== 'touch' && reprendre()}
                onPointerDown={(e) => e.pointerType === 'touch' && suspendre()}
                onPointerUp={(e) => e.pointerType === 'touch' && reprendre()}
                onPointerCancel={(e) => e.pointerType === 'touch' && reprendre()}
                onFocus={suspendre}
                onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) reprendre();
                }}
            >
                <div className="grid">
                    {Array.from({ length: pages }, (_, n) => {
                        const actif = n === page;
                        return (
                            <ul
                                key={n}
                                data-page-pays={n + 1}
                                aria-hidden={!actif}
                                inert={!actif}
                                className={`grid content-start gap-4 [grid-area:1/1] sm:grid-cols-2 lg:grid-cols-3 ${
                                    actif ? 'couverture-page' : 'invisible'
                                }`}
                            >
                                {textes.pays.slice(n * PAR_PAGE, n * PAR_PAGE + PAR_PAGE).map((pays, rang) => (
                                    <CartePays key={pays.code} pays={pays} rang={rang} actif={actif} carteBancaire={textes.carte_bancaire} />
                                ))}
                            </ul>
                        );
                    })}
                </div>

                <nav aria-label={textes.pagination} className="mt-10 flex flex-wrap items-center justify-center gap-2">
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
                    {autoDisponible && (
                        <button
                            type="button"
                            onClick={basculerLecture}
                            aria-label={lecture ? textes.pause : textes.lecture}
                            title={lecture ? textes.pause : textes.lecture}
                            data-lecture-couverture={lecture ? 'lecture' : 'pause'}
                            className={`${BOUTON_ROND} ml-2 text-[#0646D8]`}
                        >
                            {lecture ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                        </button>
                    )}
                </nav>

                <p className="sr-only" aria-live={annonce.vivante ? 'polite' : 'off'} aria-atomic="true">
                    {annonce.texte}
                </p>
            </div>

            <p className="mx-auto mt-8 max-w-3xl text-center text-[13px] leading-5 text-[#667085]">{textes.note}</p>
        </Section>
    );
}
