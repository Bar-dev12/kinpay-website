/**
 * Test navigateur de l'animation du hero de l'accueil
 * (resources/js/Components/home/HeroAnimation.tsx).
 *
 * Utilisation (site servi localement) :
 *   BASE_URL=http://127.0.0.1:8190/ node tests/browser/hero-animation.mjs
 * Variables facultatives :
 *   PLAYWRIGHT_DIR  dossier où Playwright est installé ;
 *   CHROMIUM_PATH   exécutable Chromium à utiliser ;
 *   SCREENSHOT_DIR  dossier où enregistrer les captures ;
 *   HTTP_USER / HTTP_PASSWORD  identifiants si le site est protégé.
 */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const require = createRequire(
    process.env.PLAYWRIGHT_DIR ? path.join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url,
);
const { chromium } = require('playwright');

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:8190/';
const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR;
const LARGEURS = [360, 768, 1280, 1440];
const DUREE = 7000;
const TAILLE = 1254;
const SOLDE_INITIAL = 1250000;
const SOLDE_FINAL = 1405000;
/** Zone nettement à l'intérieur du téléphone, en pixels de l'image. */
const INTERIEUR = { x: 560, y: 120, l: 180, h: 160 };
const SEL = '[data-hero-animation]';

const echecs = [];
const echec = (ctx, message) => echecs.push(`[${ctx}] ${message}`);
const ok = (ctx, message) => console.log(`✓ [${ctx}] ${message}`);

if (SCREENSHOT_DIR) mkdirSync(SCREENSHOT_DIR, { recursive: true });

const browser = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
);

async function nouvellePage({ width = 1440, height = 900, reducedMotion = 'no-preference' } = {}) {
    const context = await browser.newContext({
        viewport: { width, height },
        reducedMotion,
        ...(process.env.HTTP_USER
            ? { httpCredentials: { username: process.env.HTTP_USER, password: process.env.HTTP_PASSWORD || '' } }
            : {}),
    });
    // Relevé des décalages de mise en page qui touchent l'animation.
    await context.addInitScript(() => {
        window.__decalages = [];
        new PerformanceObserver((liste) => {
            for (const e of liste.getEntries()) {
                const touche = e.sources?.some((s) => s.node?.closest?.('figure:has([data-hero-animation])'));
                window.__decalages.push({ valeur: e.value, touche: !!touche });
            }
        }).observe({ type: 'layout-shift', buffered: true });
    });
    const page = await context.newPage();
    const erreurs = [];
    page.on('console', (m) => m.type() === 'error' && erreurs.push(`console : ${m.text()}`));
    page.on('pageerror', (e) => erreurs.push(`exception : ${e.message}`));
    page.on('requestfailed', (r) => {
        if (r.resourceType() === 'media' && r.failure()?.errorText === 'net::ERR_ABORTED') return;
        erreurs.push(`requête en échec : ${r.url()}`);
    });
    page.on('response', (r) => r.status() >= 400 && erreurs.push(`HTTP ${r.status()} : ${r.url()}`));
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    return { context, page, erreurs };
}

const etat = (page) => page.locator(SEL).getAttribute('data-etat');

/** Fige toutes les animations de la scène à l'instant t (fraction de la boucle). */
async function figer(page, t) {
    await page.evaluate(
        ({ sel, ms }) => {
            for (const a of document.querySelector(sel).getAnimations({ subtree: true })) {
                a.pause();
                a.currentTime = ms;
            }
        },
        { sel: SEL, ms: t * DUREE },
    );
    await page.waitForTimeout(60);
}

/** Nombre de pixels magenta (couleur témoin des billets) dans une capture PNG. */
async function pixelsTemoins(page, png) {
    return page.evaluate(async (donnees) => {
        const image = new Image();
        image.src = `data:image/png;base64,${donnees}`;
        await image.decode();
        const toile = document.createElement('canvas');
        toile.width = image.width;
        toile.height = image.height;
        const c = toile.getContext('2d');
        c.drawImage(image, 0, 0);
        const { data } = c.getImageData(0, 0, image.width, image.height);
        let n = 0;
        for (let i = 0; i < data.length; i += 4) if (data[i] > 200 && data[i + 1] < 80 && data[i + 2] > 200) n++;
        return n;
    }, png.toString('base64'));
}

async function capture(page, nom) {
    if (!SCREENSHOT_DIR) return;
    const b = await page.locator(SEL).boundingBox();
    await page.screenshot({
        path: path.join(SCREENSHOT_DIR, nom),
        clip: { x: b.x - 24, y: b.y - 24, width: b.width + 48, height: b.height + 48 },
    });
}

