/**
 * Test navigateur des deux animations de l'accueil :
 * la vitrine animée du hero et la section « Application Marchand sur POS ».
 *
 * Utilisation (site servi localement, voir README) :
 *   BASE_URL=http://127.0.0.1:8190/ node tests/browser/animations.mjs
 * Variables facultatives : PLAYWRIGHT_DIR, CHROMIUM_PATH, SCREENSHOT_DIR,
 * HTTP_USER / HTTP_PASSWORD (comme tests/browser/accueil-responsive.mjs).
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
const WIDTHS = [360, 390, 414, 768, 1024, 1440];
const ORDRE = [
    'ouverture',
    'mobile-money',
    'banques',
    'respiration-1',
    'transferts',
    'crypto',
    'respiration-2',
    'recapitulation',
];

const failures = [];
const fail = (ctx, message) => failures.push(`[${ctx}] ${message}`);
const ok = (ctx, message) => console.log(`✓ [${ctx}] ${message}`);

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
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(`console : ${m.text()}`));
    page.on('pageerror', (e) => errors.push(`exception : ${e.message}`));
    page.on('requestfailed', (r) => {
        if (r.resourceType() === 'media' && r.failure()?.errorText === 'net::ERR_ABORTED') return;
        errors.push(`requête en échec : ${r.url()}`);
    });
    page.on('response', (r) => r.status() >= 400 && errors.push(`HTTP ${r.status()} : ${r.url()}`));
    return { context, page, errors };
}

/** Horloge simulée : chargement puis gel du temps. */
async function chargerAvecHorloge(page) {
    await page.clock.install();
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 5));
}

const vitrine = (page) => page.locator('[data-vitrine-animee]');
const attr = (page, name) => vitrine(page).getAttribute(name);
const temps = async (page) => Number(await attr(page, 'data-temps'));

/** Avance l'horloge simulée par pas de 100 ms et relève les changements de scène. */
async function releverScenes(page, duree) {
    const changements = [];
    let precedente = await attr(page, 'data-scene');
    let ecoule = 0;
    changements.push({ scene: precedente, t: 0, temps: await temps(page) });
    while (ecoule < duree) {
        await page.clock.runFor(100);
        ecoule += 100;
        const scene = await attr(page, 'data-scene');
        if (scene !== precedente) {
            changements.push({ scene, t: ecoule, temps: await temps(page) });
            precedente = scene;
        }
    }
    return changements;
}

// 1. Largeurs : erreurs, débordement, zones visibles, captures.
for (const width of WIDTHS) {
    const { context, page, errors } = await nouvellePage({ width, height: width < 768 ? 844 : 900 });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const pos = page.locator('#pos-marchand');
    await pos.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1600); // fin de l'entrée en cascade (8 éléments)
    const mesures = await page.evaluate(() => {
        const fig = document.querySelector('[data-vitrine-animee]');
        const r = fig.getBoundingClientRect();
        const posR = document.getElementById('pos-marchand').getBoundingClientRect();
        const video = document.querySelector('#pos-marchand video');
        const items = [...document.querySelectorAll('#pos-marchand li')].map((li) => getComputedStyle(li).opacity);
        const images = [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.getAttribute('src'));
        return {
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
            vitrine: { w: r.width, h: r.height, right: r.right },
            pos: { w: posR.width, h: posR.height },
            video: { w: video.getBoundingClientRect().width, muted: video.muted, loop: video.loop, playsInline: video.playsInline, preload: video.preload, paused: video.paused },
            items,
            imagesCassees: images.map((i) => i.getAttribute('src')),
        };
    });
    const c = `${width}px`;
    if (mesures.scrollWidth > mesures.innerWidth) fail(c, `défilement horizontal (${mesures.scrollWidth} > ${mesures.innerWidth})`);
    if (!(mesures.vitrine.w > 200 && mesures.vitrine.h > 200)) fail(c, `vitrine trop petite ou invisible (${mesures.vitrine.w}×${mesures.vitrine.h})`);
    if (mesures.vitrine.right > mesures.innerWidth) fail(c, 'vitrine hors de l\'écran');
    if (!(mesures.pos.h > 200)) fail(c, 'section POS invisible');
    if (width < 768 && mesures.video.w < mesures.innerWidth - 48) fail(c, `vidéo POS trop étroite sur mobile (${mesures.video.w} px)`);
    if (!mesures.video.muted || !mesures.video.loop || !mesures.video.playsInline || mesures.video.preload !== 'metadata') fail(c, 'attributs vidéo incorrects');
    if (mesures.video.paused) fail(c, 'la vidéo POS ne joue pas alors que la section est visible');
    if (mesures.items.some((o) => o !== '1')) fail(c, `liste POS non affichée (opacités ${mesures.items.join(',')})`);
    if (mesures.imagesCassees.length) fail(c, `images cassées : ${mesures.imagesCassees.join(', ')}`);
    if (SCREENSHOT_DIR && (width === 390 || width === 1440)) {
        mkdirSync(SCREENSHOT_DIR, { recursive: true });
        await pos.screenshot({ path: path.join(SCREENSHOT_DIR, `pos-marchand-${width}.jpg`), type: 'jpeg', quality: 80 });
    }
    await page.waitForTimeout(300);
    for (const e of errors) fail(c, e);
    if (!errors.length) ok(c, `aucune erreur, aucun débordement, vitrine ${Math.round(mesures.vitrine.w)}×${Math.round(mesures.vitrine.h)}`);
    await context.close();
}

