/**
 * Contenu inchangé : texte visible, liens et images de chaque page publique.
 *
 * Relevé à quatre largeurs, après avoir parcouru toute la page et laissé
 * les animations se terminer. Le texte mouvant de la scène du hero
 * (solde, opérations) est écarté, ainsi que les copies techniques
 * marquées data-motion-clone.
 *
 *   node tests/browser/contenu-inchange.mjs --enregistrer   relevé de référence
 *   node tests/browser/contenu-inchange.mjs                 comparaison
 *
 * La comparaison tolère seulement les écarts listés dans ECARTS_AUTORISES
 * (correctifs de l'accueil) : chacun doit être présent exactement comme
 * prévu, puis il est retiré du relevé avant la comparaison. Tout autre écart
 * reste en échec.
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR,
 * CHROMIUM_PATH, REFERENCE (fichier de référence), LIEN_CONNEXION et
 * LIEN_INSCRIPTION (valeurs de config/vitrine.php sur le serveur testé).
 */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = dirname(fileURLToPath(import.meta.url));
const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:8190';
const REFERENCE = process.env.REFERENCE ?? join(ici, 'reference', 'contenu.json');
const ENREGISTRER = process.argv.includes('--enregistrer');

export const PAGES = ['/', '/transactions', '/services', '/help'];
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
            .map((l) => l.replace(/\s+/g, ' ').trim())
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

const CONNEXION = process.env.LIEN_CONNEXION ?? 'https://cps.kinpaycash.com/login';
const INSCRIPTION = process.env.LIEN_INSCRIPTION ?? 'https://cps.kinpaycash.com/inscription';
/**
 * Logo du site (config/vitrine.php) : source par défaut de l'image dans la barre (84 px)
 * et dans le pied de page (108 px) ; les autres tailles sont dans son srcset.
 */
const LOGOS = ['/images/brand/logo-lkinpay-blanc-84.webp', '/images/brand/logo-lkinpay-blanc-108.webp'];
const TITRES_SERVICES = ['Paiement', 'Transfert', 'Carte Visa', 'Alibaba & AliExpress', 'E-SIM', 'Mobile Money', 'Western Union', 'Ria'];

/**
 * Écarts autorisés par les correctifs de l'accueil, et eux seuls.
 *
 * Ajouts (libellés déjà présents sur le site, liens tirés de config/vitrine.php) :
 *   (a) menu mobile : « Créer un compte » et « Se connecter ». Le menu est fermé
 *       pendant le relevé : ces ajouts n'y apparaissent pas.
 *   (b) barre sur ordinateur à partir de 1280 px, sur toutes les pages :
 *       « Se connecter » puis « Créer un compte ». (Ces deux boutons figuraient
 *       aussi dans le hero de l'accueil ; ils en sont retirés, voir plus bas.)
 *   F13 : les huit cartes de Nos services deviennent des liens vers /services.
 *   F20 : l'étape « Créez votre compte » devient un lien vers l'inscription.
 * Remplacements :
 *   F3 : le lien « Contact » du pied de page passe de /contact à /help#contact.
 *   F7 : le fond du hero est servi en WebP, le PNG d'origine restant déclaré en
 *        repli (deux adresses relevées).
 *
 * Finitions (branche finitions-pro) :
 *   Logo : seule sa source change. Le nouveau logo (WebP tiré de
 *   public/images/logo.jpeg) remplace l'ancien partout ; il est ramené ici à
 *   l'adresse de la référence. (Remplacé depuis : voir mobile-retour, plus bas.)
 *   Éléments décoratifs ajoutés (ligne dorée sous la barre, barres de signal du
 *   pictogramme E-SIM, lumière des fonds bleus) : vides, masqués aux lecteurs
 *   d'écran, sans texte, lien ni image ; ils ne changent pas le relevé.
 *
 * Retour à l'affichage compact sur mobile (branche mobile-retour) :
 *   Logo : l'ancien logo blanc revient partout, en WebP aux tailles affichées
 *   (84 px dans la barre, 108 px dans le pied de page), au lieu du nouveau
 *   logo des finitions ; il est ramené ici à l'adresse de la référence. Le
 *   nouveau logo, comme l'ancien PNG, ne doit plus apparaître : il ferait
 *   échouer la comparaison. La mise en page mobile change (tailles, grilles),
 *   pas le contenu : aucun autre écart n'est admis.
 *
 * Hero sans boutons (branche hero-sans-boutons) :
 *   Les boutons « Créer un compte » et « Se connecter » sont retirés du hero de
 *   l'accueil, à toutes les largeurs. Ils n'avaient jamais figuré dans la
 *   référence : le relevé ne doit donc plus les contenir qu'une fois, dans la
 *   barre à partir de 1280 px (texte visible), et leurs liens qu'une fois par
 *   page (barre, masquée sous 1280 px). Un bouton encore présent dans le hero
 *   ferait échouer la comparaison.
 *
 * Scène POS du hero (branche scene-pos) :
 *   Les libellés de la scène POS (bandeau, écran du terminal, reçu, fonctions,
 *   caractéristiques) sont décoratifs et en aria-hidden : comme le reste de la
 *   scène, ils sont écartés du relevé. Deux écarts sont admis, sur l'accueil
 *   seulement, et doivent être présents exactement :
 *   - la légende pour lecteur d'écran décrit les deux scènes : la ligne relevée
 *     est l'ancienne, précédée de PREFIXE_LEGENDE et suivie de LEGENDE_POS ;
 *     elle est ramenée à l'ancienne. En mouvement réduit (relevé repris par
 *     animations-site.mjs), la scène POS n'est pas jouée et la légende reste
 *     l'ancienne, exactement ;
 *   - le logo du site, dans la scène (LOGO_POS, une fois, à toutes les largeurs),
 *     est retiré des images ; en mouvement réduit, il est absent.
 */
