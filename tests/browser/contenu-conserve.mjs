/**
 * Le contenu existant est conservé : chaque ligne de texte, chaque lien et chaque
 * image du relevé de référence (tests/browser/reference/contenu.json) reste
 * présent sur sa page, aux quatre largeurs du relevé. Les ajouts sont permis.
 *
 * Seuls écarts admis, tous listés ici :
 *   - REMPLACEMENTS : une valeur de la référence est attendue sous une autre
 *     forme (écarts déjà consignés des branches précédentes, coquilles
 *     corrigées, images réparées) ;
 *   - RETRAITS : une valeur de la référence n'est plus attendue (liens « # »,
 *     liens de téléchargement non confirmés, texte des boutons du hero devenu
 *     image de badge, images absentes du dépôt) ;
 *   - NOM : « L-KinPay » devient « KinPay Cash » dans chaque valeur attendue ;
 *   - RETRAITS_PIED : lignes et liens de l'ancien pied de page, retirés une seule
 *     fois chacun, à toutes les largeurs ;
 *   - RETRAITS_MOBILE : ligne du pied de page qui ne s'affiche pas sous 768 px,
 *     retirée une seule fois ;
 *   - RETRAITS_MOUVEMENT_REDUIT : en mouvement réduit seulement (relevé
 *     d'animations-site.mjs), les logos de l'ancienne orbite du hero.
 * Une valeur de la référence qui n'est ni présente, ni remplacée, ni retirée
 * fait échouer le test.
 *
 * Le relevé se fait après avoir parcouru toute la page et laissé les
 * apparitions se terminer. Le texte mouvant de la scène du hero et les copies
 * techniques (data-motion-clone) sont écartés, comme le caractère invisible
 * (U+2060) qui garde entiers les mots à trait d'union des grands titres.
 *
 *   node tests/browser/contenu-conserve.mjs
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR,
 * CHROMIUM_PATH, REFERENCE (fichier de référence).
 */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = dirname(fileURLToPath(import.meta.url));
const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:8190';
const REFERENCE = process.env.REFERENCE ?? join(ici, 'reference', 'contenu.json');

/** Pages du menu. Les quatre premières figurent dans le relevé de référence. */
export const PAGES = ['/', '/transactions', '/services', '/help', '/a-propos'];
export const PAGES_REFERENCE = ['/', '/transactions', '/services', '/help'];
export const LARGEURS = [360, 768, 1280, 1440];

/** Parcourt la page de haut en bas pour déclencher les apparitions, puis attend leur fin. */
export async function parcourir(page) {
    const hauteur = await page.evaluate(() => document.documentElement.scrollHeight);
    const vue = page.viewportSize().height;
    for (let y = 0; y <= hauteur; y += Math.round(vue * 0.6)) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
        await page.waitForTimeout(120);
    }
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await page.waitForTimeout(2500);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(800);
}

/** Relevé du contenu tel qu'un visiteur le voit. */
export async function releverContenu(page) {
    return page.evaluate(() => {
        const style = document.createElement('style');
        style.textContent =
            '[data-hero-animation] [aria-hidden="true"], [data-motion-clone] { display: none !important; }';
        document.head.appendChild(style);
        const lignes = document.body.innerText
            .split('\n')
            .map((l) => l.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim())
            .filter(Boolean);
        style.remove();

        const horsClone = (el) => !el.closest('[data-motion-clone]');
        const liens = [...document.querySelectorAll('a')]
            .filter(horsClone)
            .map((a) => `${a.getAttribute('href')} | ${a.textContent.replace(/\s+/g, ' ').trim()}`);
        const images = [...document.querySelectorAll('img')].filter(horsClone).map((img) => img.getAttribute('src'));
        const fonds = new Set();
        for (const el of document.querySelectorAll('body *')) {
            if (!horsClone(el)) continue;
            const fond = getComputedStyle(el).backgroundImage;
            for (const m of fond.matchAll(/url\("?([^")]+)"?\)/g)) fonds.add(new URL(m[1]).pathname);
        }
        return { lignes, liens, images, fonds: [...fonds].sort() };
    });
}

const LEGENDE_TELEPHONE =
    'Solde disponible : 1 430 000 CDF, reçu. Mobile Money : M-Pesa, Airtel Money, Orange Money, Afrimoney. Crypto (bientôt) : Bitcoin, USDT, Ethereum, USDC.';
