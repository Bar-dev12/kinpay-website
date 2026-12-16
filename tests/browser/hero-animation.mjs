/**
 * Test navigateur de l'animation du hero de l'accueil
 * (resources/js/Components/home/HeroAnimation.tsx, config/hero-animation.ts).
 *
 * Utilisation (site servi localement) :
 *   BASE_URL=http://127.0.0.1:8190/ node tests/browser/hero-animation.mjs
 * Variables facultatives :
 *   PLAYWRIGHT_DIR  dossier où Playwright est installé ;
 *   CHROMIUM_PATH   exécutable Chromium à utiliser ;
 *   SCREENSHOT_DIR  dossier où enregistrer les captures de la boucle (1280 et 390 px) ;
 *   HTTP_USER / HTTP_PASSWORD  identifiants si le site est protégé.
 *
 * Les instants précis de la boucle sont atteints avec l'horloge simulée de
 * Playwright (page.clock) : l'animation suit requestAnimationFrame, que cette
 * horloge pilote. La fluidité est mesurée à part, en temps réel.
 *
 * Branche hero-logos : la scène téléphone est refaite. Boucle de 33 s : téléphone
 * de 0 à 20 s (introduction, quatre chapitres de logos, grille finale), puis la
 * transition, la scène POS et le retour, inchangés (voir scene-pos.mjs). Contrôles :
 *   1. débordement, cadre réservé, décalages de mise en page ;
 *   2. pour chaque largeur : introduction ; chaque chapitre à son instant, avec son
 *      titre, sa phrase et ses logos (images chargées), et lui seul ; tuiles dans la
 *      partie visible du cadre, jamais sur le titre, la phrase ni les textes du hero ;
 *      grille finale avec tous les logos prévus ; retour à l'instant 0 sans tuile ni
 *      texte ; textes à 13 px au moins et contraste AA ; aucune mention « Bientôt » ;
 *   3. pause hors écran, onglet masqué, commande de pause au clavier, légende ;
 *   4. fluidité sur une boucle complète (ordinateur, et mobile au processeur ×4) ;
 *   5. mouvement réduit : image fixe du téléphone, aucune tuile ni grille ;
 *   6. poids de l'accueil (60 Ko au plus de plus que la v0.23) et chargement des
 *      logos après le premier affichage, aucun en mouvement réduit ;
 *   7. aucune fuite : après avoir quitté l'accueil par la navigation du site, plus
 *      aucun minuteur, rappel d'image (requestAnimationFrame), observateur ni attente
 *      de temps libre lancé par l'accueil n'est actif.
 * Les anciens contrôles des billets, du compteur du solde, de l'orbite (logos
 * devant et derrière le téléphone) et des libellés « Mobile Money » / « Crypto ·
 * Bientôt » sont retirés avec ces éléments.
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
const LARGEURS = [360, 390, 412, 768, 1280, 1440];
const DUREE = 33000;
const TELEPHONE = 20000;
const SEL = '[data-hero-animation]';

/** Déroulé attendu, repris de config/hero-animation.ts et de lang/fr/vitrine.php. */
const ACCROCHE = 'Votre argent vous accompagne partout.';
const CHAPITRES = [
    {
        cle: 'mobile_money',
        debut: 2400,
        titre: 'Mobile Money',
        phrase: 'Vos portefeuilles mobiles réunis',
        logos: ['M-Pesa', 'Airtel Money', 'Orange Money', 'Afrimoney', 'MTN MoMo'],
        compact: ['M-Pesa', 'Airtel Money', 'Orange Money'],
    },
    { cle: 'banques', debut: 6100, titre: 'Banques et paiements en ligne', phrase: 'Reliez votre banque à votre application', logos: ['Equity BCDC', 'Rawbank', 'PayPal'] },
    { cle: 'transferts', debut: 9800, titre: 'Transferts internationaux', phrase: 'Envoyez et recevez au-delà des frontières', logos: ['Ria', 'Western Union', 'MoneyGram'] },
    { cle: 'crypto', debut: 13500, titre: 'Crypto-monnaies', phrase: 'Monnaie classique et crypto au même endroit', logos: ['Tether (USDT)', 'Ethereum', 'Bitcoin'] },
];
const FINALE = 17200;
const GRILLE = {
    large: [
        ['M-Pesa', 'Airtel Money', 'Orange Money', 'Afrimoney', 'MTN MoMo'],
        ['Equity BCDC', 'Rawbank', 'PayPal', 'Ria', 'Western Union', 'MoneyGram'],
        ['Bitcoin', 'Ethereum', 'Tether (USDT)'],
    ],
    compact: [
        ['M-Pesa', 'Airtel Money', 'Orange Money'],
        ['Rawbank', 'PayPal', 'Western Union'],
        ['Bitcoin', 'Ethereum', 'Tether (USDT)'],
    ],
};
const LEGENDE_FINALE = 'Mobile Money · Banques · Transferts · Crypto';
/** Logos de la vidéo de référence absents des fichiers du site : jamais affichés. */
const MANQUANTS = ['USDC', 'BNB', 'Solana'];
/** Poids de l'accueil sur la v0.23 (octets transférés, page parcourue en entier) et marge admise. */
const POIDS_V023 = { 1440: 809_783, 390: 824_385 };
const MARGE_POIDS = 60 * 1024;

