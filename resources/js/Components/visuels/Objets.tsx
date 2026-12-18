/** Éléments communs des visuels : panneau clair en relief et QR code d'illustration. */
import { type ReactNode } from 'react';
import { useFlotteSiVisible } from '@/lib/flotte';

/** Petit panneau posé sur un visuel. `flotte` : flottement très lent, à l'écran seulement. */
export function Panneau({ flotte = false, className = '', children }: { flotte?: boolean; className?: string; children: ReactNode }) {
    const ref = useFlotteSiVisible<HTMLDivElement>(flotte);
    return (
        <div ref={ref} className={`couverture-flotte rounded-tuile bg-[#EEF4FF] shadow-relief ${className}`}>
            {children}
        </div>
    );
}

const COTE = 21;

/** Modules du dessin, calculés une fois. */
const MODULES = (() => {
    const repere = (x: number, y: number) => (x < 8 && y < 8) || (x > COTE - 9 && y < 8) || (x < 8 && y > COTE - 9);
    let trace = '';
    for (let y = 0; y < COTE; y++)
        for (let x = 0; x < COTE; x++) if (!repere(x, y) && (x * 7 + y * 13 + x * y * 3 + ((x ^ y) % 5)) % 5 < 2) trace += `M${x} ${y}h1v1h-1z`;
    return trace;
})();
const repere = (x: number, y: number) => `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`;

/** Motif dessiné qui évoque un QR code : il ne contient aucune adresse. */
export function QrIllustre({ className = '' }: { className?: string }) {
    return (
        <svg viewBox={`0 0 ${COTE} ${COTE}`} className={className} aria-hidden="true" shapeRendering="crispEdges">
            <path d={MODULES} fill="#04113a" />
            <path d={repere(0, 0) + repere(COTE - 7, 0) + repere(0, COTE - 7)} fill="#0646d8" fillRule="evenodd" />
        </svg>
    );
}
