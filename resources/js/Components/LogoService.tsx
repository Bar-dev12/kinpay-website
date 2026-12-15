import { type CSSProperties } from 'react';
import { LOGOS, sourcesLogo, type CleLogo } from '@/config/logos';

type Props = {
    logo: CleLogo;
    /** Largeur d'affichage du logo, en pixels. */
    largeur: number;
    /** Texte alternatif : le nom du service, ou vide quand le nom est écrit juste à côté. */
    alt?: string;
    className?: string;
    style?: CSSProperties;
};

/** Logo d'un service, à ses proportions d'origine, chargé à l'approche de l'écran. */
export default function LogoService({ logo, largeur, alt = '', className = '', style }: Props) {
    const sources = sourcesLogo(logo, largeur);
    return <img {...sources} alt={alt} loading="lazy" decoding="async" draggable={false} className={`object-contain ${className}`} style={style} />;
}

/**
 * Fond de la tuile ou de la pastille qui porte un logo : blanc avec un fin liseré,
 * noir quand le fond propre du logo est noir, gris clair (#F5F5F5) quand il est de
 * ce gris uni (le logo n'est jamais détouré).
 */
export function fondLogo(logo: CleLogo): string {
    const fond: string = LOGOS[logo].fond;
    if (fond === 'noir') return 'bg-black';
    if (fond === 'gris') return 'bg-[#F5F5F5] ring-1 ring-inset ring-[#DCE3F0]';
    return 'bg-white ring-1 ring-inset ring-[#DCE3F0]';
}
