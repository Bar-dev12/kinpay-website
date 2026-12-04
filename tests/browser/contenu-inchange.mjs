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
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR,
 * CHROMIUM_PATH, REFERENCE (fichier de référence).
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
        const obtenu = releve[cle];
        const ecarts = ['lignes', 'liens', 'images', 'fonds'].flatMap((champ) =>
            comparerListes(champ, attendu[champ], obtenu?.[champ] ?? []),
        );
        if (ecarts.length) {
            echecs++;
            console.log(`ÉCHEC ${cle}`);
            for (const e of ecarts) console.log(`  ${e}`);
        } else {
            console.log(`ok    ${cle} : ${attendu.lignes.length} lignes, ${attendu.liens.length} liens, ${attendu.images.length} images`);
        }
    }
    console.log(echecs ? `${echecs} page(s) différente(s).` : 'Contenu identique sur toutes les pages et toutes les largeurs.');
    process.exit(echecs ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await principal();
