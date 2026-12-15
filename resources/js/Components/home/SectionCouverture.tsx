/**
 * Pays couverts : section reprise de saspay.me (mise en page, contenu, six pays
 * par slide), aux couleurs du site. Les textes et la liste viennent de
 * lang/fr/accueil.php (clé « couverture ») ; les drapeaux sont hébergés dans
 * public/images/drapeaux. Son langage visuel (Components/Blocs) est celui de
 * toutes les sections du site.
 *
 * Slides (réglages : MOTION.couverture, config/motion.ts) : les pages de pays
 * sont posées côte à côte sur une piste, déplacée par transform seulement (le
 * compositeur s'en charge, rien n'est mesuré pendant le glissement). Toutes les
 * slides prennent la hauteur de la plus haute : changer de slide ne déplace rien.
 * Une copie de la première slide (data-motion-clone) termine la piste : après la
 * dernière, la piste glisse sur cette copie puis revient sans transition au
 * début, à l'identique, ce qui fait une boucle sans saut.
 *
 * Défilement automatique : seulement quand la section est à l'écran et l'onglet
 * visible, jamais en mouvement réduit. Il se suspend au survol, au focus clavier
 * et pendant un toucher, et reprend peu après. Après une action de la personne
 * (pagination, glissement du doigt), la slide choisie reste affichée un moment
 * avant que le défilement ne reprenne.
 *
 * Moyens de paiement : les Mobile Money en étiquettes de texte, puis une seconde
 * ligne où les cartes, crypto-monnaies, banques et PayPal sont regroupés, chacun
 * par son logo (EN_LOGO), les groupes séparés par un fin trait vertical. Seuls
 * les moyens présents dans les données sont montrés. Un groupe sans moyen ne
 * s'affiche pas, sauf celui des cartes, qui porte l'étiquette « Carte bancaire ».
 * Les logos ont une hauteur fixe et des dimensions déclarées : ils ne déplacent
 * rien en se chargeant. Ils sont chargés pour la slide affichée et la suivante,
 * à la demande pour les autres.
 *
 * Accessibilité : chaque slide est un groupe libellé « Slide n sur N » ; les
 * slides hors de la vue sont masquées aux lecteurs d'écran et inertes. Les
 * changements ne sont annoncés qu'après une action de la personne.
 */
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Fragment, useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { BOUTON_ROND, CARTE, PUCE, Section, type Fond } from '@/Components/Blocs';
import { fondLogo } from '@/Components/LogoService';
import { LOGOS, sourcesLogo, type CleLogo } from '@/config/logos';
import { COURBES, MOTION } from '@/config/motion';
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
    annonce_page: string;
    slide: string;
    groupes: Record<Groupe, string>;
    pays: Pays[];
};

/** Groupes de la seconde ligne de chaque carte, dans l'ordre d'affichage. */
const GROUPES = ['cartes', 'crypto', 'banques', 'paypal'] as const;
type Groupe = (typeof GROUPES)[number];

/**
 * Moyens de paiement des données montrés en logo, avec leur groupe. Un moyen
 * absent d'ici reste une étiquette de texte, sur la première ligne.
 */
const EN_LOGO: Record<string, { groupe: Groupe; logo: CleLogo }> = {
    Visa: { groupe: 'cartes', logo: 'visa' },
    Mastercard: { groupe: 'cartes', logo: 'mastercard' },
};

/** Hauteur des logos : 24 px, 28 px à partir de 1024 px de large. */
const HAUTEUR_LOGO = { mobile: 24, ordinateur: 28 };

/** Logo d'un moyen de paiement sur sa tuile, à ses proportions, d'une hauteur fixe. */
function LogoMoyen({ nom, logo, charger }: { nom: string; logo: CleLogo; charger: boolean }) {
    const { largeur, hauteur } = LOGOS[logo];
    const affichee = (h: number) => Math.round((h * largeur) / hauteur);
    const sources = sourcesLogo(logo, affichee(HAUTEUR_LOGO.ordinateur));
    return (
        <span data-logo-moyen={nom} className={`inline-flex items-center rounded-md px-1 py-0.5 ${fondLogo(logo)}`}>
            <img
                {...sources}
                sizes={`(min-width: 1024px) ${affichee(HAUTEUR_LOGO.ordinateur)}px, ${affichee(HAUTEUR_LOGO.mobile)}px`}
                alt={nom}
                loading={charger ? 'eager' : 'lazy'}
                decoding="async"
                draggable={false}
                className="h-6 w-auto object-contain lg:h-7"
            />
        </span>
    );
}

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

