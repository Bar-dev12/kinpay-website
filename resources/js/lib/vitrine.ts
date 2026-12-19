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
        presentation: string;
        colonnes: { apropos: string; aide: string; rapides: string };
        liens: { entreprise: string; services: string; aide: string; faq: string; contact: string; securite: string };
        partenaires: { titre: string; services: string; mobile_money: string; crypto: string };
        bande_pays: { titre: string; lien: string };
        mentions: string[];
        droits: string;
        legal: { conditions: string; confidentialite: string; mentions: string };
        reseaux: string;
        nouvel_onglet: string;
    };
    compte: { titre: string; texte: string; creer: string; connexion: string; boutiques: string; boutique_libelle: string };
};

/** Textes d'exemple des écrans dessinés (lang/fr/vitrine.php, clé « illustrations »). */
export type Illustrations = {
    mention: string;
    depot: { titre: string; montant: string; validation: string };
    envoi: { destinataire: string; nom: string; titre: string; montant: string; frais: string; total: string; affiche: string; confirmer: string; pin: string };
    paiement: { marchand: string; confirme: string; montant: string };
    comptoir: { encaisser: string; payer: string; montant: string; marchand: string; recu: string };
    accord: { total: string; question: string; aucun: string; envoi: string; pin: string };
};

export type Vitrine = {
    liens: LiensVitrine;
    logo: LogoVitrine;
    /** Pages légales de l'application qui ont une adresse. */
    legal: Partial<Record<'conditions' | 'confidentialite' | 'mentions', string>>;
    telechargement: Boutiques;
    /** Réseaux sociaux qui ont une adresse. */
    reseaux: Partial<Record<'facebook' | 'instagram' | 'linkedin' | 'x', string>>;
    /** Pays de la bande du pied de page ; liste vide tant qu'elle est désactivée. */
    bande_pays: { code: string; nom: string }[];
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

/** Textes des écrans dessinés, transmis aux pages qui en montrent (accueil, À propos). */
export function useIllustrations(): Illustrations {
    return usePage<{ illustrations: Illustrations }>().props.illustrations;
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
