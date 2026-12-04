export const COMPANY = {
    name: 'L-KinPay',
    /**
     * Logo du site, en WebP aux tailles affichées (84 et 108 px de large) et
     * en double densité. Source : public/images/logo.jpeg.
     */
    logo: {
        src: '/images/brand/logo-kinpay-cash-108.webp',
        srcSet: [84, 108, 168, 216].map((l) => `/images/brand/logo-kinpay-cash-${l}.webp ${l}w`).join(', '),
    },
    website: 'https://kinpay.com',
    supportEmail: 'support@kinpay.cd',
    contactEmail: 'contact@kinpay.com',
    whatsapp: '243XXXXXXXXX',
    address: 'Immeuble KinPay, Limete, Kinshasa, RDC',
    mapUrl: 'https://maps.google.com/?q=Immeuble+KinPay+Limete+Kinshasa',
    facebook: '#',
    instagram: '#',
    linkedin: '#',
    x: '#',
};
