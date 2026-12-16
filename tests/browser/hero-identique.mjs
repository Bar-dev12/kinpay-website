/**
 * Hero de l'accueil inchangé, au pixel près, hors de la zone de l'animation.
 *
 * La zone du hero (première section de la page) est photographiée à 360, 390,
 * 412, 768, 1280 et 1440 px, dans deux états stables :
 *   - en mouvement réduit (image fixe) ;
 *   - à l'instant 0 de la boucle : la scène, qui ne joue que dans un onglet
 *     visible, est tenue à l'arrêt sur sa première image.
 *
 * Branche hero-logos : l'animation du téléphone est refaite (décision de Patrick),
 * le reste du hero ne doit pas bouger d'un pixel. Trois comparaisons par image :
 *   1. le hero entier, animation comprise, comparé à la v0.16
 *      (tests/browser/reference/hero/hero-<état>-<largeur>.png), le cadre de
 *      l'animation ([data-hero-animation]) étant écarté de la comparaison ;
 *   2. le hero avec l'animation retirée de l'affichage (la figure entière : cadre,
 *      légende pour lecteurs d'écran et commande de pause, invisibles à leur place),
 *      comparé à la même photographie faite sur la version de départ v0.23
 *      (hors-animation-<état>-<largeur>.png). Elle couvre aussi les textes que
 *      le cadre recouvre en partie (768 px, et le mobile compact) ;
 *   3. la zone de l'animation seule, comparée à sa référence enregistrée sur la
 *      branche hero-logos (animation-<état>-<largeur>.png).
 * Le moindre pixel différent, ou une taille différente, fait échouer le test.
 *
 * Branche hero-mobile-logos : seul le mobile compact change. Quatrième comparaison,
 * à 768, 1280 et 1440 px : le plan de l'animation, qui commande chacune de ses images
 * (orbite publiée, taille, plan et image de chaque tuile, place de la grille et des
 * textes), comparé exactement à celui de la v0.25 (animation-v025-plan-<largeur>.json).
 * Une photographie en mouvement ne se refait pas au pixel près : la scène démarre à un
 * instant qui varie d'une fraction d'image d'un chargement à l'autre.
 *
 * Zones exclues, et elles seules :
 *   - les textes du hero qui portent le nom de l'application (branche logos-nom),
 *     rendus invisibles à leur place ;
 *   - la rangée des boutons des boutiques (branche style-sections), dont la hauteur
 *     reste contrôlée à part ;
 *   - pour la comparaison 1 seulement, le cadre de l'animation, contrôlé par les
 *     comparaisons 2 et 3. Les pastilles de l'ancienne orbite, qui étaient relevées à
 *     part dans les fichiers .json de la v0.16, n'existent plus : ce relevé est retiré.
 *
 * Pour que seul le hero compte, le reste de la page est retiré de l'affichage
 * au moment de la photographie, et l'image n'est retenue qu'une fois au repos
 * (trois photographies de suite identiques).
 *
 *   node tests/browser/hero-identique.mjs --enregistrer-hors-animation   (version de départ)
 *   node tests/browser/hero-identique.mjs --enregistrer-animation        (zone de l'animation)
 *   node tests/browser/hero-identique.mjs --enregistrer-v025             (plan de l'animation, sur la v0.25)
 *   node tests/browser/hero-identique.mjs                                comparaison
 *
 * Les références dépendent du moteur de rendu : elles se comparent avec le
 * même Chromium que celui qui les a enregistrées.
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR,
 * CHROMIUM_PATH, REFERENCE_HERO (dossier des références).
 */
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = dirname(fileURLToPath(import.meta.url));
const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');

const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:8190').replace(/\/$/, '');
const DOSSIER = process.env.REFERENCE_HERO ?? join(ici, 'reference', 'hero');
const ENREGISTRER_HORS = process.argv.includes('--enregistrer-hors-animation');
const ENREGISTRER_ANIMATION = process.argv.includes('--enregistrer-animation');
const ENREGISTRER_V025 = process.argv.includes('--enregistrer-v025');
/** Largeurs où l'animation doit rester celle de la v0.25. */
const LARGEURS_V025 = [768, 1280, 1440];
const LARGEURS = [360, 390, 412, 768, 1280, 1440];
const SCENE = '[data-hero-animation]';

const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

/**
 * Rend l'image stable : les entrées ponctuelles (apparitions du chargement) sont
 * terminées, et les animations en boucle, qui suivent l'horloge réelle, sont
 * arrêtées sur leur première image.
 */