type ProprietesCarte = {
    pays: Pays;
    rang: number;
    actif: boolean;
    /** Drapeau : chargé dès que la section a été vue. */
    charger: boolean;
    /** Logos : chargés pour la slide affichée et la suivante. */
    chargerLogos: boolean;
    carteBancaire: string;
    groupes: Record<Groupe, string>;
};

function CartePays({ pays, rang, actif, charger, chargerLogos, carteBancaire, groupes }: ProprietesCarte) {
    const flotte = useFlotteSiVisible<HTMLDivElement>(actif);
    const textes = pays.moyens.filter((moyen) => !EN_LOGO[moyen]);
    // Le groupe des cartes porte toujours l'étiquette « Carte bancaire » ; les autres n'apparaissent que s'ils ont un moyen.
    const lignes = GROUPES.map((groupe) => ({ groupe, moyens: pays.moyens.filter((moyen) => EN_LOGO[moyen]?.groupe === groupe) })).filter(
        ({ groupe, moyens }) => groupe === 'cartes' || moyens.length > 0,
    );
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
                                loading={charger ? 'eager' : 'lazy'}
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
                    {textes.length > 0 && (
                        <ul className="mt-4 flex flex-wrap gap-1.5">
                            {textes.map((moyen) => (
                                <li key={moyen} className={`${PUCE} transition-colors group-hover:bg-[#DCE7FF]`}>
                                    {moyen}
                                </li>
                            ))}
                        </ul>
                    )}
                    <div data-moyens-groupes="" className={`${textes.length > 0 ? 'mt-2.5' : 'mt-4'} flex flex-wrap items-center gap-x-3 gap-y-2`}>
                        {lignes.map(({ groupe, moyens }, i) => (
                            <Fragment key={groupe}>
                                {i > 0 && <span aria-hidden="true" data-separateur="" className="h-6 w-px bg-[#071A4D]/15" />}
                                <div role="group" aria-label={groupes[groupe]} data-groupe={groupe} className="flex flex-wrap items-center gap-1.5">
                                    {groupe === 'cartes' && (
                                        <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[13px] font-medium text-sky-800 transition-colors group-hover:bg-sky-100">
                                            {carteBancaire}
                                        </span>
                                    )}
                                    {moyens.map((moyen) => (
                                        <LogoMoyen key={moyen} nom={moyen} logo={EN_LOGO[moyen].logo} charger={chargerLogos} />
                                    ))}
                                </div>
                            </Fragment>
                        ))}
                    </div>
                </div>
            </div>
        </li>
    );
}

