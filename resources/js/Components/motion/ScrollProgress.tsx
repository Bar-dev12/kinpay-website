import { useEffect, useRef } from 'react';
import { borner, suivreDefilement } from '@/lib/mouvement';

/** Fine barre de progression de lecture, en haut de la page, aux couleurs de la marque. */
export default function ScrollProgress() {
    const barre = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = barre.current;
        if (!el) return;
        return suivreDefilement(() => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            el.style.transform = `scaleX(${max > 0 ? borner(window.scrollY / max, 0, 1).toFixed(4) : 0})`;
        });
    }, []);

    return (
        <div
            ref={barre}
            aria-hidden="true"
            data-motion-progression=""
            className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left scale-x-0 bg-gradient-to-r from-[#0646D8] to-[#0A54FF]"
        />
    );
}