const terminerEntrees = (page) =>
    page.evaluate(() =>
        document.getAnimations().forEach((a) => {
            if (a.effect?.getTiming().iterations !== Infinity) {
                a.finish();
            } else {
                a.pause();
                a.currentTime = 0;
            }
        }),
    );

/**
 * Textes portant le nom de l'application et boutons des boutiques, rendus invisibles à
 * leur place. Le nombre de zones masquées est contrôlé : deux lignes de texte, et trois
 * quand la légende pour lecteurs d'écran (invisible) commence par le nom, ce qui est le
 * cas dans les deux états depuis la branche hero-logos ; deux boutons des boutiques.
 */
const NOMS = new RegExp(`${['L-Kin', 'Pay'].join('')}|KinPay Cash`);
const ZONES_EXCLUES = { textes: { reduit: 3, instant0: 3 }, boutiques: 2 };
const masquerZonesExclues = (page) =>
    page.evaluate((motif) => {
        const nom = new RegExp(motif);
        const hero = document.querySelector('main > section');
        const lignes = new Set();
        for (const el of hero.querySelectorAll('*')) {
            if (el.closest('[data-hero-animation]')) continue;
            if (![...el.childNodes].some((n) => n.nodeType === 3 && nom.test(n.textContent))) continue;
            // la ligne entière : le nom, plus long ou plus court, déplace les mots qui le suivent
            let bloc = el;
            while (getComputedStyle(bloc).display.startsWith('inline')) bloc = bloc.parentElement;
            lignes.add(bloc);
        }
        for (const bloc of lignes) bloc.style.visibility = 'hidden';
        const cadre = hero.getBoundingClientRect();
        // Boutiques : hauteur relevée, puis liens rendus invisibles à leur place. La zone écartée
        // de la comparaison est la rangée des boutons, jusqu'au bord de la colonne de gauche.
        const boutiques = [...hero.querySelectorAll('a[aria-label*="Google Play"], a[aria-label*="App Store"]')];
        const hauteurs = boutiques.map((a) => Math.round(a.getBoundingClientRect().height * 100) / 100);
        for (const a of boutiques) a.style.visibility = 'hidden';
        const rangee = boutiques[0].parentElement.getBoundingClientRect();
        const colonne = boutiques[0].parentElement.parentElement.parentElement.getBoundingClientRect();
        const zoneBoutiques = {
            x: Math.floor(rangee.left) - 1,
            y: Math.floor(rangee.top - cadre.top) - 1,
            droite: Math.ceil(colonne.right) + 1,
            bas: Math.ceil(rangee.bottom - cadre.top) + 1,
        };
        // Cadre de l'animation, dans les coordonnées de l'image du hero (partie visible seulement).
        const a = document.querySelector('[data-hero-animation]').getBoundingClientRect();
        const zoneAnimation = {
            x: Math.max(0, Math.floor(a.left)),
            y: Math.max(0, Math.floor(a.top - cadre.top)),
            droite: Math.min(document.documentElement.clientWidth, Math.ceil(a.right)),
            bas: Math.ceil(a.bottom - cadre.top),
        };
        return { textes: lignes.size, boutiques: hauteurs, zoneBoutiques, zoneAnimation };
    }, NOMS.source);

/** Photographie stable de la zone du hero (trois photographies de suite identiques). */
async function stable(page, largeur, zone, etiquette) {
    let image = null;
    let identiques = 0;
    for (let essai = 0; essai < 12 && identiques < 2; essai++) {
        await terminerEntrees(page);
        await page.waitForTimeout(250);
        const suivante = await page.screenshot({
            clip: { x: 0, y: Math.round(zone.y), width: largeur, height: Math.round(zone.height) },
            animations: 'allow',
        });
        identiques = image && suivante.equals(image) ? identiques + 1 : 0;
        image = suivante;
    }
    if (identiques < 2) throw new Error(`${etiquette} : l'image du hero ne se stabilise pas`);
    return image;
}

