/**
 * Logos des services et nom de l'application.
 *
 * 1. Inventaire : chaque fichier de public/images/logos est soit utilisé (UTILISES),
 *    soit volontairement non utilisé, avec la raison (NON_UTILISES). Les fichiers
 *    d'origine sont intacts (empreinte), et chaque logo utilisé a toutes ses
 *    versions web (public/images/logos/web). Les logos montrés par
 *    l'animation du téléphone du hero (ANIMATION) ont leur propre liste : ils ne
 *    sont pas affichés en mouvement réduit, et sont relevés à part (section 2 bis).
 * 2. Sur les cinq pages, à 360, 390 et 1280 px : aucune image cassée ; chaque logo
 *    utilisé est affiché au moins une fois sur le site, à ses proportions d'origine
 *    et sans être rogné ; textes alternatifs cohérents (vide quand le nom du service
 *    est écrit juste à côté, sinon le nom du service).
 * 2 bis. Animation du hero, mouvement normal, à 390 et 1280 px : chaque logo de
 *    l'animation est chargé, à ses proportions d'origine, sans être rogné, alt vide
 *    (le nom du service est dans la légende de l'animation).
 * 3. Poids de l'accueil : pas plus de 150 Ko au-dessus de celui de la v0.16, pas
 *    plus de 70 Ko au-dessus de celui de la v0.23 (animation du téléphone avec les
 *    logos, puis pied de page), pas plus de 100 Ko au-dessus de celui de la v0.26
 *    (nouvelles sections) ni de 40 Ko au-dessus de celui de la v0.27 (pied de page),
 *    et les logos de l'animation ne sont demandés qu'après le premier
 *    affichage. Les marges propres à la v0.21 et à la v0.22 sont remplacées par
 *    celle de la v0.23, mesurée après elles.
 *
 * Section Couverture de l'accueil (branche couverture-logos) : les logos Visa et
 * Mastercard de la carte « + international » sont sur une slide masquée au
 * chargement. Les logos des slides masquées (inertes) ne comptent pas comme
 * affichés ; la slide qui porte des logos est affichée par sa pagination avant le
 * relevé.
 * 4. Nom : aucune occurrence de l'ancien nom dans le texte rendu (texte visible,
 *    textes alternatifs, libellés, titre, balises) ni dans le code source, hors la
 *    liste de remplacements du test de contenu et son relevé de référence.
 * 5. robots.txt et sitemap.xml inchangés.
 *
 *   node tests/browser/logos.mjs
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR, CHROMIUM_PATH.
 */
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = dirname(fileURLToPath(import.meta.url));
const racine = join(ici, '..', '..');
const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');

const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:8190').replace(/\/$/, '');
const PAGES = ['/', '/services', '/transactions', '/help', '/a-propos'];
const LARGEURS = [360, 390, 1280];
const ANCIEN_NOM = ['L-Kin', 'Pay'].join('');
const NOM = 'KinPay Cash';

/** Poids de l'accueil sur la v0.16 (octets transférés, page parcourue en entier) et marge admise. */
const POIDS_V016 = { 1440: 858_390, 390: 870_688 };
const MARGE_POIDS = 150 * 1024;
/** Poids de l'accueil sur la v0.23 (même mesure) et marge admise pour l'animation du téléphone, puis pour le pied de page. */
const POIDS_V023 = { 1440: 809_783, 390: 824_385 };
const MARGE_POIDS_V023 = 70 * 1024;
/**
 * Poids de l'accueil sur la v0.26 (même mesure) et marge admise pour les nouvelles
 * sections (refonte v0.27). Remplace les marges de 10 Ko sur la v0.24 et
 * de 5 Ko sur la v0.25, qui ne portaient que sur l'animation du hero.
 */
