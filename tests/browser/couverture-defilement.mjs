/**
 * Slides des pays de la section Couverture (#pays-couverts), qui défilent d'elles-mêmes.
 *
 * Réglages lus dans resources/js/config/motion.ts (MOTION.couverture) :
 * intervalle entre deux slides, durée du glissement, délai de reprise, arrêt
 * après une action de la personne.
 *
 *   1. Cycle complet à 1280 px : la slide change d'elle-même au bout de
 *      l'intervalle, de la 1 à la dernière, puis revient à la 1 ; la RD Congo
 *      ouvre la slide 1 ; glissement horizontal vers la gauche, de la durée
 *      configurée ; boucle sans saut, image par image (piste toujours dans ses
 *      bornes, seul retour en arrière depuis la copie de la slide 1, identique
 *      à elle, fenêtre jamais transparente) ; annonce muette (aria-live="off")
 *      pendant le défilement automatique ; CLS nul ; aucune erreur de console.
 *   2. Aucune avance : section hors de l'écran, onglet masqué, survol de la
 *      section, focus clavier dans la section, toucher prolongé (390 px tactile).
 *      Après le survol, le focus et le toucher, le défilement reprend.
 *   3. Sans bouton Pause / Lecture : bouton absent ; chaque slide est un groupe
 *      libellé « Slide n sur N » ; les slides hors de la vue et la copie sont
 *      masquées aux lecteurs d'écran et inertes ; au clavier (Tab), le focus ne
 *      tombe jamais dans une slide masquée ; numéros de 44 px, accessibles.
 *   4. Clic sur la pagination : la slide demandée s'affiche et est annoncée
 *      (aria-live="polite") ; le défilement s'arrête le temps configuré, puis
 *      reprend de lui-même, et l'annonce redevient muette.
 *   5. Glissement du doigt (390 px, toucher émulé) : vers la gauche, slide
 *      suivante ; vers la droite, slide précédente ; annonce polie.
 *   6. Mouvement réduit : aucun défilement automatique ; la pagination
 *      manuelle fonctionne, sans glissement animé.
 *   7. Fluidité à 360 px, processeur ralenti ×4, pendant un cycle complet.
 *   8. Départ de la page (navigation vers Services) : aucune minuterie du
 *      défilement en attente, aucun observateur toujours branché sur la section.
 *
 *   node tests/browser/couverture-defilement.mjs
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR, CHROMIUM_PATH.
 */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = dirname(fileURLToPath(import.meta.url));
const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');
const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:8190').replace(/\/$/, '');
const SECTION = '#pays-couverts';

// Réglages du défilement, lus dans la configuration du site.
const config = readFileSync(join(ici, '..', '..', 'resources', 'js', 'config', 'motion.ts'), 'utf8');
const bloc = config.slice(config.indexOf('couverture: {'));
const INTERVALLE = Number(/intervalle:\s*(\d+)/.exec(bloc)[1]);
const REPRISE = Number(/reprise:\s*(\d+)/.exec(bloc)[1]);
const GLISSEMENT = Number(/glissement:\s*(\d+)/.exec(bloc)[1]);
const APRES_ACTION = Number(/pauseApresAction:\s*([\d_]+)/.exec(bloc)[1].replaceAll('_', ''));
const SANS_AVANCE = INTERVALLE + 1500;

let echecs = 0;
const verifier = (condition, message, detail = '') => {
    console.log(`${condition ? 'ok   ' : 'ÉCHEC'} ${message}${detail ? ` : ${detail}` : ''}`);
    if (!condition) echecs++;
};
const attendre = (page, ms) => page.waitForTimeout(ms);

const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function ouvrir(largeur, options = {}) {
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 }, ...options });
    await contexte.addInitScript(() => {
        window.__clsSection = 0;
        window.__cls = 0;
        try {
            new PerformanceObserver((liste) => {
                for (const e of liste.getEntries()) {
                    if (e.hadRecentInput) continue;
                    window.__cls += e.value;
                    if (e.sources?.some((s) => s.node?.closest?.('#pays-couverts'))) window.__clsSection += e.value;
                }
            }).observe({ type: 'layout-shift', buffered: true });
        } catch {}
    });
    const page = await contexte.newPage();
    const erreurs = [];
    page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
    page.on('pageerror', (e) => erreurs.push(e.message));
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    return { contexte, page, erreurs };
}

