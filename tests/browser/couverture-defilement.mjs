/**
 * Défilement automatique des pays de la section Couverture (#pays-couverts).
 *
 * Réglages lus dans resources/js/config/motion.ts (MOTION.couverture) :
 * intervalle entre deux pages et délai de reprise.
 *
 *   1. Cycle complet à 1280 px : la page change d'elle-même au bout de
 *      l'intervalle, de la page 1 à la dernière, puis revient à la page 1 ;
 *      la RD Congo ouvre la page 1 ; annonce muette (aria-live="off") pendant
 *      le défilement automatique ; CLS nul ; aucune erreur de console.
 *   2. Aucune avance : section hors de l'écran, onglet masqué, survol de la
 *      section, focus clavier dans la section, toucher prolongé (390 px tactile).
 *      Après le survol, le focus et le toucher, le défilement reprend.
 *   3. Bouton Pause / Lecture : arrête et relance, libellé et annonce corrects,
 *      cible de 44 px, contraste AA.
 *   4. Clic sur la pagination : la page demandée s'affiche, le défilement
 *      s'arrête jusqu'à ce que la personne le relance (bouton en « Lecture »),
 *      et l'annonce devient polie (aria-live="polite").
 *   5. Mouvement réduit : ni défilement automatique ni bouton Pause ; la
 *      pagination manuelle fonctionne.
 *   6. Fluidité à 360 px, processeur ralenti ×4, pendant un cycle complet.
 *   7. Départ de la page (navigation vers Services) : aucune minuterie du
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
const bouton = (page) => page.$(`${SECTION} [data-lecture-couverture]`);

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
    verifier((await pageActive(page)) === 1 && (await premierPays(page)) === 'RD Congo', 'page 1 ouverte par la RD Congo');
    await montrer(page);
    const pages = Number(await page.$$eval(`${SECTION} [data-page-pays]`, (u) => u.length));
    const clsAvant = await page.evaluate(() => window.__clsSection);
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
    verifier(JSON.stringify(suite) === JSON.stringify(attendue), `les pages se suivent puis reviennent à la page 1`, suite.join(' → '));
    // Le premier délai inclut l'entrée de la section à l'écran ; les suivants valent l'intervalle.
    verifier(
        delais.every((d) => d !== null && d >= INTERVALLE - 400 && d <= INTERVALLE + 900),
        `chaque page reste affichée environ ${INTERVALLE} ms`,
        delais.map((d) => `${d} ms`).join(', '),
    );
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

    // Pointeur posé au milieu des cartes (elles flottent : on vise par coordonnées).
    const centre = await page.$eval(`${SECTION} [data-page-pays][aria-hidden="false"]`, (u) => {
        const r = u.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, 200) };
    });
    await page.mouse.move(centre.x, centre.y, { steps: 4 });
    const survol = await immobile(page);
    verifier(survol.avant === survol.apres, 'survol de la section : aucune avance', `page ${survol.avant} → ${survol.apres}`);
    await page.mouse.move(1, 1);
    const apresSurvol = await prochainePage(page, survol.apres, REPRISE + INTERVALLE + 2000);
    verifier(apresSurvol.delai !== null, 'fin du survol : le défilement reprend après le délai', `${apresSurvol.delai} ms`);

    // Focus clavier sur un bouton de la pagination.
    await page.$eval(`${SECTION} nav button[aria-label="Page suivante"]`, (b) => b.focus({ focusVisible: true }));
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

// 3. Bouton Pause / Lecture.
console.log('\n3. Bouton Pause / Lecture');
{
    const { contexte, page, erreurs } = await ouvrir(1280);
    await preparer(page);
    await montrer(page);
    await attendre(page, 300);
    const lireBouton = async () =>
        (await bouton(page)).evaluate((b) => {
            const r = b.getBoundingClientRect();
            return { etat: b.dataset.lectureCouverture, libelle: b.getAttribute('aria-label'), l: r.width, h: r.height };
        });
    const debut = await lireBouton();
    verifier(debut.etat === 'lecture' && debut.libelle === 'Mettre en pause le défilement des pays', 'au départ : défilement en cours, bouton « Mettre en pause »', debut.libelle);
    verifier(debut.l >= 44 && debut.h >= 44, 'bouton de 44 px au moins', `${debut.l} × ${debut.h}`);
    // Contraste de l'icône (composant graphique : 3:1) et de la bordure du bouton sur son fond.
    const contraste = await page.$eval(`${SECTION} [data-lecture-couverture]`, (b) => {
        const lum = (c) => {
            const [r, g, v] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
            const f = (x) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
            return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(v);
        };
        const a = lum(getComputedStyle(b).color);
        const f = lum(getComputedStyle(b).backgroundColor);
        return (Math.max(a, f) + 0.05) / (Math.min(a, f) + 0.05);
    });
    verifier(contraste >= 4.5, 'icône du bouton en contraste AA sur son fond', `${contraste.toFixed(2)}:1`);

    await page.click(`${SECTION} [data-lecture-couverture]`);
    await page.mouse.move(1, 1);
    await page.evaluate(() => document.activeElement.blur());
    const pause = await lireBouton();
    const a1 = await annonce(page);
    verifier(pause.etat === 'pause' && pause.libelle === 'Relancer le défilement des pays', 'après Pause : bouton « Relancer »', pause.libelle);
    verifier(a1.vivante === 'polite' && a1.texte === 'Défilement des pays en pause', 'après Pause : état annoncé', `${a1.vivante} « ${a1.texte} »`);
    const arret = await immobile(page, REPRISE + INTERVALLE + 1500);
    verifier(arret.avant === arret.apres, 'en pause : aucune avance', `page ${arret.avant} → ${arret.apres}`);

    await page.click(`${SECTION} [data-lecture-couverture]`);
    await page.mouse.move(1, 1);
    await page.evaluate(() => document.activeElement.blur());
    const relance = await lireBouton();
    const a2 = await annonce(page);
    verifier(relance.etat === 'lecture' && relance.libelle === 'Mettre en pause le défilement des pays', 'après Lecture : bouton « Mettre en pause »', relance.libelle);
    verifier(a2.vivante === 'polite' && a2.texte === 'Défilement des pays relancé', 'après Lecture : état annoncé', `${a2.vivante} « ${a2.texte} »`);
    const repart = await prochainePage(page, arret.apres, REPRISE + INTERVALLE + 2000);
    verifier(repart.delai !== null, 'après Lecture : le défilement repart', `${repart.delai} ms`);
    const a3 = await annonce(page);
    verifier(a3.vivante === 'off', 'avance automatique suivante : annonce de nouveau muette', `aria-live="${a3.vivante}"`);
    verifier(erreurs.length === 0, 'aucune erreur de console', erreurs.join(' | '));
    await contexte.close();
}

// 4. Clic sur la pagination.
console.log('\n4. Clic sur la pagination');
{
    const { contexte, page } = await ouvrir(1280);
    await preparer(page);
    await montrer(page);
    await attendre(page, 300);
    await page.click(`${SECTION} nav button[aria-label="Page 3"]`);
    await page.mouse.move(1, 1);
    await page.evaluate(() => document.activeElement.blur());
    const p = await pageActive(page);
    const etat = await (await bouton(page)).evaluate((b) => b.dataset.lectureCouverture);
    const a = await annonce(page);
    verifier(p === 3, 'la page demandée s’affiche', `page ${p}`);
    verifier(etat === 'pause', 'le défilement s’arrête (bouton en « Relancer »)', etat);
    verifier(a.vivante === 'polite' && a.texte === 'Page 3 sur 4', 'la page affichée est annoncée', `${a.vivante} « ${a.texte} »`);
    const reste = await immobile(page, REPRISE + INTERVALLE + 3000);
    verifier(reste.avant === reste.apres, 'aucune reprise automatique après le clic', `page ${reste.avant} → ${reste.apres}`);
    await contexte.close();
}

// 5. Mouvement réduit.
console.log('\n5. Mouvement réduit');
for (const largeur of [390, 1280]) {
    const { contexte, page } = await ouvrir(largeur, { reducedMotion: 'reduce' });
    await preparer(page);
    await montrer(page);
    const r = await immobile(page);
    verifier(r.avant === 1 && r.apres === 1, `@ ${largeur} : aucun défilement automatique`, `page ${r.avant} → ${r.apres}`);
    verifier(!(await bouton(page)), `@ ${largeur} : pas de bouton Pause`);
    await page.click(`${SECTION} nav button[aria-label="Page suivante"]`);
    verifier((await pageActive(page)) === 2, `@ ${largeur} : la pagination manuelle fonctionne`);
    await contexte.close();
}

// 6. Fluidité à 360 px, processeur ralenti ×4, pendant un cycle complet.
console.log('\n6. Fluidité');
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

// 7. Départ de la page : ni minuterie ni observateur qui resterait actif.
console.log('\n7. Départ de la page');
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
