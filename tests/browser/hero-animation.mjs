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
 *
 * Les instants précis de la boucle sont atteints avec l'horloge simulée de
 * Playwright (page.clock) : l'animation suit requestAnimationFrame, que cette
 * horloge pilote. La fluidité est mesurée à part, en temps réel.
 *
 * Branche scene-pos : la boucle passe de 16 à 29 s (téléphone 0 à 16 s, puis
 * transition, scène POS et retour ; voir tests/browser/scene-pos.mjs). Les
 * instants du téléphone sont inchangés. Exceptions consignées :
 *   - DUREE vaut 29 000 ms ; le relevé de la boucle (partie 2) dure 32 s au lieu
 *     de 18 s, pour voir la boucle recommencer ;
 *   - la fluidité (partie 4) est mesurée sur une boucle complète (29,5 s) et non
 *     plus sur 5 s, après contrôle de la fréquence de base du navigateur ;
 *   - la légende (partie 3) décrit désormais les deux scènes.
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
const DUREE = 29000;
const SOLDE_INITIAL = 1250000;
const SOLDE_FINAL = 1430000;
const SEL = '[data-hero-animation]';

const echecs = [];
const echec = (ctx, message) => echecs.push(`[${ctx}] ${message}`);
const ok = (ctx, message) => console.log(`✓ [${ctx}] ${message}`);
const info = (ctx, message) => console.log(`• [${ctx}] ${message}`);

if (SCREENSHOT_DIR) mkdirSync(SCREENSHOT_DIR, { recursive: true });

const browser = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
);

async function nouvellePage({ width = 1440, height = 900, reducedMotion = 'no-preference', horloge = false, echelle = 1 } = {}) {
    const context = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: echelle,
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
    if (horloge) await page.clock.install();
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    if (horloge) {
        await page.clock.runFor(2500);
        await page.waitForLoadState('networkidle');
        const maintenant = await page.evaluate(() => Date.now());
        await page.clock.pauseAt(maintenant + 50);
        await page.clock.runFor(100);
    } else {
        await page.waitForLoadState('networkidle');
    }
    return { context, page, erreurs };
}

const attribut = (page, nom) => page.locator(SEL).getAttribute(nom);

/** Avance l'horloge simulée jusqu'à l'instant t de la boucle. */
async function allerA(page, t) {
    const courant = Number(await attribut(page, 'data-temps'));
    await page.clock.runFor((t - courant + DUREE) % DUREE || DUREE);
    await page.waitForTimeout(80);
}

async function capture(page, nom) {
    if (!SCREENSHOT_DIR) return;
    const b = await page.locator(SEL).boundingBox();
    await page.screenshot({
        path: path.join(SCREENSHOT_DIR, nom),
        clip: { x: Math.max(b.x - 16, 0), y: Math.max(b.y - 16, 0), width: b.width + 32, height: b.height + 32 },
    });
}

/** Nombre de pixels magenta (couleur témoin) dans une capture PNG. */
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

/** Recouvre d'une couleur témoin les éléments visés, mesure, puis retire le témoin. */
async function mesurerTemoins(page, selecteur, zone) {
    await page.evaluate((s) => {
        document.querySelectorAll(s).forEach((el) => {
            const t = document.createElement('div');
            t.dataset.temoin = '';
            t.style.cssText = 'position:absolute;inset:0;background:#ff00ff;border-radius:50%';
            el.appendChild(t);
        });
    }, selecteur);
    const n = await pixelsTemoins(page, await page.screenshot({ clip: zone }));
    await page.evaluate(() => document.querySelectorAll('[data-temoin]').forEach((el) => el.remove()));
    return n;
}

/** Zone nettement à l'intérieur de l'écran du téléphone (coordonnées de la page). */
async function zoneEcran(page) {
    const r = await page.locator('[data-ecran]').boundingBox();
    return { x: r.x + r.width * 0.2, y: r.y + r.height * 0.15, width: r.width * 0.5, height: r.height * 0.7 };
}

/**
 * Un élément visible (opacité au-dessus du seuil) recouvre-t-il la zone ? Avec `rond`,
 * l'élément est traité comme le disque qu'il dessine (pastilles des logos) : seul le
 * coin de son cadre peut sinon toucher la zone, sans un pixel du disque, ce qui
 * arrive sur le petit cadre de 240 px quand un logo frôle le bord de l'écran.
 */