// 2. Boucle de 20 s, ordre des scènes, captures des instants clés.
for (const width of [390, 1440]) {
    const { context, page, errors } = await nouvellePage({ width, height: 900 });
    await chargerAvecHorloge(page);
    const c = `boucle ${width}px`;
    const duree = Number(await attr(page, 'data-duree-boucle'));
    if (duree !== 20000) fail(c, `durée de boucle ${duree} ms au lieu de 20000`);

    // Recaler sur le début d'une boucle.
    await page.clock.runFor((20000 - (await temps(page))) % 20000 + 50);
    const changements = await releverScenes(page, 20100);
    const ordre = changements.map((x) => x.scene);
    const attendu = [...ORDRE, 'ouverture'];
    if (JSON.stringify(ordre) !== JSON.stringify(attendu)) fail(c, `ordre des scènes : ${ordre.join(' → ')}`);
    // Durée exacte entre deux débuts de boucle : temps d'horloge écoulé, corrigé de la position dans la boucle.
    const premier = changements[0];
    const dernier = changements.at(-1);
    const boucle = dernier.t - dernier.temps - (premier.t - premier.temps);
    const debuts = changements.map((x) => `${x.scene}@${(x.t - premier.t + premier.temps) / 1000}s`);
    if (boucle !== 20000) fail(c, `boucle mesurée ${boucle} ms`);
    else ok(c, `boucle de ${boucle} ms sur l'horloge simulée ; scènes dans l'ordre (détection à 100 ms près) : ${debuts.join(', ')}`);

    if (SCREENSHOT_DIR) {
        for (const s of [0, 4, 9, 13, 15, 19]) {
            const cible = s * 1000 + 300;
            await page.clock.runFor((cible - (await temps(page)) + 20000) % 20000);
            await page.waitForTimeout(900); // fin des transitions CSS
            await vitrine(page).screenshot({ path: path.join(SCREENSHOT_DIR, `vitrine-${width}-${String(s).padStart(2, '0')}s.jpg`), type: 'jpeg', quality: 85 });
        }
    }
    for (const e of errors) fail(c, e);
    await context.close();
}