async function photographier(largeur, etat) {
    const contexte = await navigateur.newContext({
        viewport: { width: largeur, height: 900 },
        deviceScaleFactor: 1,
        reducedMotion: etat === 'reduit' ? 'reduce' : 'no-preference',
    });
    const page = await contexte.newPage();
    if (etat === 'instant0') {
        // La scène ne démarre son horloge que dans un onglet visible : déclaré masqué,
        // elle reste arrêtée sur l'instant 0 de la boucle, exactement.
        await page.addInitScript(() => {
            Object.defineProperty(Document.prototype, 'visibilityState', { get: () => 'hidden' });
            Object.defineProperty(Document.prototype, 'hidden', { get: () => true });
        });
    }
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    // Les logos de la scène se chargent après le premier affichage (2,5 s au plus).
    await page.waitForTimeout(3200);
    await page.waitForLoadState('networkidle');
    await terminerEntrees(page);
    if (etat === 'instant0') {
        const instant = Number(await page.locator(SCENE).getAttribute('data-temps'));
        if (instant !== 0) throw new Error(`instant de la boucle : ${instant} ms au lieu de 0`);
    }
    await page.evaluate(() => document.fonts.ready);
    // Le reste de la page est retiré de l'affichage : le tramage du navigateur dépend de la
    // longueur de la page, et seul le hero doit compter dans la comparaison. Sa place et sa
    // taille sont relevées avant, et doivent rester les mêmes après.
    const avant = await page.locator('main > section').first().boundingBox();
    await page.addStyleTag({ content: 'main > section:first-of-type ~ *, footer { display: none !important; }' });
    const exclus = await masquerZonesExclues(page);
    const hauteurBoutique = largeur >= 768 ? 48 : 25;
    if (exclus.boutiques.length !== ZONES_EXCLUES.boutiques || exclus.boutiques.some((h) => h !== hauteurBoutique)) {
        throw new Error(`${etat} ${largeur} px : boutons des boutiques inattendus (${exclus.boutiques.join(', ')} px de haut, ${hauteurBoutique} attendus)`);
    }
    // (sur la version de départ, la légende en mouvement réduit ne portait pas le nom : elle
    // est invisible et sans effet sur l'image, le compte n'est donc contrôlé qu'en comparaison)
    if (!ENREGISTRER_HORS && exclus.textes !== ZONES_EXCLUES.textes[etat]) {
        throw new Error(`${etat} ${largeur} px : zones exclues inattendues (${exclus.textes} texte(s))`);
    }
    const zone = await page.locator('main > section').first().boundingBox();
    if (JSON.stringify(avant) !== JSON.stringify(zone)) throw new Error(`${etat} ${largeur} px : le hero change de place une fois isolé`);
    const avecAnimation = await stable(page, largeur, zone, `${etat} ${largeur} px`);
    // Puis l'animation retirée de l'affichage, à sa place : seul le reste du hero reste visible.
    await page.addStyleTag({ content: 'figure:has([data-hero-animation]) { visibility: hidden !important; }' });
    const sansAnimation = await stable(page, largeur, zone, `${etat} ${largeur} px sans animation`);
    const apres = await page.locator('main > section').first().boundingBox();
    if (JSON.stringify(apres) !== JSON.stringify(zone)) throw new Error(`${etat} ${largeur} px : le hero change de place sans l'animation`);
    await contexte.close();
    return { avecAnimation, sansAnimation, zoneBoutiques: exclus.zoneBoutiques, zoneAnimation: exclus.zoneAnimation };
}

/**
 * Compare deux PNG dans une page vide : taille, puis nombre de pixels différents.
 * `decoupe` : partie de la seconde image comparée à la première (zone de l'animation) ;
 * `ecartees` : zones de la seconde image écartées de la comparaison.
 */
async function comparer(reference, image, { decoupe = null, ecartees = [] } = {}) {
    const page = await navigateur.newPage();
    const resultat = await page.evaluate(
        async ([x, y, d, ecartees]) => {
            const lire = async (donnees, zone) => {
                const img = new Image();
                img.src = `data:image/png;base64,${donnees}`;
                await img.decode();
                const z = zone ?? { x: 0, y: 0, droite: img.naturalWidth, bas: img.naturalHeight };
                const toile = new OffscreenCanvas(z.droite - z.x, z.bas - z.y);
                const ctx = toile.getContext('2d');
                ctx.drawImage(img, -z.x, -z.y);
                return ctx.getImageData(0, 0, toile.width, toile.height);
            };
            const [p, q] = [await lire(x, null), await lire(y, d)];
            if (p.width !== q.width || p.height !== q.height) {
                return { taille: `${p.width}×${p.height} attendu, ${q.width}×${q.height} obtenu`, differents: -1 };
            }
            let differents = 0;
            for (let i = 0; i < p.data.length; i += 4) {
                const px = (i / 4) % p.width;
                const py = Math.floor(i / 4 / p.width);
                if (ecartees.some((z) => px >= z.x && px < z.droite && py >= z.y && py < z.bas)) continue;
                if (p.data[i] !== q.data[i] || p.data[i + 1] !== q.data[i + 1] || p.data[i + 2] !== q.data[i + 2] || p.data[i + 3] !== q.data[i + 3]) {
                    differents++;
                }
            }
            return { taille: `${p.width}×${p.height}`, differents };
        },
        [reference.toString('base64'), image.toString('base64'), decoupe, ecartees],
    );
    await page.close();
    return resultat;
}