const chevauche = (page, selecteur, zone, seuil, rond = false) =>
    page.evaluate(
        ({ s, z, seuil, rond }) =>
            [...document.querySelectorAll(s)].some((el) => {
                const r = el.getBoundingClientRect();
                if (Number(getComputedStyle(el).opacity) <= seuil) return false;
                if (!rond) return r.right > z.x && r.left < z.x + z.width && r.bottom > z.y && r.top < z.y + z.height;
                const cx = r.left + r.width / 2;
                const cy = r.top + r.height / 2;
                const px = Math.min(Math.max(cx, z.x), z.x + z.width);
                const py = Math.min(Math.max(cy, z.y), z.y + z.height);
                return Math.hypot(cx - px, cy - py) < r.width / 2 - 1;
            }),
        { s: selecteur, z: zone, seuil, rond },
    );

// 1. Débordement horizontal, cadre réservé, décalages de mise en page.
for (const width of LARGEURS) {
    const ctx = `${width}px`;
    const { context, page, erreurs } = await nouvellePage({ width, height: 900 });
    await page.waitForTimeout(600);
    const mesure = await page.evaluate(() => ({
        defilement: document.documentElement.scrollWidth,
        fenetre: document.documentElement.clientWidth,
    }));
    if (mesure.defilement > mesure.fenetre) echec(ctx, `débordement horizontal (${mesure.defilement} > ${mesure.fenetre})`);
    else ok(ctx, 'aucun débordement horizontal');
    if (!(await page.locator(SEL).isVisible())) echec(ctx, "l'animation n'est pas affichée");
    else {
        // Le cadre est carré sur ordinateur ; de 768 à 1279 px, plus haut que large,
        // pour couvrir l'espace sous le téléphone où s'alignent les logos. Sous 768 px
        // (branche mobile-retour), il redevient le carré de 240 px de v0.7 : les logos
        // restent sur l'orbite, sans espace sous le téléphone.
        const b = await page.locator(SEL).boundingBox();
        const section = await page.locator('main section').first().boundingBox();
        const forme =
            width >= 1280
                ? Math.abs(b.width - b.height) <= 1
                : width < 768
                  ? Math.abs(b.width - 240) <= 1 && Math.abs(b.height - 240) <= 1
                  : b.height > b.width;
        if (!forme) echec(ctx, `proportions du cadre inattendues (${b.width} × ${b.height})`);
        else if (b.y + b.height > section.y + section.height + 1) echec(ctx, 'le cadre dépasse du hero');
        else ok(ctx, `animation affichée, cadre ${Math.round(b.width)} × ${Math.round(b.height)} px, dans le hero`);
    }
    const decalages = await page.evaluate(() => window.__decalages);
    const hero = decalages.filter((d) => d.touche).reduce((t, d) => t + d.valeur, 0);
    const total = decalages.reduce((t, d) => t + d.valeur, 0);
    if (hero > 0) echec(ctx, `décalage de mise en page dû au hero : ${hero.toFixed(4)}`);
    else ok(ctx, `aucun décalage de mise en page dû au hero (CLS total de la page : ${total.toFixed(4)})`);
    if (erreurs.length) echec(ctx, erreurs.join(' | '));
    await context.close();
}