/** Défile toute la page (apparitions déclenchées), puis remonte tout en haut, loin de la section. */
async function preparer(page) {
    const hauteur = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < hauteur; y += 400) {
        await page.evaluate((t) => window.scrollTo({ top: t, behavior: 'instant' }), y);
        await attendre(page, 30);
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.mouse.move(1, 1);
    await attendre(page, 300);
}

/** Amène la section à l'écran (pointeur hors de la section). */
async function montrer(page) {
    await page.$eval(SECTION, (s) => window.scrollTo({ top: s.getBoundingClientRect().top + scrollY - 70, behavior: 'instant' }));
}

const pageActive = (page) => page.$eval(`${SECTION} [data-page-pays][aria-hidden="false"]`, (u) => Number(u.dataset.pagePays));
const premierPays = (page) => page.$eval(`${SECTION} [data-page-pays][aria-hidden="false"] h3`, (h) => h.textContent.trim());
const annonce = (page) => page.$eval(`${SECTION} [aria-live]`, (p) => ({ vivante: p.getAttribute('aria-live'), texte: p.textContent.trim() }));

/** Attend le prochain changement de page ; renvoie la nouvelle page et le délai mesuré. */
async function prochainePage(page, depuis, limite = INTERVALLE + 2500) {
    const debut = Date.now();
    while (Date.now() - debut < limite) {
        const p = await pageActive(page);
        if (p !== depuis) return { page: p, delai: Date.now() - debut };
        await attendre(page, 50);
    }
    return { page: depuis, delai: null };
}

/** Vérifie qu'aucune page ne change pendant `duree`. */
async function immobile(page, duree = SANS_AVANCE) {
    const avant = await pageActive(page);
    await attendre(page, duree);
    return { avant, apres: await pageActive(page) };
}