const POIDS_V026 = { 1440: 810_518, 390: 828_357 };
const MARGE_POIDS_V026 = 100 * 1024;
/** Poids de l'accueil sur la v0.27 (même mesure) et marge admise pour le nouveau pied de page. */
const POIDS_V027 = { 1440: 850_730, 390: 874_199 };
const MARGE_POIDS_V027 = 40 * 1024;
/** Logos de l'animation du hero que « Nos services » ne demande pas. */
const LOGOS_ANIMATION = /\/images\/(logos\/web\/(m-pesa|airtel-money|orange-money|afrimoney|mtn-momo|equity-bcdc|rawbank|western-union-icone|moneygram)-\d+\.webp|paiements\/(ethereum|tether-usdt)\.svg)$/;

/**
 * Logos utilisés : fichier d'origine, empreinte (début du SHA-256), clé des versions web,
 * nom du service, proportions (largeur / hauteur), largeurs produites.
 */
const UTILISES = [
    ['m-pesa.jpg', 'fa119ef50faef253', 'm-pesa', 'M-Pesa', 435 / 435, [64, 96, 128, 192, 320]],
    ['orange-money.jpg', 'd22a9e3bbd9f3585', 'orange-money', 'Orange Money', 678 / 452, [64, 96, 128, 192, 320]],
    ['airtel-money.jpg', '0cde618e02d2293d', 'airtel-money', 'Airtel Money', 330 / 442, [64, 96, 128, 192, 320]],
    ['afrimoney.jpg', '59a90d19638f61b5', 'afrimoney', 'Afrimoney', 416 / 203, [64, 96, 128, 192, 320]],
    ['visa.jpg', '37683d1e80c15818', 'visa', 'Visa', 1024 / 389, [64, 96, 128, 192, 320]],
    ['mastercard.jpg', '0f5a5e54d20141b5', 'mastercard', 'Mastercard', 1280 / 768, [64, 96, 128, 192, 320]],
    ['paypal.jpg', '72829858de87fef9', 'paypal', 'PayPal', 1080 / 608, [64, 96, 128, 192, 320]],
    ['alibaba.jpg', 'fba46f9bf4df64bd', 'alibaba', 'Alibaba', 224 / 224, [64, 96, 128, 192, 224]],
    ['Western-union.jpg', 'a2b817ce26ba1d61', 'western-union', 'Western Union', 2560 / 1440, [64, 96, 128, 192, 320]],
    ['ria.jpg', 'c01a6b228b452904', 'ria', 'Ria', 512 / 512, [64, 96, 128, 192, 320]],
];

/**
 * Logos utilisés seulement par l'animation du téléphone du hero : même structure.
 * IMG-20261205-WA0040.jpg est l'icône de l'application Western Union.
 */
const ANIMATION = [
    ['Equity.jpg', 'b64443212abbaf5c', 'equity-bcdc', 'Equity BCDC', 512 / 512, [64, 96, 128, 192, 320]],
    ['rawbank.jpg', 'd7fcc49048cf9119', 'rawbank', 'Rawbank', 1024 / 512, [64, 96, 128, 192, 320]],
    ['moneyGram.jpg', '0291fca818501e00', 'moneygram', 'MoneyGram', 512 / 512, [64, 96, 128, 192, 320]],
    ['mtn.jpg', '0cda30cbbd791397', 'mtn-momo', 'MTN MoMo', 1024 / 620, [64, 96, 128, 192, 320]],
    ['IMG-20261205-WA0040.jpg', '7c087fbd7400133f', 'western-union-icone', 'Western Union', 447 / 447, [64, 96, 128, 192, 320]],
];

/** Tous les logos du site. Depuis la branche footer-partenaires, quatre logos de l'animation sont aussi dans le pied de page. */
const TOUS = [...UTILISES, ...ANIMATION];
const PIED = ['equity-bcdc', 'rawbank', 'moneygram', 'mtn-momo'];