// 3. Pause hors écran et reprise au retour ; pause quand l'onglet est masqué.
{
    const { context, page, errors } = await nouvellePage({ width: 390, height: 844 });
    await chargerAvecHorloge(page);
    const c = 'pause';
    await page.clock.runFor(1000);
    if ((await attr(page, 'data-etat')) !== 'lecture') fail(c, 'la vitrine ne joue pas au chargement');
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.clock.runFor(200);
    await page.waitForTimeout(200);
    await page.clock.runFor(200);
    const etatHors = await attr(page, 'data-etat');
    const t1 = await temps(page);
    await page.clock.runFor(3000);
    const t2 = await temps(page);
    if (etatHors !== 'pause' || t1 !== t2) fail(c, `hors écran : état ${etatHors}, temps ${t1} → ${t2}`);
    else ok(c, `hors écran : en pause (temps figé à ${t1} ms pendant 3 s)`);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.clock.runFor(200);
    await page.waitForTimeout(200);
    await page.clock.runFor(1000);
    const t3 = await temps(page);
    if ((await attr(page, 'data-etat')) !== 'lecture' || t3 === t2) fail(c, 'pas de reprise au retour à l\'écran');
    else ok(c, `reprise au retour (${t2} → ${t3} ms)`);

    await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
        document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.clock.runFor(100);
    const t4 = await temps(page);
    await page.clock.runFor(2000);
    if ((await attr(page, 'data-etat')) !== 'pause' || (await temps(page)) !== t4) fail(c, 'pas de pause quand l\'onglet est masqué');
    else ok(c, 'pause quand l\'onglet est masqué');

    // Bouton de pause.
    await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
        document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.getByRole('button', { name: "Mettre en pause l'animation" }).click();
    await page.clock.runFor(100);
    const t5 = await temps(page);
    await page.clock.runFor(2000);
    if ((await temps(page)) !== t5) fail(c, 'le bouton de pause n\'arrête pas l\'animation');
    else ok(c, 'bouton « Mettre en pause l\'animation » opérationnel');
    for (const e of errors) fail(c, e);
    await context.close();
}

// 4. prefers-reduced-motion : récapitulation fixe, pas de lecture vidéo.
{
    const { context, page, errors } = await nouvellePage({ width: 1440, height: 900, reducedMotion: 'reduce' });
    await chargerAvecHorloge(page);
    const c = 'mouvement réduit';
    await page.clock.runFor(5000);
    const etat = await attr(page, 'data-etat');
    const scene = await attr(page, 'data-scene');
    const t = await temps(page);
    await page.locator('#pos-marchand').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const video = await page.evaluate(() => {
        const v = document.querySelector('#pos-marchand video');
        return { paused: v.paused, currentTime: v.currentTime, poster: v.getAttribute('poster') };
    });
    const listeVisible = await page.evaluate(() => [...document.querySelectorAll('#pos-marchand li')].every((li) => getComputedStyle(li).opacity === '1'));
    if (etat !== 'fixe' || scene !== 'recapitulation' || t !== 0) fail(c, `vitrine : état ${etat}, scène ${scene}, temps ${t}`);
    else ok(c, 'vitrine figée sur la récapitulation');
    if (!video.paused || video.currentTime !== 0 || !video.poster) fail(c, `vidéo : en pause ${video.paused}, position ${video.currentTime}`);
    else ok(c, `vidéo non lue, image d'affiche ${video.poster}`);
    if (!listeVisible) fail(c, 'liste POS masquée');
    for (const e of errors) fail(c, e);
    await context.close();
}

// 5. Drapeaux « enabled » : scène « banques » et service « PayPal » désactivés.
{
    const { context, page, errors } = await nouvellePage({ width: 1440, height: 900 });
    await page.route('**/build/assets/*.js', async (route) => {
        const response = await route.fetch();
        let body = await response.text();
        body = body.replace(/(id:[`"']banques[`"'],enabled:)!0/, '$1!1').replace(/(id:[`"']paypal[`"'],enabled:)!0/, '$1!1');
        await route.fulfill({ response, body });
    });
    await chargerAvecHorloge(page);
    const c = 'drapeaux';
    const duree = Number(await attr(page, 'data-duree-boucle'));
    await page.clock.runFor((duree - (await temps(page))) % duree + 50);
    const scenes = (await releverScenes(page, duree + 100)).map((x) => x.scene);
    const paypal = await page.locator('[data-carte="paypal"]').count();
    const description = await page.locator('figure figcaption').textContent();
    if (duree !== 18000 || scenes.includes('banques')) fail(c, `scène désactivée encore jouée (durée ${duree}, ${scenes.join(' → ')})`);
    else ok(c, `scène « banques » retirée : boucle de ${duree} ms`);
    if (paypal !== 0 || description.includes('PayPal')) fail(c, 'service PayPal désactivé encore affiché');
    else ok(c, 'service PayPal retiré des cartes et de la description');
    for (const e of errors) fail(c, e);
    await context.close();
}

