/**
 * Finitions : contrôles navigateur des retraits et des ajouts.
 *
 *   1. ligne dorée sous la barre, sur chaque page publique et à chaque largeur :
 *      collée sous la barre, 1 à 2 px, jaune, statique, sans changer la hauteur
 *      de la barre ni toucher le texte ; elle suit la barre quand elle s'efface ;
 *   2. logo du site partout (barre, pied de page, page introuvable), aucune
 *      requête vers l'autre logo. Depuis mobile-retour, le logo du site est de
 *      nouveau l'ancien logo blanc (config/vitrine.php), et le logo des
 *      finitions, à fond noir, n'est plus chargé nulle part : ce contrôle est
 *      inversé en conséquence ;
 *   3. aucun arc, jauge, trait, courbe, grille ni particule dans le DOM ;
 *   4. commande de pause du hero invisible, visible seulement au focus clavier (mobile) ;
 *   5. mouvement réduit : la ligne et les lumières restent immobiles.
 *
 * Débordement, CLS et fluidité sont contrôlés par animations-site.mjs et
 * hero-animation.mjs, contrastes et cibles par correctifs-accueil.mjs.
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR, CHROMIUM_PATH.
 */
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { LARGEURS, PAGES, parcourir } from './contenu-conserve.mjs';

const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');
const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:8190').replace(/\/$/, '');

let echecs = 0;
const verifier = (condition, message, detail = '') => {
    console.log(`${condition ? 'ok   ' : 'ÉCHEC'} ${message}${detail ? ` : ${detail}` : ''}`);
    if (!condition) echecs++;
};

const RETIRES = [
    '[data-motion-reseau]', '[data-motion-particule]', '[data-motion-anneau]', '[data-motion-halo]',
    '[data-motion-jauge]', '[data-motion-souligne]', '[data-motion-courbe]', '[data-motion-pointe]',
    '[data-motion-fond]', '[data-motion-fond-grille]', '[data-motion-vagues]', '[data-motion-bouton-fond]',
].join(', ');
// Logo du site (ancien logo blanc, revenu avec mobile-retour) et logo écarté (celui des finitions).
const LOGO_ECARTE = /logo-kinpay-cash|\/images\/logo\.jpeg/;
const LOGO_SITE = /\/images\/brand\/logo-lkinpay-blanc-\d+\.webp$/;

const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

/** Géométrie de la ligne dorée et de la barre. */
const ligne = (page) =>
    page.evaluate(() => {
        const barre = document.querySelector('header');
        const trait = barre?.querySelector(':scope > .ligne-doree');
        if (!trait) return null;
        const rb = barre.getBoundingClientRect();
        const rt = trait.getBoundingClientRect();
        const s = getComputedStyle(trait);
        // Texte touché par la bande de la ligne et de son halo (4 px de part et d'autre).
        const textes = [...document.querySelectorAll('main h1, main h2, main p, main a, main span, main button')].filter((el) => {
            if (!el.textContent.trim() || el.closest('[aria-hidden="true"]')) return false;
            const r = el.getBoundingClientRect();
            return r.width && r.bottom > rt.top - 4 && r.top < rt.bottom + 4;
        });
        return {
            barreHaut: Math.round(rb.top),
            barreHauteur: Math.round(rb.height),
            haut: rt.top,
            bas: rt.bottom,
            hauteur: rt.height,
            largeur: rt.width / document.documentElement.clientWidth,
            fond: s.backgroundImage,
            cache: s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0',
            animations: trait.getAnimations().length,
            sousBarre: Math.abs(rt.top - rb.bottom) <= 1,
            texte: textes.map((el) => el.textContent.trim().slice(0, 30)),
        };
    });

// 1 et 2. Ligne dorée et logo, sur chaque page et à chaque largeur.
console.log('\n1. Ligne dorée sous la barre ; 2. logo du site');
for (const largeur of LARGEURS) {
    for (const chemin of PAGES) {
        const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 } });
        const page = await contexte.newPage();
        const demandes = [];
        page.on('request', (r) => demandes.push(new URL(r.url()).pathname));
        await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
        await page.waitForTimeout(600);
        const l = await ligne(page);
        const cle = `${chemin} @ ${largeur}`;
        verifier(!!l && !l.cache, `${cle} : ligne dorée présente`);
        if (l) {
            verifier(l.sousBarre && l.hauteur >= 1 && l.hauteur <= 2, `${cle} : trait de ${l.hauteur} px collé sous la barre`);
            verifier(/234, 179, 8/.test(l.fond) && /rgba\(234, 179, 8, 0\)/.test(l.fond), `${cle} : jaune Mobile Money, estompé vers les bords`);
            verifier(l.barreHauteur === 60, `${cle} : hauteur de la barre inchangée (${l.barreHauteur} px)`);
            verifier(l.texte.length === 0, `${cle} : la ligne ne touche aucun texte`, l.texte.join(' | '));
            verifier(l.animations === 0, `${cle} : ligne statique`);
        }
        // Logo : celui du site, aucune requête vers le logo écarté.
        const logos = await page.$$eval('header img, footer img', (imgs) =>
            imgs.filter((i) => i.alt === 'KinPay Cash').map((i) => ({ src: new URL(i.currentSrc).pathname, charge: i.complete && i.naturalWidth > 0 })),
        );
        await parcourir(page);
        // Pied de page compact : le pied de page porte deux fois le logo dans le code (disposition
        // mobile et disposition à partir de 768 px), dont un seul est affiché à chaque largeur.
        const logosPied = await page.$$eval('footer img', (imgs) =>
            imgs.filter((i) => i.alt === 'KinPay Cash').map((i) => ({ src: new URL(i.currentSrc).pathname, affiche: i.getBoundingClientRect().height > 0 })),
        );
        verifier(
            logos.length === 3 && logos.every((g) => LOGO_SITE.test(g.src)) && logosPied.length === 2 && logosPied.filter((g) => g.affiche).length === 1,
            `${cle} : logo blanc dans la barre et le pied de page`,
            logos.map((g) => g.src).join(', '),
        );
        const ecartes = demandes.filter((d) => LOGO_ECARTE.test(d));
        verifier(ecartes.length === 0, `${cle} : aucune requête vers le logo à fond noir`, ecartes.join(', '));
        // 3. Décors retirés.
        const retires = await page.$$eval(RETIRES, (els) => els.length);
        verifier(retires === 0, `${cle} : aucun arc, jauge, trait, courbe, grille ni particule`);
        await contexte.close();
    }
}