/** Logos volontairement non utilisés : fichier, empreinte, raison. */
const SANS_SERVICE = 'aucun service du site ne lui correspond : rien n’est ajouté sans confirmation';
const SANS_NOM = 'nom de fichier sans nom de service : à confirmer avant usage';
const NON_UTILISES = [
    ['tmb.jpg', '83df2cef667b5fe4', SANS_SERVICE],
    ['IMG-20261205-WA0027.jpg', 'd89303648a5910c9', SANS_NOM],
    ['IMG-20261205-WA0039.jpg', '4febb078d43d741c', SANS_NOM],
    ['IMG-20261205-WA0048.jpg', '8dd5c4d3afb0ac5d', SANS_NOM],
    ['pple-mobile.jpg', '88498ca9987bb128', 'nom de fichier ambigu : à confirmer avant usage'],
    ['wifisafe.jpg', '8b357d176ff5a2c8', 'le nom du fichier ne correspond pas au nom écrit sur le logo : à confirmer avant usage'],
];

let echecs = 0;
function verifier(condition, libelle, detail = '') {
    if (!condition) echecs++;
    console.log(`${condition ? 'ok   ' : 'ÉCHEC'} ${libelle}${detail ? ` : ${detail}` : ''}`);
}

// 1. Inventaire.
console.log('1. Inventaire des logos');
{
    const dossier = join(racine, 'public', 'images', 'logos');
    const fichiers = readdirSync(dossier).filter((f) => statSync(join(dossier, f)).isFile() && !f.startsWith('.')).sort();
    const listes = [...UTILISES.map((l) => l[0]), ...ANIMATION.map((l) => l[0]), ...NON_UTILISES.map((l) => l[0])].sort();
    verifier(JSON.stringify(fichiers) === JSON.stringify(listes), `${fichiers.length} fichiers du dossier, tous listés (${UTILISES.length} utilisés, ${ANIMATION.length} dans l'animation du hero, ${NON_UTILISES.length} non utilisés)`, fichiers.filter((f) => !listes.includes(f)).concat(listes.filter((f) => !fichiers.includes(f))).join(' | '));
    const modifies = [...UTILISES, ...ANIMATION, ...NON_UTILISES].filter(([f, empreinte]) => !existsSync(join(dossier, f)) || createHash('sha256').update(readFileSync(join(dossier, f))).digest('hex').slice(0, 16) !== empreinte);
    verifier(modifies.length === 0, 'fichiers d’origine intacts', modifies.map((l) => l[0]).join(' | '));
    const attendues = [...UTILISES, ...ANIMATION].flatMap(([, , cle, , , largeurs]) => largeurs.map((l) => `${cle}-${l}.webp`)).sort();
    const web = readdirSync(join(dossier, 'web')).sort();
    verifier(JSON.stringify(web) === JSON.stringify(attendues), `${web.length} versions web, aux largeurs prévues, noms sans espace ni accent`, web.filter((f) => !attendues.includes(f)).concat(attendues.filter((f) => !web.includes(f))).join(' | '));
    const lourdes = web.filter((f) => statSync(join(dossier, 'web', f)).size > 10 * 1024);
    verifier(lourdes.length === 0, 'chaque version web pèse moins de 10 Ko', lourdes.join(' | '));
}

const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function parcourir(page) {
    const hauteur = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= hauteur; y += 500) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
        await page.waitForTimeout(80);
    }
    await page.waitForTimeout(600);
}

