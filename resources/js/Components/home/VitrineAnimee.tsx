import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { COMPANY } from '@/config/company';
import { VITRINE_ANIMEE, type Partenaire, type Scene } from '@/config/vitrine-animee';

type Props = {
    /** Fichiers présents dans public/images/partenaires/ (fournis par le serveur). */
    logosDisponibles?: string[];
};

type PartenaireAffiche = Partenaire & { src: string | null };

type Etat = 'lecture' | 'pause' | 'fixe';

const IMAGE_TELEPHONE = '/images/hero/phone-hero-2.png';
const COURBE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/** Position d'une carte sur l'orbite elliptique (fractions de la boîte). */
const ORBITE = { rx: 0.31, ry: 0.27, centreY: 0.53 };

function angleDepart(index: number, total: number): number {
    return -150 + (index * 360) / total;
}

function resoudreLogo(logo: string, disponibles: Set<string>): string | null {
    for (const ext of ['svg', 'png']) {
        if (disponibles.has(`${logo}.${ext}`)) return `/images/partenaires/${logo}.${ext}`;
    }
    return null;
}

function CartePartenaire({
    partenaire,
    taille,
}: {
    partenaire: PartenaireAffiche;
    taille: 'orbite' | 'recap';
}) {
    const [enEchec, setEnEchec] = useState(false);
    const ronde = partenaire.forme === 'ronde';
    const avecLogo = partenaire.src !== null && !enEchec;

    const dimensions =
        taille === 'orbite'
            ? avecLogo && ronde
                ? 'h-[15cqw] w-[15cqw] p-[2cqw]'
                : 'h-[12cqw] min-w-[15cqw] max-w-[26cqw] px-[2.5cqw]'
            : avecLogo && ronde
              ? 'h-[8cqw] w-[8cqw] p-[1cqw]'
              : 'h-[6.6cqw] min-h-[22px] px-[1.6cqw]';

    return (
        <div
            data-carte={partenaire.id}
            data-repli={avecLogo ? undefined : 'nom'}
            className={`flex items-center justify-center bg-white shadow-[0_6px_18px_rgba(2,12,46,0.35)] ${
                ronde ? 'rounded-full' : 'rounded-[2.5cqw]'
            } ${dimensions}`}
        >
            {avecLogo ? (
                <img
                    src={partenaire.src!}
                    alt={partenaire.nom}
                    className="h-full w-full object-contain"
                    draggable={false}
                    onError={() => setEnEchec(true)}
                />
            ) : (
                <span
                    className="text-center font-medium leading-tight text-[#344054]"
                    style={{
                        fontSize:
                            taille === 'orbite'
                                ? 'clamp(11px, 3.2cqw, 15px)'
                                : 'clamp(11px, 2.5cqw, 12px)',
                    }}
                >
                    {partenaire.nom}
                </span>
            )}
        </div>
    );
}