// 1. Cycle complet.
console.log(`1. Cycle complet (intervalle ${INTERVALLE} ms)`);
{
    const { contexte, page, erreurs } = await ouvrir(1280);
    await preparer(page);
    verifier((await pageActive(page)) === 1 && (await premierPays(page)) === 'RD Congo', 'slide 1 ouverte par la RD Congo');
    await montrer(page);
    const pages = Number(await page.$$eval(`${SECTION} [data-page-pays]`, (u) => u.length));
    const clsAvant = await page.evaluate(() => window.__clsSection);
    // Position de la piste et opacité de la fenêtre, à chaque image, pendant tout le cycle.
    await page.evaluate(() => {
        const piste = document.querySelector('#pays-couverts [data-piste-pays]');
        const fenetre = piste.parentElement;
        window.__images = [];
        window.__mesure = true;
        const pas = (t) => {
            const largeur = fenetre.getBoundingClientRect().width;
            const x = new DOMMatrix(getComputedStyle(piste).transform).m41;
            let o = 1;
            for (let e = fenetre; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
            window.__images.push({ t, x: x / largeur, o });
            if (window.__mesure) requestAnimationFrame(pas);
        };
        requestAnimationFrame(pas);
    });
    let courante = 1;
    const suite = [];
    const delais = [];
    for (let i = 0; i < pages; i++) {
        const r = await prochainePage(page, courante);
        suite.push(r.page);
        delais.push(r.delai);
        courante = r.page;
    }
    const attendue = [...Array.from({ length: pages - 1 }, (_, i) => i + 2), 1];
    verifier(JSON.stringify(suite) === JSON.stringify(attendue), `les slides se suivent puis reviennent à la slide 1`, suite.join(' → '));
    // Le premier délai inclut l'entrée de la section à l'écran ; les suivants valent l'intervalle.
    verifier(
        delais.every((d) => d !== null && d >= INTERVALLE - 400 && d <= INTERVALLE + 900),
        `chaque slide reste affichée environ ${INTERVALLE} ms`,
        delais.map((d) => `${d} ms`).join(', '),
    );
    await attendre(page, GLISSEMENT + 300);
    const images = await page.evaluate(() => {
        window.__mesure = false;
        return window.__images;
    });
    // Glissements : suites d'images où la piste avance vers la gauche.
    const glissements = [];
    let enCours = null;
    for (let i = 1; i < images.length; i++) {
        const d = images[i].x - images[i - 1].x;
        if (d < -0.0005) {
            if (!enCours) enCours = { debut: images[i - 1].t, fin: images[i].t };
            else enCours.fin = images[i].t;
        } else if (enCours && Math.abs(d) < 0.0005) {
            glissements.push(enCours.fin - enCours.debut);
            enCours = null;
        }
    }
    const horsBornes = images.filter((m) => m.x > 0.001 || m.x < -pages - 0.001).length;
    // Seul retour en arrière permis : de la copie (position -pages) au début (0), d'une image à l'autre.
    const reculs = images.slice(1).map((m, i) => ({ de: images[i].x, a: m.x })).filter((r) => r.a - r.de > 0.0005);
    const reculsPropres = reculs.every((r) => Math.abs(r.de + pages) < 0.001 && Math.abs(r.a) < 0.001);
    const transparences = images.filter((m) => m.o < 0.999).length;
    verifier(
        glissements.length === pages && glissements.every((d) => d >= GLISSEMENT - 120 && d <= GLISSEMENT + 120),
        `glissement vers la gauche à chaque étape, en ${GLISSEMENT} ms environ`,
        glissements.map((d) => `${Math.round(d)} ms`).join(', '),
    );
    verifier(
        horsBornes === 0 && reculs.length === 1 && reculsPropres && transparences === 0,
        'boucle sans saut : piste dans ses bornes, un seul retour (copie → slide 1), fenêtre jamais transparente',
        `${images.length} images, ${horsBornes} hors bornes, ${reculs.length} retour(s), ${transparences} transparente(s)`,
    );
    const copie = await page.$$eval(`${SECTION} [data-motion-clone] h3, ${SECTION} [data-page-pays="1"] h3`, (hs) => hs.map((h) => h.textContent.trim()));
    verifier(copie.length === 12 && copie.slice(0, 6).join() === copie.slice(6).join(), 'la copie qui termine la piste est identique à la slide 1', copie.slice(0, 2).join(', '));
    const a = await annonce(page);
    verifier(a.vivante === 'off', 'annonce muette pendant le défilement automatique', `aria-live="${a.vivante}"`);
    const cls = (await page.evaluate(() => window.__clsSection)) - clsAvant;
    verifier(cls < 0.0001, 'CLS nul pendant le cycle complet', cls.toFixed(5));
    verifier(erreurs.length === 0, 'aucune erreur de console', erreurs.join(' | '));
    await contexte.close();
}

// 2. Aucune avance hors de l'écran, onglet masqué, au survol, au focus et pendant un toucher.
console.log('\n2. Suspensions');
{
    const { contexte, page } = await ouvrir(1280);
    await preparer(page);
    const horsEcran = await immobile(page);
    verifier(horsEcran.avant === horsEcran.apres, 'section hors de l’écran : aucune avance', `page ${horsEcran.avant} → ${horsEcran.apres}`);

    await montrer(page);
    await attendre(page, 300);
    await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
        document.dispatchEvent(new Event('visibilitychange'));
    });
    const masque = await immobile(page);
    verifier(masque.avant === masque.apres, 'onglet masqué : aucune avance', `page ${masque.avant} → ${masque.apres}`);
    await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
        document.dispatchEvent(new Event('visibilitychange'));
    });
    const retour = await prochainePage(page, masque.apres);
    verifier(retour.delai !== null, 'onglet de nouveau visible : le défilement reprend', `${retour.delai} ms`);

    // Pointeur posé au milieu de la fenêtre des slides (fixe, contrairement aux slides qui glissent et aux cartes qui flottent).
    const centre = await page.$eval(`${SECTION} [data-piste-pays]`, (piste) => {
        const u = piste.parentElement;
        const r = u.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, 200) };
    });
    await page.mouse.move(centre.x, centre.y, { steps: 4 });
    const survol = await immobile(page);
    verifier(survol.avant === survol.apres, 'survol de la section : aucune avance', `page ${survol.avant} → ${survol.apres}`);
    await page.mouse.move(1, 1);
    const apresSurvol = await prochainePage(page, survol.apres, REPRISE + INTERVALLE + 2000);
    verifier(apresSurvol.delai !== null, 'fin du survol : le défilement reprend après le délai', `${apresSurvol.delai} ms`);

    // Focus clavier (tabulation) sur un bouton de la pagination ; un focus de souris ne suspend pas le défilement.
    await page.$eval(`${SECTION} nav button[aria-label="Page 4"]`, (b) => b.focus());
    await page.keyboard.press('Tab');
    const focus = await immobile(page);
    verifier(focus.avant === focus.apres, 'focus clavier dans la section : aucune avance', `page ${focus.avant} → ${focus.apres}`);
    await page.evaluate(() => document.activeElement.blur());
    const apresFocus = await prochainePage(page, focus.apres, REPRISE + INTERVALLE + 2000);
    verifier(apresFocus.delai !== null, 'fin du focus : le défilement reprend', `${apresFocus.delai} ms`);
    await contexte.close();
}
{
    const { contexte, page } = await ouvrir(390, { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    await preparer(page);
    await montrer(page);
    await attendre(page, 300);
    const cible = await page.$eval(`${SECTION} [data-page-pays][aria-hidden="false"] .carte-section`, (c) => {
        const r = c.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    const cdp = await contexte.newCDPSession(page);
    const point = [{ x: cible.x, y: cible.y }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point });
    const toucher = await immobile(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    verifier(toucher.avant === toucher.apres, '390 px : toucher prolongé, aucune avance', `page ${toucher.avant} → ${toucher.apres}`);
    const apresToucher = await prochainePage(page, toucher.apres, REPRISE + INTERVALLE + 2000);
    verifier(apresToucher.delai !== null, '390 px : fin du toucher, le défilement reprend', `${apresToucher.delai} ms`);
    await contexte.close();
}

// 3. Sans bouton : slides libellées, masquées hors de la vue, clavier.
console.log('\n3. Slides et accessibilité, sans bouton Pause / Lecture');
{
    const { contexte, page, erreurs } = await ouvrir(1280);
    await preparer(page);
    await montrer(page);
    await attendre(page, 300);
    const e = await page.$eval(SECTION, (s) => {
        const slides = [...s.querySelectorAll('[data-page-pays]')];
        const copie = s.querySelector('[data-motion-clone]');
        const masquees = [...slides.filter((d) => d.getAttribute('aria-hidden') === 'true'), copie];
        const numeros = [...s.querySelectorAll('nav button')].filter((b) => /^Page \d+$/.test(b.getAttribute('aria-label') ?? ''));
        return {
            bouton: !!s.querySelector('[data-lecture-couverture]') || [...s.querySelectorAll('button')].some((b) => /pause|lecture|relancer/i.test(b.getAttribute('aria-label') ?? '')),
            libelles: slides.map((d) => `${d.getAttribute('role')}|${d.getAttribute('aria-roledescription')}|${d.getAttribute('aria-label')}`),
            visibles: slides.filter((d) => d.getAttribute('aria-hidden') === 'false').map((d) => d.dataset.pagePays),
            masqueesInertes: masquees.every((d) => d.getAttribute('aria-hidden') === 'true' && d.inert === true),
            copieSansLibelle: copie && !copie.hasAttribute('data-page-pays') && !copie.hasAttribute('aria-label'),
            numeros: numeros.map((b) => {
                const r = b.getBoundingClientRect();
                return { l: r.width, h: r.height, tab: b.tabIndex };
            }),
        };
    });
    const n = e.libelles.length;
    verifier(!e.bouton, 'aucun bouton Pause / Lecture');
    verifier(
        e.libelles.every((l, i) => l === `group|slide|Slide ${i + 1} sur ${n}`),
        `chaque slide est un groupe libellé « Slide n sur ${n} »`,
        e.libelles.join(' ; '),
    );
    verifier(e.visibles.join() === '1' && e.masqueesInertes && e.copieSansLibelle, 'seule la slide affichée est exposée ; les autres et la copie sont masquées et inertes', `exposée(s) : ${e.visibles.join(', ')}`);
    verifier(e.numeros.length === n && e.numeros.every((b) => b.l >= 44 && b.h >= 44 && b.tab === 0), 'numéros de la pagination : 44 px, accessibles au clavier', e.numeros.map((b) => `${b.l}×${b.h}`).join(' '));
    // Parcours au clavier de toute la page : le focus ne tombe jamais dans une slide masquée.
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.click('body', { position: { x: 1, y: 1 } });
    const tombes = [];
    for (let i = 0; i < 120; i++) {
        await page.keyboard.press('Tab');
        const f = await page.evaluate(() => {
            const a = document.activeElement;
            return a?.closest('#pays-couverts [aria-hidden="true"]') ? a.outerHTML.slice(0, 60) : null;
        });
        if (f) tombes.push(f);
    }
    verifier(tombes.length === 0, 'au clavier, le focus ne tombe jamais dans une slide masquée (120 tabulations)', tombes.slice(0, 2).join(' | '));
    verifier(erreurs.length === 0, 'aucune erreur de console', erreurs.join(' | '));
    await contexte.close();
}

// 4. Clic sur la pagination : arrêt le temps configuré, puis reprise.
console.log(`\n4. Clic sur la pagination (arrêt de ${APRES_ACTION} ms)`);
{
    const { contexte, page } = await ouvrir(1280);
    await preparer(page);
    await montrer(page);
    await attendre(page, 300);
    await page.click(`${SECTION} nav button[aria-label="Page 3"]`);
    const clic = Date.now();
    await page.mouse.move(1, 1);
    await page.evaluate(() => document.activeElement.blur());
    const p = await pageActive(page);
    const a = await annonce(page);
    verifier(p === 3, 'la slide demandée s’affiche', `slide ${p}`);
    verifier(a.vivante === 'polite' && a.texte === 'Page 3 sur 4', 'la slide affichée est annoncée', `${a.vivante} « ${a.texte} »`);
    const reste = await immobile(page, APRES_ACTION - 600);
    verifier(reste.avant === 3 && reste.apres === 3, `aucune avance pendant ${APRES_ACTION / 1000} s après le clic`, `slide ${reste.avant} → ${reste.apres}`);
    const reprise = await prochainePage(page, 3, 4000);
    const ecoule = reprise.delai === null ? null : Date.now() - clic;
    verifier(
        reprise.page === 4 && ecoule !== null && ecoule >= APRES_ACTION - 200 && ecoule <= APRES_ACTION + REPRISE + 700,
        'puis le défilement reprend de lui-même',
        ecoule === null ? 'aucune reprise' : `slide 4 au bout de ${ecoule} ms`,
    );
    const a2 = await annonce(page);
    verifier(a2.vivante === 'off', 'avance automatique suivante : annonce de nouveau muette', `aria-live="${a2.vivante}"`);
    await contexte.close();
}

// 5. Glissement du doigt sur mobile.
console.log('\n5. Glissement du doigt (390 px, toucher émulé)');
{
    const { contexte, page, erreurs } = await ouvrir(390, { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    await preparer(page);
    await montrer(page);
    await attendre(page, 300);
    const cdp = await contexte.newCDPSession(page);
    const y = await page.$eval(`${SECTION} [data-page-pays][aria-hidden="false"] .carte-section`, (c) => c.getBoundingClientRect().top + 40);
    const glisser = async (de, a) => {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: de, y }] });
        for (let i = 1; i <= 6; i++) {
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: de + ((a - de) * i) / 6, y: y + i }] });
            await attendre(page, 16);
        }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await attendre(page, GLISSEMENT + 200);
    };
    await glisser(320, 70);
    const gauche = await pageActive(page);
    const a = await annonce(page);
    verifier(gauche === 2, 'vers la gauche : slide suivante', `slide ${gauche}`);
    verifier(a.vivante === 'polite' && a.texte === 'Page 2 sur 4', 'annonce polie après le glissement', `${a.vivante} « ${a.texte} »`);
    await glisser(70, 320);
    verifier((await pageActive(page)) === 1, 'vers la droite : slide précédente');
    const deborde = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    verifier(deborde <= 0, 'aucun débordement horizontal après les glissements', `${deborde} px`);
    verifier(erreurs.length === 0, 'aucune erreur de console', erreurs.join(' | '));
    await contexte.close();
}