// 2. Images et textes alternatifs ; 4. nom dans le texte rendu.
console.log('\n2. Images, textes alternatifs et nom, sur chaque page');
const affiches = new Set();
for (const largeur of LARGEURS) {
    // Mouvement réduit : l'animation du hero est alors une image fixe, sans logos (voir 2 bis).
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 }, reducedMotion: 'reduce' });
    const page = await contexte.newPage();
    const enEchec = [];
    page.on('response', (r) => r.status() >= 400 && r.request().resourceType() === 'image' && enEchec.push(`${r.status()} ${new URL(r.url()).pathname}`));
    for (const chemin of PAGES) {
        enEchec.length = 0;
        await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
        await parcourir(page);
        if (chemin === '/') {
            await page.waitForTimeout(3000);
            // Couverture : la slide qui porte des logos de moyens de paiement est affichée.
            const slide = await page.$eval('#pays-couverts', (s) => s.querySelector('[data-page-pays] [data-logo-moyen]')?.closest('[data-page-pays]').getAttribute('data-page-pays') ?? null);
            if (slide) {
                await page.click(`#pays-couverts nav button[aria-label="Page ${slide}"]`);
                await page.waitForTimeout(1200);
            }
        }
        const etat = await page.evaluate(
            ({ noms, ancien }) => {
                const logos = [...document.querySelectorAll('img')]
                    .filter((i) => i.getAttribute('src')?.startsWith('/images/logos/web/'))
                    .map((i) => {
                        const cle = i.getAttribute('src').replace('/images/logos/web/', '').replace(/-\d+\.webp$/, '');
                        const r = i.getBoundingClientRect();
                        // Pastille ou tuile qui porte le logo : le premier ancêtre arrondi.
                        let support = i.parentElement;
                        while (support && parseFloat(getComputedStyle(support).borderTopLeftRadius) === 0) support = support.parentElement;
                        const s = support?.getBoundingClientRect();
                        const rond = support && parseFloat(getComputedStyle(support).borderTopLeftRadius) >= s.width / 2 - 0.5;
                        // Boîte réellement occupée par le dessin (object-contain), marges intérieures déduites.
                        const cs = getComputedStyle(i);
                        // Un logo mis à l'échelle : les marges suivent la même échelle.
                        const echelle = i.offsetWidth ? r.width / i.offsetWidth : 1;
                        const dedans = {
                            l: r.width - (parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight)) * echelle,
                            h: r.height - (parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)) * echelle,
                        };
                        const proportion = i.naturalWidth / i.naturalHeight;
                        // Les dimensions naturelles sont ramenées au pixel (tronquées quand un srcset en largeurs les rapporte à la
                        // taille d'affichage, comme pour les logos de la Couverture) : bornes de la proportion réelle, à 1 px près.
                        const bornes = [(i.naturalWidth - 1) / (i.naturalHeight + 1), (i.naturalWidth + 1) / Math.max(i.naturalHeight - 1, 0.5)];
                        const dessin = dedans.l / dedans.h > proportion ? { l: dedans.h * proportion, h: dedans.h } : { l: dedans.l, h: dedans.l / proportion };
                        // Dans une pastille ronde, les coins du dessin ne dépassent pas le cercle.
                        const cx = r.left + r.width / 2 - (s ? s.left + s.width / 2 : 0);
                        const cy = r.top + r.height / 2 - (s ? s.top + s.height / 2 : 0);
                        const coin = Math.hypot(Math.abs(cx) + dessin.l / 2, Math.abs(cy) + dessin.h / 2);
                        const voisin = (i.closest('a, li, [data-logo], .group, div.rounded-3xl, .carte-section') ?? i.parentElement).textContent;
                        return {
                            cle,
                            alt: i.getAttribute('alt'),
                            charge: i.complete && i.naturalWidth > 0,
                            // Un logo d'une slide masquée de la Couverture (inerte) n'est pas affiché.
                            visible: r.width > 0 && r.height > 0 && !i.closest('[inert]'),
                            proportion,
                            bornes,
                            dessin: dessin.l > 4 && dessin.h > 4,
                            contenu: cs.objectFit === 'contain',
                            deborde: s ? (rond ? coin > s.width / 2 + 0.6 : r.left < s.left - 0.5 || r.right > s.right + 0.5 || r.top < s.top - 0.5 || r.bottom > s.bottom + 0.5) : true,
                            nomVoisin: noms[cle] ? voisin.replace(/[\s-]+/g, '').toLowerCase().includes(noms[cle].replace(/[\s-]+/g, '').toLowerCase()) : false,
                            decoratif: !!i.closest('[aria-hidden="true"]'),
                        };
                    });
                const cassees = [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.getBoundingClientRect().width > 0).map((i) => i.getAttribute('src'));
                const rendu = [
                    document.body.innerText,
                    document.title,
                    ...[...document.querySelectorAll('[alt], [aria-label], [title], meta[content], [placeholder]')].flatMap((e) => ['alt', 'aria-label', 'title', 'content', 'placeholder'].map((a) => e.getAttribute(a) ?? '')),
                    ...[...document.querySelectorAll('a[href]')].map((a) => decodeURIComponent(a.getAttribute('href'))),
                ].join('\n');
                return { logos, cassees, ancien: rendu.split(ancien).length - 1, nouveau: rendu.includes('KinPay Cash'), sansAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length };
            },
            { noms: Object.fromEntries(TOUS.map(([, , cle, nom]) => [cle, nom])), ancien: ANCIEN_NOM },
        );
        const cle = `${chemin} @ ${largeur}`;
        verifier(enEchec.length === 0 && etat.cassees.length === 0 && etat.sansAlt === 0, `${cle} : aucune image cassée, toutes avec un attribut alt`, [...enEchec, ...etat.cassees].slice(0, 3).join(' | '));
        const visibles = etat.logos.filter((l) => l.visible);
        for (const l of visibles) affiches.add(l.cle);
        const nonCharges = visibles.filter((l) => !l.charge);
        const deformes = visibles.filter((l) => {
            const attendue = TOUS.find((u) => u[2] === l.cle)?.[4];
            return !l.contenu || !l.dessin || !attendue || attendue < l.bornes[0] * 0.99 || attendue > l.bornes[1] * 1.01;
        });
        const rognes = visibles.filter((l) => l.deborde);
        verifier(
            nonCharges.length === 0 && deformes.length === 0 && rognes.length === 0,
            `${cle} : ${visibles.length} logo(s) affiché(s), chargés, à leurs proportions, sans être rognés`,
            [...nonCharges.map((l) => `${l.cle} non chargé`), ...deformes.map((l) => `${l.cle} déformé (${l.proportion.toFixed(3)})`), ...rognes.map((l) => `${l.cle} rogné`)].slice(0, 4).join(' | '),
        );
        // alt vide quand le nom est écrit à côté ou que le logo est décoratif ; sinon, le nom du service.
        const alts = etat.logos.filter((l) => !(l.alt === '' && (l.nomVoisin || l.decoratif)) && l.alt !== TOUS.find((u) => u[2] === l.cle)?.[3]);
        verifier(alts.length === 0, `${cle} : textes alternatifs cohérents`, alts.map((l) => `${l.cle} « ${l.alt} »`).slice(0, 4).join(' | '));
        verifier(etat.ancien === 0 && etat.nouveau, `${cle} : ancien nom absent du texte rendu, « ${NOM} » présent`, `${etat.ancien} occurrence(s)`);
    }
    await contexte.close();
}
const attendusSite = [...UTILISES.map((u) => u[2]), ...PIED];
verifier(attendusSite.every((c) => affiches.has(c)), `les ${attendusSite.length} logos utilisés sont tous affichés sur le site`, attendusSite.filter((c) => !affiches.has(c)).join(' | '));