const PREFIXE_LEGENDE = 'L-KinPay, deux scènes animées. Application sur téléphone : ';
const LEGENDE_TELEPHONE =
    'Solde disponible : 1 430 000 CDF, reçu. Mobile Money : M-Pesa, Airtel Money, Orange Money, Afrimoney. Crypto (bientôt) : Bitcoin, USDT, Ethereum, USDC.';
const LEGENDE_POS =
    "Application Marchand sur terminal de paiement (POS) : le terminal imprime un reçu de paiement, transaction réussie. Fonctions : paiement par puce NFC, paiement Mobile Money, paiement Carte bancaire, historique des transactions, retrait des fonds. Vitesse d'impression 80 mm/s, rouleau papier 40 mm, découpe papier bidirectionnelle.";
const LOGO_POS = '/images/brand/logo-lkinpay-blanc-168.webp';
export function retirerEcartsAutorises(cle, releve) {
    const [chemin, largeurTexte] = cle.split(' @ ');
    const largeur = Number(largeurTexte);
    const accueil = chemin === '/';
    const barre = largeur >= 1280;
    const ecarts = [];
    const r = structuredClone(releve);

    // Retire `nombre` occurrences exactes d'une valeur ; signale tout autre nombre.
    const retirer = (liste, valeur, nombre, quoi) => {
        const trouves = liste.filter((v) => v === valeur).length;
        if (trouves !== nombre) ecarts.push(`${quoi} « ${valeur} » : ${trouves} trouvé(s), ${nombre} attendu(s)`);
        for (let i = liste.length - 1, n = 0; i >= 0 && n < nombre; i--) {
            if (liste[i] === valeur) {
                liste.splice(i, 1);
                n++;
            }
        }
    };
    // Texte visible : barre à partir de 1280 px seulement (plus de boutons dans le hero).
    const visibles = barre ? 1 : 0;
    retirer(r.lignes, 'Créer un compte', visibles, 'ligne ajoutée');
    retirer(r.lignes, 'Se connecter', visibles, 'ligne ajoutée');
    // Liens : ceux de la barre sont dans la page à toutes les largeurs (masqués sous 1280 px).
    // Les menus « Compte » et mobile, fermés pendant le relevé, ne sont pas dans la page.
    const liens = 1;
    retirer(r.liens, `${INSCRIPTION} | Créer un compte`, liens, 'lien ajouté');
    retirer(r.liens, `${CONNEXION} | Se connecter`, liens, 'lien ajouté');

    if (accueil) {
        // Texte d'une carte : son titre collé à sa description (qui commence par une majuscule),
        // ce qui la distingue des liens du pied de page (« Paiements », « Mobile Money »…).
        const cartes = r.liens.filter((l) =>
            TITRES_SERVICES.some((t) => l.startsWith(`/services | ${t}`) && /^[A-ZÉ]/.test(l.slice(`/services | ${t}`.length))),
        );
        if (cartes.length !== 8) ecarts.push(`liens des cartes de services : ${cartes.length} trouvé(s), 8 attendus`);
        r.liens = r.liens.filter((l) => !cartes.includes(l));
        retirer(r.liens, `${INSCRIPTION} | Créez votre compte`, 1, 'lien ajouté');

        // Scène POS : légende des deux scènes ramenée à l'ancienne, logo de la scène retiré.
        const legende = `${PREFIXE_LEGENDE}${LEGENDE_TELEPHONE} ${LEGENDE_POS}`;
        const n = r.lignes.filter((l) => l === legende).length;
        const ancienne = r.lignes.filter((l) => l === LEGENDE_TELEPHONE).length;
        if (n === 1 && ancienne === 0) r.lignes[r.lignes.indexOf(legende)] = LEGENDE_TELEPHONE;
        else if (!(n === 0 && ancienne === 1)) ecarts.push(`légende : ${n} légende(s) des deux scènes et ${ancienne} ancienne(s), 1 seule attendue`);
        // le logo n'est dans la page que si la scène POS l'est (jamais en mouvement réduit)
        retirer(r.images, LOGO_POS, n === 1 ? 1 : 0, 'image ajoutée');
    }

    const contact = r.liens.indexOf('/help#contact | Contact');
    if (contact === -1) ecarts.push('lien « Contact » vers /help#contact absent');
    else r.liens[contact] = '/contact | Contact';

    LOGOS.forEach((logo) => {
        const n = r.images.filter((src) => src === logo).length;
        if (n !== 1) ecarts.push(`logo « ${logo} » : ${n} trouvé(s), 1 attendu`);
    });
    r.images = r.images.map((src) => (LOGOS.includes(src) ? '/images/brand/logo-lkinpay-blanc.png' : src));
    if (accueil) {
        if (!r.fonds.includes('/images/hero/hero-bg-01.webp')) ecarts.push('fond WebP du hero absent');
        r.fonds = r.fonds.filter((f) => f !== '/images/hero/hero-bg-01.webp');
    }
    return { releve: r, ecarts };
}