/** fond : couleur de la bande, choisie par la page pour garder l'alternance des fonds. */
export default function SectionCouverture({ fond = 'brume' }: { fond?: Fond }) {
    const textes = useTextes<{ couverture: TextesCouverture }>().couverture;
    const pages = Math.ceil(textes.pays.length / PAR_PAGE);
    // Position sur la piste : de 0 à pages, « pages » étant la copie de la première slide.
    const [position, setPosition] = useState(0);
    const [glisse, setGlisse] = useState(true);
    const page = position % pages;
    // Mouvement du site actif : défilement automatique et glissement animé.
    const [anime, setAnime] = useState(false);
    // Conditions du moment : section à l'écran, onglet visible, ni survol, ni focus clavier, ni toucher.
    const [aLEcran, setALEcran] = useState(false);
    // Une fois la section vue, les drapeaux de toutes les slides se chargent : chaque slide arrive complète.
    const [vue, setVue] = useState(false);
    const [ongletVisible, setOngletVisible] = useState(true);
    const [suspendu, setSuspendu] = useState(false);
    // Annonce aux lecteurs d'écran : muette pendant le défilement automatique.
    const [annonce, setAnnonce] = useState({ texte: '', vivante: false });
    const zone = useRef<HTMLDivElement>(null);
    const reprise = useRef<number | undefined>(undefined);
    const retour = useRef<number | undefined>(undefined);
    // Instant avant lequel le défilement automatique ne reprend pas, après une action de la personne.
    const attenteJusqua = useRef(0);
    const doigt = useRef<{ x: number; y: number } | null>(null);

    useEffect(() => setAnime(!mouvementReduit()), []);

    // Section à l'écran et onglet visible.
    useEffect(() => {
        const el = zone.current;
        if (!el || typeof IntersectionObserver !== 'function') return;
        const observateur = new IntersectionObserver(
            ([entree]) => {
                setALEcran(entree.isIntersecting);
                if (entree.isIntersecting) setVue(true);
            },
            {
                threshold: MOTION.couverture.seuilVisible,
            },
        );
        observateur.observe(el);
        const onglet = () => setOngletVisible(document.visibilityState === 'visible');
        document.addEventListener('visibilitychange', onglet);
        return () => {
            observateur.disconnect();
            document.removeEventListener('visibilitychange', onglet);
        };
    }, []);

    // Suspension pendant le survol, le focus clavier ou un toucher ; reprise après un court délai.
    const suspendre = useCallback(() => {
        window.clearTimeout(reprise.current);
        setSuspendu(true);
    }, []);
    const reprendre = useCallback(() => {
        window.clearTimeout(reprise.current);
        reprise.current = window.setTimeout(() => setSuspendu(false), MOTION.couverture.reprise);
    }, []);
    useEffect(
        () => () => {
            window.clearTimeout(reprise.current);
            window.clearTimeout(retour.current);
        },
        [],
    );

    // Arrivée sur la copie de la première slide : retour au début, sans transition, une fois le glissement fini.
    useEffect(() => {
        if (position !== pages) return;
        retour.current = window.setTimeout(() => {
            setGlisse(false);
            setPosition(0);
        }, MOTION.couverture.glissement);
        return () => window.clearTimeout(retour.current);
    }, [position, pages]);
    // La transition revient à l'image suivante, quand la piste est déjà en place.
    useEffect(() => {
        if (glisse) return;
        let image = window.requestAnimationFrame(() => {
            image = window.requestAnimationFrame(() => setGlisse(true));
        });
        return () => window.cancelAnimationFrame(image);
    }, [glisse]);

    // Slide suivante au bout de l'intervalle, tant que toutes les conditions sont réunies.
    const tourne = anime && aLEcran && ongletVisible && !suspendu;
    useEffect(() => {
        if (!tourne) return;
        const delai = Math.max(MOTION.couverture.intervalle, attenteJusqua.current - performance.now());
        const minuterie = window.setTimeout(() => {
            setGlisse(true);
            setPosition((p) => (p % pages) + 1);
            setAnnonce((a) => ({ ...a, vivante: false }));
        }, delai);
        return () => window.clearTimeout(minuterie);
    }, [tourne, page, pages]);

    const remplacer = (modele: string, n: number) => modele.replace(':numero', String(n + 1)).replace(':total', String(pages));

    // Action de la personne : la slide choisie reste affichée, puis le défilement reprend.
    const aller = (cible: number, boucle = false) => {
        window.clearTimeout(retour.current);
        attenteJusqua.current = performance.now() + MOTION.couverture.pauseApresAction;
        // Au-delà de la dernière slide : la copie de la première (glissement), ou la première (mouvement réduit).
        const suivante = boucle && cible === pages ? (anime ? pages : 0) : Math.max(0, Math.min(pages - 1, cible));
        setGlisse(true);
        setPosition(suivante);
        setAnnonce({ texte: remplacer(textes.annonce_page, suivante % pages), vivante: true });
    };

    // Glissement du doigt : vers la gauche, slide suivante (en boucle) ; vers la droite, slide précédente.
    const toucher = (e: PointerEvent<HTMLDivElement>) => {
        if (e.pointerType !== 'touch') return;
        suspendre();
        doigt.current = { x: e.clientX, y: e.clientY };
    };
    const lacher = (e: PointerEvent<HTMLDivElement>) => {
        if (e.pointerType !== 'touch') return;
        reprendre();
        const depart = doigt.current;
        doigt.current = null;
        if (!depart || e.type === 'pointercancel') return;
        const dx = e.clientX - depart.x;
        if (Math.abs(dx) < MOTION.couverture.seuilSwipe || Math.abs(dx) < Math.abs(e.clientY - depart.y)) return;
        if (dx < 0) aller(page + 1 === pages ? pages : page + 1, true);
        else if (page > 0) aller(page - 1);
    };

    const titre = (
        <>
            {textes.titre_debut}
            <span className="text-[#0646D8]">{textes.titre_mot_cle}</span>
            {textes.titre_fin}
        </>
    );

    const slide = (n: number, copie: boolean) => {
        const actif = !copie && n === page;
        const rang = copie ? 0 : n;
        // Logos chargés pour la slide affichée et la suivante (la copie reprend la slide 1, déjà chargée).
        const chargerLogos = vue && (copie ? page === pages - 1 || page === 0 : n === page || n === (page + 1) % pages);
        return (
            <div
                key={copie ? 'copie' : n}
                role={copie ? undefined : 'group'}
                aria-roledescription={copie ? undefined : 'slide'}
                aria-label={copie ? undefined : remplacer(textes.slide, n)}
                data-page-pays={copie ? undefined : n + 1}
                data-motion-clone={copie ? '' : undefined}
                aria-hidden={!actif}
                inert={!actif}
                className="w-full shrink-0 px-4"
            >
                <ul className="grid content-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {textes.pays.slice(rang * PAR_PAGE, rang * PAR_PAGE + PAR_PAGE).map((pays, i) => (
                        // La copie ne flotte pas : au retour au début, les cartes de la première slide partent de leur place.
                        <CartePays
                            key={pays.code}
                            pays={pays}
                            rang={i}
                            actif={actif}
                            charger={vue}
                            chargerLogos={chargerLogos}
                            carteBancaire={textes.carte_bancaire}
                            groupes={textes.groupes}
                        />
                    ))}
                </ul>
            </div>
        );
    };

    return (
        <Section id="pays-couverts" fond={fond} badge={textes.badge} titre={titre} texte={textes.texte}>
            <div
                ref={zone}
                onPointerEnter={(e) => e.pointerType !== 'touch' && suspendre()}
                onPointerLeave={(e) => e.pointerType !== 'touch' && reprendre()}
                onPointerDown={toucher}
                onPointerUp={lacher}
                onPointerCancel={lacher}
                onFocus={(e) => e.target.matches(':focus-visible') && suspendre()}
                onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) reprendre();
                }}
            >
                {/* Fenêtre des slides : elle déborde de 16 px de chaque côté pour ne pas rogner les ombres des cartes.
                    Elle entre au défilement d'un seul bloc : les cartes qui arrivent en glissant n'ont pas de fondu en plus. */}
                <div data-motion-apparition="" className="-mx-4 touch-pan-y overflow-x-clip">
                    <div
                        data-piste-pays=""
                        className="flex"
                        style={{
                            transform: `translate3d(${-position * 100}%, 0, 0)`,
                            transition: anime && glisse ? `transform ${MOTION.couverture.glissement}ms ${COURBES.douce}` : 'none',
                        }}
                    >
                        {Array.from({ length: pages }, (_, n) => slide(n, false))}
                        {slide(0, true)}
                    </div>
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
                </nav>

                <p className="sr-only" aria-live={annonce.vivante ? 'polite' : 'off'} aria-atomic="true">
                    {annonce.texte}
                </p>
            </div>

            <p className="mx-auto mt-8 max-w-3xl text-center text-[13px] leading-5 text-[#667085]">{textes.note}</p>
        </Section>
    );
}
