/**
 * Pages du site : contrôles de finition.
 *
 * Pour chaque page du menu (Accueil, Services, Transactions, Aide, À propos) :
 *   - réponse 200, un seul h1, titre et description présents (et propres à la page) ;
 *   - aucune erreur de console, aucune image en échec ;
 *   - aucun débordement horizontal à 360, 390, 412, 768, 1280 et 1440 px ;
 *   - aucun lien interne mort (page et ancre), aucun lien « # » ;
 *   - liens vers l'application ou vers une boutique d'applications : uniquement
 *     ceux de config/vitrine.php (le hero de l'accueil, inchangé, garde ses deux
 *     liens de boutiques) ; les autres liens extérieurs sont ceux, déjà en place,
 *     du bloc de contact de l'Aide (WhatsApp et plan, tirés de config/company.ts) ;
 *   - blocs ajoutés (data-bloc) et pied de page : textes d'au moins 13 px et
 *     cibles de toucher d'au moins 44 px ;
 *   - pied de page sur mobile : contraste AA de chaque texte sur le fond réellement peint.
 * Et : /about redirige vers /a-propos, une adresse inconnue répond 404 en français.
 *
 *   node tests/browser/pages.mjs
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR,
 * CHROMIUM_PATH, LIEN_CONNEXION et LIEN_INSCRIPTION (valeurs de
 * config/vitrine.php sur le serveur testé), LIENS_EXTERIEURS (autres adresses
 * réglées sur le serveur testé : boutiques, pages légales, réseaux ; séparées
 * par des virgules).
 */
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');

const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:8190').replace(/\/$/, '');
const PAGES = ['/', '/services', '/transactions', '/help', '/a-propos'];
const LARGEURS = [360, 390, 412, 768, 1280, 1440];
const CONFIG = [
    process.env.LIEN_CONNEXION ?? 'https://cps.kinpaycash.com/login',
    process.env.LIEN_INSCRIPTION ?? 'https://cps.kinpaycash.com/inscription',
    ...(process.env.LIENS_EXTERIEURS ?? '').split(',').filter(Boolean),
];

/** Liens du bloc de contact de l'Aide, conservé tel quel (resources/js/config/company.ts). */
const CONTACT = /^https:\/\/(wa\.me|maps\.google\.com)\//;

let echecs = 0;
function verifier(condition, libelle, detail = '') {
    if (!condition) echecs++;
    console.log(`${condition ? 'ok   ' : 'ÉCHEC'} ${libelle}${detail ? ` : ${detail}` : ''}`);
}

const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function ouvrir(largeur) {
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 }, reducedMotion: 'reduce' });
    const page = await contexte.newPage();
    const erreurs = [];
    const imagesEnEchec = [];
    page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
    page.on('pageerror', (e) => erreurs.push(e.message));
    page.on('response', (r) => {
        if (r.status() >= 400 && r.request().resourceType() === 'image') imagesEnEchec.push(`${r.status()} ${new URL(r.url()).pathname}`);
    });
    return { contexte, page, erreurs, imagesEnEchec };
}

async function parcourir(page) {
    const hauteur = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= hauteur; y += 500) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
        await page.waitForTimeout(60);
    }
    await page.waitForTimeout(600);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(300);
}

