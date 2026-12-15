/**
 * Correctifs de l'accueil : vérifications propres à cette série.
 *
 *   1. Barre et menus au clavier : focus visible, Échap, clic extérieur.
 *   2. Menu mobile : « Créer un compte » et « Se connecter », 48 px de haut.
 *   3. Cibles de toucher (44 px) et taille du texte (12 px) sur mobile.
 *   4. Contrastes AA, mesurés sur le rendu (fond réel sous chaque texte).
 *      Sur mobile, depuis mobile-retour, les exceptions de EXCEPTIONS_MOBILE
 *      sont admises, et elles seules (voir plus bas).
 *   5. Boucles décoratives en pause hors de l'écran et quand l'onglet est masqué.
 *   6. Ancre du contact, page introuvable, police chargée, poids de l'accueil.
 *
 *   node tests/browser/correctifs-accueil.mjs
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR, CHROMIUM_PATH,
 * LIEN_CONNEXION, LIEN_INSCRIPTION (valeurs de config/vitrine.php sur le serveur testé).
 */
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { parcourir } from './contenu-conserve.mjs';

const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');

const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:8190').replace(/\/$/, '');
const CONNEXION = process.env.LIEN_CONNEXION ?? 'https://cps.kinpaycash.com/login';
const INSCRIPTION = process.env.LIEN_INSCRIPTION ?? 'https://cps.kinpaycash.com/inscription';
/** Poids maximal de l'accueil au premier chargement, hors vidéos. */
const POIDS_MAX = 1.5 * 1024 * 1024;

let echecs = 0;
const verifier = (condition, message, detail = '') => {
    if (!condition) echecs++;
    console.log(`${condition ? 'ok   ' : 'ÉCHEC'} ${message}${detail ? ` : ${detail}` : ''}`);
};

const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function nouvellePage(largeur, hauteur, options = {}) {
    const mobile = largeur < 768;
    const contexte = await navigateur.newContext({
        viewport: { width: largeur, height: hauteur },
        isMobile: mobile,
        hasTouch: mobile,
        ...options,
    });
    const page = await contexte.newPage();
    return { contexte, page };
}

/** Style du contour de focus de l'élément actif. */
const contourActif = (page) =>
    page.evaluate(() => {
        const el = document.activeElement;
        const s = getComputedStyle(el);
        return {
            texte: (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30),
            style: s.outlineStyle,
            largeur: parseFloat(s.outlineWidth),
            couleur: s.outlineColor,
            dansBarre: !!el.closest('header'),
            dansMenu: !!el.closest('[data-menu]'),
        };
    });