const echecs = [];
const echec = (ctx, message) => echecs.push(`[${ctx}] ${message}`);
const ok = (ctx, message) => console.log(`✓ [${ctx}] ${message}`);
const info = (ctx, message) => console.log(`• [${ctx}] ${message}`);
const controler = (ctx, condition, message, detail = '') => (condition ? ok(ctx, message) : echec(ctx, `${message}${detail ? ` : ${detail}` : ''}`));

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
        // entrées ponctuelles du hero terminées : seule l'animation bouge
        await page.evaluate(() =>
            document.getAnimations().forEach((a) => {
                if (a.effect?.getTiming().iterations !== Infinity) a.finish();
            }),
        );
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
    await page.waitForTimeout(60);
}

async function capture(page, nom) {
    if (!SCREENSHOT_DIR) return;
    const b = await page.locator(SEL).boundingBox();
    const vue = page.viewportSize();
    const x = Math.max(b.x - 16, 0);
    await page.screenshot({
        path: path.join(SCREENSHOT_DIR, nom),
        clip: { x, y: Math.max(b.y - 16, 0), width: Math.min(b.width + 32, vue.width - x), height: b.height + 32 },
    });
}

/**
 * État de la scène téléphone : tuiles, grille, textes (opacité effective, rectangle),
 * images chargées, zone visible du cadre, et rectangles des textes et éléments du hero
 * qui avancent dans le cadre (glyphes des textes, icônes, images, liens).
 */