/**
 * Légende de l'animation refaite (branche hero-logos) : accroche, quatre chapitres
 * et leurs logos, puis la scène POS, inchangée. Depuis hero-mobile-logos, le chapitre
 * Mobile Money montre ses cinq logos à toutes les largeurs : une seule légende. Même
 * texte en mouvement réduit.
 */
const legendeAnimation = (mobileMoney) =>
    'KinPay Cash, deux scènes animées. Application sur téléphone : Votre argent vous accompagne partout. ' +
    `Mobile Money. Vos portefeuilles mobiles réunis : ${mobileMoney}. ` +
    'Banques et paiements en ligne. Reliez votre banque à votre application : Equity BCDC, Rawbank, PayPal. ' +
    'Transferts internationaux. Envoyez et recevez au-delà des frontières : Ria, Western Union, MoneyGram. ' +
    'Crypto-monnaies. Monnaie classique et crypto au même endroit : Tether (USDT), Ethereum, Bitcoin. ' +
    "Application Marchand sur terminal de paiement (POS) : le terminal imprime un reçu de paiement, transaction réussie. Fonctions : paiement par puce NFC, paiement Mobile Money, paiement Carte bancaire, historique des transactions, retrait des fonds. Vitesse d'impression 80 mm/s, rouleau papier 40 mm, découpe papier bidirectionnelle.";
const LEGENDES_ANIMATION = [
    legendeAnimation('M-Pesa, Airtel Money, Orange Money, Afrimoney, MTN MoMo'),
];

/**
 * Valeurs de la référence attendues sous une autre forme. Chaque entrée donne
 * les formes admises aujourd'hui ; l'une d'elles doit être présente.
 */
