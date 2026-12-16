/**
 * Logos des services et des moyens de paiement.
 *
 * Les fichiers d'origine sont dans public/images/logos ; ils ne sont ni
 * retouchés ni recadrés. Les versions affichées, en WebP et à plusieurs
 * largeurs, sont dans public/images/logos/web sous la forme
 * « <clé>-<largeur>.webp ». Chaque logo garde ses proportions et son fond :
 * blanc, noir, gris clair uni (#F5F5F5, PayPal) ou jaune (MTN MoMo).
 */
export const LOGOS = {
    'm-pesa': { nom: 'M-Pesa', largeur: 435, hauteur: 435, largeurs: [64, 96, 128, 192, 320], fond: 'blanc' },
    'orange-money': { nom: 'Orange Money', largeur: 678, hauteur: 452, largeurs: [64, 96, 128, 192, 320], fond: 'blanc' },
    'airtel-money': { nom: 'Airtel Money', largeur: 330, hauteur: 442, largeurs: [64, 96, 128, 192, 320], fond: 'blanc' },
    afrimoney: { nom: 'Afrimoney', largeur: 416, hauteur: 203, largeurs: [64, 96, 128, 192, 320], fond: 'blanc' },
    visa: { nom: 'Visa', largeur: 1024, hauteur: 389, largeurs: [64, 96, 128, 192, 320], fond: 'noir' },
    mastercard: { nom: 'Mastercard', largeur: 1280, hauteur: 768, largeurs: [64, 96, 128, 192, 320], fond: 'noir' },
    alibaba: { nom: 'Alibaba', largeur: 224, hauteur: 224, largeurs: [64, 96, 128, 192, 224], fond: 'blanc' },
    'western-union': { nom: 'Western Union', largeur: 2560, hauteur: 1440, largeurs: [64, 96, 128, 192, 320], fond: 'noir' },
    ria: { nom: 'Ria', largeur: 512, hauteur: 512, largeurs: [64, 96, 128, 192, 320], fond: 'noir' },
    paypal: { nom: 'PayPal', largeur: 1080, hauteur: 608, largeurs: [64, 96, 128, 192, 320], fond: 'gris' },
    // Logos de l'animation du hero (Equity.jpg, rawbank.jpg, moneyGram.jpg, mtn.jpg, et
    // IMG-20261205-WA0040.jpg pour l'icône Western Union, carrée, sur fond blanc).
    'equity-bcdc': { nom: 'Equity BCDC', largeur: 512, hauteur: 512, largeurs: [64, 96, 128, 192, 320], fond: 'noir' },
    rawbank: { nom: 'Rawbank', largeur: 1024, hauteur: 512, largeurs: [64, 96, 128, 192, 320], fond: 'blanc' },
    moneygram: { nom: 'MoneyGram', largeur: 512, hauteur: 512, largeurs: [64, 96, 128, 192, 320], fond: 'blanc' },
    'mtn-momo': { nom: 'MTN MoMo', largeur: 1024, hauteur: 620, largeurs: [64, 96, 128, 192, 320], fond: 'jaune' },
    'western-union-icone': { nom: 'Western Union', largeur: 447, hauteur: 447, largeurs: [64, 96, 128, 192, 320], fond: 'blanc' },
} as const;

export type CleLogo = keyof typeof LOGOS;

export function estLogo(cle: unknown): cle is CleLogo {
    return typeof cle === 'string' && cle in LOGOS;
}

/** Adresse d'un logo à une largeur donnée (une des largeurs produites). */
export function adresseLogo(cle: CleLogo, largeur: number): string {
    return `/images/logos/web/${cle}-${largeur}.webp`;
}

/**
 * Largeur du logo, en pourcentage du diamètre d'une pastille ronde, pour qu'il y
 * tienne en entier avec une petite marge : ses coins touchent presque le bord,
 * sans jamais être rognés.
 */
export function largeurDansCercle(cle: CleLogo, marge = 0.9): number {
    const { largeur, hauteur } = LOGOS[cle];
    return Math.round((100 * marge) / Math.sqrt(1 + (hauteur / largeur) ** 2));
}

/**
 * Sources d'un logo affiché sur `affichee` pixels de large : la plus petite
 * version qui suffit, et toutes les versions pour les écrans denses.
 */
export function sourcesLogo(cle: CleLogo, affichee: number) {
    const { largeur, hauteur, largeurs } = LOGOS[cle];
    const defaut = largeurs.find((l) => l >= affichee) ?? largeurs[largeurs.length - 1];
    return {
        src: adresseLogo(cle, defaut),
        srcSet: largeurs.map((l) => `${adresseLogo(cle, l)} ${l}w`).join(', '),
        sizes: `${affichee}px`,
        width: affichee,
        height: Math.round((affichee * hauteur) / largeur),
    };
}