const lire = (page) =>
    page.evaluate((sel) => {
        const cadre = document.querySelector(sel);
        const c = cadre.getBoundingClientRect();
        const opacite = (el) => {
            let o = 1;
            for (let e = el; e && e !== document.body; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
            return o;
        };
        const boite = (el) => {
            const r = el.getBoundingClientRect();
            return { g: r.left, d: r.right, h: r.top, b: r.bottom };
        };
        const element = (el) => ({
            nom: el.dataset.tuile ?? el.dataset.grille ?? el.dataset.titre ?? el.dataset.phrase ?? '',
            chapitre: el.dataset.chapitre,
            rangee: el.dataset.rangee ? Number(el.dataset.rangee) : null,
            o: opacite(el),
            r: boite(el),
            image: (() => {
                const i = el.querySelector('img');
                return i ? { chargee: i.complete && i.naturalWidth > 0, src: i.currentSrc || i.src } : null;
            })(),
            texte: el.textContent.replace(/\s+/g, ' ').trim(),
            taille: parseFloat(getComputedStyle(el).fontSize),
        });
        const tous = (s) => [...cadre.querySelectorAll(s)].map(element);
        const figure = cadre.closest('figure');
        const hero = [];
        const noter = (b, t) => {
            if (b.width > 0 && b.right > c.left && b.left < c.right && b.bottom > c.top && b.top < c.bottom) hero.push({ t, g: b.left, d: b.right, h: b.top, b: b.bottom });
        };
        const section = cadre.closest('section');
        const textes = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
        while (textes.nextNode()) {
            const n = textes.currentNode;
            if (figure.contains(n) || !n.textContent.trim()) continue;
            const plage = document.createRange();
            plage.selectNodeContents(n);
            for (const b of plage.getClientRects()) noter(b, n.textContent.trim().slice(0, 20));
        }
        section.querySelectorAll('svg, img, a, button').forEach((el) => !figure.contains(el) && noter(el.getBoundingClientRect(), el.tagName));
        return {
            temps: Number(cadre.dataset.temps),
            scene: cadre.dataset.scene,
            cadre: { g: c.left, d: Math.min(c.right, document.documentElement.clientWidth), h: c.top, b: c.bottom },
            tuiles: tous('[data-tuile]'),
            grille: tous('[data-grille]'),
            titres: tous('[data-titre]'),
            phrases: tous('[data-phrase]'),
            entete: cadre.querySelector('[data-entete]') ? element(cadre.querySelector('[data-entete]')) : null,
            application: cadre.querySelector('[data-tuile-application] img') ? element(cadre.querySelector('[data-tuile-application]')) : null,
            legende: cadre.querySelector('[data-legende-finale]') ? element(cadre.querySelector('[data-legende-finale]')) : null,
            texteFigure: figure.textContent,
            hero,
        };
    }, SEL);

const dans = (r, z) => r.g >= z.g - 0.5 && r.d <= z.d + 0.5 && r.h >= z.h - 0.5 && r.b <= z.b + 0.5;
const recouvre = (a, b, marge = 0) => Math.min(a.d, b.d) - Math.max(a.g, b.g) > -marge && Math.min(a.b, b.b) - Math.max(a.h, b.h) > -marge;
const visibles = (liste, seuil = 0.95) => liste.filter((x) => x.o > seuil);

/** Luminance relative et contraste (WCAG 2.1). */
const luminance = ([r, g, b]) => {
    const f = (v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contraste = (a, b) => {
    const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
};

/**
 * Contraste le plus faible d'un texte de la scène sur son fond : le texte est masqué,
 * le fond photographié sous sa boîte, et chaque pixel comparé à la couleur du texte.
 */
async function contrasteMinimal(page, selecteur) {
    const info = await page.evaluate((s) => {
        const el = document.querySelector(s);
        const r = el.getBoundingClientRect();
        const couleur = getComputedStyle(el).color.match(/\d+/g).slice(0, 3).map(Number);
        el.style.visibility = 'hidden';
        return { x: r.left, y: r.top, l: r.width, h: r.height, couleur };
    }, selecteur);
    const vue = page.viewportSize();
    const largeur = Math.min(info.l, vue.width - info.x);
    const png = await page.screenshot({ clip: { x: info.x, y: info.y, width: largeur, height: info.h } });
    await page.evaluate((s) => (document.querySelector(s).style.visibility = ''), selecteur);
    const pixels = await page.evaluate(async (donnees) => {
        const image = new Image();
        image.src = `data:image/png;base64,${donnees}`;
        await image.decode();
        const toile = new OffscreenCanvas(image.width, image.height);
        const ctx = toile.getContext('2d');
        ctx.drawImage(image, 0, 0);
        const { data } = ctx.getImageData(0, 0, image.width, image.height);
        const vus = new Map();
        for (let i = 0; i < data.length; i += 4) vus.set(`${data[i]},${data[i + 1]},${data[i + 2]}`, [data[i], data[i + 1], data[i + 2]]);
        return [...vus.values()];
    }, png.toString('base64'));
    return Math.min(...pixels.map((p) => contraste(p, info.couleur)));
}

// 1. Débordement horizontal, cadre réservé, décalages de mise en page.
for (const width of LARGEURS) {
    const ctx = `${width}px`;
    const { context, page, erreurs } = await nouvellePage({ width, height: 900 });
    await page.waitForTimeout(600);
    const mesure = await page.evaluate(() => ({
        defilement: document.documentElement.scrollWidth,
        fenetre: document.documentElement.clientWidth,
    }));
    controler(ctx, mesure.defilement <= mesure.fenetre, 'aucun débordement horizontal', `${mesure.defilement} > ${mesure.fenetre}`);
    if (!(await page.locator(SEL).isVisible())) echec(ctx, "l'animation n'est pas affichée");
    else {
        // Cadre carré sur ordinateur ; de 768 à 1279 px, plus haut que large ; sous 768 px, carré de 240 px.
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
    controler(ctx, hero === 0, `aucun décalage de mise en page dû au hero (CLS total de la page : ${total.toFixed(4)})`, `${hero.toFixed(4)}`);
    if (erreurs.length) echec(ctx, erreurs.join(' | '));
    await context.close();
}

// 2. Déroulé de la boucle (horloge simulée), à chaque largeur.
const CAPTURES = [
    [0, 'instant-0'],
    [1300, 'introduction'],
    [4300, 'chapitre-1-mobile-money'],
    [8000, 'chapitre-2-banques'],
    [11700, 'chapitre-3-transferts'],
    [15400, 'chapitre-4-crypto'],
    [17700, 'finale-entree'],
    [19600, 'finale-grille'],
    [21000, 'transition-pos'],
    [26000, 'scene-pos'],
    [32500, 'retour'],
];
for (const width of LARGEURS) {
    const ctx = `boucle ${width}px`;
    const compact = width < 768;
    const { context, page, erreurs } = await nouvellePage({ width, horloge: true, echelle: 2 });
    controler(ctx, (await attribut(page, 'data-etat')) === 'lecture', "l'animation démarre");

    // La boucle recommence.
    const temps = [];
    for (let i = 0; i < 180; i++) {
        await page.clock.runFor(200);
        temps.push(Number(await attribut(page, 'data-temps')));
    }
    const tours = temps.filter((t, i) => i > 0 && t < temps[i - 1] - DUREE / 2).length;
    controler(ctx, tours >= 1, `la boucle de ${DUREE / 1000} s recommence (${tours} tour(s) en 36 s)`);

    const texte = (await page.locator('[data-montant]').textContent()).replace(/[\u00a0\u202f]/g, ' ');
    controler(ctx, /^\d{1,3}( \d{3})* CDF$/.test(texte), `écran du téléphone : montant au format français (${texte})`);

    // Début de la boucle : le téléphone seul, aucune tuile ni texte. L'instant visé est 100 ms
    // (data-temps est arrondi à 100 ms : viser 0 peut tomber dans la fin du retour) ; l'instant
    // 0 exact est photographié par hero-identique.mjs.
    await allerA(page, 100);
    let e = await lire(page);
    const rien = (x) => visibles([...x.tuiles, ...x.grille, ...x.titres, ...x.phrases, ...(x.entete ? [x.entete] : []), ...(x.legende ? [x.legende] : [])], 0.01);
    controler(ctx, rien(e).length === 0 && e.scene === 'telephone', 'début de la boucle : le téléphone seul, aucune tuile ni texte', rien(e).map((x) => x.nom).join(', '));

    // Introduction : tuile du logo et accroche, aucun titre de chapitre.
    await allerA(page, 1300);
    e = await lire(page);
    controler(
        ctx,
        e.entete?.o > 0.95 && e.entete.texte.includes(ACCROCHE) && e.application?.image?.chargee && visibles(e.titres, 0.05).length === 0 && visibles(e.tuiles, 0.05).length === 0,
        `introduction : tuile du logo ${'KinPay Cash'} et « ${ACCROCHE} »`,
        JSON.stringify({ entete: e.entete?.o, logo: e.application?.image }),
    );

    // Chapitres : chacun à son instant, avec son titre, sa phrase et ses logos.
    for (const [i, ch] of CHAPITRES.entries()) {
        const attendus = compact && ch.compact ? ch.compact : ch.logos;
        await allerA(page, ch.debut - 300);
        const avant = await lire(page);
        const titreAvant = avant.titres.find((x) => x.nom === ch.cle);
        await allerA(page, ch.debut + 1800);
        e = await lire(page);
        const titre = e.titres.find((x) => x.nom === ch.cle);
        const phrase = e.phrases.find((x) => x.nom === ch.cle);
        const tuiles = visibles(e.tuiles);
        const noms = tuiles.map((x) => x.nom);
        const autres = visibles(e.tuiles, 0.05).filter((x) => x.chapitre !== ch.cle);
        controler(ctx, titreAvant.o < 0.05, `chapitre ${i + 1} : titre encore absent 300 ms avant son début`, titreAvant.o.toFixed(2));
        controler(
            ctx,
            titre.o > 0.95 && titre.texte === ch.titre && phrase.o > 0.95 && phrase.texte === ch.phrase && visibles(e.titres, 0.05).length === 1 && visibles(e.phrases, 0.05).length === 1,
            `chapitre ${i + 1} à ${ch.debut} ms : « ${ch.titre} » / « ${ch.phrase} »`,
            JSON.stringify({ titre: titre.o, phrase: phrase.o }),
        );
        controler(
            ctx,
            JSON.stringify(noms) === JSON.stringify(attendus) && tuiles.every((x) => x.image?.chargee) && autres.length === 0,
            `chapitre ${i + 1} : logos ${attendus.join(', ')}, images chargées, et eux seuls`,
            JSON.stringify(tuiles.map((x) => [x.nom, x.image?.chargee])) + (autres.length ? ` autres : ${autres.map((x) => x.nom)}` : ''),
        );
        // Placement : dans la zone visible, ni sur le titre ni sur la phrase, ni sur le hero, ni entre elles.
        const horsZone = tuiles.filter((x) => !dans(x.r, e.cadre)).map((x) => x.nom);
        const surTexte = tuiles.filter((x) => recouvre(x.r, titre.r) || recouvre(x.r, phrase.r)).map((x) => x.nom);
        const surHero = tuiles.flatMap((x) => e.hero.filter((h) => recouvre(x.r, h)).map((h) => `${x.nom}/${h.t}`));
        const entreElles = tuiles.flatMap((x, a) => tuiles.slice(a + 1).filter((y) => recouvre(x.r, y.r)).map((y) => `${x.nom}/${y.nom}`));
        controler(ctx, horsZone.length === 0, `chapitre ${i + 1} : tuiles entièrement dans la partie visible du cadre`, horsZone.join(', '));
        controler(ctx, surTexte.length === 0, `chapitre ${i + 1} : aucune tuile sur le titre ni sur la phrase`, surTexte.join(', '));
        controler(ctx, surHero.length === 0, `chapitre ${i + 1} : aucune tuile sur les textes ou boutons du hero`, surHero.slice(0, 4).join(', '));
        controler(ctx, entreElles.length === 0, `chapitre ${i + 1} : tuiles sans recouvrement entre elles`, entreElles.join(', '));
        const textesHorsZone = [titre, phrase].filter((x) => !dans(x.r, e.cadre)).map((x) => x.texte);
        const textesSurHero = [titre, phrase].flatMap((x) => e.hero.filter((h) => recouvre(x.r, h, 2)).map((h) => `${x.texte.slice(0, 12)}/${h.t}`));
        controler(ctx, textesHorsZone.length === 0 && textesSurHero.length === 0, `chapitre ${i + 1} : titre et phrase dans le cadre, à distance des textes du hero`, [...textesHorsZone, ...textesSurHero].join(', '));
        controler(ctx, titre.taille >= 13 && phrase.taille >= 13, `chapitre ${i + 1} : textes de 13 px au moins (${titre.taille} et ${phrase.taille} px)`);
        const cTitre = await contrasteMinimal(page, `${SEL} [data-titre="${ch.cle}"]`);
        const cPhrase = await contrasteMinimal(page, `${SEL} [data-phrase="${ch.cle}"]`);
        controler(ctx, cTitre >= 4.5 && cPhrase >= 4.5, `chapitre ${i + 1} : contraste AA du titre (${cTitre.toFixed(2)}) et de la phrase (${cPhrase.toFixed(2)})`);
    }

    // Finale : téléphone réduit, tuile du logo et accroche, grille des logos, légende.
    await allerA(page, 19600);
    e = await lire(page);
    const rangees = compact ? GRILLE.compact : GRILLE.large;
    const grille = visibles(e.grille);
    const parRangee = [1, 2, 3].map((r) => grille.filter((x) => x.rangee === r).map((x) => x.nom));
    controler(
        ctx,
        JSON.stringify(parRangee) === JSON.stringify(rangees) && grille.every((x) => x.image?.chargee) && grille.length === e.grille.length,
        `finale : grille de ${grille.length} logos en trois rangées (Mobile Money ; banques et transferts ; crypto), images chargées`,
        JSON.stringify(parRangee),
    );
    controler(ctx, e.entete?.o > 0.95 && visibles(e.tuiles, 0.05).length === 0 && visibles(e.titres, 0.05).length === 0, 'finale : tuile du logo et accroche revenues, chapitres effacés');
    if (!compact) controler(ctx, e.legende?.o > 0.95 && e.legende.texte === LEGENDE_FINALE, `finale : légende « ${LEGENDE_FINALE} »`);
    else controler(ctx, !e.legende, 'finale : pas de légende en cadre compact (place insuffisante)');
    const grilleHors = grille.filter((x) => !dans(x.r, e.cadre)).map((x) => x.nom);
    const grilleSurHero = grille.flatMap((x) => e.hero.filter((h) => recouvre(x.r, h)).map((h) => `${x.nom}/${h.t}`));
    const grilleSurTexte = grille.filter((x) => recouvre(x.r, e.entete.r) || (e.legende && recouvre(x.r, e.legende.r))).map((x) => x.nom);
    controler(ctx, grilleHors.length === 0 && grilleSurHero.length === 0 && grilleSurTexte.length === 0, 'finale : grille dans la partie visible, ni sur les textes du hero ni sur ceux de la scène', [...grilleHors, ...grilleSurHero, ...grilleSurTexte].join(', '));
    const cEntete = await contrasteMinimal(page, `${SEL} [data-entete] p`);
    const cLegende = e.legende ? await contrasteMinimal(page, `${SEL} [data-legende-finale]`) : 21;
    controler(ctx, cEntete >= 4.5 && cLegende >= 4.5, `finale : contraste AA de l'accroche (${cEntete.toFixed(2)})${e.legende ? ` et de la légende (${cLegende.toFixed(2)})` : ''}`);
    const enteteTexte = await page.evaluate((s) => parseFloat(getComputedStyle(document.querySelector(`${s} [data-entete] p`)).fontSize), SEL);
    controler(ctx, enteteTexte >= 13 && (!e.legende || e.legende.taille >= 13), `finale : textes de 13 px au moins (${enteteTexte} px)`);

    // Aucun logo inventé ni manquant affiché, aucune mention « Bientôt ».
    const nomsAffiches = [...e.tuiles, ...e.grille].map((x) => x.nom);
    controler(ctx, !MANQUANTS.some((m) => nomsAffiches.some((n) => n.includes(m))), `aucun des logos manquants (${MANQUANTS.join(', ')}) n'est affiché ni remplacé`);
    controler(ctx, !/bient[oô]t/i.test(e.texteFigure) && !/FCFA/i.test(e.texteFigure), 'aucune mention « Bientôt » ni FCFA dans l\'animation ou sa légende');

    // Transition vers la scène POS au nouvel instant (voir scene-pos.mjs pour son contenu).
    await allerA(page, TELEPHONE - 200);
    const avantPos = await attribut(page, 'data-scene');
    await allerA(page, TELEPHONE + 600);
    const pendant = await attribut(page, 'data-scene');
    await allerA(page, TELEPHONE + 3000);
    const pos = await attribut(page, 'data-scene');
    controler(ctx, avantPos === 'telephone' && pendant === 'transition' && pos === 'pos', `scène POS à ${TELEPHONE / 1000} s, après la transition de 1,2 s`, `${avantPos} → ${pendant} → ${pos}`);

    // Retour propre à l'instant 0 : plus aucune tuile ni texte, téléphone au repos.
    await allerA(page, DUREE - 100);
    const finBoucle = await lire(page);
    await allerA(page, 100);
    const debut = await lire(page);
    controler(ctx, rien(finBoucle).length === 0 && rien(debut).length === 0 && debut.scene === 'telephone', 'retour à l\'instant 0 : téléphone seul, sans tuile, grille ni texte');

    if (SCREENSHOT_DIR && (width === 1280 || width === 390)) {
        for (const [t, nom] of CAPTURES) {
            await allerA(page, t);
            await capture(page, `boucle-${width}-${String(t).padStart(5, '0')}-${nom}.png`);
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
    controler(ctx, (await etat()) === 'pause' && (await temps()) === avant, "pause quand le hero sort de l'écran (horloge arrêtée)");
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(400);
    const repris = Number(await temps());
    controler(
        ctx,
        (await etat()) === 'lecture' && (repris - Number(avant) + DUREE) % DUREE <= 700,
        `reprise au retour à l'écran, à l'instant où l'animation s'était arrêtée (${avant} → ${repris} ms)`,
    );

    await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
        document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(200);
    controler(ctx, (await etat()) === 'pause', 'pause quand l’onglet est masqué');
    await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
        document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(200);
    controler(ctx, (await etat()) === 'lecture', 'reprise quand l’onglet redevient visible');

    // Commande de pause : invisible à la souris, visible seulement au focus clavier.
    const bouton = page.locator('figure button');
    const repos = await bouton.evaluate((b) => {
        const r = b.getBoundingClientRect();
        const s = getComputedStyle(b);
        return { opacite: s.opacity, touche: document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === b };
    });
    controler(ctx, repos.opacite === '0' && !repos.touche, 'commande de pause invisible au repos : aucun bouton ni icône à l’écran', JSON.stringify(repos));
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
    controler(
        ctx,
        atteint && focus.opacite === '1' && focus.l >= 44 && focus.h >= 44 && focus.contour === 'solid' && focus.epaisseur >= 2,
        `commande de pause atteinte au clavier : visible, ${focus.l} × ${focus.h} px, contour de focus`,
        JSON.stringify(focus),
    );
    await page.keyboard.press('Enter');
    const enPause = await etat();
    const libelle = await bouton.getAttribute('aria-label');
    await page.keyboard.press('Enter');
    controler(ctx, enPause === 'pause' && (await etat()) === 'lecture' && libelle === "Reprendre l'animation", 'commande pause / lecture fonctionnelle au clavier (Entrée)');

    const legende = await page.locator(`figure:has(${SEL}) figcaption`).textContent();
    const masque = await page.locator(`${SEL} > div`).first().getAttribute('aria-hidden');
    const decrit = [ACCROCHE, ...CHAPITRES.flatMap((c) => [c.titre, c.phrase, ...c.logos]), 'Application Marchand'].filter((x) => !legende.includes(x));
    controler(ctx, decrit.length === 0 && masque === 'true', 'légende pour lecteurs d’écran : accroche, quatre chapitres et leurs logos, scène POS ; décor en aria-hidden', decrit.join(', '));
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
    else if (r.boucle.ips < 50) echec(ctx, `fluidité insuffisante (${r.boucle.ips.toFixed(1)} images/s)`);
    else ok(ctx, `boucle complète de ${(DUREE + 500) / 1000} s : ${r.boucle.ips.toFixed(1)} images/s`);
    await context.close();
}

// 5. Mouvement réduit : image fixe du téléphone, aucune tuile, grille ni texte de chapitre.
for (const width of [360, 768, 1440]) {
    const ctx = `mouvement réduit ${width}px`;
    const { context, page, erreurs } = await nouvellePage({ width, reducedMotion: 'reduce' });
    await page.waitForTimeout(600);
    const etatFixe = () =>
        page.evaluate((sel) => {
            const el = document.querySelector(sel);
            return {
                etat: el.dataset.etat,
                transform: getComputedStyle(el.querySelector('[data-calque="telephone"]').parentElement).transform,
                montant: el.querySelector('[data-montant]').textContent.replace(/[\u00a0\u202f]/g, ' '),
                confirmation: Number(getComputedStyle(el.querySelector('[data-confirmation]')).opacity),
                elements: el.querySelectorAll('[data-tuile], [data-grille], [data-titre], [data-phrase], [data-entete], [data-legende-finale]').length,
                bouton: !!el.closest('figure').querySelector('button'),
                legende: el.closest('figure').querySelector('figcaption').textContent,
            };
        }, SEL);
    const a = await etatFixe();
    await page.waitForTimeout(800);
    const b = await etatFixe();
    controler(
        ctx,
        a.etat === 'fixe' && a.transform === b.transform && a.montant === '1 430 000 CDF' && a.confirmation === 1 && a.elements === 0 && !a.bouton,
        'image fixe du téléphone : aucune boucle, aucune tuile, grille ni texte de chapitre, pas de bouton de pause',
        JSON.stringify({ ...a, legende: undefined }),
    );
    controler(ctx, a.legende.includes(ACCROCHE) && CHAPITRES.every((c) => a.legende.includes(c.titre)) && a.legende.includes('Application Marchand') && !/bient[oô]t/i.test(a.legende), 'légende pour lecteurs d’écran : l’animation décrite en français');
    if (width === 1440) await capture(page, 'mouvement-reduit.png');
    if (erreurs.length) echec(ctx, erreurs.join(' | '));
    await context.close();
}

// 6. Poids de l'accueil et chargement différé des logos de l'animation.
async function parcourir(page) {
    const hauteur = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= hauteur; y += 500) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
        await page.waitForTimeout(80);
    }
    await page.waitForTimeout(600);
}
// Logos propres à l'animation (PayPal, Ria et Bitcoin sont aussi affichés dans « Nos services »).
const LOGOS_ANIMATION = /\/images\/(logos\/web\/(m-pesa|airtel-money|orange-money|afrimoney|mtn-momo|equity-bcdc|rawbank|western-union-icone|moneygram)-\d+\.webp|paiements\/(ethereum|tether-usdt)\.svg)$/;
for (const [largeur, hauteur, densite, reduit] of [
    [1440, 900, 1, false],
    [390, 844, 2, false],
    [1440, 900, 1, true],
]) {
    const ctx = `poids ${largeur}px${reduit ? ', mouvement réduit' : ''}`;
    const contexte = await browser.newContext({ viewport: { width: largeur, height: hauteur }, deviceScaleFactor: densite, reducedMotion: reduit ? 'reduce' : 'no-preference' });
    const page = await contexte.newPage();
    let octets = 0;
    const animation = [];
    let premierAffichage = null;
    const cdp = await contexte.newCDPSession(page);
    await cdp.send('Network.enable');
    cdp.on('Network.requestWillBeSent', (e) => LOGOS_ANIMATION.test(new URL(e.request.url).pathname) && animation.push({ t: e.timestamp, url: e.request.url }));
    cdp.on('Network.loadingFinished', (e) => (octets += e.encodedDataLength));
    await cdp.send('Page.enable');
    cdp.on('Page.loadEventFired', (e) => (premierAffichage ??= e.timestamp));
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await parcourir(page);
    await page.waitForTimeout(3500);
    if (reduit) {
        controler(ctx, animation.length === 0, 'aucun logo de l’animation demandé en mouvement réduit', animation.map((a) => a.url).join(', '));
    } else {
        const ecart = octets - POIDS_V023[largeur];
        controler(ctx, octets <= POIDS_V023[largeur] + MARGE_POIDS, `accueil : ${(octets / 1024).toFixed(0)} Ko, ${ecart >= 0 ? '+' : ''}${(ecart / 1024).toFixed(1)} Ko par rapport à la v0.23 (limite +60 Ko)`, `${octets} octets`);
        controler(
            ctx,
            animation.length > 0 && premierAffichage !== null && animation.every((a) => a.t > premierAffichage),
            `les ${animation.length} logos de l'animation sont demandés après le premier affichage`,
            animation.filter((a) => a.t <= premierAffichage).map((a) => a.url).join(', '),
        );
    }
    await contexte.close();
}

// 7. Aucune fuite de minuteur ni d'observateur après le démontage de l'accueil.
console.log('\n7. Fuites après avoir quitté l’accueil');
{
    const ctx = 'fuites';
    const contexte = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...(process.env.HTTP_USER ? { httpCredentials: { username: process.env.HTTP_USER, password: process.env.HTTP_PASSWORD || '' } } : {}) });
    // Suivi des minuteurs, rappels d'image, attentes de temps libre et observateurs lancés
    // par le code de l'accueil (fichier Home-*.js du build, qui contient l'animation).
    await contexte.addInitScript(() => {
        const deAccueil = () => /\/assets\/Home-[^/]+\.js/.test(new Error().stack ?? '');
        const suivi = { observateurs: [], attentes: new Map(), images: 0 };
        window.__suivi = suivi;
        for (const nom of ['ResizeObserver', 'IntersectionObserver', 'MutationObserver']) {
            const Origine = window[nom];
            if (!Origine) continue;
            window[nom] = class extends Origine {
                constructor(...args) {
                    super(...args);
                    this.actif = false;
                    if (deAccueil()) suivi.observateurs.push({ nom, o: this });
                }
                observe(...args) {
                    this.actif = true;
                    return super.observe(...args);
                }
                disconnect() {
                    this.actif = false;
                    return super.disconnect();
                }
            };
        }
        const suivre = (pose, retire, type) => {
            const p = window[pose];
            const r = window[retire];
            if (!p) return;
            window[pose] = function (rappel, ...args) {
                const accueil = deAccueil();
                const id = p.call(window, (...a) => {
                    suivi.attentes.delete(`${type}:${id}`);
                    return typeof rappel === 'function' ? rappel(...a) : undefined;
                }, ...args);
                if (accueil) suivi.attentes.set(`${type}:${id}`, type);
                return id;
            };
            window[retire] = function (id) {
                suivi.attentes.delete(`${type}:${id}`);
                return r.call(window, id);
            };
        };
        suivre('setTimeout', 'clearTimeout', 'minuteur');
        suivre('requestIdleCallback', 'cancelIdleCallback', 'temps libre');
        const intervalle = window.setInterval;
        const finIntervalle = window.clearInterval;
        window.setInterval = function (...args) {
            const id = intervalle.apply(window, args);
            if (deAccueil()) suivi.attentes.set(`intervalle:${id}`, 'intervalle');
            return id;
        };
        window.clearInterval = function (id) {
            suivi.attentes.delete(`intervalle:${id}`);
            return finIntervalle.call(window, id);
        };
        const image = window.requestAnimationFrame;
        window.requestAnimationFrame = function (rappel) {
            if (deAccueil()) suivi.images++;
            return image.call(window, rappel);
        };
    });
    const page = await contexte.newPage();
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    // Les logos se chargent, les mesures de reprise (1,4 et 2,6 s) passent, la boucle tourne.
    await page.waitForTimeout(3500);
    const avant = await page.evaluate(() => ({ images: window.__suivi.images, observateurs: window.__suivi.observateurs.length }));
    controler(ctx, avant.images > 30 && avant.observateurs > 0, `accueil : l'animation tourne et observe son cadre (${avant.images} images, ${avant.observateurs} observateur(s))`);
    // Navigation du site (Inertia) vers la page Services : l'accueil est démonté.
    await page.locator('header a[href$="/services"]').first().click();
    await page.waitForURL(/\/services$/);
    await page.waitForTimeout(1500);
    const apres = await page.evaluate(async () => {
        const s = window.__suivi;
        const images = s.images;
        await new Promise((r) => setTimeout(r, 1000));
        return {
            animation: document.querySelectorAll('[data-hero-animation]').length,
            images: s.images - images,
            observateurs: s.observateurs.filter((x) => x.o.actif).map((x) => x.nom),
            attentes: [...s.attentes.values()],
        };
    });
    controler(ctx, apres.animation === 0, 'accueil quitté : animation démontée');
    controler(ctx, apres.images === 0, `plus aucun rappel d'image demandé par l'accueil (${apres.images} en 1 s)`);
    controler(ctx, apres.observateurs.length === 0, 'aucun observateur de l’accueil encore actif', apres.observateurs.join(', '));
    controler(ctx, apres.attentes.length === 0, 'aucun minuteur, intervalle ni attente de temps libre de l’accueil en attente', apres.attentes.join(', '));
    await contexte.close();
}

await browser.close();

if (echecs.length) {
    console.error(`\n${echecs.length} échec(s) :\n${echecs.join('\n')}`);
    process.exit(1);
}
console.log('\nTous les contrôles de l’animation du hero sont passés.');