export const REMPLACEMENTS = {
    lignes: {
        // Animation du téléphone refaite (branche hero-logos) : la légende décrit
        // l'accroche, les quatre chapitres et la scène POS, en mouvement normal ou réduit.
        [LEGENDE_TELEPHONE]: LEGENDES_ANIMATION,
        // Coquilles corrigées (accueil, cartes de Nos services).
        'Payez vos factures, sachats et services en toute sécurité': ['Payez vos factures, achats et services en toute sécurité'],
        'Payer en ligne en toute sécurité avec votre carte virtuelle': ['Payez en ligne en toute sécurité avec votre carte virtuelle'],
        'Payer facilement vos commandes Alibaba et AliExpress.': ['Payez facilement vos commandes Alibaba et AliExpress.'],
        'Rester connecté partout dans le monde avec nos E-SIM': ['Restez connecté partout dans le monde avec nos E-SIM'],
        'Recharger et utiliser votre Mobile Money facilement': ['Rechargez et utilisez votre Mobile Money facilement'],
        "Envoyer et recevoir de l'argent avec Western Union": ["Envoyez et recevez de l'argent avec Western Union"],
        // Coquilles corrigées (page Services).
        'Paiement rapide et sécurisé depuis votre portefeuilleL-KinPay.': ['Paiement rapide et sécurisé depuis votre portefeuille L-KinPay.'],
        "Rester connecté avec vos proches grâce aux services de transfert d'argent Ria depuis votre compte L-KinPay.": [
            "Restez connecté avec vos proches grâce aux services de transfert d'argent Ria depuis votre compte L-KinPay.",
        ],        // Style des sections (branche style-sections) : les libellés de l'Aide deviennent des
        // badges comme celui de la Couverture. Texte source identique, sans mise en capitales.
        ASSISTANCE: ['Assistance'],
        'QUESTIONS FRÉQUENTES': ['Questions fréquentes'],
        // Haut des pages intérieures (refonte v0.27) : nouveau composant Ouverture.
        // Transactions et Aide : même titre, sur une seule ligne de texte.
        'Toutes vos transactions': ['Toutes vos transactions dans une seule application'],
        'Comment pouvons-nous': ['Comment pouvons-nous vous aider ?'],
        "Trouvez rapidement les réponses à vos questions sur L-KinPay, les paiements, les transferts, Mobile Money, E-SIM et bien plus.": [
            'Les réponses aux questions courantes, classées par sujet.',
        ],
        // Services : titre et texte refaits (le début de l'ancien titre est dans RETRAITS).
        'Pour tous vos besoins financiers': ["Un solde, et tout ce qu'il permet."],
        "Paiement, transfert d'argent, Mobile Money et E-SIM internationale dans une seule application.": [
            "À quoi sert chaque service, comment l'utiliser, et ce qu'il faut avoir sous la main avant de commencer.",
        ],
        // Liens du pied de page renommés (branche footer-partenaires).
        Contact: ['Contact', 'Contactez-nous'],
        'À propos': ['À propos', 'Notre entreprise'],
    },
    liens: {
        // Écart déjà consigné (correctifs de l'accueil) : le lien « Contact » mène au formulaire.
        // Il se nomme « Contactez-nous » dans le pied de page (branche footer-partenaires).
        '/contact | Contact': ['/help#contact | Contact', '/help#contact | Contactez-nous'],
        // La page À propos existe : son lien y mène directement (/about redirige).
        // Il se nomme « Notre entreprise » dans le pied de page (branche footer-partenaires).
        '/about | À propos': ['/a-propos | À propos', '/a-propos | Notre entreprise'],
        // Message prérempli du lien WhatsApp : il porte le nouveau nom, encodé dans l'adresse.
        'https://wa.me/243XXXXXXXXX?text=Bonjour%20L-KinPay%2C%20j%E2%80%99ai%20besoin%20d%E2%80%99assistance. | Assistance directeWhatsApp Support': [
            'https://wa.me/243XXXXXXXXX?text=Bonjour%20KinPay%20Cash%2C%20j%E2%80%99ai%20besoin%20d%E2%80%99assistance. | Assistance directeWhatsApp Support',
        ],
    },
    images: {
        // Écart déjà consigné (retour mobile) : logo servi en WebP aux tailles affichées.
        '/images/brand/logo-lkinpay-blanc.png': [
            '/images/brand/logo-lkinpay-blanc-84.webp',
            '/images/brand/logo-lkinpay-blanc-108.webp',
        ],
        // Images de la page Services dont l'adresse était fausse : fichiers du dépôt.
        '/images/services/payment-{appName}.png': ['/images/services/payment-kinpay.png'],
        '/images/services/transfer-{appName}.png': ['/images/transactions/transfert-kinpay.png'],
        // Logos des services fournis par Patrick (branche logos-nom) : ils remplacent les
        // anciennes images partout où le service est montré (public/images/logos/web).
        // Page Services :
        '/images/services/mpesa.png': ['/images/logos/web/m-pesa-192.webp'],
        '/images/services/orange-money.png': ['/images/logos/web/orange-money-192.webp'],
        '/images/services/airtel-money.png': ['/images/logos/web/airtel-money-192.webp'],
        '/images/services/afri-money.png': ['/images/logos/web/afrimoney-192.webp'],
        '/images/services/visa_blue.jpg': ['/images/logos/web/visa-192.webp'],
        '/images/services/alibaba-logo.jpg': ['/images/logos/web/alibaba-192.webp'],
        '/images/services/ria.png': ['/images/logos/web/ria-192.webp'],
        // Accueil, « Nos services » (64 px), et page Services pour Western Union (192 px) :
        '/images/services/visa.png': ['/images/logos/web/visa-64.webp'],
        '/images/services/alibaba.svg': ['/images/logos/web/alibaba-64.webp'],
        '/images/services/ria-logo.png': ['/images/logos/web/ria-64.webp'],
        '/images/services/western-union.png': ['/images/logos/web/western-union-64.webp', '/images/logos/web/western-union-192.webp'],
        // Orbite du hero :
        '/images/paiements/m-pesa.png': ['/images/logos/web/m-pesa-128.webp'],
        '/images/paiements/orange-money.svg': ['/images/logos/web/orange-money-128.webp'],
    },
    fonds: {},
};

/** Valeurs de la référence qui ne sont plus attendues, avec la raison. */
const BOUTIQUES = "lien de téléchargement non confirmé, masqué tant que config/vitrine.php n'en donne pas l'adresse (le hero de l'accueil garde les siens)";
const RESEAUX = "réseau social sans adresse réelle dans config/vitrine.php (lien « # »)";
const SANS_FICHIER = 'image absente du dépôt, remplacée par un pictogramme';
const BADGES =
    "hero de l'accueil (branche style-sections, décision de Patrick) : les boutons sont remplacés par des badges de boutiques, dont le texte est dans l'image ; le nom accessible des liens est inchangé";
