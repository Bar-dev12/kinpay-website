/**
 * Lecture et écriture des chiffres clés au format français.
 */

export type Valeur = {
    prefixe: string;
    nombre: number;
    decimales: number;
    suffixe: string;
};

/**
 * Découpe un texte comme « 25K+ » ou « 99,9% ». Renvoie null quand il n'y a
 * rien à compter : pas de nombre, une fraction (« 24/7 ») ou une valeur trop
 * petite pour qu'une montée ait un sens (« 1M+ »).
 */
export function analyserValeur(texte: string): Valeur | null {
    const m = texte.match(/^(\D*?)(\d{1,3}(?:[\s  ]\d{3})*|\d+)(?:,(\d+))?(.*)$/);
    if (!m) return null;
    const [, prefixe, entier, fraction = '', suffixe] = m;
    if (suffixe.startsWith('/')) return null;
    const nombre = Number(entier.replace(/\D/g, '') + (fraction ? `.${fraction}` : ''));
    if (!Number.isFinite(nombre) || (nombre < 10 && !fraction)) return null;
    return { prefixe, nombre, decimales: fraction.length, suffixe };
}

/** Écrit un nombre au format français, avec le nombre de décimales voulu. */
export function formaterNombre(nombre: number, decimales: number): string {
    return new Intl.NumberFormat('fr-FR', {
        minimumFractionDigits: decimales,
        maximumFractionDigits: decimales,
    }).format(nombre);
}
