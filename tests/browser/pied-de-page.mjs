/**
 * Pied de page : compact sur mobile, inchangé sur ordinateur.
 *
 * 1. Ordinateur (768, 1280 et 1440 px) : le pied de page est comparé, pixel par
 *    pixel, à la référence enregistrée sur la version v0.16 du site
 *    (tests/browser/reference/pied/), sur chacune des cinq pages, hors les deux
 *    lignes qui portent le nom de l'application. Même méthode
 *    que hero-identique.mjs : mouvement réduit, reste de la page retiré de
 *    l'affichage, image retenue une fois au repos.
 * 2. Mobile (360, 390 et 412 px), sur chacune des cinq pages : hauteur de
 *    HAUTEUR_MAX au plus, aucun débordement horizontal, liens attendus et dans
 *    l'ordre, cibles de 44 px de haut au moins et sans chevauchement, textes de
 *    14 px au moins (13 px pour la ligne finale), contraste AA mesuré sur le
 *    fond réellement peint, aucun lien « # ».
 * 3. Liens internes du pied de page : aucune page ni ancre absente.
 *
 *   node tests/browser/pied-de-page.mjs --enregistrer   références de l'ordinateur
 *   node tests/browser/pied-de-page.mjs                 contrôles
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR,
 * CHROMIUM_PATH, REFERENCE_PIED (dossier des références), LIEN_CONNEXION et
 * LIEN_INSCRIPTION (valeurs de config/vitrine.php sur le serveur testé).
 */
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ici = dirname(fileURLToPath(import.meta.url));
const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');

const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:8190').replace(/\/$/, '');
const DOSSIER = process.env.REFERENCE_PIED ?? join(ici, 'reference', 'pied');
const ENREGISTRER = process.argv.includes('--enregistrer');
const PAGES = ['/', '/services', '/transactions', '/help', '/a-propos'];
const ORDINATEUR = [768, 1280, 1440];
const MOBILE = [360, 390, 412];
const HAUTEUR_MAX = 450;
const CONNEXION = process.env.LIEN_CONNEXION ?? 'https://cps.kinpaycash.com/login';
const INSCRIPTION = process.env.LIEN_INSCRIPTION ?? 'https://cps.kinpaycash.com/inscription';

/** Liens du pied de page sur mobile, dans l'ordre de lecture (colonne 1, puis colonne 2). */
const LIENS_MOBILE = [
    ['Services', '/services'],
    ['Transactions', '/transactions'],
    ['À propos', '/a-propos'],
    ["Centre d'aide", '/help'],
    ['Contact', '/help#contact'],
    ['Créer un compte', INSCRIPTION],
    ['Se connecter', CONNEXION],
];

let echecs = 0;
function verifier(condition, libelle, detail = '') {
    if (!condition) echecs++;
    console.log(`${condition ? 'ok   ' : 'ÉCHEC'} ${libelle}${detail ? ` : ${detail}` : ''}`);
}

const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function ouvrir(largeur, chemin) {
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await contexte.newPage();
    await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
    const hauteur = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= hauteur; y += 500) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
        await page.waitForTimeout(40);
    }
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await page.waitForTimeout(700);
    await page.evaluate(() => document.fonts.ready);
    return { contexte, page };
}

/** Entrées ponctuelles terminées, boucles arrêtées sur leur première image. */
const figer = (page) =>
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

