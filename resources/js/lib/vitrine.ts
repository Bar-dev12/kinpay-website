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

/** Boutiques d'applications : seules celles qui ont une adresse réelle sont transmises. */
export type Boutiques = Partial<Record<'google_play' | 'app_store', string>>;

/** Textes communs à toutes les pages (lang/fr/commun.php). */
export type TextesCommuns = {
    pied: {
        navigation: string;
        accroche: string;
        liens: { services: string; transactions: string; apropos: string; aide: string; contact: string };
        compte: { titre: string };
        contact: { titre: string; texte: string; lien: string };
        legal: { titre: string; conditions: string; confidentialite: string; mentions: string };
        reseaux: string;
        nouvel_onglet: string;
    };
    compte: { creer: string; connexion: string; boutiques: string; boutique_libelle: string };
};

export type Vitrine = {
    liens: LiensVitrine;
    logo: LogoVitrine;
    /** Pages légales de l'application qui ont une adresse. */
    legal: Partial<Record<'conditions' | 'confidentialite' | 'mentions', string>>;
    telechargement: Boutiques;
    /** Réseaux sociaux qui ont une adresse. */
    reseaux: Partial<Record<'facebook' | 'instagram' | 'linkedin' | 'x', string>>;
    textes: TextesCommuns;
};

/** Balises de la page affichée (routes/web.php). */
export type Meta = {
    titre: string;
    description: string;
    adresse: string;
    image: string;
    marque: string;
};

type Proprietes<T> = { vitrine: Vitrine; meta: Meta; textes: T };

/** Réglages du site transmis à toutes les pages (config/vitrine.php). */
export function useVitrine(): Vitrine {
    return usePage<Proprietes<unknown>>().props.vitrine;
}

export function useLiensVitrine(): LiensVitrine {
    return useVitrine().liens;
}

/** Textes de la page affichée (lang/fr), tels que la route les transmet. */
export function useTextes<T>(): T {
    return usePage<Proprietes<T>>().props.textes;
}

export function useMeta(): Meta {
    return usePage<Proprietes<unknown>>().props.meta;
}

/** Adresse du logo à une largeur donnée, et liste des largeurs disponibles (srcset). */
export function useLogo(largeur: number): { src: string; srcSet: string } {
    const { chemin, largeurs } = useVitrine().logo;
    const adresse = (l: number) => chemin.replace('{largeur}', String(l));
    return { src: adresse(largeur), srcSet: largeurs.map((l) => `${adresse(l)} ${l}w`).join(', ') };
}
