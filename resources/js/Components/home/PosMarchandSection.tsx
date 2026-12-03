import { useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, CircleCheck, Gauge, Pause, Play, ScrollText } from 'lucide-react';
import { POS_MARCHAND } from '@/config/pos-marchand';

const ICONES = { vitesse: Gauge, rouleau: ScrollText, decoupe: ArrowLeftRight };

const FONCTIONS = POS_MARCHAND.fonctions.filter((f) => f.enabled);
const CARACTERISTIQUES = POS_MARCHAND.caracteristiques.filter((c) => c.enabled);
const VIDEO = POS_MARCHAND.video;

export default function PosMarchandSection() {
    if (!POS_MARCHAND.enabled) return null;
    return <SectionPos />;
}

function SectionPos() {
    const sectionRef = useRef<HTMLElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const [visible, setVisible] = useState(false);
    const [listeAffichee, setListeAffichee] = useState(false);
    const [mouvementReduit, setMouvementReduit] = useState(
        () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    );
    const [pauseUtilisateur, setPauseUtilisateur] = useState(false);

    useEffect(() => {
        const requete = window.matchMedia('(prefers-reduced-motion: reduce)');
        const maj = () => setMouvementReduit(requete.matches);
        requete.addEventListener('change', maj);
        return () => requete.removeEventListener('change', maj);
    }, []);

    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;
        if (!('IntersectionObserver' in window)) {
            setVisible(true);
            setListeAffichee(true);
            return;
        }
        const obs = new IntersectionObserver(
            ([entree]) => {
                setVisible(entree.isIntersecting);
                if (entree.isIntersecting) setListeAffichee(true);
            },
            { threshold: 0.2 },
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    // Lecture seulement quand la section est visible, jamais si l'utilisateur réduit les animations.
    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
        if (visible && !mouvementReduit && !pauseUtilisateur) {
            video.play().catch(() => undefined);
        } else {
            video.pause();
        }
    }, [visible, mouvementReduit, pauseUtilisateur]);

    const animee = !mouvementReduit;
    const entree = (index: number) => ({
        opacity: listeAffichee || !animee ? 1 : 0,
        transform: listeAffichee || !animee ? 'translateY(0)' : 'translateY(10px)',
        transitionProperty: 'opacity, transform',
        transitionDuration: animee ? '500ms' : '0ms',
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        transitionDelay: animee ? `${index * 90}ms` : '0ms',
    });

    return (
        <section ref={sectionRef} id="pos-marchand" aria-labelledby="titre-pos-marchand" className="bg-white py-8 md:py-12">
            <div className="mx-auto grid max-w-[1280px] items-center gap-8 px-4 md:grid-cols-2 md:gap-12 md:px-6">

                <div>
                    <div className="mb-6 flex items-center gap-4">
                        <div className="h-[2px] w-10 bg-[#0646D8]" />
                        <h2 id="titre-pos-marchand" className="text-lg font-bold text-[#071A4D] md:text-2xl">
                            {POS_MARCHAND.titre}
                        </h2>
                    </div>

                    <ul className="space-y-3">
                        {FONCTIONS.map(({ id, texte }, i) => (
                            <li key={id} className="flex items-center gap-3 text-sm font-medium text-[#071A4D] md:text-base" style={entree(i)}>
                                <CircleCheck size={20} className="shrink-0 text-[#0646D8]" aria-hidden="true" />
                                {texte}
                            </li>
                        ))}
                    </ul>

                    <ul aria-label="Caractéristiques du terminal" className="mt-6 grid gap-3 sm:grid-cols-3">
                        {CARACTERISTIQUES.map(({ id, texte, icone }, i) => {
                            const Icone = ICONES[icone];
                            return (
                                <li
                                    key={id}
                                    className="flex items-center gap-3 rounded-2xl border border-[#EEF2F6] bg-[#F7F9FC] p-3 text-sm text-[#071A4D]"
                                    style={entree(FONCTIONS.length + i)}
                                >
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0646D8]/10 text-[#0646D8]">
                                        <Icone size={18} aria-hidden="true" />
                                    </span>
                                    {texte}
                                </li>
                            );
                        })}
                    </ul>
                </div>

                <div className="relative mx-auto w-full max-w-[520px]">
                    <video
                        ref={videoRef}
                        className="block aspect-square h-auto w-full rounded-3xl bg-[#E8EEFB] shadow-sm"
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        poster={VIDEO.affiche}
                        width={576}
                        height={576}
                        aria-hidden="true"
                        tabIndex={-1}
                        disablePictureInPicture
                    >
                        <source src={VIDEO.webm} type="video/webm" />
                        <source src={VIDEO.mp4} type="video/mp4" />
                    </video>

                    {!mouvementReduit && (
                        <button
                            type="button"
                            onClick={() => setPauseUtilisateur((p) => !p)}
                            aria-label={pauseUtilisateur ? 'Reprendre la vidéo' : 'Mettre la vidéo en pause'}
                            aria-pressed={pauseUtilisateur}
                            className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/80 text-[#0646D8] shadow-sm transition hover:bg-white focus-visible:outline-2 focus-visible:outline-[#0646D8]"
                        >
                            {pauseUtilisateur ? <Play size={16} /> : <Pause size={16} />}
                        </button>
                    )}
                </div>

            </div>
        </section>
    );
}
