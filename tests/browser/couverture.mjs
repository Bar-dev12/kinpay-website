/**
 * Section « Couverture » de l'accueil (#pays-couverts).
 *
 *   1. À 360, 390, 768 et 1280 px, après avoir défilé jusqu'à elle : présente,
 *      visible (titre, six cartes de la slide affichée, pagination, note),
 *      sans bouton Pause / Lecture (retiré : branche couverture-slides),
 *      Afrimoney parmi les moyens de la RD Congo, sans débordement
 *      horizontal, sans erreur de console, sans image cassée (drapeaux) ;
 *      CLS nul dans la section ; la pagination change les pays affichés, et
 *      la nouvelle page est visible.
 *   2. Lisibilité : chaque texte de la section atteint le contraste AA
 *      (4,5:1, ou 3:1 pour un grand texte) sur son fond réel. Le bouton
 *      désactivé (« Page précédente » sur la première page) en est exempté.
 *   3. Fluidité à 360 px, processeur ralenti ×4, section à l'écran : au repos
 *      (cartes qui flottent) et en défilant à travers la section.
 *   4. Mouvement réduit : aucune animation de mouvement dans la section
 *      (les fondus de couleur des boutons sont permis), cartes immobiles,
 *      changement de page sans animation, survol sans élévation.
 *
 *   node tests/browser/couverture.mjs
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR, CHROMIUM_PATH.
 */
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');
const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:8190').replace(/\/$/, '');
const SECTION = '#pays-couverts';

let echecs = 0;
const verifier = (condition, message, detail = '') => {
    console.log(`${condition ? 'ok   ' : 'ÉCHEC'} ${message}${detail ? ` : ${detail}` : ''}`);
    if (!condition) echecs++;
};
const attendre = (page, ms) => page.waitForTimeout(ms);

const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

