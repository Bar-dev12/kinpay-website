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
 *   5. Logos des moyens de paiement (branche couverture-logos), à 360, 390,
 *      412, 768, 1280 et 1440 px, slide par slide : pour chaque pays, les logos
 *      attendus d'après lang/fr/accueil.php (Visa et Mastercard, seuls moyens
 *      des données qui ont un logo) sont présents, dans l'ordre, chargés,
 *      visibles dans leur slide, à leurs proportions, d'une hauteur uniforme
 *      (24 px, 28 px à partir de 1024 px), avec le nom du moyen en texte
 *      alternatif ; les autres moyens restent en étiquettes de texte ; groupes
 *      libellés pour les lecteurs d'écran, un séparateur entre deux groupes ;
 *      chaque carte tient dans sa slide, sans débordement ; aucune image cassée.
 *      Logos de la slide affichée et de la suivante chargés, les autres différés.
 *   6. Hauteur des slides : toutes de la même hauteur, et hauteur de la piste
 *      stable image par image pendant un cycle complet du défilement (360 px,
 *      processeur ×4, avec la fluidité ; 1440 px) ; CLS nul.
 *   7. Note sur les frais : texte exact, en CDF, visible et en 13 px au moins à
 *      chaque largeur ; ni « FCFA » ni « CFA » dans le rendu de la section
 *      (texte, textes alternatifs, libellés) ni dans lang/fr/accueil.php.
 *
 *   node tests/browser/couverture.mjs
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR, CHROMIUM_PATH.
 */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');
const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:8190').replace(/\/$/, '');
const SECTION = '#pays-couverts';

// Données de la section, lues dans lang/fr/accueil.php : une ligne par pays.
const ici = dirname(fileURLToPath(import.meta.url));
const LANGUE = readFileSync(join(ici, '..', '..', 'lang', 'fr', 'accueil.php'), 'utf8');
const PAYS = [...LANGUE.matchAll(/\['code' => '([a-z]+)', 'nom' => (?:'((?:[^'\\]|\\.)*)'|"([^"]*)"), .*'moyens' => \[([^\]]*)\]\]/g)].map((m) => ({
    code: m[1],
    nom: (m[2] ?? m[3]).replace(/\\'/g, "'"),
    moyens: [...m[4].matchAll(/'([^']*)'/g)].map((x) => x[1]),
}));
/** Moyens de paiement montrés en logo (les seuls des données pour lesquels un logo existe). */
const EN_LOGO = { Visa: 'visa', Mastercard: 'mastercard' };
const NOTE = 'Frais appliqués sur chaque transaction comprise entre 200 et 9 999 999 CDF. Les frais indiqués correspondent au moyen de paiement le moins cher disponible dans chaque pays.';
const LARGEURS_LOGOS = [360, 390, 412, 768, 1280, 1440];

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