// 1. Barre et menus au clavier (ordinateur).
console.log('\n1. Barre et menus au clavier');
{
    const { contexte, page } = await nouvellePage(1440, 900);
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const vus = [];
    for (let i = 0; i < 11; i++) {
        await page.keyboard.press('Tab');
        // Les utilitaires « transition » animent aussi la couleur du contour : on attend la fin.
        await page.waitForTimeout(250);
        vus.push(await contourActif(page));
    }
    const barre = vus.filter((v) => v.dansBarre);
    const blancs = barre.filter((v) => v.style === 'solid' && v.largeur === 2 && v.couleur === 'rgb(255, 255, 255)');
    verifier(barre.length >= 9 && blancs.length === barre.length, 'focus visible dans la barre : contour blanc de 2 px', `${blancs.length}/${barre.length}`);
    const hero = vus.filter((v) => !v.dansBarre);
    verifier(
        hero.length > 0 && hero.every((v) => v.style === 'solid' && v.largeur === 2 && v.couleur === 'rgb(6, 70, 216)'),
        'focus visible sur fond clair : contour bleu de marque de 2 px',
        hero.map((v) => v.texte).join(', '),
    );

    const compte = page.locator('header button', { hasText: 'Compte' });
    await compte.focus();
    await page.keyboard.press('Enter');
    verifier((await compte.getAttribute('aria-expanded')) === 'true', 'menu Compte : ouvert au clavier, état annoncé');
    const liensCompte = await page.$$eval('header [data-menu] a', (as) => as.map((a) => [a.getAttribute('href'), Math.round(a.getBoundingClientRect().height)]));
    verifier(
        liensCompte.length === 2 && liensCompte[0][0] === CONNEXION && liensCompte[1][0] === INSCRIPTION && liensCompte.every(([, h]) => h >= 44),
        'menu Compte : liens de la configuration, 44 px de haut',
        JSON.stringify(liensCompte),
    );
    await page.keyboard.press('Tab');
    const dansMenu = await contourActif(page);
    verifier(dansMenu.dansMenu && dansMenu.couleur === 'rgb(6, 70, 216)', 'focus visible dans le menu blanc : contour bleu', dansMenu.couleur);
    await page.keyboard.press('Escape');
    verifier((await compte.getAttribute('aria-expanded')) === 'false', 'Échap ferme le menu Compte');
    verifier(await compte.evaluate((el) => el === document.activeElement), 'le focus revient sur le bouton Compte');

    await compte.click();
    await page.mouse.click(700, 600);
    verifier((await compte.getAttribute('aria-expanded')) === 'false', 'un clic à l’extérieur ferme le menu Compte');

    // Finition du contenu : le menu « Télécharger l'app » ne s'affiche que si config/vitrine.php
    // donne l'adresse d'une boutique. Sans adresse confirmée, il est absent de la barre.
    const telecharger = page.locator('header button', { hasText: "Télécharger l'app" });
    if (await telecharger.count()) {
        await telecharger.focus();
        await page.keyboard.press('Enter');
        await page.keyboard.press('Escape');
        verifier((await telecharger.getAttribute('aria-expanded')) === 'false', 'Échap ferme le menu Télécharger');
    } else {
        const diese = await page.$$eval('header a', (as) => as.filter((a) => (a.getAttribute('href') ?? '#') === '#').length);
        verifier(diese === 0, 'menu Télécharger masqué sans adresse de boutique, aucun lien « # » dans la barre');
    }

    const acces = await page.$$eval('header > div > div a', (as) =>
        as.filter((a) => a.offsetParent).map((a) => [a.textContent.trim(), a.getAttribute('href')]),
    );
    verifier(
        JSON.stringify(acces) === JSON.stringify([['Se connecter', CONNEXION], ['Créer un compte', INSCRIPTION]]),
        'barre à 1440 px : « Se connecter » et « Créer un compte », liens de la configuration',
        JSON.stringify(acces),
    );
    const largeurs = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    verifier(largeurs[0] <= largeurs[1], 'barre à 1440 px : aucun débordement');
    await contexte.close();
}

// 2. Menu mobile.
console.log('\n2. Menu mobile');
{
    const { contexte, page } = await nouvellePage(360, 800);
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const hamburger = page.locator('header button[aria-label="Ouvrir le menu"]');
    const taille = await hamburger.boundingBox();
    verifier(taille.width >= 44 && taille.height >= 44, 'bouton du menu : au moins 44 × 44 px', `${taille.width} × ${taille.height}`);
    await hamburger.focus();
    await page.keyboard.press('Enter');
    const actions = await page.$$eval('#menu-mobile a[href^="http"]', (as) =>
        as.map((a) => ({ texte: a.textContent.trim(), href: a.getAttribute('href'), h: Math.round(a.getBoundingClientRect().height) })),
    );
    verifier(
        actions.length === 2 &&
            actions[0].texte === 'Créer un compte' && actions[0].href === INSCRIPTION &&
            actions[1].texte === 'Se connecter' && actions[1].href === CONNEXION &&
            actions.every((a) => a.h === 48),
        'menu mobile : « Créer un compte » et « Se connecter », 48 px, liens de la configuration',
        JSON.stringify(actions),
    );
    const cibles = await page.$$eval('#menu-mobile a, #menu-mobile button', (els) =>
        els.map((e) => ({ t: e.textContent.trim().slice(0, 20), h: e.getBoundingClientRect().height })).filter((c) => c.h < 44),
    );
    verifier(cibles.length === 0, 'menu mobile : toutes les cibles font au moins 44 px', JSON.stringify(cibles));
    await page.keyboard.press('Tab');
    const focus = await contourActif(page);
    verifier(focus.style === 'solid' && focus.couleur === 'rgb(255, 255, 255)', 'menu mobile : focus visible en blanc', focus.texte);
    const langue = page.locator('#menu-mobile button', { hasText: 'FR' });
    await langue.click();
    await page.keyboard.press('Escape');
    verifier((await langue.getAttribute('aria-expanded')) === 'false', 'Échap ferme le sous-menu de langue');
    await page.keyboard.press('Escape');
    verifier((await page.locator('#menu-mobile').count()) === 0, 'Échap ferme ensuite le menu mobile');
    verifier(
        await page.evaluate(() => document.activeElement?.getAttribute('aria-controls') === 'menu-mobile'),
        'le focus revient sur le bouton du menu',
    );
    await contexte.close();
}

