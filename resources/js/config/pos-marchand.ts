/**
 * Section « Application Marchand sur POS » de l'accueil.
 *
 * Passer « enabled » à false masque la section entière ou une ligne.
 * La vidéo montre aussi ces textes : si une ligne est retirée, la vidéo
 * doit être remplacée pour rester cohérente.
 */

export const POS_MARCHAND = {
    enabled: true,
    titre: 'Application Marchand sur POS',

    fonctions: [
        { id: 'nfc', enabled: true, texte: 'Paiement par puce NFC' },
        { id: 'mobile-money', enabled: true, texte: 'Paiement Mobile Money' },
        { id: 'carte-bancaire', enabled: true, texte: 'Paiement Carte bancaire' },
        { id: 'historique', enabled: true, texte: 'Historique des transactions' },
        { id: 'retrait', enabled: true, texte: 'Retrait des fonds' },
    ],

    caracteristiques: [
        { id: 'vitesse-impression', enabled: true, texte: "Vitesse d'impression 80 mm/s", icone: 'vitesse' },
        { id: 'rouleau-papier', enabled: true, texte: 'Rouleau papier 40 mm', icone: 'rouleau' },
        { id: 'decoupe-papier', enabled: true, texte: 'Découpe papier bidirectionnelle', icone: 'decoupe' },
    ],

    video: {
        webm: '/videos/pos-marchand.webm',
        mp4: '/videos/pos-marchand.mp4',
        affiche: '/videos/pos-marchand-affiche.webp',
    },
} as const;