// 5. Logos des moyens de paiement, slide par slide.
console.log('\n5. Logos des moyens de paiement');
verifier(PAYS.length === 22 && PAYS[0].code === 'cd', `${PAYS.length} pays lus dans lang/fr/accueil.php, la RD Congo en premier`);
for (const largeur of LARGEURS_LOGOS) {
    // Mouvement réduit : la slide demandée s'affiche aussitôt et reste en place pendant le relevé.
    const { contexte, page, erreurs } = await ouvrir(largeur, { reducedMotion: 'reduce' });
    const echecsImages = [];
    page.on('response', (r) => r.status() >= 400 && r.request().resourceType() === 'image' && echecsImages.push(`${r.status()} ${new URL(r.url()).pathname}`));
    await allerALaSection(page);
    const slides = await page.$$eval(`${SECTION} [data-page-pays]`, (els) => els.length);
    const cle = `@ ${largeur}`;
    const vus = [];
    const problemes = [];
    let logosVus = 0;
    let groupesVus = 0;
    for (let n = 1; n <= slides; n++) {
        await page.click(`${SECTION} nav button[aria-label="Page ${n}"]`);
        await page.waitForFunction(
            ([sel, n]) => [...document.querySelectorAll(`${sel} [data-page-pays="${n}"] [data-logo-moyen] img`)].every((i) => i.complete && i.naturalWidth > 0),
            [SECTION, n],
            { timeout: 5000 },
        ).catch(() => {});
        await attendre(page, 150);
        const releve = await page.evaluate(
            ([sel, n]) => {
                const s = document.querySelector(sel);
                const slide = s.querySelector(`[data-page-pays="${n}"]`);
                const fenetre = slide.parentElement.parentElement.getBoundingClientRect();
                const rs = slide.getBoundingClientRect();
                const dedans = (r, b, marge = 0.5) => r.left >= b.left - marge && r.right <= b.right + marge && r.top >= b.top - marge && r.bottom <= b.bottom + marge;
                return {
                    affichee: slide.getAttribute('aria-hidden') === 'false',
                    cartes: [...slide.querySelectorAll(':scope > ul > li')].map((li) => {
                        const carte = li.querySelector('.carte-section');
                        const rc = carte.getBoundingClientRect();
                        const groupes = [...carte.querySelectorAll('[data-groupe]')];
                        const enfants = [...carte.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().width > 0);
                        return {
                            nom: carte.querySelector('h3').textContent.trim(),
                            textes: [...carte.querySelectorAll('ul li')].map((x) => x.textContent.trim()),
                            logos: [...carte.querySelectorAll('[data-logo-moyen]')].map((t) => {
                                const i = t.querySelector('img');
                                const r = i.getBoundingClientRect();
                                const rt = t.getBoundingClientRect();
                                return {
                                    nom: t.getAttribute('data-logo-moyen'),
                                    alt: i.getAttribute('alt'),
                                    charge: i.complete && i.naturalWidth > 0,
                                    hauteur: r.height,
                                    proportion: r.width / r.height,
                                    naturelle: i.naturalWidth / i.naturalHeight,
                                    dimensions: i.hasAttribute('width') && i.hasAttribute('height'),
                                    asynchrone: i.getAttribute('decoding') === 'async',
                                    visible: r.width > 0 && dedans(r, rt) && dedans(rt, rc) && dedans(r, fenetre) && getComputedStyle(i).visibility !== 'hidden',
                                    centre: Math.abs(rt.top + rt.height / 2 - (r.top + r.height / 2)) <= 1,
                                };
                            }),
                            groupes: groupes.map((g) => ({ cle: g.getAttribute('data-groupe'), role: g.getAttribute('role'), libelle: g.getAttribute('aria-label') ?? '', vide: g.children.length === 0, texte: g.textContent.trim() })),
                            separateurs: carte.querySelectorAll('[data-separateur]').length,
                            separateursCaches: [...carte.querySelectorAll('[data-separateur]')].every((x) => x.getAttribute('aria-hidden') === 'true'),
                            deborde: enfants.filter((e) => !dedans(e.getBoundingClientRect(), rc, 1)).length,
                            dansLaSlide: dedans(rc, rs, 1) && dedans(rc, fenetre, 1),
                        };
                    }),
                    // Slides sans rapport avec l'affichée : leurs logos doivent rester différés.
                    differes: [...s.querySelectorAll('[data-page-pays]')]
                        .filter((x) => { const k = Number(x.getAttribute('data-page-pays')); return k !== n && k !== (n % document.querySelectorAll(`${sel} [data-page-pays]`).length) + 1; })
                        .flatMap((x) => [...x.querySelectorAll('[data-logo-moyen] img')])
                        .filter((i) => i.getAttribute('loading') !== 'lazy').length,
                    deborde: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                    cassees: [...slide.querySelectorAll('img')].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src')),
                };
            },
            [SECTION, n],
        );
        if (!releve.affichee) problemes.push(`slide ${n} non affichée`);
        if (releve.deborde > 0) problemes.push(`slide ${n} : débordement de ${releve.deborde} px`);
        if (releve.cassees.length) problemes.push(`slide ${n} : image cassée ${releve.cassees.join(', ')}`);
        if (releve.differes) problemes.push(`slide ${n} : ${releve.differes} logo(s) d'une slide lointaine non différé(s)`);
        const hauteurAttendue = largeur >= 1024 ? 28 : 24;
        for (const c of releve.cartes) {
            const pays = PAYS.find((p) => p.nom === c.nom);
            vus.push(c.nom);
            if (!pays) { problemes.push(`${c.nom} : pays absent des données`); continue; }
            const attendus = pays.moyens.filter((m) => EN_LOGO[m]);
            const textes = pays.moyens.filter((m) => !EN_LOGO[m]);
            if (c.logos.map((l) => l.nom).join() !== attendus.join()) problemes.push(`${c.nom} : logos ${c.logos.map((l) => l.nom).join('/') || 'aucun'} au lieu de ${attendus.join('/') || 'aucun'}`);
            if (c.textes.join() !== textes.join()) problemes.push(`${c.nom} : étiquettes ${c.textes.join('/')} au lieu de ${textes.join('/')}`);
            for (const l of c.logos) {
                logosVus++;
                if (!l.charge) problemes.push(`${c.nom} : logo ${l.nom} non chargé`);
                if (!l.visible) problemes.push(`${c.nom} : logo ${l.nom} hors de sa tuile, de sa carte ou de la slide`);
                if (Math.abs(l.hauteur - hauteurAttendue) > 0.5) problemes.push(`${c.nom} : logo ${l.nom} haut de ${l.hauteur} px au lieu de ${hauteurAttendue}`);
                if (Math.abs(l.proportion / l.naturelle - 1) > 0.03) problemes.push(`${c.nom} : logo ${l.nom} déformé`);
                if (l.alt !== l.nom) problemes.push(`${c.nom} : texte alternatif « ${l.alt} » pour ${l.nom}`);
                if (!l.dimensions || !l.asynchrone) problemes.push(`${c.nom} : logo ${l.nom} sans dimensions ou sans décodage asynchrone`);
                if (!l.centre) problemes.push(`${c.nom} : logo ${l.nom} non centré sur sa tuile`);
            }
            // Groupe des cartes toujours présent, avec l'étiquette « Carte bancaire » ; les autres seulement s'ils ont un moyen.
            groupesVus += c.groupes.length;
            if (c.groupes[0]?.cle !== 'cartes' || !c.groupes[0].texte.startsWith('Carte bancaire')) problemes.push(`${c.nom} : groupe des cartes absent ou sans étiquette`);
            if (c.groupes.some((g) => g.role !== 'group' || g.libelle.trim() === '' || g.vide)) problemes.push(`${c.nom} : groupe sans rôle, sans libellé ou vide`);
            if (c.separateurs !== Math.max(0, c.groupes.length - 1) || !c.separateursCaches) problemes.push(`${c.nom} : ${c.separateurs} séparateur(s) pour ${c.groupes.length} groupe(s)`);
            if (c.deborde) problemes.push(`${c.nom} : ${c.deborde} élément(s) hors de la carte`);
            if (!c.dansLaSlide) problemes.push(`${c.nom} : carte hors de la slide`);
        }
    }
    const tous = PAYS.map((p) => p.nom);
    verifier(vus.length === tous.length && tous.every((n) => vus.includes(n)), `${cle} : les ${tous.length} pays relevés, slide par slide`, tous.filter((n) => !vus.includes(n)).join(', '));
    verifier(problemes.length === 0, `${cle} : logos attendus présents, chargés, visibles, ${logosVus} au total ; ${groupesVus} groupes libellés, séparateurs, cartes dans leur slide`, problemes.slice(0, 6).join(' | '));
    verifier(echecsImages.length === 0, `${cle} : aucune image en erreur`, echecsImages.join(' | '));
    verifier(erreurs.length === 0, `${cle} : aucune erreur de console`, erreurs.join(' | '));
    await contexte.close();
}