/**
 * Exceptions admises sur mobile (moins de 768 px), branche mobile-retour.
 *
 * L'accueil mobile reprend à l'identique l'affichage compact de v0.7, petits textes
 * compris, à la demande de Patrick ; la mise en conformité attend sa décision
 * (voir docs/mobile-retour/RAPPORT.md). Chaque exception est listée : taille exacte
 * pour les textes, hauteur exacte pour les cibles, contraste plancher pour les
 * textes sous AA. Tout autre texte, cible ou contraste en défaut reste en échec,
 * et une exception qui ne se produit plus est signalée, pour être retirée.
 */
const EXCEPTIONS_MOBILE = {
    /** Textes sous 12 px : début du texte, taille en px. */
    petits: [
        ["KinPay Cash est l'application simple, sé", 11],
        ['SécuriséProtection avancée des vos donné', 10],
        ['Protection avancée des vos données', 7],
        ['RapideTransactions instantanées', 10],
        ['Transactions instantanées', 7],
        ['AssistanceDisponible 24h/24 et 7j/7', 10],
        ['Disponible 24h/24 et 7j/7', 7],
        ['Téléchargez KinPay Cash dès maintenant', 11],
        ['KinPay Cash', 11],
        // Titres des cartes de Nos services : les douze services (branche services-ajouts), même taille que les huit d'origine.
        ...['Paiement', 'Transfert', 'Carte Visa', 'Virement bancaire', 'Alibaba & AliExpress', 'E-SIM', 'Mobile Money', 'Puce NFC', 'Crypto', 'Western Union', 'Ria', 'PayPal'].map((t) => [t, 11]),
        ...['Utilisateurs', 'Transactions', 'Disponibilité', 'Assistance'].map((t) => [t, 11]),
    ],
    /** Cibles de moins de 44 px : début du libellé, hauteur en px. */
    cibles: [
        ['Télécharger KinPay Cash sur Go', 25],
        ['Télécharger KinPay Cash dans l', 25],
        ['Google Play', 36],
        ['App Store', 36],
        ...['Paiements', 'Transferts', 'Mobile Money', 'E-SIM', 'À propos', 'Contact', "Centre d'aide", 'Facebook', 'Instagram', 'LinkedIn'].map((t) => [t, 20]),
    ],
    /** Textes sous AA : début du texte, contraste plancher (mesuré : 4,03 à 4,48 ; 4,33 ; 3,57). */
    contrastes: [
        ["KinPay Cash est l'application simple, sé", 4.3],
        ['Protection avancée des vos données', 4.3],
        ['Transactions instantanées', 4.25],
        ['Disponible 24h/24 et 7j/7', 3.9],
        ...['KinPay Cash simplifie les paiements, tra', 'Paiements', 'Transferts', 'Mobile Money', 'E-SIM', 'À propos', 'Contact', "Centre d'aide"].map((t) => [t, 4.2]),
        ...['© 2026 KinPay Cash. Tous droits réservés', 'Facebook', 'Instagram', 'LinkedIn'].map((t) => [t, 3.45]),
    ],
};