// 2. Boucle complète, compteur, libellés, FCFA, profondeur (horloge simulée).
for (const width of [1440, 360]) {
    const ctx = `boucle ${width}px`;
    const { context, page, erreurs } = await nouvellePage({ width, horloge: true, echelle: 2 });
    if ((await attribut(page, 'data-etat')) !== 'lecture') echec(ctx, "l'animation n'a pas démarré");
    else ok(ctx, "l'animation démarre");

    const releves = [];
    for (let i = 0; i < 160; i++) {
        await page.clock.runFor(200);
        releves.push({ temps: Number(await attribut(page, 'data-temps')), solde: Number(await attribut(page, 'data-solde')) });
    }
    const tours = releves.filter((r, i) => i > 0 && r.temps < releves[i - 1].temps - DUREE / 2).length;
    const soldes = releves.map((r) => r.solde);
    if (tours < 1) echec(ctx, "la boucle n'a pas recommencé");
    else ok(ctx, `la boucle recommence (${tours} tour(s) en ${(160 * 200) / 1000} s)`);
    if (!soldes.includes(SOLDE_FINAL) || !soldes.includes(SOLDE_INITIAL)) echec(ctx, 'le solde ne passe pas du montant initial au montant final');
    else if (!soldes.some((s) => s > SOLDE_INITIAL && s < SOLDE_FINAL)) echec(ctx, 'aucune valeur intermédiaire du compteur');
    else ok(ctx, 'le compteur monte de 1 250 000 à 1 430 000 CDF puis revient au départ');

    const texte = await page.locator('[data-montant]').textContent();
    if (!/^\d{1,3}( \d{3})* CDF$/.test(texte)) echec(ctx, `format du montant inattendu : ${JSON.stringify(texte)}`);
    else ok(ctx, `format français du montant (${texte})`);
    const contenu = await page.locator(`figure:has(${SEL})`).textContent();
    if (/FCFA/i.test(contenu)) echec(ctx, 'mention FCFA dans le hero');
    else ok(ctx, 'aucune mention FCFA dans le hero');

    const libelles = async () =>
        page.evaluate(() => ({
            mobile: Number(getComputedStyle(document.querySelector('[data-libelle="mobile-money"]')).opacity),
            crypto: Number(getComputedStyle(document.querySelector('[data-libelle="crypto"]')).opacity),
        }));
    await allerA(page, 2500);
    const t1 = await libelles();
    await allerA(page, 7500);
    const t2 = await libelles();
    await allerA(page, 13500);
    const t3 = await libelles();
    if (t1.mobile > 0.05 || t1.crypto > 0.05) echec(ctx, 'un libellé est visible pendant le temps 1');
    else if (t2.mobile < 0.95 || t2.crypto > 0.05) echec(ctx, '« Mobile Money » absent pendant le temps 2');
    else if (t3.crypto < 0.95 || t3.mobile > 0.05) echec(ctx, '« Crypto » absent pendant le temps 3');
    else ok(ctx, 'libellés au bon moment : aucun (temps 1), « Mobile Money » (temps 2), « Crypto · Bientôt » (temps 3)');

    // Profondeur : billets puis logos derrière le téléphone, logos devant visibles.
    let derriere = 0;
    let devant = 0;
    for (const t of [2350, 2700, 3150, 3600, 5800, 6200, 6600, 7000, 7400, 7800, 8200, 8600, 9000, 11600, 12000, 12400, 12800, 13200, 13600, 14000]) {
        await allerA(page, t);
        const zone = await zoneEcran(page);
        const arriere = t < 5000 ? '[data-billet]' : '[data-plan="arriere"]';
        const passeDerriere = await chevauche(page, arriere, zone, 0.3);
        const nDerriere = await mesurerTemoins(page, arriere, zone);
        if (nDerriere > 0) echec(ctx, `t=${t} : ${nDerriere} pixel(s) d'un élément arrière visibles sur l'écran`);
        else if (passeDerriere) derriere++;
        if (t >= 5000) {
            const passeDevant = await chevauche(page, '[data-plan="avant"]', zone, 0.6, true);
            if (passeDevant) {
                const nDevant = await mesurerTemoins(page, '[data-plan="avant"]', zone);
                if (nDevant === 0) echec(ctx, `t=${t} : un logo de premier plan est masqué par le téléphone`);
                else devant++;
            }
        }
    }
    if (derriere === 0) echec(ctx, "aucun instant mesuré où un élément passe derrière l'écran");
    else ok(ctx, `${derriere} instant(s) où un élément passe derrière le téléphone : entièrement masqué`);
    if (devant === 0) echec(ctx, "aucun instant mesuré où un logo passe devant l'écran");
    else ok(ctx, `${devant} instant(s) où un logo passe devant le téléphone : visible`);

    if (width === 1440) {
        for (const [t, nom] of [
            [600, 'temps1-depart'],
            [2600, 'temps1-billets'],
            [3500, 'temps1-entree-ecran'],
            [4800, 'temps1-recu'],
            [6400, 'temps2-mobile-money'],
            [9000, 'temps2-orbite'],
            [10900, 'temps3-transition'],
            [12800, 'temps3-crypto'],
        ]) {
            await allerA(page, t);
            await capture(page, `${nom}.png`);
        }
    } else {
        for (const [t, nom] of [
            [3500, 'mobile-temps1'],
            [7000, 'mobile-temps2'],
            [12800, 'mobile-temps3'],
        ]) {
            await allerA(page, t);
            await capture(page, `${nom}.png`);
        }
    }
    if (erreurs.length) echec(ctx, erreurs.join(' | '));
    else ok(ctx, 'aucune erreur dans la console sur une boucle complète');
    await context.close();
}