// 6. Hauteur des slides stable pendant un cycle complet du défilement automatique.
console.log('\n6. Hauteur des slides pendant un cycle');
for (const [largeur, ralenti] of [[360, 4], [1440, 1]]) {
    const { contexte, page, erreurs } = await ouvrir(largeur);
    await allerALaSection(page);
    // Souris hors de la section : le survol suspendrait le défilement.
    await page.mouse.move(1, 1);
    if (ralenti > 1) await (await contexte.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: ralenti });
    const mesure = await page.evaluate(
        (sel) =>
            new Promise((fin) => {
                const s = document.querySelector(sel);
                const piste = s.querySelector('[data-piste-pays]');
                // Slides de la piste, copie de la slide 1 comprise (le mot-clé du titre a aussi sa copie, hors de la piste).
                const slides = [...piste.children];
                const hauteurs = new Set(slides.map((x) => x.offsetHeight));
                const depart = { piste: piste.offsetHeight, section: s.offsetHeight };
                const pages = slides.length - 1;
                // Suite des slides affichées ; un cycle : toutes les slides, puis retour à celle du départ et fin du retour sur la copie.
                const suite = [];
                let finA = null;
                let ecarts = 0;
                const instants = [];
                const debut = performance.now();
                const resultat = (t) => {
                    const d = instants.slice(1).map((v, i) => v - instants[i]);
                    return { ecarts, egales: hauteurs.size === 1, hauteur: depart.piste, vues: suite, fps: d.length / ((instants.at(-1) - instants[0]) / 1000), longues: d.filter((e) => e > 34).length, duree: t - debut, cls: window.__clsSection };
                };
                const pas = (t) => {
                    instants.push(t);
                    if (piste.offsetHeight !== depart.piste || s.offsetHeight !== depart.section) ecarts++;
                    const affichee = s.querySelector('[data-page-pays][aria-hidden="false"]')?.getAttribute('data-page-pays');
                    if (affichee !== suite.at(-1)) suite.push(affichee);
                    if (finA === null && suite.length >= pages + 1 && suite.at(-1) === suite[0]) finA = t + 1500;
                    if ((finA !== null && t >= finA) || t - debut > 60000) fin(resultat(t));
                    else requestAnimationFrame(pas);
                };
                requestAnimationFrame(pas);
            }),
        SECTION,
    );
    const cle = `@ ${largeur}${ralenti > 1 ? ` (processeur ×${ralenti})` : ''}`;
    verifier(mesure.egales, `${cle} : toutes les slides ont la même hauteur (${mesure.hauteur} px)`);
    verifier(mesure.vues.length >= 5 && mesure.vues.at(-1) === mesure.vues[0] && mesure.ecarts === 0, `${cle} : hauteur de la piste et de la section stable pendant un cycle de ${(mesure.duree / 1000).toFixed(1)} s`, `slides vues ${mesure.vues.join(' → ')}, ${mesure.ecarts} image(s) avec un écart`);
    if (ralenti > 1) verifier(mesure.fps >= 55, `${cle} : ${mesure.fps.toFixed(1)} images/s pendant le cycle`, `${mesure.longues} image(s) > 34 ms`);
    verifier(mesure.cls < 0.0001, `${cle} : CLS nul dans la section`, mesure.cls.toFixed(5));
    verifier(erreurs.length === 0, `${cle} : aucune erreur de console`, erreurs.join(' | '));
    await contexte.close();
}