/** Photographie du pied de page seul, une fois au repos (trois images de suite identiques). */
async function photographier(largeur, chemin) {
    const { contexte, page } = await ouvrir(largeur, chemin);
    await page.addStyleTag({ content: 'main > :not(footer) { display: none !important; }' });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    // Branche logos-nom : le nom de l'application change. Les deux lignes du pied de page qui le
    // portent (phrase de présentation, copyright) sont rendues invisibles, à leur place ; le
    // reste est comparé. Un retour à la ligne de plus déplacerait la suite et ferait échouer le test.
    const lignes = await page.evaluate((motif) => {
        const nom = new RegExp(motif);
        const blocs = new Set();
        for (const el of document.querySelectorAll('footer *')) {
            if (el.getBoundingClientRect().height === 0) continue;
            if (![...el.childNodes].some((n) => n.nodeType === 3 && nom.test(n.textContent))) continue;
            let bloc = el;
            while (getComputedStyle(bloc).display.startsWith('inline')) bloc = bloc.parentElement;
            blocs.add(bloc);
        }
        for (const bloc of blocs) bloc.style.visibility = 'hidden';
        return blocs.size;
    }, `${['L-Kin', 'Pay'].join('')}|KinPay Cash`);
    if (lignes !== 2) throw new Error(`${chemin} @ ${largeur} : ${lignes} ligne(s) portant le nom, 2 attendues`);
    let image = null;
    let identiques = 0;
    for (let essai = 0; essai < 12 && identiques < 2; essai++) {
        await figer(page);
        await page.waitForTimeout(250);
        const suivante = await page.locator('footer').screenshot({ animations: 'allow' });
        identiques = image && suivante.equals(image) ? identiques + 1 : 0;
        image = suivante;
    }
    await contexte.close();
    if (identiques < 2) throw new Error(`${chemin} @ ${largeur} : l'image du pied de page ne se stabilise pas`);
    return image;
}

/** Compare deux PNG dans une page vide : taille, puis nombre de pixels différents. */
async function comparer(a, b) {
    const page = await navigateur.newPage();
    const resultat = await page.evaluate(
        async ([x, y]) => {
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
                if (p.data[i] !== q.data[i] || p.data[i + 1] !== q.data[i + 1] || p.data[i + 2] !== q.data[i + 2] || p.data[i + 3] !== q.data[i + 3]) differents++;
            }
            return { taille: `${p.width}×${p.height}`, differents };
        },
        [a.toString('base64'), b.toString('base64')],
    );
    await page.close();
    return resultat;
}

/** Une référence par page et par largeur : le tramage du texte varie légèrement d'une page à l'autre. */
const NOMS = { '/': 'accueil', '/services': 'services', '/transactions': 'transactions', '/help': 'aide', '/a-propos': 'a-propos' };
const fichierReference = (chemin, largeur) => join(DOSSIER, `pied-${NOMS[chemin]}-${largeur}.png`);

// 1. Ordinateur : identique à la référence, sur chaque page.
if (ENREGISTRER) {
    mkdirSync(DOSSIER, { recursive: true });
    for (const largeur of ORDINATEUR) {
        for (const chemin of PAGES) {
            writeFileSync(fichierReference(chemin, largeur), await photographier(largeur, chemin));
            console.log(`enregistré ${chemin} @ ${largeur}`);
        }
    }
    await navigateur.close();
    process.exit(0);
}

console.log('1. Ordinateur : pied de page identique à la référence');
for (const largeur of ORDINATEUR) {
    for (const chemin of PAGES) {
        const fichier = fichierReference(chemin, largeur);
        if (!existsSync(fichier)) {
            verifier(false, `${chemin} @ ${largeur} : référence présente`);
            continue;
        }
        const reference = readFileSync(fichier);
        // Comme pour le hero, un écart est repris sur un nouveau chargement, deux fois au plus :
        // un vrai changement échoue à chaque fois.
        let { taille, differents } = await comparer(reference, await photographier(largeur, chemin));
        let reprises = 0;
        while (differents !== 0 && reprises < 2) {
            reprises++;
            ({ taille, differents } = await comparer(reference, await photographier(largeur, chemin)));
        }
        verifier(
            differents === 0,
            `${chemin} @ ${largeur} : ${taille}, ${differents === 0 ? 'aucun pixel différent' : differents < 0 ? 'taille différente' : `${differents} pixel(s) différent(s)`}${reprises ? ` (${reprises} reprise(s))` : ''}`,
        );
    }
}