// 6. Mouvement réduit.
console.log('\n6. Mouvement réduit');
for (const largeur of [390, 1280]) {
    const { contexte, page } = await ouvrir(largeur, { reducedMotion: 'reduce' });
    await preparer(page);
    await montrer(page);
    const r = await immobile(page);
    verifier(r.avant === 1 && r.apres === 1, `@ ${largeur} : aucun défilement automatique`, `page ${r.avant} → ${r.apres}`);
    await page.click(`${SECTION} nav button[aria-label="Page suivante"]`);
    const transition = await page.$eval(`${SECTION} [data-piste-pays]`, (p) => getComputedStyle(p).transitionDuration);
    verifier((await pageActive(page)) === 2 && transition === '0s', `@ ${largeur} : la pagination manuelle fonctionne, sans glissement animé`, `transition ${transition}`);
    await contexte.close();
}

// 7. Fluidité à 360 px, processeur ralenti ×4, pendant un cycle complet.
console.log('\n7. Fluidité');
{
    const { contexte, page } = await ouvrir(360);
    await preparer(page);
    await montrer(page);
    const cdp = await contexte.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const pages = await page.$$eval(`${SECTION} [data-page-pays]`, (u) => u.length);
    const duree = pages * INTERVALLE + 1000;
    const m = await page.evaluate(
        (duree) =>
            new Promise((fin) => {
                const instants = [];
                const vues = new Set();
                const debut = performance.now();
                const pas = (t) => {
                    instants.push(t);
                    vues.add(document.querySelector('#pays-couverts [data-page-pays][aria-hidden="false"]')?.dataset.pagePays);
                    if (t - debut < duree) requestAnimationFrame(pas);
                    else {
                        const ecarts = instants.slice(1).map((v, i) => v - instants[i]);
                        fin({
                            fps: ecarts.length / ((instants.at(-1) - instants[0]) / 1000),
                            longues: ecarts.filter((e) => e > 34).length,
                            pire: Math.max(...ecarts),
                            vues: [...vues],
                        });
                    }
                };
                requestAnimationFrame(pas);
            }),
        duree,
    );
    verifier(m.vues.length === pages, `cycle complet parcouru (${m.vues.join(', ')})`);
    verifier(m.fps >= 55, `@ 360 (processeur ×4) : ${m.fps.toFixed(1)} images/s pendant le cycle`, `${m.longues} image(s) > 34 ms, pire ${m.pire.toFixed(1)} ms`);
    await contexte.close();
}