// 1. Chaque page, à 1440 px : réponse, balises, console, images, liens.
console.log('1. Réponse, balises, console, images et liens');
const titres = new Set();
const descriptions = new Set();
const internes = new Map();
for (const chemin of PAGES) {
    const { contexte, page, erreurs, imagesEnEchec } = await ouvrir(1440);
    const reponse = await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
    await parcourir(page);
    const etat = await page.evaluate(() => ({
        h1: document.querySelectorAll('h1').length,
        titre: document.title,
        description: document.querySelector('meta[name="description"]')?.content ?? '',
        descriptions: document.querySelectorAll('meta[name="description"]').length,
        langue: document.documentElement.lang,
        imagesVides: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute('src')),
        sansAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).map((i) => i.getAttribute('src')),
        liens: [...document.querySelectorAll('a')].map((a) => ({
            href: a.getAttribute('href'),
            texte: (a.getAttribute('aria-label') || a.textContent).replace(/\s+/g, ' ').trim().slice(0, 40),
            hero: !!a.closest('main > section:first-of-type'),
        })),
    }));
    verifier(reponse.status() === 200, `${chemin} : réponse 200`, String(reponse.status()));
    verifier(etat.h1 === 1, `${chemin} : un seul h1`, String(etat.h1));
    verifier(etat.titre.length > 0 && !/laravel/i.test(etat.titre) && etat.langue === 'fr', `${chemin} : titre présent, page en français`, etat.titre);
    verifier(etat.description.length >= 50 && etat.descriptions === 1, `${chemin} : une description`, `${etat.description.length} caractères`);
    titres.add(etat.titre);
    descriptions.add(etat.description);
    verifier(erreurs.length === 0, `${chemin} : aucune erreur de console`, erreurs.slice(0, 2).join(' | '));
    verifier(imagesEnEchec.length === 0 && etat.imagesVides.length === 0, `${chemin} : aucune image en échec`, [...imagesEnEchec, ...etat.imagesVides].slice(0, 3).join(' | '));
    verifier(etat.sansAlt.length === 0, `${chemin} : toutes les images ont un attribut alt`, etat.sansAlt.slice(0, 3).join(' | '));

    const dieses = etat.liens.filter((l) => !l.href || l.href === '#' || l.href.startsWith('javascript:'));
    verifier(dieses.length === 0, `${chemin} : aucun lien « # »`, dieses.map((l) => l.texte).join(' | '));
    const exterieurs = etat.liens.filter((l) => /^https?:/.test(l.href ?? ''));
    const horsConfig = exterieurs.filter((l) => !CONFIG.includes(l.href) && !(chemin === '/' && l.hero) && !CONTACT.test(l.href));
    verifier(horsConfig.length === 0, `${chemin} : liens vers l'application issus de la configuration (${exterieurs.length} liens extérieurs)`, horsConfig.map((l) => l.href).join(' | '));
    const contact = exterieurs.filter((l) => CONTACT.test(l.href));
    verifier(contact.length === (chemin === '/help' ? 2 : 0), `${chemin} : liens de contact extérieurs seulement dans le bloc de contact de l'Aide (${contact.length})`);
    for (const l of etat.liens) {
        if (!l.href || /^(https?:|mailto:|tel:)/.test(l.href) || l.href === '#') continue;
        const cible = new URL(l.href, BASE + chemin);
        const cle = cible.pathname + cible.hash;
        if (!internes.has(cle)) internes.set(cle, `${chemin} « ${l.texte} »`);
    }
    await contexte.close();
}
verifier(titres.size === PAGES.length && descriptions.size === PAGES.length, 'titre et description propres à chaque page');

// 2. Liens internes : la page répond 200 et l'ancre existe.
console.log('\n2. Liens internes');
{
    const { contexte, page } = await ouvrir(1440);
    const morts = [];
    for (const [cle, origine] of internes) {
        const [chemin, ancre] = cle.split('#');
        const reponse = await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
        if (reponse.status() !== 200) morts.push(`${cle} (${reponse.status()}, depuis ${origine})`);
        else if (ancre && !(await page.evaluate((id) => !!document.getElementById(id), decodeURIComponent(ancre)))) morts.push(`${cle} (ancre absente, depuis ${origine})`);
    }
    verifier(morts.length === 0, `${internes.size} liens internes distincts, aucun mort`, morts.join(' | '));

    const about = await page.goto(BASE + '/about', { waitUntil: 'networkidle' });
    const etapes = [];
    for (let r = about.request().redirectedFrom(); r; r = r.redirectedFrom()) etapes.push((await r.response()).status());
    verifier(new URL(page.url()).pathname === '/a-propos' && etapes.includes(301), '/about redirige vers /a-propos (301)', etapes.join(', '));

    const inconnue = await page.goto(BASE + '/page-qui-n-existe-pas', { waitUntil: 'networkidle' });
    const page404 = await page.evaluate(() => ({ langue: document.documentElement.lang, h1: document.querySelectorAll('h1').length, retour: !!document.querySelector('a[href="/"]') }));
    verifier(inconnue.status() === 404 && page404.langue === 'fr' && page404.h1 === 1 && page404.retour, 'adresse inconnue : page 404 en français, avec retour à l’accueil');

    for (const [chemin, type] of [['/robots.txt', 'text/plain'], ['/sitemap.xml', 'xml']]) {
        const r = await page.request.get(BASE + chemin);
        verifier(r.status() === 200 && (r.headers()['content-type'] ?? '').includes(type), `${chemin} : réponse 200 (${r.headers()['content-type']})`);
    }
    await contexte.close();
}