// 2 bis. Logos de l'animation du hero, mouvement normal.
console.log('\n2 bis. Logos de l’animation du hero');
for (const largeur of [390, 1280]) {
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 } });
    const page = await contexte.newPage();
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    // Les logos sont posés quand le navigateur est libre : on attend qu'ils soient tous chargés.
    await page.waitForFunction(() => {
        // Logos de l'orbite (dans la scène, deux plans) et de la grille finale.
        const imgs = [...document.querySelectorAll('[data-hero-animation] [data-tuile] img, [data-calque-logos] img')];
        return imgs.length > 0 && imgs.every((i) => i.complete);
    }, null, { timeout: 15000 });
    const logos = await page.$$eval('[data-hero-animation] [data-tuile] img, [data-calque-logos] [data-grille] img', (imgs) =>
        imgs.map((i) => {
            const src = i.getAttribute('src');
            const tuile = i.parentElement.getBoundingClientRect();
            const r = i.getBoundingClientRect();
            const cs = getComputedStyle(i);
            return {
                cle: src.startsWith('/images/logos/web/') ? src.replace('/images/logos/web/', '').replace(/-\d+\.webp$/, '') : src,
                alt: i.getAttribute('alt'),
                charge: i.naturalWidth > 0,
                proportion: i.naturalWidth / i.naturalHeight,
                bornes: [(i.naturalWidth - 1) / (i.naturalHeight + 1), (i.naturalWidth + 1) / Math.max(i.naturalHeight - 1, 0.5)],
                contenu: cs.objectFit === 'contain',
                deborde: r.left < tuile.left - 0.5 || r.right > tuile.right + 0.5 || r.top < tuile.top - 0.5 || r.bottom > tuile.bottom + 0.5,
            };
        }),
    );
    const web = logos.filter((l) => !l.cle.startsWith('/'));
    const fautifs = web.filter((l) => {
        const attendue = TOUS.find((u) => u[2] === l.cle)?.[4];
        return !l.charge || !l.contenu || l.deborde || l.alt !== '' || !attendue || attendue < l.bornes[0] * 0.99 || attendue > l.bornes[1] * 1.01;
    });
    verifier(web.length > 0 && fautifs.length === 0, `${largeur} px : ${web.length} logo(s) de l'animation chargés, à leurs proportions, sans être rognés, alt vide`, fautifs.map((l) => `${l.cle} (${l.proportion.toFixed(3)})`).slice(0, 4).join(' | '));
    const presents = new Set(web.map((l) => l.cle));
    // Depuis hero-mobile-logos, MTN MoMo est aussi dans l'animation sur mobile.
    const attendus = ANIMATION;
    verifier(attendus.every((a) => presents.has(a[2])), `${largeur} px : les logos propres à l'animation y figurent (${attendus.map((a) => a[3]).join(', ')})`, attendus.filter((a) => !presents.has(a[2])).map((a) => a[3]).join(' | '));
    await contexte.close();
}
{
    const page = await navigateur.newPage();
    const reponse = await page.goto(BASE + '/page-qui-n-existe-pas', { waitUntil: 'networkidle' });
    const rendu = await page.evaluate(() => [document.body.innerText, document.title, ...[...document.querySelectorAll('[alt], [aria-label]')].map((e) => `${e.getAttribute('alt') ?? ''} ${e.getAttribute('aria-label') ?? ''}`)].join('\n'));
    verifier(reponse.status() === 404 && !rendu.includes(ANCIEN_NOM) && rendu.includes(NOM), `page 404 : « ${NOM} », ancien nom absent`);
    await page.close();
}