/** Découpe une zone d'un PNG (pour enregistrer la référence de la zone de l'animation). */
async function decouper(image, zone) {
    const page = await navigateur.newPage();
    const base64 = await page.evaluate(
        async ([donnees, z]) => {
            const img = new Image();
            img.src = `data:image/png;base64,${donnees}`;
            await img.decode();
            const toile = new OffscreenCanvas(z.droite - z.x, z.bas - z.y);
            toile.getContext('2d').drawImage(img, -z.x, -z.y);
            const blob = await toile.convertToBlob({ type: 'image/png' });
            const octets = new Uint8Array(await blob.arrayBuffer());
            let texte = '';
            for (const o of octets) texte += String.fromCharCode(o);
            return btoa(texte);
        },
        [image.toString('base64'), zone],
    );
    await page.close();
    return Buffer.from(base64, 'base64');
}

let echecs = 0;
const signaler = (ok, message) => {
    if (!ok) echecs++;
    console.log(`${ok ? 'ok   ' : 'ÉCHEC'} ${message}`);
};

/**
 * Plan de l'animation, qui commande chacune de ses images : orbite publiée (centre, demi-axes,
 * réduction, décalage), et pour chaque tuile de l'orbite et de la grille, chaque texte, la tuile
 * du logo et la légende : attributs data-*, style hors transformation et opacité (seules à
 * varier avec le temps), et image (adresse, largeurs, sizes). Relevé exact, sans dépendre de
 * l'instant de la boucle.
 */
async function releverPlan(largeur) {
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 }, deviceScaleFactor: 1 });
    const page = await contexte.newPage();
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3200);
    await page.waitForLoadState('networkidle');
    const plan = await page.evaluate((sel) => {
        const cadre = document.querySelector(sel);
        const variables = new Set(['transform', 'opacity', 'will-change']);
        const style = (el) =>
            [...el.style]
                .filter((p) => !variables.has(p))
                .map((p) => `${p}:${el.style.getPropertyValue(p)}`)
                .join(';');
        const donnees = (el) =>
            Object.entries(el.dataset)
                .filter(([k]) => !['temps', 'scene', 'etat'].includes(k))
                .map(([k, v]) => `${k}=${v}`)
                .join(' ');
        const image = (el) => {
            const i = el.tagName === 'IMG' ? el : el.querySelector('img');
            return i ? [i.getAttribute('src'), i.getAttribute('srcset'), i.getAttribute('sizes'), style(i)].join(' | ') : '';
        };
        const elements = [...cadre.querySelectorAll('[data-tuile], [data-grille], [data-titre], [data-phrase], [data-entete], [data-legende-finale], [data-tuile-application]')];
        return {
            orbite: cadre.querySelector('[data-calque-logos]')?.dataset.orbite ?? null,
            // style de l'élément et de ses enfants (flou du plan arrière, marge du logo)
            elements: elements.map((el) => `${el.tagName} [${donnees(el)}] {${[el, ...el.querySelectorAll('*')].map(style).join(' / ')}} ${image(el)} « ${el.textContent.trim()} »`),
        };
    }, SCENE);
    await contexte.close();
    return plan;
}

