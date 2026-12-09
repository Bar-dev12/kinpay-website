/**
 * Hero de l'accueil inchangé, au pixel près.
 *
 * La zone du hero (première section de la page) est photographiée à 360, 390,
 * 412, 768, 1280 et 1440 px, dans deux états stables :
 *   - en mouvement réduit (image fixe) ;
 *   - à l'instant 0 de la boucle : la scène, qui ne joue que dans un onglet
 *     visible, est tenue à l'arrêt sur sa première image.
 * Chaque image est comparée, pixel par pixel, à la référence enregistrée sur la
 * version v0.16 du site (tests/browser/reference/hero/). Le moindre pixel
 * différent, ou une taille différente, fait échouer le test.
 *
 * Depuis la branche logos-nom, deux sortes de zones sont exclues, et elles seules :
 * les textes du hero qui portent le nom de l'application, et les pastilles de logos de
 * l'orbite, dont la géométrie est comparée à part (voir ZONES_EXCLUES). Depuis la
 * branche style-sections, une troisième : les deux boutons des boutiques, remplacés par
 * les badges fournis par Patrick ; leur hauteur reste celle des anciens boutons
 * (25 px, 48 px dès 768 px), contrôlée à part. Tout le reste est comparé à la v0.16.
 *
 * Pour que seul le hero compte, le reste de la page est retiré de l'affichage
 * au moment de la photographie, et l'image n'est retenue qu'une fois au repos
 * (trois photographies de suite identiques).
 *
 *   node tests/browser/hero-identique.mjs --enregistrer   images de référence
 *   node tests/browser/hero-identique.mjs                 comparaison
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
const ENREGISTRER = process.argv.includes('--enregistrer');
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
 * Zones exclues de la comparaison (branche logos-nom, décision de Patrick) : le nom de
 * l'application et les logos de services changent dans le hero, et eux seuls.
 *   - Textes : les éléments du hero dont le texte propre contient le nom (la phrase de
 *     présentation et la ligne de téléchargement). Ils sont rendus invisibles mais gardent
 *     leur place : un retour à la ligne de plus ou de moins déplacerait le reste du hero
 *     et ferait échouer la comparaison.
 *   - Logos : les pastilles de l'orbite. Elles sont retirées de l'image, car le navigateur
 *     trame toute la rangée un peu différemment selon qu'une pastille porte une image ou un
 *     nom (écarts d'un niveau sur 255, à géométrie strictement égale). En échange, la place,
 *     la taille et l'opacité de chaque pastille sont relevées au centième de pixel et
 *     comparées à celles de la v0.16 (fichiers .json à côté des images de référence).
 * Le nombre de zones masquées est contrôlé : deux lignes de texte (trois quand les deux
 * scènes jouent : la légende pour lecteur d'écran, invisible, commence alors par le nom),
 * et seize pastilles (huit moyens de paiement, sur les deux plans de l'orbite).
 *   - Boutiques (branche style-sections, décision de Patrick) : les deux liens de
 *     téléchargement, rendus invisibles à leur place. Leur hauteur est relevée et doit
 *     rester celle des anciens boutons, pour que rien d'autre ne bouge dans le hero.
 */
const NOMS = new RegExp(`${['L-Kin', 'Pay'].join('')}|KinPay Cash`);
const ZONES_EXCLUES = { textes: { reduit: 2, instant0: 3 }, pastilles: 16, boutiques: 2 };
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
        // Pastilles : place, taille et opacité relevées, puis pastilles retirées de l'image.
        const cadre = hero.getBoundingClientRect();
        const pastilles = [...hero.querySelectorAll('[data-hero-animation] [data-logo]')].map((el) => {
            const r = el.getBoundingClientRect();
            const arrondi = (v) => Math.round(v * 100) / 100;
            return [el.dataset.logo, el.dataset.plan, arrondi(r.left - cadre.left), arrondi(r.top - cadre.top), arrondi(r.width), arrondi(r.height), Number(getComputedStyle(el).opacity)];
        });
        for (const el of hero.querySelectorAll('[data-hero-animation] [data-logo]')) el.style.visibility = 'hidden';
        // Boutiques : hauteur relevée, puis liens rendus invisibles à leur place. La zone écartée
        // de la comparaison est la rangée des boutons, jusqu'au bord de la colonne de gauche :
        // elle couvre les anciens boutons comme les nouveaux badges.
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
        return { textes: lignes.size, pastilles, boutiques: hauteurs, zoneBoutiques };
    }, NOMS.source);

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
    if (exclus.textes !== ZONES_EXCLUES.textes[etat] || exclus.pastilles.length !== ZONES_EXCLUES.pastilles) {
        throw new Error(`${etat} ${largeur} px : zones exclues inattendues (${exclus.textes} texte(s), ${exclus.pastilles.length} pastille(s))`);
    }
    const zone = await page.locator('main > section').first().boundingBox();
    if (JSON.stringify(avant) !== JSON.stringify(zone)) throw new Error(`${etat} ${largeur} px : le hero change de place une fois isolé`);
    // L'image est retenue une fois au repos : trois photographies de suite identiques.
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
    await contexte.close();
    if (identiques < 2) throw new Error(`${etat} ${largeur} px : l'image du hero ne se stabilise pas`);
    return { image, pastilles: exclus.pastilles, zoneBoutiques: exclus.zoneBoutiques };
}