// 3. Poids de l'accueil et chargement différé des logos de l'animation.
console.log('\n3. Poids de l’accueil');
for (const [largeur, hauteur, densite] of [[1440, 900, 1], [390, 844, 2]]) {
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: hauteur }, deviceScaleFactor: densite });
    const page = await contexte.newPage();
    let octets = 0;
    const adresses = {};
    const animation = [];
    let premierAffichage = null;
    const cdp = await contexte.newCDPSession(page);
    await cdp.send('Network.enable');
    cdp.on('Network.requestWillBeSent', (e) => {
        adresses[e.requestId] = e.request.url;
        // Logos de l'animation du hero.
        if (LOGOS_ANIMATION.test(new URL(e.request.url).pathname)) animation.push(e.timestamp);
    });
    cdp.on('Network.loadingFinished', (e) => (octets += e.encodedDataLength));
    await cdp.send('Page.enable');
    cdp.on('Page.loadEventFired', (e) => (premierAffichage ??= e.timestamp));
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await parcourir(page);
    await page.waitForTimeout(3500);
    const limite = POIDS_V016[largeur] + MARGE_POIDS;
    verifier(octets <= limite, `${largeur} px : ${(octets / 1024).toFixed(0)} Ko, pour ${(POIDS_V016[largeur] / 1024).toFixed(0)} Ko sur la v0.16 (limite ${(limite / 1024).toFixed(0)} Ko)`);
    const limite023 = POIDS_V023[largeur] + MARGE_POIDS_V023;
    verifier(octets <= limite023, `${largeur} px : ${(octets - POIDS_V023[largeur] >= 0 ? '+' : '') + ((octets - POIDS_V023[largeur]) / 1024).toFixed(1)} Ko par rapport à la v0.23 (limite +70 Ko)`, `${octets} octets`);
    const limite026 = POIDS_V026[largeur] + MARGE_POIDS_V026;
    verifier(octets <= limite026, `${largeur} px : ${(octets - POIDS_V026[largeur] >= 0 ? '+' : '') + ((octets - POIDS_V026[largeur]) / 1024).toFixed(1)} Ko par rapport à la v0.26 (limite +100 Ko)`, `${octets} octets`);
    const limite027 = POIDS_V027[largeur] + MARGE_POIDS_V027;
    verifier(octets <= limite027, `${largeur} px : ${(octets - POIDS_V027[largeur] >= 0 ? '+' : '') + ((octets - POIDS_V027[largeur]) / 1024).toFixed(1)} Ko par rapport à la v0.27 (limite +40 Ko)`, `${octets} octets`);
    verifier(animation.length > 0 && premierAffichage !== null && animation.every((t) => t > premierAffichage), `${largeur} px : les logos de l'animation sont demandés après le premier affichage`, `${animation.length} demande(s)`);
    await contexte.close();
}