// 3. Débordement, tailles de texte et cibles des blocs ajoutés et du pied de page.
console.log('\n3. Débordement, textes et cibles');
for (const largeur of LARGEURS) {
    const { contexte, page } = await ouvrir(largeur);
    for (const chemin of PAGES) {
        await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
        await parcourir(page);
        const etat = await page.evaluate(() => {
            const zones = 'footer, [data-bloc]';
            const visible = (el) => {
                const r = el.getBoundingClientRect();
                const s = getComputedStyle(el);
                return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && !el.closest('[aria-hidden="true"], .sr-only');
            };
            const petits = [];
            for (const el of document.querySelectorAll(zones.split(', ').map((z) => `${z} *`).join(', '))) {
                if (!visible(el) || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
                const taille = parseFloat(getComputedStyle(el).fontSize);
                if (taille < 13) petits.push(`${el.textContent.trim().slice(0, 30)} (${taille} px)`);
            }
            const cibles = [];
            for (const el of document.querySelectorAll(zones.split(', ').map((z) => `${z} a, ${z} button`).join(', '))) {
                if (!visible(el)) continue;
                const r = el.getBoundingClientRect();
                if (r.height < 44 || r.width < 44) cibles.push(`${el.textContent.trim().slice(0, 30)} (${Math.round(r.width)} × ${Math.round(r.height)})`);
            }
            return {
                largeurs: [document.documentElement.scrollWidth, innerWidth],
                blocs: document.querySelectorAll('[data-bloc]').length,
                pied: document.querySelectorAll('footer').length,
                petits,
                cibles,
            };
        });
        verifier(etat.largeurs[0] <= etat.largeurs[1], `${chemin} @ ${largeur} : aucun débordement horizontal`, etat.largeurs.join(' / '));
        verifier(etat.blocs >= 1 && etat.pied === 1, `${chemin} @ ${largeur} : blocs ajoutés (${etat.blocs}) et pied de page présents`);
        verifier(etat.petits.length === 0, `${chemin} @ ${largeur} : textes d'au moins 13 px (blocs ajoutés, pied de page)`, etat.petits.slice(0, 3).join(' | '));
        verifier(etat.cibles.length === 0, `${chemin} @ ${largeur} : cibles d'au moins 44 px (blocs ajoutés, pied de page)`, etat.cibles.slice(0, 3).join(' | '));
    }
    await contexte.close();
}

// 4. Pied de page sur mobile : structure, hauteur et contraste AA sur le fond peint.
console.log('\n4. Pied de page sur mobile');
for (const largeur of [360, 390, 412]) {
    const { contexte, page } = await ouvrir(largeur);
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await parcourir(page);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await page.waitForTimeout(800);
    const pied = page.locator('footer');
    const textes = await pied.evaluate((racine) => {
        const cadre = racine.getBoundingClientRect();
        const liste = [];
        for (const el of racine.querySelectorAll('*')) {
            if (el.closest('[aria-hidden="true"]') || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) continue;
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
            liste.push({ texte: el.textContent.trim().slice(0, 30), couleur: [rr, gg, bb, aa / 255], taille: parseFloat(getComputedStyle(el).fontSize), graisse: parseInt(getComputedStyle(el).fontWeight, 10), cadres });
        }
        return {
            liste,
            hauteur: Math.round(cadre.height),
            // Pied de page compact : les colonnes n'ont plus de titre ; elles se comptent sur les liens affichés.
            colonnes: new Set([...racine.querySelectorAll('nav a')].filter((a) => a.getBoundingClientRect().height > 0).map((a) => Math.round(a.getBoundingClientRect().left))).size,
            logo: [...racine.querySelectorAll('img[alt]')].some((i) => i.getBoundingClientRect().height > 0),
            annee: racine.textContent.includes(String(new Date().getFullYear())),
        };
    });
    verifier(textes.logo && textes.annee && textes.colonnes === 2, `${largeur} px : logo, colonnes de liens (${textes.colonnes}) et copyright`);
    verifier(textes.hauteur <= 450, `${largeur} px : hauteur du pied de page de 450 px au plus`, `${textes.hauteur} px`);

    // Fond réellement peint : le pied de page photographié sans son texte.
    await page.addStyleTag({ content: 'footer * { color: transparent !important; text-decoration-color: transparent !important; } footer svg, footer img { visibility: hidden !important; }' });
    const image = (await pied.screenshot({ animations: 'disabled' })).toString('base64');
    const ratios = await page.evaluate(
        async ({ image, liste }) => {
            const img = new Image();
            img.src = `data:image/png;base64,${image}`;
            await img.decode();
            const toile = new OffscreenCanvas(img.naturalWidth, img.naturalHeight);
            const ctx = toile.getContext('2d');
            ctx.drawImage(img, 0, 0);
            const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
            const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
            return liste.map((t) => {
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
                return { texte: t.texte, ratio: Math.round(pire * 100) / 100, seuil: t.taille >= 24 || (t.taille >= 18.66 && t.graisse >= 700) ? 3 : 4.5, opacite: t.couleur[3] };
            });
        },
        { image, liste: textes.liste },
    );
    const faibles = ratios.filter((r) => r.ratio < r.seuil);
    const plusFaible = ratios.reduce((a, b) => (a.ratio <= b.ratio ? a : b));
    verifier(faibles.length === 0, `${largeur} px : contraste AA des ${ratios.length} textes du pied de page (plus faible : ${plusFaible.ratio} pour « ${plusFaible.texte} »)`, faibles.map((r) => `${r.texte} ${r.ratio}`).join(' | '));
    verifier(ratios.every((r) => r.opacite >= 0.85), `${largeur} px : blanc à 85 % au moins sur le bleu`, ratios.filter((r) => r.opacite < 0.85).map((r) => `${r.texte} ${r.opacite}`).join(' | '));
    await contexte.close();
}

await navigateur.close();
console.log(echecs ? `\n${echecs} contrôle(s) en échec.` : '\nTous les contrôles des pages sont réussis.');
process.exit(echecs ? 1 : 0);