if (!ENREGISTRER_V025) for (const etat of ['reduit', 'instant0']) {
    for (const largeur of LARGEURS) {
        const ref16 = join(DOSSIER, `hero-${etat}-${largeur}.png`);
        const refHors = join(DOSSIER, `hors-animation-${etat}-${largeur}.png`);
        const refAnimation = join(DOSSIER, `animation-${etat}-${largeur}.png`);
        let photo = await photographier(largeur, etat);
        if (ENREGISTRER_HORS) {
            writeFileSync(refHors, photo.sansAnimation);
            console.log(`enregistré hors animation ${etat} ${largeur} px`);
            continue;
        }
        if (ENREGISTRER_ANIMATION) {
            writeFileSync(refAnimation, await decouper(photo.avecAnimation, photo.zoneAnimation));
            console.log(`enregistré zone de l'animation ${etat} ${largeur} px`);
            continue;
        }
        const manquantes = [ref16, refHors, refAnimation].filter((f) => !existsSync(f));
        if (manquantes.length) {
            signaler(false, `${etat} ${largeur} px : référence(s) absente(s) : ${manquantes.join(', ')}`);
            continue;
        }
        // Le tramage de l'image de la scène varie parfois de quelques pixels d'un chargement à
        // l'autre, sur un code inchangé. Un écart est donc repris sur un nouveau chargement,
        // deux fois au plus : un vrai changement du hero échoue à chaque fois.
        const mesurer = async (p) => ({
            v016: await comparer(readFileSync(ref16), p.avecAnimation, { ecartees: [p.zoneBoutiques, p.zoneAnimation] }),
            hors: await comparer(readFileSync(refHors), p.sansAnimation, { ecartees: [p.zoneBoutiques] }),
            animation: await comparer(readFileSync(refAnimation), p.avecAnimation, { decoupe: p.zoneAnimation }),
        });
        let r = await mesurer(photo);
        let reprises = 0;
        while ((r.v016.differents || r.hors.differents || r.animation.differents) && reprises < 2) {
            reprises++;
            photo = await photographier(largeur, etat);
            r = await mesurer(photo);
        }
        const dire = (c) => (c.differents < 0 ? `taille ${c.taille}` : `${c.differents} pixel(s) différent(s)`);
        const apres = reprises ? ` (après ${reprises} reprise(s))` : '';
        signaler(r.v016.differents === 0, `${etat} ${largeur} px : hero hors du cadre de l'animation identique à la v0.16 (${dire(r.v016)})${apres}`);
        signaler(r.hors.differents === 0, `${etat} ${largeur} px : hero sans l'animation identique à la v0.23 (${dire(r.hors)})${apres}`);
        signaler(r.animation.differents === 0, `${etat} ${largeur} px : zone de l'animation identique à sa référence (${dire(r.animation)})${apres}`);
        if ((r.v016.differents || r.hors.differents || r.animation.differents) && process.env.SORTIE_ECARTS) {
            mkdirSync(process.env.SORTIE_ECARTS, { recursive: true });
            writeFileSync(join(process.env.SORTIE_ECARTS, `hero-${etat}-${largeur}.png`), photo.avecAnimation);
            writeFileSync(join(process.env.SORTIE_ECARTS, `hors-animation-${etat}-${largeur}.png`), photo.sansAnimation);
        }
    }
}
// 4. Animation à 768 px et plus : plan identique à celui de la v0.25.
if (!ENREGISTRER_HORS && !ENREGISTRER_ANIMATION) {
    for (const largeur of LARGEURS_V025) {
        const plan = await releverPlan(largeur);
        const ref = join(DOSSIER, `animation-v025-plan-${largeur}.json`);
        if (ENREGISTRER_V025) {
            writeFileSync(ref, JSON.stringify(plan, null, 1) + '\n');
            console.log(`enregistré plan de l'animation ${largeur} px (${plan.elements.length} éléments)`);
            continue;
        }
        if (!existsSync(ref)) {
            signaler(false, `plan ${largeur} px : référence absente : ${ref}`);
            continue;
        }
        const attendu = JSON.parse(readFileSync(ref, 'utf8'));
        const ecarts = [];
        if (plan.orbite !== attendu.orbite) ecarts.push(`orbite ${plan.orbite} au lieu de ${attendu.orbite}`);
        if (plan.elements.length !== attendu.elements.length) ecarts.push(`${plan.elements.length} éléments au lieu de ${attendu.elements.length}`);
        plan.elements.forEach((e, i) => e !== attendu.elements[i] && ecarts.push(`« ${e.slice(0, 120)} » au lieu de « ${(attendu.elements[i] ?? '').slice(0, 120)} »`));
        signaler(
            ecarts.length === 0,
            `${largeur} px : animation identique à la v0.25 (orbite, ${plan.elements.length} tuiles, textes et images)${ecarts.length ? ` : ${ecarts.slice(0, 3).join(' ; ')}` : ''}`,
        );
    }
}
await navigateur.close();
if (!ENREGISTRER_HORS && !ENREGISTRER_ANIMATION && !ENREGISTRER_V025) {
    console.log(echecs ? `${echecs} comparaison(s) en échec.` : 'Hero identique au pixel près hors de l\'animation, aux six largeurs et dans les deux états ; zone de l\'animation conforme à sa référence.');
}
process.exit(echecs ? 1 : 0);