// 3. Pause et reprise (temps réel).
{
    const ctx = 'pause';
    const { context, page, erreurs } = await nouvellePage();
    await page.waitForFunction((s) => document.querySelector(s)?.dataset.etat === 'lecture', SEL, { timeout: 5000 });
    const etat = () => attribut(page, 'data-etat');
    const temps = () => attribut(page, 'data-temps');

    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await page.waitForTimeout(400);
    const avant = await temps();
    await page.waitForTimeout(600);
    if ((await etat()) !== 'pause' || (await temps()) !== avant) echec(ctx, "pas de pause quand le hero sort de l'écran");
    else ok(ctx, "pause quand le hero sort de l'écran (horloge arrêtée)");
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(400);
    const repris = Number(await temps());
    if ((await etat()) !== 'lecture' || (repris - Number(avant) + DUREE) % DUREE > 700) echec(ctx, 'reprise incorrecte au retour à l’écran');
    else ok(ctx, `reprise au retour à l'écran, à l'instant où l'animation s'était arrêtée (${avant} → ${repris} ms)`);

    await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
        document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(200);
    if ((await etat()) !== 'pause') echec(ctx, 'pas de pause quand l’onglet est masqué');
    else ok(ctx, 'pause quand l’onglet est masqué');
    await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
        document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(200);
    if ((await etat()) !== 'lecture') echec(ctx, 'pas de reprise quand l’onglet redevient visible');
    else ok(ctx, 'reprise quand l’onglet redevient visible');

    // Commande de pause : invisible à la souris, visible seulement au focus clavier.
    const bouton = page.locator('figure button');
    const repos = await bouton.evaluate((b) => {
        const r = b.getBoundingClientRect();
        const s = getComputedStyle(b);
        return { opacite: s.opacity, touche: document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === b };
    });
    if (repos.opacite !== '0' || repos.touche) echec(ctx, `commande de pause visible ou cliquable au repos (${JSON.stringify(repos)})`);
    else ok(ctx, 'commande de pause invisible au repos : aucun bouton ni icône à l’écran');
    let atteint = false;
    for (let i = 0; i < 40 && !atteint; i++) {
        await page.keyboard.press('Tab');
        atteint = await bouton.evaluate((b) => document.activeElement === b);
    }
    await page.waitForTimeout(250);
    const focus = await bouton.evaluate((b) => {
        const r = b.getBoundingClientRect();
        const s = getComputedStyle(b);
        return { opacite: s.opacity, l: r.width, h: r.height, contour: s.outlineStyle, epaisseur: parseFloat(s.outlineWidth) };
    });
    if (!atteint || focus.opacite !== '1' || focus.l < 44 || focus.h < 44 || focus.contour !== 'solid' || focus.epaisseur < 2) {
        echec(ctx, `commande de pause mal affichée au focus clavier (${JSON.stringify(focus)})`);
    } else ok(ctx, `commande de pause atteinte au clavier : visible, ${focus.l} × ${focus.h} px, contour de focus`);
    await page.keyboard.press('Enter');
    if ((await etat()) !== 'pause') echec(ctx, 'la commande ne met pas en pause');
    const libelle = await bouton.getAttribute('aria-label');
    await page.keyboard.press('Enter');
    if ((await etat()) !== 'lecture' || libelle !== "Reprendre l'animation") echec(ctx, 'la commande ne relance pas');
    else ok(ctx, 'commande pause / lecture fonctionnelle au clavier (Entrée)');

    const legende = await page.locator(`figure:has(${SEL}) figcaption`).textContent();
    const masque = await page.locator(`${SEL} > div`).first().getAttribute('aria-hidden');
    if (!legende.includes('1 430 000 CDF') || !legende.includes('Application Marchand') || masque !== 'true') {
        echec(ctx, 'accessibilité : légende ou masquage des éléments décoratifs incorrect');
    } else ok(ctx, 'légende fixe lue une seule fois (téléphone et application marchande), scène décorative en aria-hidden');
    if (erreurs.length) echec(ctx, erreurs.join(' | '));
    await context.close();
}