// 3 et 4. Cibles, taille du texte et contrastes, sur la page entière.
/** Textes visibles hors scène décorative : élément, taille, couleur, graisse, cadre. */
const relever = (page) =>
    page.evaluate(() => {
        const textes = [];
        for (const el of document.querySelectorAll('body *')) {
            if (el.closest('[aria-hidden="true"], figure, .sr-only, script, style')) continue;
            const direct = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
            if (!direct) continue;
            const r = el.getBoundingClientRect();
            const s = getComputedStyle(el);
            if (!r.width || !r.height || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) continue;
            // Cadres des lignes de texte elles-mêmes, pas de l'élément (coins d'une pastille, marges).
            const cadres = [];
            for (const n of el.childNodes) {
                if (n.nodeType !== 3 || !n.textContent.trim()) continue;
                const plage = document.createRange();
                plage.selectNodeContents(n);
                for (const c of plage.getClientRects()) if (c.width && c.height) cadres.push([c.left + scrollX, c.top + scrollY, c.width, c.height]);
            }
            // Couleur du texte ramenée en sRGB (Tailwind écrit les couleurs translucides en oklab,
            // que color-mix convertit en color(srgb r g b / a)).
            const sonde = document.createElement('span');
            sonde.style.color = `color-mix(in srgb, ${s.color} 100%, transparent)`;
            document.body.appendChild(sonde);
            const valeur = getComputedStyle(sonde).color;
            sonde.remove();
            const v = valeur.replace(/^color\(srgb/, '').match(/[\d.]+/g).map(Number);
            const enSrgb = valeur.startsWith('color(');
            const [rr, gg, bb] = v.slice(0, 3).map((c) => (enSrgb ? c * 255 : c));
            const aa = v[3] ?? 1;
            textes.push({
                texte: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 40),
                taille: parseFloat(s.fontSize),
                graisse: parseInt(s.fontWeight, 10),
                couleur: [rr, gg, bb, aa],
                cadres,
            });
        }
        const cibles = [...document.querySelectorAll('a, button')]
            .filter((e) => e.offsetParent && !e.closest('[aria-hidden="true"]'))
            .map((e) => {
                const r = e.getBoundingClientRect();
                return { t: (e.getAttribute('aria-label') || e.textContent).replace(/\s+/g, ' ').trim().slice(0, 30), w: r.width, h: r.height };
            })
            .filter((c) => c.w < 44 || c.h < 44);
        return { textes, cibles };
    });

/**
 * Contraste de chaque texte contre le fond réellement peint sous lui : la page est
 * photographiée une seconde fois avec le texte transparent, puis le fond est lu
 * pixel par pixel dans le cadre du texte (10e centile le plus défavorable).
 */
async function contrastes(page, textes) {
    const avecTexte = await page.evaluate(() => {
        const style = document.createElement('style');
        style.id = 'sans-texte';
        style.textContent = '* { color: transparent !important; text-decoration-color: transparent !important; } svg { visibility: hidden !important; }';
        document.head.appendChild(style);
        return true;
    });
    // Animations et transitions arrêtées à leur état final : sans cela, le passage du texte
    // au transparent et les apparitions au défilement seraient photographiés à mi-course.
    const image = (await page.screenshot({ fullPage: true, animations: 'disabled' })).toString('base64');
    await page.evaluate(() => document.getElementById('sans-texte')?.remove());
    if (!avecTexte) return [];
    return page.evaluate(
        async ({ image, textes }) => {
            const img = new Image();
            img.src = `data:image/png;base64,${image}`;
            await img.decode();
            const toile = document.createElement('canvas');
            toile.width = img.width;
            toile.height = img.height;
            const ctx = toile.getContext('2d', { willReadFrequently: true });
            ctx.drawImage(img, 0, 0);
            const echelle = img.width / document.documentElement.scrollWidth;
            const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
            const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
            const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
            return textes.map((t) => {
                const rgba = t.couleur;
                const ratios = [];
                for (const cadre of t.cadres) {
                    const [x, y, w, h] = cadre.map((v) => Math.round(v * echelle));
                    const donnees = ctx.getImageData(Math.max(0, x), Math.max(0, y), Math.max(1, w), Math.max(1, h)).data;
                    for (let i = 0; i < donnees.length; i += 16) {
                        const fond = [donnees[i], donnees[i + 1], donnees[i + 2]];
                        const a = rgba[3];
                        const texte = [0, 1, 2].map((k) => rgba[k] * a + fond[k] * (1 - a));
                        ratios.push([ratio(lum(texte), lum(fond)), fond.join(',')]);
                    }
                }
                ratios.sort((p, q) => p[0] - q[0]);
                const grand = t.taille >= 24 || (t.taille >= 18.66 && t.graisse >= 700);
                const choisi = ratios[Math.floor(ratios.length * 0.1)];
                return { ...t, ratio: choisi?.[0] ?? 21, fond: choisi?.[1], seuil: grand ? 3 : 4.5 };
            });
        },
        { image, textes },
    );
}