/** Compare deux PNG dans une page vide : taille, puis nombre de pixels différents hors de la zone écartée. */
async function comparer(a, b, ecartee) {
    const page = await navigateur.newPage();
    const resultat = await page.evaluate(
        async ([x, y, z]) => {
            const lire = async (donnees) => {
                const image = new Image();
                image.src = `data:image/png;base64,${donnees}`;
                await image.decode();
                const toile = new OffscreenCanvas(image.naturalWidth, image.naturalHeight);
                const ctx = toile.getContext('2d');
                ctx.drawImage(image, 0, 0);
                return ctx.getImageData(0, 0, toile.width, toile.height);
            };
            const [p, q] = [await lire(x), await lire(y)];
            if (p.width !== q.width || p.height !== q.height) {
                return { taille: `${p.width}×${p.height} attendu, ${q.width}×${q.height} obtenu`, differents: -1 };
            }
            let differents = 0;
            for (let i = 0; i < p.data.length; i += 4) {
                const px = (i / 4) % p.width;
                const py = Math.floor(i / 4 / p.width);
                if (px >= z.x && px < z.droite && py >= z.y && py < z.bas) continue;
                if (p.data[i] !== q.data[i] || p.data[i + 1] !== q.data[i + 1] || p.data[i + 2] !== q.data[i + 2] || p.data[i + 3] !== q.data[i + 3]) {
                    differents++;
                }
            }
            return { taille: `${p.width}×${p.height}`, differents };
        },
        [a.toString('base64'), b.toString('base64'), ecartee],
    );
    await page.close();
    return resultat;
}

let echecs = 0;
if (ENREGISTRER) mkdirSync(DOSSIER, { recursive: true });
for (const etat of ['reduit', 'instant0']) {
    for (const largeur of LARGEURS) {
        const fichier = join(DOSSIER, `hero-${etat}-${largeur}.png`);
        const geometrie = join(DOSSIER, `hero-${etat}-${largeur}.json`);
        const { image, pastilles, zoneBoutiques } = await photographier(largeur, etat);
        if (ENREGISTRER) {
            writeFileSync(fichier, image);
            writeFileSync(geometrie, JSON.stringify(pastilles) + '\n');
            console.log(`enregistré ${etat} ${largeur} px`);
            continue;
        }
        if (!existsSync(fichier)) {
            echecs++;
            console.log(`ÉCHEC ${etat} ${largeur} px : référence absente`);
            continue;
        }
        // Le tramage de l'image de la scène varie parfois de quelques pixels d'un chargement à
        // l'autre, sur un code inchangé. Un écart est donc repris sur un nouveau chargement,
        // deux fois au plus : un vrai changement du hero échoue à chaque fois.
        let { taille, differents } = await comparer(readFileSync(fichier), image, zoneBoutiques);
        let reprises = 0;
        while (differents !== 0 && reprises < 2) {
            reprises++;
            const nouvelle = await photographier(largeur, etat);
            ({ taille, differents } = await comparer(readFileSync(fichier), nouvelle.image, nouvelle.zoneBoutiques));
        }
        const attendues = existsSync(geometrie) ? readFileSync(geometrie, 'utf8').trim() : '';
        if (attendues !== JSON.stringify(pastilles)) {
            echecs++;
            console.log(`ÉCHEC ${etat} ${largeur} px : place ou taille des pastilles de logos différente`);
        }
        if (differents === 0) {
            console.log(`ok    ${etat} ${largeur} px : ${taille}, aucun pixel différent, ${pastilles.length} pastilles en place${reprises ? ` (après ${reprises} reprise(s))` : ''}`);
        } else {
            echecs++;
            console.log(`ÉCHEC ${etat} ${largeur} px : ${differents < 0 ? `taille ${taille}` : `${differents} pixel(s) différent(s)`}`);
            if (process.env.SORTIE_ECARTS) {
                mkdirSync(process.env.SORTIE_ECARTS, { recursive: true });
                writeFileSync(join(process.env.SORTIE_ECARTS, `hero-${etat}-${largeur}.png`), image);
            }
        }
    }
}
await navigateur.close();
if (!ENREGISTRER) console.log(echecs ? `${echecs} image(s) différente(s).` : 'Hero identique au pixel près, aux six largeurs et dans les deux états.');
process.exit(echecs ? 1 : 0);