/** Ouvre l'accueil en relevant les erreurs de console et les décalages de mise en page dans la section. */
async function ouvrir(largeur, options = {}) {
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 }, ...options });
    await contexte.addInitScript(() => {
        window.__clsSection = 0;
        try {
            new PerformanceObserver((liste) => {
                for (const e of liste.getEntries()) {
                    if (e.hadRecentInput) continue;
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

/** Défile toute la page par pas (les apparitions se déclenchent), puis amène la section à l'écran. */
async function allerALaSection(page) {
    const hauteur = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < hauteur; y += 300) {
        await page.evaluate((t) => window.scrollTo({ top: t, behavior: 'instant' }), y);
        await attendre(page, 40);
    }
    await page.$eval(SECTION, (s) => window.scrollTo({ top: s.getBoundingClientRect().top + scrollY - 80, behavior: 'instant' }));
    await attendre(page, 1500);
}

/** État de la section : éléments visibles, opacité cumulée, images, débordement. */
const etat = (page) =>
    page.evaluate((sel) => {
        const s = document.querySelector(sel);
        if (!s) return null;
        const opacite = (el) => {
            let o = 1;
            for (let e = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
            return o;
        };
        const visible = (el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' && opacite(el) > 0.99;
        };
        // Les slides sont côte à côte sur une piste coupée par sa fenêtre : seule la slide affichée compte.
        const active = s.querySelector('[data-page-pays][aria-hidden="false"]');
        const piste = s.querySelector('[data-piste-pays]');
        const rdc = [...active.querySelectorAll('li')].find((li) => li.querySelector('h3')?.textContent.trim() === 'RD Congo');
        const cartes = [...active.querySelectorAll('h3')];
        const boutons = [...s.querySelectorAll('nav button:not(:disabled)')];
        return {
            titre: visible(s.querySelector('h2')),
            cartes: cartes.length,
            cartesVisibles: cartes.filter(visible).length,
            noms: cartes.map((h) => h.textContent.trim()),
            boutons: boutons.length,
            boutonLecture: !!s.querySelector('[data-lecture-couverture]') || [...s.querySelectorAll('button')].some((b) => /pause|lecture|relancer/i.test(b.getAttribute('aria-label') ?? '')),
            afrimoney: rdc ? [...rdc.querySelectorAll('ul li')].some((li) => li.textContent.trim() === 'Afrimoney' && visible(li)) : null,
            drapeauRdc: rdc ? [...rdc.querySelectorAll('img')].every((i) => i.complete && i.naturalWidth > 0) : null,
            boutonsVisibles: boutons.filter(visible).length,
            note: visible(s.querySelector(':scope > div > p:last-child')),
            imagesCassees: [...active.querySelectorAll('img')].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src')),
            deborde: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            // La piste et les slides masquées sont coupées par la fenêtre (overflow-x: clip) : seul ce qui s'affiche compte.
            sortDeLaSection: [...s.querySelectorAll('*')]
                .filter((el) => el !== piste && !el.closest('[aria-hidden="true"]'))
                .filter((el) => el.getBoundingClientRect().right > document.documentElement.clientWidth + 0.5).length,
            cls: window.__clsSection,
        };
    }, SECTION);

// 1. Présence, visibilité, débordement, console, images, CLS, pagination.
console.log('1. Présence et visibilité');
for (const largeur of [360, 390, 768, 1280]) {
    const { contexte, page, erreurs } = await ouvrir(largeur);
    await allerALaSection(page);
    const e = await etat(page);
    const cle = `@ ${largeur}`;
    verifier(!!e, `${cle} : section présente`);
    if (e) {
        verifier(e.titre, `${cle} : titre visible`);
        verifier(e.cartes === 6 && e.cartesVisibles === 6, `${cle} : six cartes visibles`, `${e.cartesVisibles}/${e.cartes}`);
        // Page suivante et quatre numéros (Page précédente est désactivée sur la slide 1) ; plus de bouton Pause / Lecture.
        verifier(e.boutons === 5 && e.boutonsVisibles === e.boutons, `${cle} : pagination visible`, `${e.boutonsVisibles}/${e.boutons}`);
        verifier(!e.boutonLecture, `${cle} : aucun bouton Pause / Lecture`);
        verifier(e.afrimoney === true && e.drapeauRdc === true, `${cle} : Afrimoney visible dans la carte de la RD Congo, drapeau chargé`);
        verifier(e.note, `${cle} : note des frais visible`);
        verifier(e.imagesCassees.length === 0, `${cle} : aucun drapeau cassé`, e.imagesCassees.join(', '));
        verifier(e.deborde <= 0 && e.sortDeLaSection === 0, `${cle} : aucun débordement horizontal`, `${e.deborde} px, ${e.sortDeLaSection} élément(s)`);

        await page.click(`${SECTION} nav button[aria-label="Page 2"]`);
        await attendre(page, 800);
        const p2 = await etat(page);
        verifier(
            p2.cartesVisibles === 6 && p2.noms.join() !== e.noms.join() && p2.imagesCassees.length === 0,
            `${cle} : page 2 affichée et visible`,
            p2.noms.slice(0, 2).join(', '),
        );
        verifier(p2.cls < 0.0001, `${cle} : CLS nul dans la section`, p2.cls.toFixed(5));
    }
    verifier(erreurs.length === 0, `${cle} : aucune erreur de console`, erreurs.join(' | '));
    await contexte.close();
}

// 2. Contraste AA de chaque texte de la section, sur son fond réel.
console.log('\n2. Contraste');
for (const largeur of [390, 1280]) {
    const { contexte, page } = await ouvrir(largeur);
    await allerALaSection(page);
    const faibles = await page.evaluate((sel) => {
        const toile = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
        // Toute couleur CSS (rgb, oklab, color-mix…) ramenée en RGBA par le navigateur.
        const rgba = (couleur) => {
            toile.clearRect(0, 0, 1, 1);
            toile.fillStyle = couleur;
            toile.fillRect(0, 0, 1, 1);
            const [r, g, b, a] = toile.getImageData(0, 0, 1, 1).data;
            return [r, g, b, a / 255];
        };
        const melanger = (dessus, dessous) => dessus.slice(0, 3).map((c, i) => c * dessus[3] + dessous[i] * (1 - dessus[3])).concat(1);
        const fond = (el) => {
            const couches = [];
            for (let e = el; e; e = e.parentElement) {
                const c = rgba(getComputedStyle(e).backgroundColor);
                if (c[3] > 0) couches.push(c);
                if (c[3] === 1) break;
            }
            return couches.reverse().reduce((dessous, c) => melanger(c, dessous), [255, 255, 255, 1]);
        };
        const lum = ([r, g, b]) => {
            const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
            return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
        };
        const s = document.querySelector(sel);
        const textes = [...s.querySelectorAll('*')].filter(
            (el) =>
                [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) &&
                !el.closest('button:disabled, [aria-hidden="true"], .sr-only'),
        );
        return textes
            .map((el) => {
                const st = getComputedStyle(el);
                const arriere = fond(el);
                const texte = melanger(rgba(st.color), arriere);
                const [a, b] = [lum(texte), lum(arriere)].sort((x, y) => y - x);
                const ratio = (a + 0.05) / (b + 0.05);
                const taille = parseFloat(st.fontSize);
                const grand = taille >= 24 || (taille >= 18.66 && Number(st.fontWeight) >= 700);
                return { texte: el.textContent.trim().slice(0, 24), ratio, seuil: grand ? 3 : 4.5, taille };
            })
            .filter((t) => t.ratio < t.seuil || t.taille < 13)
            .map((t) => `${t.texte} (${t.ratio.toFixed(2)}:1, ${t.taille} px)`);
    }, SECTION);
    verifier(faibles.length === 0, `@ ${largeur} : textes en contraste AA et de 13 px au moins`, faibles.join(' | '));
    await contexte.close();
}

// 3. Fluidité à 360 px, processeur ralenti ×4.
console.log('\n3. Fluidité');
{
    const { contexte, page } = await ouvrir(360);
    await allerALaSection(page);
    const cdp = await contexte.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await attendre(page, 500);
    const mesurer = (duree, depuis, jusqua) =>
        page.evaluate(
            ({ duree, depuis, jusqua }) =>
                new Promise((fin) => {
                    const instants = [];
                    const debut = performance.now();
                    const pas = (t) => {
                        instants.push(t);
                        if (jusqua !== null) window.scrollTo({ top: depuis + ((t - debut) / duree) * (jusqua - depuis), behavior: 'instant' });
                        if (t - debut < duree) requestAnimationFrame(pas);
                        else {
                            const ecarts = instants.slice(1).map((v, i) => v - instants[i]);
                            fin({
                                fps: ecarts.length / ((instants.at(-1) - instants[0]) / 1000),
                                longues: ecarts.filter((e) => e > 34).length,
                                pire: Math.max(...ecarts),
                            });
                        }
                    };
                    requestAnimationFrame(pas);
                }),
            { duree, depuis, jusqua },
        );
    const bornes = await page.$eval(SECTION, (s) => {
        const haut = s.getBoundingClientRect().top + scrollY;
        return [Math.max(0, haut - innerHeight), haut + s.offsetHeight];
    });
    const repos = await mesurer(5000, 0, null);
    const defile = await mesurer(5000, bornes[0], bornes[1]);
    verifier(repos.fps >= 55, `@ 360 (processeur ×4) : section au repos ${repos.fps.toFixed(1)} images/s`, `${repos.longues} image(s) > 34 ms, pire ${repos.pire.toFixed(1)} ms`);
    verifier(defile.fps >= 55, `@ 360 (processeur ×4) : défilement de la section ${defile.fps.toFixed(1)} images/s`, `${defile.longues} image(s) > 34 ms, pire ${defile.pire.toFixed(1)} ms`);
    await contexte.close();
}

// 4. Mouvement réduit.
console.log('\n4. Mouvement réduit');
for (const largeur of [390, 1280]) {
    const { contexte, page } = await ouvrir(largeur, { reducedMotion: 'reduce' });
    await allerALaSection(page);
    // Animations et transitions de mouvement (les fondus de couleur des boutons restent permis).
    const animations = () =>
        page.$eval(SECTION, (s) =>
            s
                .getAnimations({ subtree: true })
                .filter((a) => a.playState === 'running')
                .filter((a) => !a.transitionProperty || /transform|translate|scale|rotate/.test(a.transitionProperty))
                .map((a) => a.animationName ?? a.transitionProperty),
        );
    const enCours = await animations();
    const flottent = await page.$$eval(`${SECTION} [data-page-pays][aria-hidden="false"] .couverture-flotte`, (els) => els.filter((el) => getComputedStyle(el).animationName !== 'none').length);
    verifier(enCours.length === 0 && flottent === 0, `@ ${largeur} : aucune animation, cartes immobiles`, enCours.join(', '));
    await page.click(`${SECTION} nav button[aria-label="Page 2"]`);
    await attendre(page, 50);
    const apresClic = await animations();
    const e = await etat(page);
    verifier(apresClic.length === 0 && e.cartesVisibles === 6, `@ ${largeur} : changement de page sans animation, cartes visibles aussitôt`, `${e.cartesVisibles}/6 ${apresClic.join(', ')}`);
    // Survol d'une carte : ni élévation, ni drapeau agrandi.
    await page.hover(`${SECTION} [data-page-pays][aria-hidden="false"] .group`);
    await attendre(page, 400);
    const survol = await page.$eval(`${SECTION} [data-page-pays][aria-hidden="false"] .group`, (c) => {
        const img = c.querySelector('img');
        const bouge = (el) => {
            const st = getComputedStyle(el);
            return [st.translate, st.scale, st.transform].filter((v) => v && v !== 'none').join(' ');
        };
        return bouge(c) + bouge(img);
    });
    verifier(survol === '', `@ ${largeur} : survol d'une carte sans élévation ni agrandissement`, survol);
    await contexte.close();
}

await navigateur.close();
console.log(echecs ? `\n${echecs} échec(s).` : '\nTous les contrôles de la section Couverture sont réussis.');
process.exit(echecs ? 1 : 0);
