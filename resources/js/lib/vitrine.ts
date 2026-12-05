import { usePage } from '@inertiajs/react';

/** Liens vers l'application de compte, réglés dans config/vitrine.php (.env). */
export type LiensVitrine = {
    connexion: string;
    inscription: string;
};

/** Logo du site, réglé dans config/vitrine.php : un chemin et ses largeurs. */
type LogoVitrine = {
    chemin: string;
    largeurs: number[];
};

type ProprietesVitrine = {
    vitrine: { liens: LiensVitrine; logo: LogoVitrine };
};

export function useLiensVitrine(): LiensVitrine {
    return usePage<ProprietesVitrine>().props.vitrine.liens;
}

/** Adresse du logo à une largeur donnée, et liste des largeurs disponibles (srcset). */
export function useLogo(largeur: number): { src: string; srcSet: string } {
    const { chemin, largeurs } = usePage<ProprietesVitrine>().props.vitrine.logo;
    const adresse = (l: number) => chemin.replace('{largeur}', String(l));
    return { src: adresse(largeur), srcSet: largeurs.map((l) => `${adresse(l)} ${l}w`).join(', ') };
}