// 1. Débordement horizontal et affichage selon la largeur.
for (const width of LARGEURS) {
    const ctx = `${width}px`;
    const { context, page, erreurs } = await nouvellePage({ width, height: 900 });
    const mesure = await page.evaluate(() => ({
        defilement: document.documentElement.scrollWidth,
        fenetre: document.documentElement.clientWidth,
    }));
    if (mesure.defilement > mesure.fenetre) echec(ctx, `débordement horizontal (${mesure.defilement} > ${mesure.fenetre})`);
    else ok(ctx, 'aucun débordement horizontal');

    const visible = await page.locator(SEL).isVisible();
    if (width < 768) {
        if (visible) echec(ctx, "l'animation ne doit pas s'afficher sur mobile");
        else ok(ctx, 'image fixe du mobile conservée');
        if (SCREENSHOT_DIR) await page.screenshot({ path: path.join(SCREENSHOT_DIR, `mobile-${width}.png`) });
    } else if (!visible) {
        echec(ctx, "l'animation n'est pas affichée");
    } else {
        const b = await page.locator(SEL).boundingBox();
        if (Math.abs(b.width - b.height) > 1) echec(ctx, `cadre non carré (${b.width} × ${b.height})`);
        else ok(ctx, `cadre ${Math.round(b.width)} × ${Math.round(b.height)} px`);
        await page.waitForTimeout(500);
        const decalages = await page.evaluate(() => window.__decalages);
        const hero = decalages.filter((d) => d.touche).reduce((t, d) => t + d.valeur, 0);
        const total = decalages.reduce((t, d) => t + d.valeur, 0);
        if (hero > 0) echec(ctx, `décalage de mise en page dû au hero : ${hero.toFixed(4)}`);
        else ok(ctx, `aucun décalage de mise en page dû au hero (CLS total de la page : ${total.toFixed(4)})`);
    }
    if (erreurs.length) echec(ctx, erreurs.join(' | '));
    await context.close();
}

// 2. Lecture, boucle, compteur et absence d'erreur.
{
    const ctx = 'lecture';
    const { context, page, erreurs } = await nouvellePage();
    await page.waitForFunction((sel) => document.querySelector(sel)?.dataset.etat === 'lecture', SEL, { timeout: 5000 });
    const releves = [];
    const fin = Date.now() + DUREE + 1500;
    while (Date.now() < fin) {
        releves.push(
            await page.evaluate((sel) => {
                const el = document.querySelector(sel);
                return { temps: Number(el.dataset.temps), solde: Number(el.dataset.solde) };
            }, SEL),
        );
        await page.waitForTimeout(100);
    }
    const tours = releves.filter((r, i) => i > 0 && r.temps < releves[i - 1].temps - DUREE / 2).length;
    const soldes = releves.map((r) => r.solde);
    if (tours < 1) echec(ctx, "la boucle n'a pas recommencé");
    else ok(ctx, `la boucle recommence (${tours} tour(s) observé(s))`);
    if (!soldes.includes(SOLDE_FINAL)) echec(ctx, `solde final ${SOLDE_FINAL} jamais atteint`);
    else ok(ctx, 'le solde atteint le montant final');
    if (!soldes.some((s) => s > SOLDE_INITIAL && s < SOLDE_FINAL)) echec(ctx, 'aucune valeur intermédiaire du compteur');
    else ok(ctx, 'le compteur passe par des valeurs intermédiaires');
    const texte = await page.locator('[data-montant]').textContent();
    if (!/^\d{1,3}( \d{3})* CDF$/.test(texte)) echec(ctx, `format du montant inattendu : ${JSON.stringify(texte)}`);
    else ok(ctx, `format français du montant (${texte})`);
    const legende = await page.locator(`figure:has(${SEL}) figcaption`).textContent();
    if (!legende.includes('1 405 000 CDF')) echec(ctx, `légende accessible inattendue : ${legende}`);
    else ok(ctx, 'solde final lisible par un lecteur d’écran (légende fixe)');
    const masque = await page.locator(`${SEL} > div`).first().getAttribute('aria-hidden');
    if (masque !== 'true') echec(ctx, 'la scène animée doit être aria-hidden');
    else ok(ctx, 'éléments décoratifs masqués aux lecteurs d’écran');

    // Pause hors écran puis reprise.
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(400);
    if ((await etat(page)) !== 'pause') echec(ctx, 'pas de pause hors écran');
    else ok(ctx, 'pause quand le hero sort de l’écran');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    if ((await etat(page)) !== 'lecture') echec(ctx, 'pas de reprise au retour à l’écran');
    else ok(ctx, 'reprise au retour à l’écran');

    // Pause quand l'onglet est masqué.
    await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
        document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(200);
    if ((await etat(page)) !== 'pause') echec(ctx, 'pas de pause quand l’onglet est masqué');
    else ok(ctx, 'pause quand l’onglet est masqué');
    await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
        document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(200);
    if ((await etat(page)) !== 'lecture') echec(ctx, 'pas de reprise quand l’onglet redevient visible');
    else ok(ctx, 'reprise quand l’onglet redevient visible');

    // Bouton de pause.
    await page.getByRole('button', { name: "Mettre l'animation en pause" }).click();
    if ((await etat(page)) !== 'pause') echec(ctx, 'le bouton ne met pas en pause');
    else ok(ctx, 'bouton de pause fonctionnel');
    await page.getByRole('button', { name: "Reprendre l'animation" }).click();

    if (erreurs.length) echec(ctx, erreurs.join(' | '));
    else ok(ctx, 'aucune erreur dans la console');
    await context.close();
}