// 2. Mobile : hauteur, liens, cibles, textes et contraste.
console.log('\n2. Mobile : pied de page compact');
const internes = new Set();
for (const largeur of MOBILE) {
    for (const chemin of PAGES) {
        const { contexte, page } = await ouvrir(largeur, chemin);
        await figer(page);
        const pied = page.locator('footer');
        const etat = await pied.evaluate((racine) => {
            const cadre = racine.getBoundingClientRect();
            const visible = (el) => {
                const r = el.getBoundingClientRect();
                return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
            };
            const liens = [...racine.querySelectorAll('a, button')].filter(visible).map((a) => {
                const r = a.getBoundingClientRect();
                return {
                    texte: a.textContent.replace(/\s+/g, ' ').trim(),
                    href: a.getAttribute('href'),
                    taille: parseFloat(getComputedStyle(a).fontSize),
                    cadre: [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 100) / 100),
                };
            });
            const derniere = racine.querySelector(':scope > div > :last-child');
            const textes = [];
            for (const el of racine.querySelectorAll('*')) {
                if (!visible(el) || el.closest('[aria-hidden="true"]') || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
                const sonde = document.createElement('canvas').getContext('2d');
                sonde.fillStyle = getComputedStyle(el).color;
                sonde.fillRect(0, 0, 1, 1);
                const [rr, gg, bb, aa] = sonde.getImageData(0, 0, 1, 1).data;
                const cadres = [];
                for (const n of el.childNodes) {
                    if (n.nodeType !== 3 || !n.textContent.trim()) continue;
                    const plage = document.createRange();
                    plage.selectNodeContents(n);
                    for (const c of plage.getClientRects()) cadres.push([c.left - cadre.left, c.top - cadre.top, c.width, c.height]);
                }
                textes.push({
                    texte: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 34),
                    taille: parseFloat(getComputedStyle(el).fontSize),
                    graisse: parseInt(getComputedStyle(el).fontWeight, 10),
                    finale: derniere.contains(el),
                    lignes: cadres.length,
                    couleur: [rr, gg, bb, aa / 255],
                    cadres,
                });
            }
            const logo = [...racine.querySelectorAll('img')].find(visible);
            return {
                hauteur: Math.round(cadre.height * 10) / 10,
                largeurs: [document.documentElement.scrollWidth, innerWidth],
                logo: logo ? Math.round(logo.getBoundingClientRect().height) : 0,
                titres: [...racine.querySelectorAll('h2, h3, h4')].filter(visible).length,
                liens,
                textes,
            };
        });
        const cle = `${chemin} @ ${largeur}`;
        verifier(etat.hauteur <= HAUTEUR_MAX, `${cle} : hauteur de ${HAUTEUR_MAX} px au plus`, `${etat.hauteur} px`);
        verifier(etat.largeurs[0] <= etat.largeurs[1], `${cle} : aucun débordement horizontal`);
        verifier(etat.logo >= 36 && etat.logo <= 44 && etat.titres === 0, `${cle} : logo réduit (${etat.logo} px), aucun titre de colonne`);
        verifier(
            JSON.stringify(etat.liens.map((l) => [l.texte, l.href])) === JSON.stringify(LIENS_MOBILE),
            `${cle} : sept liens attendus, dans l'ordre`,
            JSON.stringify(etat.liens.map((l) => l.texte)),
        );
        const basses = etat.liens.filter((l) => l.cadre[3] - l.cadre[1] < 44 || l.cadre[2] - l.cadre[0] < 44);
        verifier(basses.length === 0, `${cle} : cibles de 44 px au moins`, basses.map((l) => `${l.texte} ${Math.round(l.cadre[3] - l.cadre[1])}`).join(' | '));
        const chevauchements = [];
        etat.liens.forEach((a, i) =>
            etat.liens.slice(i + 1).forEach((b) => {
                if (a.cadre[0] < b.cadre[2] && b.cadre[0] < a.cadre[2] && a.cadre[1] < b.cadre[3] && b.cadre[1] < a.cadre[3]) chevauchements.push(`${a.texte} / ${b.texte}`);
            }),
        );
        verifier(chevauchements.length === 0, `${cle} : aucun chevauchement de cibles`, chevauchements.join(' | '));
        // Cibles obtenues par remplissage : les liens d'une colonne se touchent, sans marge vide entre eux.
        const colonnes = new Map();
        for (const l of etat.liens) colonnes.set(l.cadre[0], [...(colonnes.get(l.cadre[0]) ?? []), l]);
        const vides = [...colonnes.values()].flatMap((liste) => liste.slice(1).filter((l, i) => Math.abs(l.cadre[1] - liste[i].cadre[3]) > 0.5).map((l) => l.texte));
        verifier(colonnes.size === 2 && vides.length === 0, `${cle} : deux colonnes, liens jointifs (hauteur obtenue par remplissage)`, vides.join(' | '));
        const petits = etat.textes.filter((t) => t.taille < (t.finale ? 13 : 14));
        verifier(petits.length === 0, `${cle} : textes de 14 px au moins, 13 px pour la ligne finale`, petits.map((t) => `${t.texte} ${t.taille}`).join(' | '));
        const longs = etat.textes.filter((t) => !t.finale && t.lignes > 1);
        verifier(longs.length === 0, `${cle} : phrase et liens sur une ligne`, longs.map((t) => t.texte).join(' | '));
        const dieses = etat.liens.filter((l) => !l.href || l.href === '#');
        verifier(dieses.length === 0, `${cle} : aucun lien « # »`);
        for (const l of etat.liens) if (l.href?.startsWith('/')) internes.add(l.href);

        // Contraste sur le fond réellement peint : le pied de page photographié sans son texte.
        await page.addStyleTag({ content: 'footer * { color: transparent !important; text-decoration-color: transparent !important; } footer svg, footer img { visibility: hidden !important; }' });
        const image = (await pied.screenshot({ animations: 'disabled' })).toString('base64');
        const ratios = await page.evaluate(
            async ({ image, textes }) => {
                const img = new Image();
                img.src = `data:image/png;base64,${image}`;
                await img.decode();
                const toile = new OffscreenCanvas(img.naturalWidth, img.naturalHeight);
                const ctx = toile.getContext('2d');
                ctx.drawImage(img, 0, 0);
                const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
                const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
                return textes.map((t) => {
                    let pire = Infinity;
                    for (const [x, y, w, h] of t.cadres) {
                        const zone = ctx.getImageData(Math.max(0, Math.floor(x)), Math.max(0, Math.floor(y)), Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h))).data;
                        for (let i = 0; i < zone.length; i += 4) {
                            const fond = [zone[i], zone[i + 1], zone[i + 2]];
                            const [r, g, b, a] = t.couleur;
                            const peint = [r, g, b].map((c, k) => c * a + fond[k] * (1 - a));
                            const [l1, l2] = [lum(peint), lum(fond)];
                            pire = Math.min(pire, (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05));
                        }
                    }
                    return { texte: t.texte, ratio: Math.round(pire * 100) / 100 };
                });
            },
            { image, textes: etat.textes },
        );
        const faibles = ratios.filter((r) => r.ratio < 4.5);
        const plusFaible = ratios.reduce((a, b) => (a.ratio <= b.ratio ? a : b));
        verifier(faibles.length === 0, `${cle} : contraste AA des ${ratios.length} textes (plus faible : ${plusFaible.ratio})`, faibles.map((r) => `${r.texte} ${r.ratio}`).join(' | '));
        await contexte.close();
    }
}

// 3. Liens internes du pied de page, sur mobile comme sur ordinateur.
console.log('\n3. Liens internes');
{
    const { contexte, page } = await ouvrir(1440, '/');
    for (const href of await page.$$eval('footer a', (as) => as.map((a) => a.getAttribute('href')))) if (href?.startsWith('/')) internes.add(href);
    const morts = [];
    for (const href of internes) {
        const [chemin, ancre] = href.split('#');
        const reponse = await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
        if (reponse.status() !== 200) morts.push(`${href} (${reponse.status()})`);
        else if (ancre && !(await page.evaluate((id) => !!document.getElementById(id), ancre))) morts.push(`${href} (ancre absente)`);
    }
    verifier(morts.length === 0, `${internes.size} liens internes distincts, aucun mort`, morts.join(' | '));
    await contexte.close();
}

await navigateur.close();
console.log(echecs ? `\n${echecs} contrôle(s) en échec.` : '\nTous les contrôles du pied de page sont réussis.');
process.exit(echecs ? 1 : 0);
