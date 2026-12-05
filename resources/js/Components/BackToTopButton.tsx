import { ChevronUp } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function BackToTopButton() {
    const [visible, setVisible] = useState(false);
    /** Le pied de page est à l'écran : le bouton s'efface pour ne pas le recouvrir. */
    const [piedVisible, setPiedVisible] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setVisible(window.scrollY > 400);
        };

        window.addEventListener('scroll', handleScroll);

        const pied = document.querySelector('footer');
        let observateur: IntersectionObserver | null = null;
        if (pied && 'IntersectionObserver' in window) {
            observateur = new IntersectionObserver(([entree]) => setPiedVisible(entree.isIntersecting));
            observateur.observe(pied);
        }

        return () => {
            window.removeEventListener('scroll', handleScroll);
            observateur?.disconnect();
        };
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    };

    if (!visible || piedVisible) return null;

    return (
        <button
            onClick={scrollToTop}
            aria-label="Retour en haut"
            className="fixed bottom-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-[#0646D8] text-white shadow-[0_8px_20px_-6px_rgb(7_26_77/0.45)] ring-2 ring-white transition-all hover:-translate-y-1 hover:bg-[#0538AD]"
        >
            <ChevronUp size={22} aria-hidden="true" />
        </button>
    );
}