// 6. Logos absents : carte neutre avec le nom, sans image cassée ni erreur.
{
    const { context, page, errors } = await nouvellePage({ width: 390, height: 844 });
    await page.route(BASE_URL, async (route) => {
        const response = await route.fetch();
        const body = (await response.text()).replace(/("logosPartenaires":)\[[^\]]*\]/, '$1[]');
        await route.fulfill({ response, body });
    });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const c = 'logo absent';
    const cartes = await page.evaluate(() =>
        [...document.querySelectorAll('[data-carte]')].map((el) => ({
            id: el.getAttribute('data-carte'),
            repli: el.getAttribute('data-repli'),
            texte: el.textContent.trim(),
            images: el.querySelectorAll('img').length,
        })),
    );
    const ria = cartes.filter((x) => x.id === 'ria');
    if (!ria.length || ria.some((x) => x.repli !== 'nom' || x.texte !== 'Ria' || x.images !== 0)) fail(c, `carte Ria : ${JSON.stringify(ria)}`);
    else if (cartes.some((x) => x.images !== 0)) fail(c, 'image affichée alors qu\'aucun logo n\'est disponible');
    else ok(c, `${cartes.length} cartes neutres avec le nom du service, aucune image`);
    const avecLogo = await (async () => {
        const p2 = await nouvellePage({ width: 390, height: 844 });
        await p2.page.goto(BASE_URL, { waitUntil: 'networkidle' });
        const r = await p2.page.evaluate(() => {
            const el = document.querySelector('[data-carte="ria"] img');
            return el ? { alt: el.alt, ok: el.complete && el.naturalWidth > 0 } : null;
        });
        await p2.context.close();
        return r;
    })();
    if (!avecLogo || avecLogo.alt !== 'Ria' || !avecLogo.ok) fail(c, `logo Ria présent : ${JSON.stringify(avecLogo)}`);
    else ok(c, 'logo présent affiché, texte alternatif = nom du service');
    for (const e of errors) fail(c, e);
    await context.close();
}

// 7. Accessibilité de la vitrine et vidéo sans son.
{
    const { context, page, errors } = await nouvellePage({ width: 1440, height: 900 });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    const c = 'accessibilité et son';
    const a11y = await page.evaluate(() => {
        const fig = document.querySelector('figure');
        return {
            description: fig.querySelector('figcaption').textContent,
            decoratif: document.querySelector('[data-vitrine-animee]').getAttribute('aria-hidden'),
            alts: [...document.querySelectorAll('[data-carte] img')].every((i) => i.alt === i.closest('[data-carte]').textContent.trim() || i.alt.length > 0),
        };
    });
    for (const mot of ['Mobile money', 'M-Pesa', 'Banques et paiements en ligne', 'Transferts internationaux', 'MoneyGram', 'Crypto-monnaies', 'Solana']) {
        if (!a11y.description.includes(mot)) fail(c, `description textuelle sans « ${mot} »`);
    }
    if (a11y.decoratif !== 'true') fail(c, 'zone animée non marquée aria-hidden');
    if (!a11y.alts) fail(c, 'logo sans texte alternatif');

    await page.locator('#pos-marchand').scrollIntoViewIfNeeded();
    await page.waitForTimeout(2500);
    const son = await page.evaluate(() => {
        const v = document.querySelector('#pos-marchand video');
        return { muted: v.muted, joue: !v.paused && v.currentTime > 0.5, audio: v.webkitAudioDecodedByteCount, video: v.webkitVideoDecodedByteCount };
    });
    if (!son.muted || !son.joue || son.audio !== 0 || !(son.video > 0)) fail(c, `vidéo : ${JSON.stringify(son)}`);
    else ok(c, `vidéo POS lue, muette, 0 octet audio décodé (${son.video} octets vidéo)`);

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(800);
    if (!(await page.evaluate(() => document.querySelector('#pos-marchand video').paused))) fail(c, 'la vidéo continue hors écran');
    else ok(c, 'vidéo en pause hors écran');
    for (const e of errors) fail(c, e);
    await context.close();
}

await browser.close();

if (failures.length) {
    console.error(`\nÉCHEC (${failures.length}) :\n- ${failures.join('\n- ')}`);
    process.exit(1);
}
console.log('\nOK : animations conformes.');
