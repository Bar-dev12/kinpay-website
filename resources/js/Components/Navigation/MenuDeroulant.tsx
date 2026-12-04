import { type ReactNode, useEffect, useId, useRef } from 'react';

type MenuDeroulantProps = {
    ouvert: boolean;
    basculer: () => void;
    fermer: () => void;
    /** Contenu du bouton qui ouvre le menu. */
    declencheur: ReactNode;
    boutonClassName: string;
    panneauClassName: string;
    children: ReactNode;
};

/**
 * Menu déroulant de la barre : état annoncé (aria-expanded), fermeture par
 * Échap, par un clic à l'extérieur ou quand le focus quitte le menu.
 */
export default function MenuDeroulant({
    ouvert,
    basculer,
    fermer,
    declencheur,
    boutonClassName,
    panneauClassName,
    children,
}: MenuDeroulantProps) {
    const id = useId();
    const conteneur = useRef<HTMLDivElement>(null);
    const bouton = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!ouvert) return;
        const touche = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            fermer();
            bouton.current?.focus();
        };
        const clic = (e: PointerEvent) => {
            if (!conteneur.current?.contains(e.target as Node)) fermer();
        };
        document.addEventListener('keydown', touche);
        document.addEventListener('pointerdown', clic);
        return () => {
            document.removeEventListener('keydown', touche);
            document.removeEventListener('pointerdown', clic);
        };
    }, [ouvert, fermer]);

    return (
        <div
            ref={conteneur}
            className="relative"
            onBlur={(e) => {
                if (ouvert && !e.currentTarget.contains(e.relatedTarget as Node | null)) fermer();
            }}
        >
            <button
                ref={bouton}
                type="button"
                aria-expanded={ouvert}
                aria-controls={id}
                onClick={basculer}
                className={boutonClassName}
            >
                {declencheur}
            </button>

            {ouvert && (
                <div id={id} data-menu="" className={panneauClassName}>
                    {children}
                </div>
            )}
        </div>
    );
}