// La ligne suit la barre quand elle s'efface et revient.
{
    const contexte = await navigateur.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await contexte.newPage();
    await page.goto(BASE + '/transactions', { waitUntil: 'networkidle' });
    for (let i = 0; i < 12; i++) {
        await page.mouse.wheel(0, 120);
        await page.waitForTimeout(60);
    }
    await page.waitForTimeout(700);
    const cachee = await ligne(page);
    verifier(cachee.barreHaut <= -60 && cachee.bas <= 0 && cachee.sousBarre, 'barre effacée : la ligne part avec elle, rien ne reste en haut de l’écran', `bas de la ligne ${cachee.bas.toFixed(1)} px`);
    await page.mouse.wheel(0, -100);
    await page.waitForTimeout(700);
    const revenue = await ligne(page);
    verifier(revenue.barreHaut === 0 && revenue.sousBarre, 'barre revenue : la ligne revient sous elle');
    await contexte.close();
}

// Page introuvable : même ligne, même logo.
{
    const contexte = await navigateur.newContext({ viewport: { width: 390, height: 844 } });
    const page = await contexte.newPage();
    const demandes = [];
    page.on('request', (r) => demandes.push(new URL(r.url()).pathname));
    const reponse = await page.goto(BASE + '/page-qui-n-existe-pas', { waitUntil: 'networkidle' });
    const etat = await page.evaluate(() => {
        const trait = document.querySelector('header .ligne-doree');
        const img = document.querySelector('header img');
        return {
            ligne: !!trait && Math.abs(trait.getBoundingClientRect().top - document.querySelector('header').getBoundingClientRect().bottom) <= 1,
            logo: new URL(img.currentSrc).pathname,
        };
    });
    verifier(reponse.status() === 404 && etat.ligne, 'page introuvable : ligne dorée sous la barre');
    verifier(LOGO_SITE.test(etat.logo) && !demandes.some((d) => LOGO_ECARTE.test(d)), 'page introuvable : logo blanc, aucune requête vers le logo à fond noir', etat.logo);
    await contexte.close();
}

// 4. Commande de pause du hero sur mobile : invisible, puis visible au focus clavier.
console.log('\n4. Commande de pause du hero (mobile)');
{
    const contexte = await navigateur.newContext({ viewport: { width: 360, height: 800 } });
    const page = await contexte.newPage();
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const bouton = page.locator('figure button');
    const repos = await bouton.evaluate((b) => ({ opacite: getComputedStyle(b).opacity, pointeur: getComputedStyle(b).pointerEvents }));
    verifier(repos.opacite === '0' && repos.pointeur === 'none', '360 px : commande de pause invisible au repos');
    let atteint = false;
    for (let i = 0; i < 40 && !atteint; i++) {
        await page.keyboard.press('Tab');
        atteint = await bouton.evaluate((b) => document.activeElement === b);
    }
    await page.waitForTimeout(250);
    const focus = await bouton.evaluate((b) => {
        const r = b.getBoundingClientRect();
        return { opacite: getComputedStyle(b).opacity, l: r.width, h: r.height, contour: getComputedStyle(b).outlineStyle, dansVue: r.right <= innerWidth && r.left >= 0 };
    });
    verifier(atteint && focus.opacite === '1' && focus.l >= 44 && focus.h >= 44 && focus.contour === 'solid' && focus.dansVue, '360 px : visible au focus clavier, 44 px, contour de focus', JSON.stringify(focus));
    await contexte.close();
}

// 5. Mouvement réduit : ligne et lumières immobiles.
console.log('\n5. Mouvement réduit');
for (const chemin of PAGES) {
    const contexte = await navigateur.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await contexte.newPage();
    await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
    await parcourir(page);
    const etat = await page.evaluate(() => ({
        lumieres: document.querySelectorAll('[data-motion-lumiere]').length,
        mobiles: document.getAnimations().filter((a) => a.effect?.target?.closest?.('[data-motion-lumiere], .ligne-doree')).length,
    }));
    verifier(etat.mobiles === 0, `${chemin} : ligne et lumières immobiles en mouvement réduit (${etat.lumieres} lumière(s))`);
    await contexte.close();
}

await navigateur.close();
console.log(echecs ? `\n${echecs} contrôle(s) en échec.` : '\nTous les contrôles sont réussis.');
process.exit(echecs ? 1 : 0);