// 7. Note sur les frais, en CDF.
console.log('\n7. Note sur les frais');
verifier(!/CFA/.test(LANGUE), 'lang/fr/accueil.php : ni « FCFA » ni « CFA »');
verifier(LANGUE.includes(`'note' => '${NOTE}'`), 'lang/fr/accueil.php : texte exact de la note');
for (const largeur of LARGEURS_LOGOS) {
    const { contexte, page } = await ouvrir(largeur);
    await allerALaSection(page);
    const n = await page.evaluate((sel) => {
        const s = document.querySelector(sel);
        const notes = [...s.querySelectorAll('p')].filter((p) => p.textContent.includes('Frais appliqués'));
        const p = notes[0];
        const r = p?.getBoundingClientRect();
        const rendu = [s.innerText, ...[...s.querySelectorAll('[alt], [aria-label]')].map((e) => `${e.getAttribute('alt') ?? ''} ${e.getAttribute('aria-label') ?? ''}`)].join('\n');
        p?.scrollIntoView({ block: 'center' });
        const r2 = p?.getBoundingClientRect();
        return {
            nombre: notes.length,
            texte: p?.textContent.replace(/\s+/g, ' ').trim(),
            taille: p ? parseFloat(getComputedStyle(p).fontSize) : 0,
            visible: !!p && r.width > 0 && r.height > 0 && getComputedStyle(p).visibility !== 'hidden' && r2.left >= 0 && r2.right <= document.documentElement.clientWidth,
            cfa: /CFA/.test(rendu),
        };
    }, SECTION);
    verifier(n.nombre === 1 && n.texte === NOTE, `@ ${largeur} : note sur les frais au texte exact`, n.texte);
    verifier(n.visible && n.taille >= 13, `@ ${largeur} : note visible, ${n.taille} px`);
    verifier(!n.cfa, `@ ${largeur} : ni « FCFA » ni « CFA » dans le rendu de la section`);
    await contexte.close();
}

await navigateur.close();
console.log(echecs ? `\n${echecs} échec(s).` : '\nTous les contrôles de la section Couverture sont réussis.');
process.exit(echecs ? 1 : 0);
