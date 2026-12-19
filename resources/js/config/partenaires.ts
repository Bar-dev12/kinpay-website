import { type CleLogo } from '@/config/logos';

/**
 * Moyens de paiement montrés dans le pied de page, dans l'ordre d'affichage.
 * Seuls les logos présents dans public/images y figurent : en ajouter un
 * demande d'abord son fichier (config/logos.ts, ou public/images/paiements
 * pour une crypto-monnaie).
 */
export const PARTENAIRES: { services: CleLogo[]; mobileMoney: CleLogo[] } = {
    services: ['ria', 'western-union', 'moneygram', 'paypal', 'visa', 'mastercard', 'alibaba', 'equity-bcdc', 'rawbank'],
    mobileMoney: ['m-pesa', 'mtn-momo', 'orange-money', 'airtel-money', 'afrimoney'],
};

export const CRYPTOS = [
    { nom: 'Bitcoin', image: '/images/paiements/bitcoin.svg' },
    { nom: 'Ethereum', image: '/images/paiements/ethereum.svg' },
    { nom: 'Tether (USDT)', image: '/images/paiements/tether-usdt.svg' },
] as const;