// 4. Nom dans le code source.
console.log('\n4. Nom dans le code source');
{
    const DOSSIERS = ['resources', 'lang', 'app', 'config', 'routes', 'tests', 'public', 'database'];
    const EXCLUS = [
        join('tests', 'browser', 'contenu-conserve.mjs'), // liste des remplacements du nom
        join('tests', 'browser', 'reference'), // relevé de référence, antérieur au changement de nom
        join('public', 'images'),
        join('public', 'fonts'),
    ];
    const trouves = [];
    const explorer = (dossier) => {
        for (const nom of readdirSync(dossier)) {
            const chemin = join(dossier, nom);
            const rel = relative(racine, chemin);
            if (nom.startsWith('.') || EXCLUS.some((e) => rel === e || rel.startsWith(e + '/'))) continue;
            if (statSync(chemin).isDirectory()) explorer(chemin);
            else if (/\.(php|tsx?|mjs|js|json|css|txt|xml|html)$/.test(nom) && readFileSync(chemin, 'utf8').includes(ANCIEN_NOM)) trouves.push(rel);
        }
    };
    for (const d of DOSSIERS) if (existsSync(join(racine, d))) explorer(join(racine, d));
    for (const f of ['.env.example', 'README.md']) if (existsSync(join(racine, f)) && readFileSync(join(racine, f), 'utf8').includes(ANCIEN_NOM)) trouves.push(f);
    verifier(trouves.length === 0, 'ancien nom absent du code source, du build et des tests (hors remplacements du test de contenu)', trouves.join(' | '));
    const env = readFileSync(join(racine, '.env.example'), 'utf8');
    verifier(/^APP_NAME="KinPay Cash"$/m.test(env), '.env.example : APP_NAME="KinPay Cash"');
}

// 5. robots.txt et sitemap.xml inchangés.
console.log('\n5. robots.txt et sitemap.xml');
{
    const page = await navigateur.newPage();
    const robots = await (await page.request.get(BASE + '/robots.txt')).text();
    const lignes = robots.trim().split('\n');
    const site = lignes[3]?.replace('Sitemap: ', '').replace(/\/sitemap\.xml$/, '');
    verifier(lignes.length === 4 && lignes[0] === 'User-agent: *' && lignes[1] === 'Disallow:' && lignes[2] === '' && /^Sitemap: https?:\/\/[^/]+\/sitemap\.xml$/.test(lignes[3]), 'robots.txt : mêmes quatre lignes');
    const plan = await (await page.request.get(BASE + '/sitemap.xml')).text();
    const adresses = [...plan.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    verifier(JSON.stringify(adresses) === JSON.stringify(['/', '/services', '/transactions', '/help', '/a-propos'].map((c) => site + c)), 'sitemap.xml : mêmes cinq adresses, dans le même ordre', adresses.join(' | '));
    await page.close();
}

await navigateur.close();
console.log(echecs ? `\n${echecs} contrôle(s) en échec.` : '\nTous les contrôles des logos et du nom sont réussis.');
process.exit(echecs ? 1 : 0);