function comparerListes(nom, attendu, obtenu) {
    const ecarts = [];
    const max = Math.max(attendu.length, obtenu.length);
    for (let i = 0; i < max; i++) {
        if (attendu[i] !== obtenu[i]) {
            ecarts.push(`${nom}[${i}] attendu « ${attendu[i] ?? '(absent)'} », obtenu « ${obtenu[i] ?? '(absent)'} »`);
            if (ecarts.length >= 5) break;
        }
    }
    return ecarts;
}

async function principal() {
    const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
    const releve = {};
    for (const largeur of LARGEURS) {
        const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 } });
        const page = await contexte.newPage();
        for (const chemin of PAGES) {
            await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
            await parcourir(page);
            releve[`${chemin} @ ${largeur}`] = await releverContenu(page);
        }
        await contexte.close();
    }
    await navigateur.close();

    if (ENREGISTRER) {
        mkdirSync(dirname(REFERENCE), { recursive: true });
        writeFileSync(REFERENCE, JSON.stringify(releve, null, 1) + '\n');
        console.log(`Référence enregistrée : ${Object.keys(releve).length} relevés.`);
        return;
    }

    const reference = JSON.parse(readFileSync(REFERENCE, 'utf8'));
    let echecs = 0;
    for (const [cle, attendu] of Object.entries(reference)) {
        const { releve: obtenu, ecarts } = releve[cle]
            ? retirerEcartsAutorises(cle, releve[cle])
            : { releve: undefined, ecarts: ['page non relevée'] };
        ecarts.push(
            ...['lignes', 'liens', 'images', 'fonds'].flatMap((champ) =>
                comparerListes(champ, attendu[champ], obtenu?.[champ] ?? []),
            ),
        );
        if (ecarts.length) {
            echecs++;
            console.log(`ÉCHEC ${cle}`);
            for (const e of ecarts) console.log(`  ${e}`);
        } else {
            console.log(`ok    ${cle} : ${attendu.lignes.length} lignes, ${attendu.liens.length} liens, ${attendu.images.length} images`);
        }
    }
    console.log(
        echecs
            ? `${echecs} page(s) différente(s).`
            : 'Contenu identique sur toutes les pages et toutes les largeurs, hors écarts autorisés (tous présents).',
    );
    process.exit(echecs ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await principal();