const TITRE_REUNI = "fin d'un titre de page, réunie à son début sur une seule ligne de texte (refonte v0.27, voir REMPLACEMENTS)";
const FOND_PLEIN = 'image de fond du haut de page, remplacée par le bleu de marque (refonte v0.27)';
export const RETRAITS = {
    lignes: {
        'dans une seule application': TITRE_REUNI,
        'vous aider ?': TITRE_REUNI,
        'Une plateforme unique': "début de l'ancien titre de la page Services, remplacé (refonte v0.27)",
        'Google Play': BOUTIQUES,
        'App Store': BOUTIQUES,
        "Télécharger l'app": BOUTIQUES,
        "Téléchargez l'application": BOUTIQUES,
        Télécharger: BOUTIQUES,
        'Disponible sur': BADGES,
        Facebook: RESEAUX,
        Instagram: RESEAUX,
        LinkedIn: RESEAUX,
    },
    liens: {
        'https://play.google.com/store/apps/details?id=com.kinpay.app | Google Play': BOUTIQUES,
        'https://apps.apple.com/app/kinpay/id000000000 | App Store': BOUTIQUES,
        '# | Google Play': BOUTIQUES,
        '# | App Store': BOUTIQUES,
        'https://play.google.com/store/apps/details?id=com.kinpay.app | Disponible surGoogle Play': BADGES,
        'https://apps.apple.com/app/kinpay/id000000000 | Disponible surApp Store': BADGES,
        '# | Facebook': RESEAUX,
        '# | Instagram': RESEAUX,
        '# | LinkedIn': RESEAUX,
    },
    images: {
        '/images/services/transfer-category.png': SANS_FICHIER,
        '/images/services/mobile-money-category.png': SANS_FICHIER,
        '/images/services/esim-category.png': SANS_FICHIER,
        '/images/services/esim-local.png': SANS_FICHIER,
        '/images/services/esim-regional.png': SANS_FICHIER,
        '/images/services/esim-global.png': SANS_FICHIER,
        '/images/services/esim-activation.png': SANS_FICHIER,
    },
    fonds: {
        '/images/services/services-hero2.png': FOND_PLEIN,
        '/images/transactions/transaction-bg.png': FOND_PLEIN,
    },
};

/**
 * Nom de l'application (branche logos-nom, décision de Patrick) : « L-KinPay » devient
 * « KinPay Cash » dans tous les textes. Chaque valeur attendue est relue avec le nouveau
 * nom, et lui seul : le reste de la ligne doit être présent à l'identique.
 */
export const NOM = { avant: 'L-KinPay', apres: 'KinPay Cash' };
const nommer = (valeur) => valeur.replaceAll(NOM.avant, NOM.apres);

/**
 * Pied de page refait (branche footer-partenaires). Ses colonnes « Produits » et
 * « Entreprise » laissent la place à « À propos », « Aide & support » et « Liens
 * rapides » : les quatre liens « Produits », qui menaient tous à /services, y
 * deviennent un seul lien « Nos services ». Chaque valeur n'est retirée qu'une fois
 * de ce qui est attendu : ses autres occurrences sur la page restent exigées.
 */
export const RETRAITS_PIED = {
    lignes: ['Produits', 'Paiements', 'Transferts', 'Mobile Money', 'E-SIM', 'Entreprise'],
    liens: ['/services | Paiements', '/services | Transferts', '/services | Mobile Money', '/services | E-SIM'],
};

/** Sous 768 px, le pied de page compact n'affiche pas sa phrase de présentation. */
export const RETRAITS_MOBILE = [
    "KinPay Cash simplifie les paiements, transferts d'argent, Mobile Money, cartes virtuelles et E-SIM dans une seule application.",
];
const LARGEUR_MOBILE = 768;

/**
 * Valeurs de la référence absentes du relevé. Une valeur présente n fois dans la
 * référence doit l'être au moins n fois aujourd'hui (formes admises comprises).
 */
/**
 * Retraits propres au mouvement réduit, chacun autant de fois qu'il est listé
 * (branche hero-logos) : l'animation du téléphone y est une image fixe, sans tuile
 * de logo. Les logos de l'ancienne orbite du hero (deux plans, devant et derrière le
 * téléphone) n'y figurent donc plus. Le second Bitcoin de la référence reste
 * attendu : c'est celui de « Nos services ». En mouvement normal, rien n'est retiré.
 */
