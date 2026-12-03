/**
 * Test navigateur de la page d'accueil (responsive).
 *
 * Vérifie, pour chaque largeur : toutes les sections sont visibles
 * (pas de display:none, visibility:hidden, hauteur nulle ni opacité 0),
 * aucun défilement horizontal, aucune erreur console ni ressource en échec,
 * boutons et liens d'application d'au moins 44 px de haut sur mobile.
 * Échoue si une section ou un texte visible sur ordinateur (1440 px)
 * devient invisible à 390 px, ou si le menu mobile ne donne pas accès
 * aux liens « Se connecter » / « Créer un compte ».
 *
 * Utilisation (site servi localement, voir README) :
 *   BASE_URL=http://127.0.0.1:8190/ node tests/browser/accueil-responsive.mjs
 * Variables facultatives :
 *   PLAYWRIGHT_DIR   dossier contenant node_modules/playwright (sinon celui du projet)
 *   CHROMIUM_PATH    exécutable Chromium à utiliser
 *   SCREENSHOT_DIR   dossier où ranger les captures pleine page (JPEG)
 *   HTTP_USER / HTTP_PASSWORD  identifiants HTTP basiques (jamais écrits dans le dépôt)
 */
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const require = createRequire(
    process.env.PLAYWRIGHT_DIR ? path.join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url,
);
const { chromium } = require('playwright');

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:8190/';
const WIDTHS = [360, 390, 414, 768, 1024, 1280, 1440];
const MOBILE_WIDTHS = [360, 390, 414];
const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR;

const failures = [];
const fail = (width, message) => failures.push(`[${width}px] ${message}`);

const browser = await chromium.launch(
    process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
);

async function inspect(width) {
    const context = await browser.newContext({
        viewport: { width, height: width < 768 ? 844 : 900 },
        deviceScaleFactor: 1,
        ...(process.env.HTTP_USER
            ? { httpCredentials: { username: process.env.HTTP_USER, password: process.env.HTTP_PASSWORD || '' } }
            : {}),
    });
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(`console : ${m.text()}`));
    page.on('pageerror', (e) => errors.push(`exception : ${e.message}`));
    page.on('requestfailed', (r) => {
        // Chrome interrompt volontairement le téléchargement d'une vidéo en preload="metadata".
        if (r.resourceType() === 'media' && r.failure()?.errorText === 'net::ERR_ABORTED') return;
        errors.push(`requête en échec : ${r.url()}`);
    });
    page.on('response', (r) => r.status() >= 400 && errors.push(`HTTP ${r.status()} : ${r.url()}`));

    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    // Défile jusqu'en bas pour déclencher tout contenu affiché au défilement.
    await page.evaluate(async () => {
        for (let y = 0; y < document.documentElement.scrollHeight; y += 300) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 80));
        }
        window.scrollTo(0, 0);
    });
    await page.waitForTimeout(300);

    const data = await page.evaluate(() => {
        const visible = (el) => {
            const r = el.getBoundingClientRect();
            return (
                r.width > 0 &&
                r.height > 0 &&
                el.checkVisibility({ opacityProperty: true, visibilityProperty: true })
            );
        };
        const name = (el) => {
            const h = el.querySelector('h1, h2, h3, h4');
            return `${el.tagName.toLowerCase()} « ${(h?.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)} »`;
        };
        const sections = [...document.querySelectorAll('header, main > *, main section, footer')].map((el) => ({
            name: name(el),
            visible: visible(el),
        }));
        // Textes visibles dans le contenu (hors en-tête, où le menu est replié sur mobile).
        const texts = new Set();
        for (const el of document.querySelectorAll('main *, footer *')) {
            // Les zones animées décoratives changent d'une seconde à l'autre : leur équivalent
            // textuel (lecteurs d'écran) est comparé à la place.
            if (el.closest('[aria-hidden="true"]')) continue;
            const own = [...el.childNodes]
                .filter((n) => n.nodeType === Node.TEXT_NODE)
                .map((n) => n.textContent)
                .join(' ')
                .replace(/\s+/g, ' ')
                .trim();
            if (own && visible(el)) texts.add(own);
        }
        const smallTargets = [...document.querySelectorAll('main a[target="_blank"], main button, footer a[target="_blank"], header button')]
            .filter(visible)
            .map((el) => ({ label: (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' '), h: el.getBoundingClientRect().height }))
            .filter((t) => t.h < 44);
        return {
            sections,
            texts: [...texts],
            smallTargets,
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
        };
    });

    if (SCREENSHOT_DIR) {
        mkdirSync(SCREENSHOT_DIR, { recursive: true });
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, `accueil-${width}.jpg`), fullPage: true, type: 'jpeg', quality: 70 });
    }

    // Menu mobile : les liens du menu « Compte » doivent être accessibles.
    if (MOBILE_WIDTHS.includes(width)) {
        await page.getByRole('button', { name: 'Ouvrir le menu' }).click();
        const account = page.locator('header').getByRole('button', { name: 'Compte' }).last();
        if (await account.isVisible()) {
            await account.click();
            for (const label of ['Se connecter', 'Créer un compte']) {
                const link = page.locator('header').getByRole('link', { name: label }).last();
                if (!(await link.isVisible())) fail(width, `menu mobile : lien « ${label} » inaccessible`);
            }
        } else {
            fail(width, 'menu mobile : bouton « Compte » (Se connecter / Créer un compte) absent');
        }
    }

    await context.close();
    return { ...data, errors };
}

const results = {};
for (const width of WIDTHS) {
    const r = await inspect(width);
    results[width] = r;
    for (const s of r.sections) if (!s.visible) fail(width, `section invisible : ${s.name}`);
    if (r.scrollWidth > r.innerWidth) fail(width, `défilement horizontal : scrollWidth ${r.scrollWidth} > ${r.innerWidth}`);
    for (const e of r.errors) fail(width, e);
    if (MOBILE_WIDTHS.includes(width)) {
        for (const t of r.smallTargets) fail(width, `cible tactile < 44 px : « ${t.label} » (${Math.round(t.h)} px)`);
    }
    console.log(`${width}px : ${r.sections.filter((s) => s.visible).length}/${r.sections.length} sections visibles, scrollWidth ${r.scrollWidth}, ${r.errors.length} erreur(s)`);
}

// Tout ce qui est visible sur ordinateur doit l'être à 390 px.
const desktop = results[1440];
const mobile = results[390];
for (const s of desktop.sections.filter((s) => s.visible)) {
    if (!mobile.sections.some((m) => m.name === s.name && m.visible)) fail(390, `section visible sur ordinateur mais pas sur mobile : ${s.name}`);
}
const mobileTexts = new Set(mobile.texts);
for (const t of desktop.texts) if (!mobileTexts.has(t)) fail(390, `texte visible sur ordinateur mais pas sur mobile : « ${t.slice(0, 60)} »`);

await browser.close();

if (failures.length) {
    console.error(`\nÉCHEC (${failures.length}) :\n- ${failures.join('\n- ')}`);
    process.exit(1);
}
console.log('\nOK : page d\'accueil complète et sans débordement à toutes les largeurs.');