for (const [largeur, hauteur] of [[360, 800], [390, 844], [1440, 900]]) {
    console.log(`\n3 et 4. Accueil à ${largeur} px`);
    const { contexte, page } = await nouvellePage(largeur, hauteur, { reducedMotion: 'reduce' });
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await parcourir(page);
    const { textes, cibles } = await relever(page);
    const mobile = largeur < 768;
    const admisPetit = (t) => mobile && EXCEPTIONS_MOBILE.petits.some(([d, taille]) => t.texte === d && t.taille === taille);
    const admiseCible = (c) => EXCEPTIONS_MOBILE.cibles.some(([d, h]) => c.t.startsWith(d) && Math.round(c.h) === h);
    const admisContraste = (m) => mobile && EXCEPTIONS_MOBILE.contrastes.some(([d, plancher]) => m.texte === d && m.ratio >= plancher);
    const petits = textes.filter((t) => t.taille < 12);
    verifier(
        petits.every(admisPetit),
        mobile ? 'aucun texte sous 12 px, hors exceptions listées' : 'aucun texte sous 12 px',
        petits.filter((t) => !admisPetit(t)).map((t) => `${t.texte} (${t.taille})`).join(' | '),
    );
    if (mobile) {
        const nonAdmises = cibles.filter((c) => !admiseCible(c));
        verifier(nonAdmises.length === 0, 'cibles de toucher d’au moins 44 × 44 px, hors exceptions listées', JSON.stringify(nonAdmises));
        const absents = EXCEPTIONS_MOBILE.petits.filter(([d, taille]) => !petits.some((t) => t.texte === d && t.taille === taille));
        verifier(absents.length === 0, 'exceptions de taille toutes présentes (sinon, à retirer de la liste)', absents.map(([d]) => d).join(' | '));
    }
    const mesures = await contrastes(page, textes);
    const faibles = mesures.filter((m) => m.ratio < m.seuil && !admisContraste(m));
    if (mobile) {
        const sousAA = mesures.filter((m) => m.ratio < m.seuil).map((m) => `${m.texte} ${m.ratio.toFixed(2)}`);
        console.log(`  textes sous AA admis à ${largeur} px : ${sousAA.join(' | ') || 'aucun'}`);
    }
    const pire = mesures.reduce((p, m) => (m.ratio / m.seuil < p.ratio / p.seuil ? m : p), mesures[0]);
    verifier(
        faibles.length === 0,
        `contrastes AA sur ${mesures.length} textes${mobile ? ', hors exceptions listées' : ''} (plus faible : ${pire.ratio.toFixed(2)} pour « ${pire.texte} »)`,
        faibles.map((m) => `${m.texte} ${m.ratio.toFixed(2)}${process.env.DETAIL ? ` [fond ${m.fond}, texte ${m.couleur.map((c) => +c.toFixed(2))}]` : ''}`).join(' | '),
    );
    await contexte.close();
}