// 8. Départ de la page : ni minuterie ni observateur qui resterait actif.
console.log('\n8. Départ de la page');
{
    const contexte = await navigateur.newContext({ viewport: { width: 1280, height: 900 } });
    await contexte.addInitScript((intervalle) => {
        // Minuteries de l'intervalle du défilement, et cibles observées dans la section.
        const enAttente = new Map();
        const poser = window.setTimeout.bind(window);
        const retirer = window.clearTimeout.bind(window);
        window.setTimeout = (fn, delai, ...args) => {
            const id = poser(
                (...a) => {
                    enAttente.delete(id);
                    if (typeof fn === 'function') fn(...a);
                },
                delai,
                ...args,
            );
            if (delai === intervalle) enAttente.set(id, true);
            return id;
        };
        window.clearTimeout = (id) => {
            enAttente.delete(id);
            retirer(id);
        };
        const observees = new Set();
        const Origine = window.IntersectionObserver;
        window.IntersectionObserver = class extends Origine {
            constructor(...a) {
                super(...a);
                this.__cibles = new Set();
            }
            observe(cible) {
                if (cible.closest?.('#pays-couverts')) {
                    this.__cibles.add(cible);
                    observees.add(this);
                }
                return super.observe(cible);
            }
            unobserve(cible) {
                this.__cibles.delete(cible);
                return super.unobserve(cible);
            }
            disconnect() {
                this.__cibles.clear();
                observees.delete(this);
                return super.disconnect();
            }
        };
        window.__fuites = () => ({
            minuteries: enAttente.size,
            observateurs: [...observees].reduce((n, o) => n + o.__cibles.size, 0),
        });
    }, INTERVALLE);
    const page = await contexte.newPage();
    const erreurs = [];
    page.on('pageerror', (e) => erreurs.push(e.message));
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await montrer(page);
    await attendre(page, 1500);
    const avant = await page.evaluate(() => window.__fuites());
    verifier(avant.minuteries >= 1 && avant.observateurs >= 1, 'section affichée : défilement et observateurs actifs', JSON.stringify(avant));
    await page.click('header a[href$="/services"]');
    await page.waitForURL('**/services');
    await attendre(page, 800);
    const apres = await page.evaluate(() => window.__fuites());
    verifier(apres.minuteries === 0 && apres.observateurs === 0, 'après la navigation vers Services : aucune minuterie ni observateur restant', JSON.stringify(apres));
    verifier(erreurs.length === 0, 'aucune erreur de script', erreurs.join(' | '));
    await contexte.close();
}

await navigateur.close();
console.log(echecs ? `\n${echecs} échec(s).` : '\nTous les contrôles du défilement automatique sont réussis.');
process.exit(echecs ? 1 : 0);