export default function VitrineAnimee({ logosDisponibles = [] }: Props) {
    const partenaires = useMemo(() => {
        const disponibles = new Set(logosDisponibles);
        const map = new Map<string, PartenaireAffiche>();
        for (const p of VITRINE_ANIMEE.partenaires) {
            if (p.enabled) map.set(p.id, { ...p, src: resoudreLogo(p.logo, disponibles) });
        }
        return map;
    }, [logosDisponibles]);

    const scenes = useMemo(() => {
        let debut = 0;
        return VITRINE_ANIMEE.scenes
            .filter((s) => s.enabled)
            .map((s) => {
                const scene = { ...s, debut, partenairesActifs: (s.partenaires ?? []).filter((id) => partenaires.has(id)) };
                debut += s.duree;
                return scene;
            });
    }, [partenaires]);

    const dureeBoucle = scenes.reduce((total, s) => total + s.duree, 0);
    const indexRecap = scenes.findIndex((s) => s.type === 'recapitulation');

    const racineRef = useRef<HTMLDivElement>(null);
    const telephoneFonduRef = useRef<HTMLDivElement>(null);
    const telephoneFlotteRef = useRef<HTMLDivElement>(null);
    const orbitesRef = useRef(new Map<string, HTMLDivElement>());
    const tempsRef = useRef(0);
    const tailleRef = useRef({ largeur: 0, hauteur: 0 });
    const flottementRef = useRef<Animation | null>(null);

    const [indexScene, setIndexScene] = useState(0);
    const [sortieRecap, setSortieRecap] = useState(false);
    const [visible, setVisible] = useState(false);
    const [ongletVisible, setOngletVisible] = useState(true);
    const [mouvementReduit, setMouvementReduit] = useState(
        () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    const [pauseUtilisateur, setPauseUtilisateur] = useState(false);

    const etat: Etat = mouvementReduit ? 'fixe' : visible && ongletVisible && !pauseUtilisateur ? 'lecture' : 'pause';
    const sceneAffichee: (Scene & { partenairesActifs: string[] }) | undefined =
        etat === 'fixe' && indexRecap >= 0 ? scenes[indexRecap] : scenes[indexScene];

    // Préférence « réduire les animations ».
    useEffect(() => {
        const requete = window.matchMedia('(prefers-reduced-motion: reduce)');
        const maj = () => setMouvementReduit(requete.matches);
        maj();
        requete.addEventListener('change', maj);
        return () => requete.removeEventListener('change', maj);
    }, []);

    // Pause quand la vitrine sort de l'écran.
    useEffect(() => {
        const el = racineRef.current;
        if (!el) return;
        if (!('IntersectionObserver' in window)) {
            setVisible(true);
            return;
        }
        const obs = new IntersectionObserver(([entree]) => setVisible(entree.isIntersecting), { threshold: 0.1 });
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    // Pause quand l'onglet est masqué.
    useEffect(() => {
        const maj = () => setOngletVisible(document.visibilityState !== 'hidden');
        maj();
        document.addEventListener('visibilitychange', maj);
        return () => document.removeEventListener('visibilitychange', maj);
    }, []);

    // Taille de la boîte, pour l'orbite.
    useEffect(() => {
        const el = racineRef.current;
        if (!el) return;
        const maj = () => {
            tailleRef.current = { largeur: el.clientWidth, hauteur: el.clientHeight };
        };
        maj();
        const obs = new ResizeObserver(maj);
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    const placerOrbites = useCallback(
        (temps: number) => {
            const { largeur, hauteur } = tailleRef.current;
            const rotation = (temps / 1000) * VITRINE_ANIMEE.vitesseOrbite;
            for (const scene of scenes) {
                const n = scene.partenairesActifs.length;
                scene.partenairesActifs.forEach((id, i) => {
                    const el = orbitesRef.current.get(`${scene.id}:${id}`);
                    if (!el) return;
                    const a = ((angleDepart(i, n) + rotation) * Math.PI) / 180;
                    const x = Math.cos(a) * ORBITE.rx * largeur;
                    const y = Math.sin(a) * ORBITE.ry * hauteur;
                    el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
                });
            }
        },
        [scenes],
    );

    // Boucle d'animation : horloge interne qui n'avance qu'en lecture.
    useEffect(() => {
        const racine = racineRef.current;
        if (!racine || dureeBoucle <= 0) return;
        placerOrbites(tempsRef.current);
        if (etat !== 'lecture') return;

        let precedent = performance.now();
        let id = 0;
        const image = (maintenant: number) => {
            tempsRef.current += Math.min(Math.max(maintenant - precedent, 0), 250);
            precedent = maintenant;
            const t = tempsRef.current % dureeBoucle;
            let i = scenes.length - 1;
            while (i > 0 && t < scenes[i].debut) i--;
            setIndexScene(i);
            setSortieRecap(
                scenes[i].type === 'recapitulation' &&
                    t > scenes[i].debut + scenes[i].duree - VITRINE_ANIMEE.dureeTransition,
            );
            racine.dataset.temps = String(Math.floor(t));
            placerOrbites(tempsRef.current);
            id = requestAnimationFrame(image);
        };
        id = requestAnimationFrame(image);
        return () => cancelAnimationFrame(id);
    }, [etat, dureeBoucle, scenes, placerOrbites]);

    // Léger flottement du téléphone (suspendu hors lecture).
    useEffect(() => {
        const el = telephoneFlotteRef.current;
        if (!el || typeof el.animate !== 'function') return;
        if (etat === 'fixe') {
            flottementRef.current?.cancel();
            flottementRef.current = null;
            return;
        }
        if (!flottementRef.current) {
            flottementRef.current = el.animate(
                [{ transform: 'translateY(0)' }, { transform: 'translateY(-2.5%)' }, { transform: 'translateY(0)' }],
                { duration: 6000, iterations: Infinity, easing: 'ease-in-out' },
            );
        }
        if (etat === 'lecture') flottementRef.current.play();
        else flottementRef.current.pause();
    }, [etat]);

    // Apparition en fondu du téléphone à chaque ouverture.
    const typeScene = sceneAffichee?.type;
    useLayoutEffect(() => {
        const el = telephoneFonduRef.current;
        if (etat === 'fixe' || typeScene !== 'ouverture' || !el || typeof el.animate !== 'function') return;
        el.animate(
            [
                { opacity: 0, transform: 'translateY(4%)' },
                { opacity: 1, transform: 'translateY(0)' },
            ],
            { duration: 900, easing: COURBE, fill: 'backwards' },
        );
    }, [typeScene, indexScene, etat]);

    const transition = {
        transitionDuration: etat === 'fixe' ? '0ms' : `${VITRINE_ANIMEE.dureeTransition}ms`,
        transitionTimingFunction: COURBE,
    };

    const enRecap = typeScene === 'recapitulation';
    const marqueVisible = (typeScene === 'ouverture' || enRecap) && !sortieRecap;

    const descriptions = scenes
        .filter((s) => s.type === 'categorie' && s.partenairesActifs.length > 0)
        .map((s) => ({
            titre: s.titre ?? '',
            noms: s.partenairesActifs.map((id) => partenaires.get(id)!.nom),
        }));

    return (
        <figure className="relative m-0 w-full max-w-[420px] md:w-112.5 md:max-w-full">
            <figcaption className="sr-only">
                {COMPANY.name} : {VITRINE_ANIMEE.slogan}.
                <ul>
                    {descriptions.map((d) => (
                        <li key={d.titre}>
                            {d.titre} : {d.noms.join(', ')}.
                        </li>
                    ))}
                </ul>
            </figcaption>

            <div
                ref={racineRef}
                aria-hidden="true"
                data-vitrine-animee=""
                data-scene={sceneAffichee?.id ?? ''}
                data-etat={etat}
                data-duree-boucle={dureeBoucle}
                data-temps="0"
                className="relative aspect-[4/5] w-full select-none overflow-hidden rounded-[28px] md:aspect-square"
                style={{
                    containerType: 'inline-size',
                    background:
                        'radial-gradient(120% 90% at 50% 45%, #0646D8 0%, #0636B0 38%, #04227A 70%, #021447 100%)',
                }}
            >
                {/* Logo et slogan (ouverture et récapitulation) */}
                <div
                    className="absolute inset-x-0 top-[3%] flex flex-col items-center transition-[opacity,transform]"
                    style={{
                        ...transition,
                        opacity: marqueVisible ? 1 : 0,
                        transform: marqueVisible ? 'translateY(0)' : 'translateY(-8px)',
                    }}
                >
                    <img
                        src={COMPANY.logo.light}
                        alt={COMPANY.name}
                        className="h-[13cqw] w-auto"
                        draggable={false}
                    />
                    <p
                        className="mt-[0.5cqw] px-4 text-center font-medium text-white/90"
                        style={{ fontSize: 'clamp(12px, 3.4cqw, 16px)' }}
                    >
                        {VITRINE_ANIMEE.slogan}
                    </p>
                </div>

                {/* Titres des catégories */}
                {scenes
                    .filter((s) => s.titre)
                    .map((s) => {
                        const actif = s.id === sceneAffichee?.id;
                        return (
                            <p
                                key={s.id}
                                data-titre={s.id}
                                className="absolute inset-x-0 top-[5%] px-12 text-center font-bold text-white transition-[opacity,transform]"
                                style={{
                                    ...transition,
                                    fontSize: 'clamp(17px, 5.4cqw, 26px)',
                                    lineHeight: 1.2,
                                    opacity: actif ? 1 : 0,
                                    transform: actif ? 'translateY(0)' : 'translateY(-8px)',
                                }}
                            >
                                {s.titre}
                            </p>
                        );
                    })}

                {/* Téléphone */}
                <div
                    className="absolute left-1/2 top-[53%] h-[62%] transition-[opacity,transform]"
                    style={{
                        ...transition,
                        transitionDuration: etat === 'fixe' ? '0ms' : '650ms',
                        opacity: sortieRecap ? 0 : 1,
                        transform: enRecap
                            ? 'translate(-50%, -50%) translateY(-30%) scale(0.4) rotate(-9deg)'
                            : 'translate(-50%, -50%)',
                    }}
                >
                    <div ref={telephoneFonduRef} className="h-full">
                        <div ref={telephoneFlotteRef} className="h-full">
                            <img
                                src={IMAGE_TELEPHONE}
                                alt=""
                                className="h-full w-auto max-w-none drop-shadow-[0_18px_30px_rgba(0,0,0,0.45)]"
                                draggable={false}
                            />
                        </div>
                    </div>
                </div>

                {/* Cartes en orbite */}
                {scenes.map((s) =>
                    s.partenairesActifs.map((id, i) => {
                        const actif = s.id === sceneAffichee?.id && etat !== 'fixe';
                        const a = (angleDepart(i, s.partenairesActifs.length) * Math.PI) / 180;
                        return (
                            <div
                                key={`${s.id}:${id}`}
                                ref={(el) => {
                                    if (el) orbitesRef.current.set(`${s.id}:${id}`, el);
                                    else orbitesRef.current.delete(`${s.id}:${id}`);
                                }}
                                className="absolute left-1/2"
                                style={{
                                    top: `${ORBITE.centreY * 100}%`,
                                    transform: 'translate(-50%, -50%)',
                                    zIndex: 2,
                                }}
                            >
                                <div
                                    data-actif={actif ? 'oui' : 'non'}
                                    className="transition-[opacity,transform]"
                                    style={{
                                        ...transition,
                                        transitionDelay: actif ? `${i * 70}ms` : '0ms',
                                        opacity: actif ? 1 : 0,
                                        transform: actif
                                            ? 'translate(0, 0) scale(1)'
                                            : `translate(${(Math.cos(a) * 18).toFixed(1)}cqw, ${(Math.sin(a) * 18).toFixed(1)}cqw) scale(0.92)`,
                                    }}
                                >
                                    <CartePartenaire partenaire={partenaires.get(id)!} taille="orbite" />
                                </div>
                            </div>
                        );
                    }),
                )}

                {/* Rangées de la récapitulation */}
                <div
                    className="absolute inset-x-[3%] top-[48.5%] flex flex-col items-center gap-[1.2cqw]"
                    style={{ zIndex: 3 }}
                >
                    {VITRINE_ANIMEE.rangeesRecapitulation.map((rangee, r) => (
                        <div key={r} className="flex flex-wrap justify-center gap-[1cqw]">
                            {rangee
                                .filter((id) => partenaires.has(id))
                                .map((id, i) => (
                                    <div
                                        key={id}
                                        className="transition-[opacity,transform]"
                                        style={{
                                            ...transition,
                                            transitionDelay: enRecap && !sortieRecap && etat !== 'fixe' ? `${r * 120 + i * 40}ms` : '0ms',
                                            opacity: enRecap && !sortieRecap ? 1 : 0,
                                            transform: enRecap && !sortieRecap ? 'translateY(0)' : 'translateY(10px)',
                                        }}
                                    >
                                        <CartePartenaire partenaire={partenaires.get(id)!} taille="recap" />
                                    </div>
                                ))}
                        </div>
                    ))}
                </div>

                {/* Légendes */}
                {scenes
                    .filter((s) => s.legende)
                    .map((s) => {
                        const actif = s.id === sceneAffichee?.id && !sortieRecap;
                        return (
                            <p
                                key={s.id}
                                data-legende={s.id}
                                className="absolute inset-x-0 bottom-[4%] px-4 text-center font-medium text-white/90 transition-[opacity,transform]"
                                style={{
                                    ...transition,
                                    fontSize: 'clamp(12px, 3.5cqw, 17px)',
                                    opacity: actif ? 1 : 0,
                                    transform: actif ? 'translateY(0)' : 'translateY(8px)',
                                    zIndex: 4,
                                }}
                            >
                                {s.legende}
                            </p>
                        );
                    })}
            </div>

            {!mouvementReduit && (
                <button
                    type="button"
                    onClick={() => setPauseUtilisateur((p) => !p)}
                    aria-label={pauseUtilisateur ? "Reprendre l'animation" : "Mettre en pause l'animation"}
                    aria-pressed={pauseUtilisateur}
                    className="absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
                >
                    {pauseUtilisateur ? <Play size={16} /> : <Pause size={16} />}
                </button>
            )}
        </figure>
    );
}