// 4. Fluidité sur une boucle complète : images par seconde mesurées avec requestAnimationFrame
// (temps réel), après contrôle de la fréquence de base du navigateur sur une page vide.
let base = 0;
{
    const context = await browser.newContext();
    const page = await context.newPage();
    base = await page.evaluate(
        () =>
            new Promise((fin) => {
                const instants = [];
                const image = (t) => {
                    instants.push(t);
                    if (t - instants[0] < 2000) requestAnimationFrame(image);
                    else fin((instants.length - 1) / ((instants.at(-1) - instants[0]) / 1000));
                };
                requestAnimationFrame(image);
            }),
    );
    info('fluidité', `fréquence de base du navigateur, page vide : ${base.toFixed(1)} images/s`);
    await context.close();
}
for (const [width, ralenti, nom] of [
    [1440, 1, 'ordinateur'],
    [360, 4, 'mobile, processeur ralenti ×4'],
]) {
    const ctx = `fluidité ${nom}`;
    const { context, page } = await nouvellePage({ width, echelle: width < 768 ? 3 : 1 });
    if (ralenti > 1) {
        const cdp = await context.newCDPSession(page);
        await cdp.send('Emulation.setCPUThrottlingRate', { rate: ralenti });
    }
    await page.waitForTimeout(1000);
    const r = await page.evaluate(
        ({ sel, duree }) =>
            new Promise((fin) => {
                const cadre = document.querySelector(sel);
                const instants = [];
                const scenes = [];
                const debut = performance.now();
                const image = (t) => {
                    instants.push(t);
                    scenes.push(cadre.dataset.scene);
                    if (t - debut < duree) requestAnimationFrame(image);
                    else {
                        // par partie de la boucle : téléphone, transitions, scène POS, puis l'ensemble
                        const mesure = (garder) => {
                            const ecarts = instants.slice(1).map((v, i) => v - instants[i]).filter((_, i) => garder(scenes[i + 1]));
                            const total = ecarts.reduce((a, b) => a + b, 0);
                            const tries = [...ecarts].sort((a, b) => a - b);
                            return {
                                ips: ecarts.length / (total / 1000),
                                p95: tries[Math.floor(tries.length * 0.95)],
                                pire: tries.at(-1),
                                longues: ecarts.filter((e) => e > 34).length,
                            };
                        };
                        fin({
                            boucle: mesure(() => true),
                            telephone: mesure((s) => s === 'telephone'),
                            transitions: mesure((s) => s === 'transition'),
                            pos: mesure((s) => s === 'pos'),
                        });
                    }
                };
                requestAnimationFrame(image);
            }),
        { sel: SEL, duree: DUREE + 500 },
    );
    for (const [partie, m] of Object.entries(r)) {
        info(ctx, `${partie} : ${m.ips.toFixed(1)} images/s, 95e centile ${m.p95.toFixed(1)} ms, pire ${m.pire.toFixed(1)} ms, ${m.longues} image(s) au-delà de 34 ms`);
    }
    if (base < 55) info(ctx, `fréquence de base ${base.toFixed(1)} images/s : mesure non concluante, aucun échec prononcé`);
    else if (ralenti === 1 && r.boucle.ips < 50) echec(ctx, `fluidité insuffisante (${r.boucle.ips.toFixed(1)} images/s)`);
    else ok(ctx, `boucle complète de ${(DUREE + 500) / 1000} s : ${r.boucle.ips.toFixed(1)} images/s`);
    await context.close();
}

// 5. Mouvement réduit : image fixe, solde final, logos Mobile Money alignés.
{
    const ctx = 'mouvement réduit';
    const { context, page, erreurs } = await nouvellePage({ reducedMotion: 'reduce' });
    await page.waitForTimeout(600);
    const lire = () =>
        page.evaluate((sel) => {
            const el = document.querySelector(sel);
            const op = (s) => [...el.querySelectorAll(s)].map((x) => Number(getComputedStyle(x).opacity));
            const avant = [...el.querySelectorAll('[data-plan="avant"]')].map((x) => Number(getComputedStyle(x).opacity));
            return {
                etat: el.dataset.etat,
                transform: getComputedStyle(el.querySelector('[data-calque="telephone"]').parentElement).transform,
                montant: el.querySelector('[data-montant]').textContent,
                confirmation: Number(getComputedStyle(el.querySelector('[data-confirmation]')).opacity),
                billets: op('[data-billet]'),
                mobile: avant.slice(0, 4),
                crypto: avant.slice(4),
                libelle: Number(getComputedStyle(el.querySelector('[data-libelle="mobile-money"]')).opacity),
                bouton: !!el.closest('figure').querySelector('button'),
            };
        }, SEL);
    const a = await lire();
    await page.waitForTimeout(800);
    const b = await lire();
    if (a.etat !== 'fixe') echec(ctx, `état ${a.etat} au lieu de fixe`);
    else if (a.transform !== b.transform) echec(ctx, 'le téléphone bouge encore');
    else if (a.montant !== '1 430 000 CDF') echec(ctx, `montant affiché : ${a.montant}`);
    else if (a.confirmation !== 1) echec(ctx, 'la coche « Reçu » doit être visible');
    else if (a.billets.some((o) => o !== 0)) echec(ctx, 'des billets restent visibles');
    else if (a.mobile.some((o) => o !== 1) || a.crypto.some((o) => o !== 0) || a.libelle !== 1) echec(ctx, 'les logos Mobile Money doivent être alignés et visibles');
    else if (a.bouton) echec(ctx, 'le bouton de pause est inutile en mouvement réduit');
    else ok(ctx, 'image fixe : solde final, coche « Reçu », logos Mobile Money alignés, aucun mouvement');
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