export const RETRAITS_MOUVEMENT_REDUIT = {
    images: [
        '/images/paiements/m-pesa.png',
        '/images/paiements/m-pesa.png',
        '/images/paiements/orange-money.svg',
        '/images/paiements/orange-money.svg',
        '/images/paiements/tether-usdt.svg',
        '/images/paiements/tether-usdt.svg',
        '/images/paiements/ethereum.svg',
        '/images/paiements/ethereum.svg',
        '/images/paiements/bitcoin.svg',
    ],
};

export function contenuManquant(attendu, releve, largeur = 1440, { reduit = false } = {}) {
    const manquants = [];
    for (const champ of ['lignes', 'liens', 'images', 'fonds']) {
        const reste = new Map();
        for (const valeur of releve[champ]) reste.set(valeur, (reste.get(valeur) ?? 0) + 1);
        const retiresUneFois = new Set([...(RETRAITS_PIED[champ] ?? []), ...(champ === 'lignes' && largeur < LARGEUR_MOBILE ? RETRAITS_MOBILE : [])]);
        const retiresReduit = reduit ? [...(RETRAITS_MOUVEMENT_REDUIT[champ] ?? [])] : [];
        for (const valeur of attendu[champ]) {
            if (valeur in RETRAITS[champ]) continue;
            if (retiresUneFois.delete(nommer(valeur))) continue;
            const i = retiresReduit.indexOf(valeur);
            if (i >= 0) {
                retiresReduit.splice(i, 1);
                continue;
            }
            const formes = (REMPLACEMENTS[champ][valeur] ?? [valeur]).map(nommer);
            const trouvee = formes.find((forme) => (reste.get(forme) ?? 0) > 0);
            if (trouvee === undefined) manquants.push(`${champ} : « ${valeur} »`);
            else reste.set(trouvee, reste.get(trouvee) - 1);
        }
    }
    return manquants;
}

export function lireReference() {
    return JSON.parse(readFileSync(REFERENCE, 'utf8'));
}

async function principal() {
    const reference = lireReference();
    const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
    let echecs = 0;
    const employes = { REMPLACEMENTS: new Set(), RETRAITS: new Set() };
    for (const largeur of LARGEURS) {
        const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 } });
        const page = await contexte.newPage();
        for (const chemin of PAGES_REFERENCE) {
            const cle = `${chemin} @ ${largeur}`;
            const attendu = reference[cle];
            await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
            await parcourir(page);
            const releve = await releverContenu(page);
            const manquants = contenuManquant(attendu, releve, largeur);
            for (const champ of ['lignes', 'liens', 'images', 'fonds']) {
                for (const valeur of attendu[champ]) {
                    if (valeur in REMPLACEMENTS[champ]) employes.REMPLACEMENTS.add(`${champ} : ${valeur}`);
                    if (valeur in RETRAITS[champ]) employes.RETRAITS.add(`${champ} : ${valeur}`);
                }
            }
            if (manquants.length) {
                echecs++;
                console.log(`ÉCHEC ${cle}`);
                for (const m of manquants) console.log(`  absent, ${m}`);
            } else {
                const ajouts = ['lignes', 'liens', 'images'].map((champ) => releve[champ].length - attendu[champ].length);
                console.log(
                    `ok    ${cle} : ${attendu.lignes.length} lignes, ${attendu.liens.length} liens, ${attendu.images.length} images conservés ` +
                        `(écart de taille : ${ajouts.map((n) => (n >= 0 ? `+${n}` : n)).join(', ')})`,
                );
            }
        }
        await contexte.close();
    }
    await navigateur.close();

    // Un écart listé qui ne correspond plus à rien dans la référence est une erreur de la liste.
    for (const [nom, liste] of Object.entries({ REMPLACEMENTS, RETRAITS })) {
        for (const champ of Object.keys(liste)) {
            for (const valeur of Object.keys(liste[champ])) {
                if (!employes[nom].has(`${champ} : ${valeur}`)) {
                    echecs++;
                    console.log(`ÉCHEC ${nom}.${champ} : « ${valeur} » ne figure pas dans la référence`);
                }
            }
        }
    }
    console.log(
        echecs
            ? `${echecs} contrôle(s) en échec.`
            : `Contenu existant conservé sur toutes les pages et toutes les largeurs (${employes.REMPLACEMENTS.size} remplacement(s) et ${employes.RETRAITS.size} retrait(s) listés).`,
    );
    process.exit(echecs ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await principal();