// 5. Boucles décoratives.
console.log('\n5. Boucles en pause hors de l’écran et onglet masqué');
for (const [largeur, hauteur] of [[1440, 900], [360, 800]]) {
    const { contexte, page } = await nouvellePage(largeur, hauteur);
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await parcourir(page);
    const bilan = () =>
        page.evaluate(() => {
            const boucles = document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity);
            // Les boucles sont suspendues par conteneur (lumière d'un fond bleu, scène du hero) :
            // c'est la visibilité du conteneur qui compte.
            const visible = (a) => {
                const cible = a.effect?.target;
                const el = cible?.closest?.('[data-motion-lumiere], [data-hero-animation]') ?? cible;
                const r = el?.getBoundingClientRect?.();
                return r && r.bottom > 0 && r.top < innerHeight;
            };
            const enCours = boucles.filter((a) => a.playState === 'running');
            return {
                total: boucles.length,
                enCours: enCours.length,
                horsEcran: enCours.filter((a) => !visible(a)).map((a) => a.effect.target.className?.baseVal ?? a.effect.target.className ?? a.effect.target.tagName).slice(0, 5),
            };
        });
    for (const y of [0, 1200, 99999]) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
        await page.waitForTimeout(700);
        const b = await bilan();
        verifier(b.horsEcran.length === 0, `${largeur} px, défilement ${y} : aucune boucle ne tourne hors de l’écran`, `${b.enCours}/${b.total} en cours ${JSON.stringify(b.horsEcran)}`);
    }
    await page.evaluate(() => {
        Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
        document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForTimeout(300);
    const masque = await bilan();
    verifier(masque.enCours === 0, `${largeur} px : onglet masqué, toutes les boucles en pause`, `${masque.enCours}/${masque.total}`);
    await contexte.close();
}

// 6. Ancre du contact, page introuvable, police et poids.
console.log('\n6. Contact, page introuvable, police, poids');
{
    const { contexte, page } = await nouvellePage(1440, 900);
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    // Pied de page compact : le lien « Contact » figure dans les deux dispositions ; celui qui est affiché est suivi.
    await page.locator('footer a:visible', { hasText: 'Contact' }).click();
    await page.waitForURL('**/help#contact');
    await page.waitForTimeout(1500);
    const haut = await page.evaluate(() => Math.round(document.getElementById('contact')?.getBoundingClientRect().top ?? -9999));
    verifier(haut > -40 && haut < 200, '« Contact » ouvre l’aide sur le formulaire de contact', `haut du bloc à ${haut} px`);

    const reponse = await page.goto(BASE + '/page-qui-n-existe-pas');
    const introuvable = await page.evaluate(() => ({
        langue: document.documentElement.lang,
        titre: document.querySelector('h1')?.textContent,
        retour: document.querySelector('main a[href="/"]')?.textContent,
    }));
    verifier(
        reponse.status() === 404 && introuvable.langue === 'fr' && introuvable.titre === 'Page introuvable' && !!introuvable.retour,
        'page introuvable en français, avec un lien vers l’accueil',
        JSON.stringify(introuvable),
    );
    await contexte.close();
}
for (const [largeur, hauteur] of [[1440, 900], [390, 844]]) {
    const { contexte, page } = await nouvellePage(largeur, hauteur, { deviceScaleFactor: largeur < 768 ? 2 : 1 });
    let octets = 0;
    const cdp = await contexte.newCDPSession(page);
    await cdp.send('Network.enable');
    cdp.on('Network.loadingFinished', (e) => (octets += e.encodedDataLength));
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await parcourir(page);
    const police = await page.evaluate(async () => {
        await document.fonts.ready;
        return {
            chargee: [...document.fonts].some((f) => f.family.replace(/"/g, '') === 'Instrument Sans' && f.status === 'loaded'),
            titre: document.fonts.check('700 62px "Instrument Sans"'),
        };
    });
    verifier(police.chargee && police.titre, `${largeur} px : Instrument Sans chargée`);
    verifier(octets < POIDS_MAX, `${largeur} px : poids de l’accueil sous 1,5 Mo`, `${(octets / 1024 / 1024).toFixed(2)} Mo`);
    await contexte.close();
}

await navigateur.close();
console.log(echecs ? `\n${echecs} contrôle(s) en échec.` : '\nTous les contrôles sont réussis.');
process.exit(echecs ? 1 : 0);