// 3. Les billets passent derrière le téléphone.
{
    const ctx = 'profondeur';
    const { context, page, erreurs } = await nouvellePage();
    await page.waitForFunction((sel) => document.querySelector(sel)?.dataset.etat === 'lecture', SEL);
    const cadre = await page.locator(SEL).boundingBox();
    const k = cadre.width / TAILLE;
    let derriere = 0;
    for (const t of [0.36, 0.42, 0.45, 0.52]) {
        await figer(page, t);
        // Rectangle de l'intérieur du téléphone, en coordonnées de la page (flottement compris).
        const decalage = await page.evaluate(
            (sel) => document.querySelector(`${sel} img`).getBoundingClientRect().top,
            SEL,
        );
        const zone = {
            x: cadre.x + INTERIEUR.x * k,
            y: decalage + INTERIEUR.y * k,
            width: INTERIEUR.l * k,
            height: INTERIEUR.h * k,
        };
        const chevauchement = await page.evaluate(
            ({ z }) =>
                [...document.querySelectorAll('[data-billet]')].some((el) => {
                    const r = el.getBoundingClientRect();
                    return getComputedStyle(el).opacity > 0.5 && r.right > z.x && r.left < z.x + z.width && r.bottom > z.y && r.top < z.y + z.height;
                }),
            { z: zone },
        );
        // Les billets sont recouverts d'une couleur témoin (magenta) le temps de la mesure.
        await page.evaluate(() =>
            document.querySelectorAll('[data-billet]').forEach((el) => {
                const temoin = document.createElement('div');
                temoin.dataset.temoin = '';
                temoin.style.cssText = 'position:absolute;inset:0;background:#ff00ff';
                el.appendChild(temoin);
            }),
        );
        const dansEcran = await pixelsTemoins(page, await page.screenshot({ clip: zone }));
        const dansScene = await pixelsTemoins(page, await page.screenshot({ clip: cadre }));
        await page.evaluate(() => document.querySelectorAll('[data-temoin]').forEach((el) => el.remove()));
        const nom = `t=${t}`;
        if (dansEcran > 0) echec(ctx, `${nom} : ${dansEcran} pixel(s) de billet devant l'écran du téléphone`);
        else if (dansScene === 0) echec(ctx, `${nom} : aucun billet visible dans la scène`);
        else {
            if (chevauchement) derriere++;
            ok(ctx, `${nom} : billets visibles (${dansScene} px), aucun devant l'écran${chevauchement ? ', un billet passe derrière' : ''}`);
        }
        await capture(page, `instant-${String(Math.round(t * 100)).padStart(2, '0')}.png`);
    }
    if (derriere === 0) echec(ctx, "aucun instant mesuré où un billet passe derrière l'écran");
    for (const t of [0.12, 0.8]) {
        await figer(page, t);
        await capture(page, `instant-${String(Math.round(t * 100)).padStart(2, '0')}.png`);
    }
    if (erreurs.length) echec(ctx, erreurs.join(' | '));
    await context.close();
}

// 4. Mouvement réduit : image fixe avec le solde final.
{
    const ctx = 'mouvement réduit';
    const { context, page, erreurs } = await nouvellePage({ reducedMotion: 'reduce' });
    await page.waitForTimeout(500);
    const infos = await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        return {
            etat: el.dataset.etat,
            animations: el.getAnimations({ subtree: true }).length,
            montant: el.querySelector('[data-montant]').textContent,
            confirmation: getComputedStyle(el.querySelector('[data-confirmation]')).opacity,
            billets: [...el.querySelectorAll('[data-billet]')].map((b) => getComputedStyle(b).opacity),
            bouton: !!el.closest('figure').querySelector('button'),
        };
    }, SEL);
    if (infos.etat !== 'fixe') echec(ctx, `état ${infos.etat} au lieu de fixe`);
    else if (infos.animations !== 0) echec(ctx, `${infos.animations} animation(s) active(s)`);
    else if (infos.montant !== '1 405 000 CDF') echec(ctx, `montant affiché : ${infos.montant}`);
    else if (infos.confirmation !== '1') echec(ctx, 'la coche « Reçu » doit être visible');
    else if (infos.billets.some((o) => o !== '0')) echec(ctx, 'des billets restent visibles');
    else if (infos.bouton) echec(ctx, 'le bouton de pause est inutile en mouvement réduit');
    else ok(ctx, 'image fixe, solde final et coche « Reçu », aucune animation');
    await capture(page, 'mouvement-reduit.png');
    if (erreurs.length) echec(ctx, erreurs.join(' | '));
    await context.close();
}

await browser.close();

if (echecs.length) {
    console.error(`\n${echecs.length} échec(s) :\n${echecs.join('\n')}`);
    process.exit(1);
}
console.log('\nTous les contrôles de l’animation du hero sont passés.');
