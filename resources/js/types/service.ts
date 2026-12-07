/**
 * Types centralisés des services KinPay Cash.
 * Permet de garantir une structure cohérente des données
 * entre les fichiers JSON, les composants React et le futur CMS.
 *
 * Une carte porte le logo du service quand il existe (`logo`, clé de
 * config/logos.ts), sinon une image présente dans le dépôt (`image`), sinon
 * le nom d'un pictogramme aux couleurs du site (`picto`).
 */

export interface ServiceItem {
    name: string;
    description: string;
    logo?: string;
    image?: string;
    picto?: string;
}

export interface ServiceCategory {
    desc: string;
    id: string;
    title: string;
    description: string;
    image?: string;
    picto?: string;
    services: ServiceItem[];
}

/** Fiche détaillée d'un service (lang/fr/services.php). */
export interface FicheService {
    sert: string;
    etapes: string[];
    prerequis: string[];
    moyens: string;
    savoir: string[];
}

export interface TextesServices {
    rubriques: { sert: string; etapes: string; prerequis: string; moyens: string; savoir: string };
    details: string;
    fiches: Record<string, FicheService>;
}
