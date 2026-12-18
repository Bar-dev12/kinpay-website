/**
 * Mouvement du site : contrôles navigateur sur les pages publiques.
 *
 *   1. débordement horizontal, erreurs de console, DOM rendu tel quel après les animations ;
 *   2. stabilité de la mise en page (CLS) ;
 *   3. chiffres clés : montée au format français, valeur finale exacte ;
 *   4. mouvement réduit ;
 *   5. sans JavaScript, et si l'animation échoue : tout le contenu est visible ;
 *   6. barre de navigation et transitions entre pages ;
 *   7. fluidité (requestAnimationFrame) à 1440 px, et à 360 px processeur ralenti ;
 *   8. hero de l'accueil (animation refaite, branche hero-logos ; logos en orbite,
 *      branche hero-orbite) : à chaque chapitre, seuls ses logos et son titre sont
 *      affichés, dans le cadre et l'écran, sans
 *      toucher le texte du hero ; grille finale ; plus rien avant la reprise ; aucune
 *      tuile en mouvement réduit (le détail est contrôlé par hero-animation.mjs) ;
 *   9. effets sobres : aucun arc, jauge, trait ni particule ; cartes de Nos services
 *      en cascade, projecteur et pictogrammes au survol ; éclat des chiffres clés,
 *      une fois ; numéros d'étapes illuminés ; lumière des fonds bleus par transform ;
 *      boucles arrêtées en mouvement réduit.
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR, CHROMIUM_PATH.
 * Le contenu lui-même est contrôlé par contenu-conserve.mjs.
 */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LARGEURS, PAGES, PAGES_REFERENCE, contenuManquant, parcourir, releverContenu } from './contenu-conserve.mjs';

const ici = dirname(fileURLToPath(import.meta.url));
const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');
const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:8190';
const reference = JSON.parse(readFileSync(join(ici, 'reference', 'contenu.json'), 'utf8'));

let echecs = 0;
const verifier = (condition, message) => {
    console.log(`${condition ? 'ok   ' : 'ÉCHEC'} ${message}`);
    if (!condition) echecs++;
};
const attendre = (page, ms) => page.waitForTimeout(ms);
const defiler = (page, top) => page.evaluate((t) => window.scrollTo({ top: t, behavior: 'instant' }), top);

const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

/** Ouvre une page en relevant les erreurs de console et le CLS. */
async function ouvrir(largeur, options = {}) {
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 }, ...options });
    await contexte.addInitScript(() => {
        window.__cls = 0;
        try {
            new PerformanceObserver((liste) => {
                for (const e of liste.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
            }).observe({ type: 'layout-shift', buffered: true });
        } catch {}
    });
    const page = await contexte.newPage();
    const erreurs = [];
    page.on('console', (m) => {
        if (m.type() !== 'error') return;
        erreurs.push({ texte: m.text(), url: m.location().url });
    });
    page.on('pageerror', (e) => erreurs.push({ texte: e.message, url: '' }));
    return { contexte, page, erreurs };
}

/** Les images de la page Services sont réparées : plus aucune erreur de console n'est admise. */
function erreursNouvelles(erreurs) {
    return erreurs;
}

// 1 et 2. Débordement, console, DOM rendu tel quel, CLS.
console.log('\n1. Débordement, console, DOM restauré ; 2. CLS');
for (const largeur of LARGEURS) {
    for (const chemin of PAGES) {
        const { contexte, page, erreurs } = await ouvrir(largeur);
        await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
        await parcourir(page);
        const etat = await page.evaluate(() => ({
            deborde: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            mots: document.querySelectorAll('[data-motion-mot]').length,
            // Calques temporaires (éclat, halo d'étape, balayage) : retirés à la fin ; seule la lumière des fonds bleus reste.
            calques: document.querySelectorAll('[data-motion-decor]:not([data-motion-lumiere])').length,
            enCours: document.querySelectorAll('[data-motion-etat="joue"]').length,
            cls: window.__cls,
            actif: document.querySelector('[data-motion]')?.getAttribute('data-motion'),
        }));
        const nouvelles = erreursNouvelles(erreurs, chemin);
        verifier(etat.actif === 'actif', `${chemin} @ ${largeur} : mouvement actif`);
        verifier(etat.deborde <= 0, `${chemin} @ ${largeur} : aucun débordement horizontal (${etat.deborde} px)`);
        verifier(nouvelles.length === 0, `${chemin} @ ${largeur} : aucune erreur de console${nouvelles.length ? ' — ' + nouvelles.map((e) => e.texte).join(' | ') : ''}`);
        verifier(etat.mots === 0 && etat.calques === 0 && etat.enCours === 0, `${chemin} @ ${largeur} : DOM rendu tel quel après les animations`);
        verifier(etat.cls < 0.02, `${chemin} @ ${largeur} : CLS ${etat.cls.toFixed(4)}`);
        await contexte.close();
    }
}

// 3. Chiffres clés.
console.log('\n3. Chiffres clés');
for (const largeur of [1440, 360]) {
    const { contexte, page } = await ouvrir(largeur);
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const valeurs = () => page.$$eval('[data-motion-compteur]', (els) => els.map((e) => e.textContent));
    const avant = await valeurs();
    const sousLaLigne = await page.$eval('[data-motion-compteur]', (el) => el.getBoundingClientRect().top > innerHeight);
    await page.$eval('[data-motion-compteur]', (el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await attendre(page, 900);
    const pendant = await valeurs();
    await attendre(page, 2200);
    const apres = await valeurs();
    verifier(JSON.stringify(apres) === JSON.stringify(['25K+', '1M+', '99,9%', '24/7']), `@ ${largeur} : valeurs finales exactes (${apres.join(', ')})`);
    if (sousLaLigne) verifier(JSON.stringify(avant) === JSON.stringify(apres), `@ ${largeur} : texte d'origine avant le déclenchement`);
    else console.log(`info  @ ${largeur} : chiffres clés visibles dès le chargement, la montée démarre aussitôt`);
    verifier(/^\d+K\+$/.test(pendant[0]) && pendant[0] !== '25K+', `@ ${largeur} : montée en cours (${pendant[0]})`);
    verifier(/^\d+,\d%$/.test(pendant[2]) && pendant[2] !== '99,9%', `@ ${largeur} : décimale au format français (${pendant[2]})`);
    verifier(pendant[1] === '1M+' && pendant[3] === '24/7', `@ ${largeur} : « 1M+ » et « 24/7 » ne sont pas comptés`);
    // Une seule fois : remonter puis redescendre ne relance pas la montée.
    await defiler(page, 0);
    await attendre(page, 300);
    await page.$eval('[data-motion-compteur]', (el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await attendre(page, 400);
    verifier(JSON.stringify(await valeurs()) === JSON.stringify(apres), `@ ${largeur} : déclenché une seule fois`);
    await contexte.close();
}

// 4. Mouvement réduit.
console.log('\n4. Mouvement réduit');
for (const chemin of PAGES) {
    const { contexte, page, erreurs } = await ouvrir(1440, { reducedMotion: 'reduce' });
    await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
    const debut = await page.evaluate(() => ({
        actif: document.querySelector('[data-motion]')?.getAttribute('data-motion'),
        mots: document.querySelectorAll('[data-motion-mot]').length,
        boucles: document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity).length,
        longues: document
            .getAnimations()
            .filter((a) => !(a instanceof CSSTransition))
            .map((a) => a.effect?.getTiming())
            .filter((t) => t && Number(t.duration) > 200).length,
        transforms: document.getAnimations().filter((a) => a.effect?.getKeyframes().some((k) => k.transform || k.filter)).length,
    }));
    verifier(debut.actif === 'reduit', `${chemin} : mode réduit détecté`);
    verifier(debut.mots === 0, `${chemin} : titres non découpés`);
    verifier(debut.boucles === 0, `${chemin} : aucune boucle décorative`);
    verifier(debut.longues === 0 && debut.transforms === 0, `${chemin} : seulement des fondus courts (≤ 200 ms, sans déplacement ni flou)`);
    await defiler(page, 1500);
    await attendre(page, 400);
    const barre = await page.evaluate(() => document.querySelector('header')?.getAttribute('data-motion-barre'));
    verifier(barre === 'visible', `${chemin} : la barre ne s'efface pas en mouvement réduit`);
    await parcourir(page);
    // Contenu de référence conservé (écarts admis listés dans contenu-conserve.mjs).
    if (PAGES_REFERENCE.includes(chemin)) {
        const manquants = contenuManquant(reference[`${chemin} @ 1440`], await releverContenu(page), 1440, { reduit: true });
        verifier(manquants.length === 0, `${chemin} : contenu conservé en mouvement réduit${manquants.length ? ` (${manquants[0]})` : ''}`);
    }
    verifier(erreursNouvelles(erreurs, chemin).length === 0, `${chemin} : aucune erreur de console`);
    await contexte.close();
}

// 5. Sans JavaScript, et si l'animation échoue.
console.log('\n5. Sans JavaScript, et si l\'animation échoue');
{
    // Le site n'a pas de rendu serveur : sans JavaScript, la page était déjà vide avant cette branche.
    const sansJs = await navigateur.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
    const p = await sansJs.newPage();
    await p.goto(BASE + '/', { waitUntil: 'load' });
    const texte = await p.evaluate(() => document.body.innerText.trim().length);
    console.log(`info  sans JavaScript, la page publique affiche ${texte} caractère(s) (aucun rendu serveur, comme avant)`);

    // Le DOM tel qu'il est juste après l'arrivée du script (éléments en attente compris),
    // relu sans script : tout le contenu est visible, rien n'est masqué par les styles.
    const { contexte, page } = await ouvrir(1440);
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const html = await page.evaluate(() => {
        const copie = document.documentElement.cloneNode(true);
        copie.querySelectorAll('script').forEach((s) => s.remove());
        return '<!DOCTYPE html>' + copie.outerHTML;
    });
    const enAttente = await page.evaluate(() => document.querySelectorAll('[data-motion-etat="attente"]').length);
    await p.route(BASE + '/statique', (route) => route.fulfill({ contentType: 'text/html', body: html }));
    await p.goto(BASE + '/statique', { waitUntil: 'load' });
    const masques = await p.evaluate(() => {
        const caches = [];
        for (const el of document.querySelectorAll('main *')) {
            if (el.closest('[data-hero-animation], [aria-hidden="true"], .sr-only')) continue;
            if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue;
            for (let a = el; a && a !== document.body; a = a.parentElement) {
                const s = getComputedStyle(a);
                if (s.opacity === '0' || s.visibility === 'hidden' || (s.display === 'none' && !/hidden/.test(a.className))) {
                    caches.push(el.textContent.trim().slice(0, 40));
                    break;
                }
            }
        }
        return caches;
    });
    verifier(enAttente > 0 && masques.length === 0, `DOM en attente (${enAttente} éléments) relu sans script : aucun texte masqué${masques.length ? ' — ' + masques.join(' | ') : ''}`);
    await contexte.close();
    await sansJs.close();

    // Navigateur sans animations Web : le mouvement se retire, le contenu reste.
    for (const [nom, script] of [
        ['sans animations Web', () => { Element.prototype.animate = undefined; }],
        ['animation qui échoue en cours de préparation', () => {
            const animer = Element.prototype.animate;
            let n = 0;
            Element.prototype.animate = function (...args) {
                if (++n === 6) throw new Error('échec simulé');
                return animer.apply(this, args);
            };
        }],
    ]) {
        const { contexte, page, erreurs } = await ouvrir(1440);
        await contexte.addInitScript(script);
        await page.goto(BASE + '/', { waitUntil: 'networkidle' });
        await parcourir(page);
        const etat = await page.evaluate(() => ({
            actif: document.querySelector('[data-motion]')?.getAttribute('data-motion') ?? null,
            // Invisibles par conception, hors mouvement : décors masqués aux lecteurs d'écran
            // (barres de signal du pictogramme E-SIM) et commande de pause du hero,
            // visible seulement au focus clavier.
            opacites: [...document.querySelectorAll('main *')].filter(
                (el) =>
                    !el.closest('[data-hero-animation], [aria-hidden="true"]') &&
                    !el.matches('figure > button') &&
                    getComputedStyle(el).opacity === '0',
            ).length,
        }));
        const manquants = contenuManquant(reference['/ @ 1440'], await releverContenu(page));
        verifier(etat.actif === null, `${nom} : mouvement retiré`);
        verifier(manquants.length === 0, `${nom} : contenu complet${manquants.length ? ` (${manquants[0]})` : ''}`);
        verifier(etat.opacites === 0, `${nom} : aucun élément transparent`);
        verifier(erreursNouvelles(erreurs, '/').length === 0, `${nom} : aucune erreur de console`);
        await contexte.close();
    }
}

// 6. Barre de navigation et transitions entre pages.
console.log('\n6. Barre de navigation et transitions');
{
    const { contexte, page, erreurs } = await ouvrir(1440);
    await page.goto(BASE + '/transactions', { waitUntil: 'networkidle' });
    const barre = () => page.evaluate(() => {
        const h = document.querySelector('header');
        return { etat: h.getAttribute('data-motion-barre'), verre: h.hasAttribute('data-motion-verre'), haut: Math.round(h.getBoundingClientRect().top) };
    });
    const debut = await barre();
    verifier(debut.etat === 'visible' && !debut.verre, 'en haut : barre visible, fond plein');
    await page.mouse.wheel(0, 30);
    await attendre(page, 500);
    verifier((await barre()).verre, 'après quelques pixels : verre dépoli');
    for (let i = 0; i < 12; i++) {
        await page.mouse.wheel(0, 120);
        await attendre(page, 60);
    }
    await attendre(page, 600);
    const bas = await barre();
    verifier(bas.etat === 'cachee' && bas.haut <= -59, 'en descendant : barre effacée');
    const sousNav = () => page.evaluate(() => Math.round(document.querySelector('section.sticky').getBoundingClientRect().top));
    verifier((await sousNav()) === 0, 'barre secondaire collée en haut quand la barre est effacée');
    await page.mouse.wheel(0, -100);
    await attendre(page, 700);
    const remonte = await barre();
    verifier(remonte.etat === 'visible' && remonte.haut === 0, 'en remontant : barre de retour');
    verifier((await sousNav()) === 60, 'barre secondaire placée sous la barre de navigation');

    // Transition vers une autre page : arrivée en haut, contenu visible, aucune erreur.
    await page.getByRole('link', { name: 'Services', exact: true }).first().click();
    await page.waitForURL('**/services');
    await attendre(page, 900);
    const arrivee = await page.evaluate(() => ({
        y: window.scrollY,
        opacite: getComputedStyle(document.querySelector('main')).opacity,
        animations: document.querySelector('main').getAnimations().length,
    }));
    verifier(arrivee.y === 0 && arrivee.opacite === '1' && arrivee.animations === 0, `transition vers Services : en haut de page, contenu visible (défilement ${arrivee.y}, opacité ${arrivee.opacite})`);

    // Pendant la transition, l'ancienne page ne réapparaît pas.
    const opacites = await page.evaluate(async () => {
        const releve = [];
        const lien = [...document.querySelectorAll('header a')].find((a) => a.textContent.trim() === 'Aide');
        lien.click();
        const debut = performance.now();
        while (performance.now() - debut < 700) {
            await new Promise((r) => requestAnimationFrame(r));
            releve.push([location.pathname, Number(getComputedStyle(document.querySelector('main')).opacity).toFixed(2)]);
        }
        return releve;
    });
    const ancienne = opacites.filter(([chemin]) => chemin === '/services').map(([, o]) => Number(o));
    const remonteeAncienne = ancienne.some((o, i) => i > 0 && o > ancienne[i - 1] + 0.01);
    verifier(!remonteeAncienne, `transition vers Aide : l'ancienne page s'efface sans clignoter (${ancienne.length} images relevées)`);
    await attendre(page, 800);
    verifier(new URL(page.url()).pathname === '/help', 'arrivée sur Aide');

    // Même composant (logo vers l'accueil depuis l'accueil) : le contenu revient.
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await page.click('header a[href="/"] >> nth=0');
    await attendre(page, 1200);
    const memePage = await page.evaluate(() => getComputedStyle(document.querySelector('main')).opacity);
    verifier(memePage === '1', 'navigation vers la même page : contenu visible');
    verifier(erreursNouvelles(erreurs, '/services').length === 0, 'aucune erreur de console pendant les navigations');

    // Menu mobile : la barre reste affichée tant que le menu est ouvert.
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await page.click('header button[aria-label="Ouvrir le menu"]');
    await defiler(page, 1200);
    await attendre(page, 300);
    await defiler(page, 1600);
    await attendre(page, 500);
    verifier((await barre()).etat === 'visible', 'menu mobile ouvert : la barre reste affichée');
    await contexte.close();
}

// 7. Fluidité.
console.log('\n7. Fluidité');
async function mesurer(page, duree = 5000, defilement = 0) {
    return page.evaluate(
        ({ duree, defilement }) =>
            new Promise((fin) => {
                const instants = [];
                const debut = performance.now();
                const hauteur = document.documentElement.scrollHeight - innerHeight;
                const pas = (t) => {
                    instants.push(t);
                    if (defilement) window.scrollTo({ top: ((t - debut) / duree) * Math.min(hauteur, defilement), behavior: 'instant' });
                    if (t - debut < duree) requestAnimationFrame(pas);
                    else {
                        const ecarts = instants.slice(1).map((v, i) => v - instants[i]);
                        fin({
                            fps: (ecarts.length / ((instants.at(-1) - instants[0]) / 1000)).toFixed(1),
                            longues: ecarts.filter((e) => e > 34).length,
                            pire: Math.max(...ecarts).toFixed(1),
                        });
                    }
                };
                requestAnimationFrame(pas);
            }),
        { duree, defilement },
    );
}
for (const [largeur, ralenti] of [
    [1440, 1],
    [360, 4],
]) {
    for (const chemin of ['/', '/transactions']) {
        const { contexte, page } = await ouvrir(largeur);
        const cdp = await contexte.newCDPSession(page);
        await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
        if (ralenti > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: ralenti });
        await attendre(page, 500);
        const repos = await mesurer(page);
        await defiler(page, 0);
        const defile = await mesurer(page, 5000, 6000);
        const seuil = 55;
        verifier(Number(repos.fps) >= seuil, `${chemin} @ ${largeur}${ralenti > 1 ? ` (processeur ×${ralenti})` : ''} : au repos ${repos.fps} images/s, ${repos.longues} image(s) > 34 ms, pire ${repos.pire} ms`);
        verifier(Number(defile.fps) >= seuil, `${chemin} @ ${largeur}${ralenti > 1 ? ` (processeur ×${ralenti})` : ''} : en défilant ${defile.fps} images/s, ${defile.longues} image(s) > 34 ms, pire ${defile.pire} ms`);
        await contexte.close();
    }
}

// 8. Hero de l'accueil : animation du téléphone en quatre chapitres (branche hero-logos).
console.log("\n8. Hero : chapitres de l'animation du téléphone");
// Boucle du hero : 33 s depuis la branche hero-logos (téléphone de 0 à 20 s, puis scène POS).
const DUREE_HERO = 33000;
/** Chapitres : clé et instant de début (ms), comme dans resources/js/config/hero-animation.ts. */
/** Chapitres du hero : clé, début (ms), nombre de logos (le même sur mobile depuis hero-mobile-logos). */
const CHAPITRES_HERO = [['mobile_money', 2400, 5], ['banques', 6100, 3], ['transferts', 9800, 3], ['crypto', 13500, 3]];
/** Logos de la grille finale : cadre compact (moins de 768 px) et grand cadre. */
const GRILLE_HERO = { compact: 11, large: 14 };
const FINALE_HERO = 17200;
async function allerA(page, t) {
    const courant = Number(await page.locator('[data-hero-animation]').getAttribute('data-temps'));
    await page.clock.runFor((t - courant + DUREE_HERO) % DUREE_HERO || DUREE_HERO);
    await attendre(page, 60);
}
/** Logos présents (orbite : somme des deux plans > 0,4 ; grille) et titre affiché, par rapport au cadre et au texte du hero. */
const releverChapitre = (page) =>
    page.evaluate(() => {
        const scene = document.querySelector('[data-hero-animation]');
        const cadre = scene.getBoundingClientRect();
        const largeurVue = document.documentElement.clientWidth;
        const section = scene.closest('section');
        const textes = [...section.querySelectorAll('h1, p, a, button, img')]
            .filter((el) => !el.closest('figure') && !el.closest('[aria-hidden="true"]'))
            .map((el) => ({ nom: el.tagName + ' ' + (el.textContent || el.getAttribute('alt') || '').trim().slice(0, 20), r: el.getBoundingClientRect() }));
        const recouvre = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
        // Opacité effective : produit des opacités des ancêtres jusqu'à la scène.
        const opacite = (el) => {
            let o = 1;
            for (let e = el; e && e !== scene.parentElement; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
            return o;
        };
        // Logos de l'orbite : chacun existe dans deux plans (devant et derrière le téléphone),
        // à la même place ; sa présence est la somme des deux opacités. Grille : une tuile par logo.
        const presence = new Map();
        for (const el of scene.parentElement.querySelectorAll('[data-tuile], [data-grille]')) {
            const cle = el.dataset.tuile ? `tuile:${el.dataset.tuile}` : `grille:${el.dataset.grille}`;
            const p = presence.get(cle) ?? { el, o: 0 };
            p.o += opacite(el);
            presence.set(cle, p);
        }
        const tuiles = [...presence.values()]
            .filter((t) => t.o > 0.4)
            .map(({ el }) => {
                const r = el.getBoundingClientRect();
                return {
                    nom: el.dataset.tuile ?? el.dataset.grille,
                    chapitre: el.dataset.chapitre ?? 'grille',
                    dansCadre: r.left >= cadre.left - 1 && r.right <= cadre.right + 1 && r.top >= cadre.top - 1 && r.bottom <= cadre.bottom + 1,
                    dansVue: r.left >= 0 && r.right <= largeurVue,
                    surTexte: textes.filter((t) => recouvre(r, t.r) > 4).map((t) => t.nom),
                };
            });
        const titres = [...scene.parentElement.querySelectorAll('[data-titre]')].filter((el) => opacite(el) > 0.95).map((el) => el.dataset.titre);
        return { tuiles, titres };
    });
for (const largeur of LARGEURS) {
    const { contexte, page, erreurs } = await ouvrir(largeur);
    await page.clock.install();
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await page.clock.runFor(2500);
    await page.waitForLoadState('networkidle');
    const maintenant = await page.evaluate(() => Date.now());
    await page.clock.pauseAt(maintenant + 50);
    await page.clock.runFor(100);
    // L'horloge simulée fige les entrées ponctuelles (animations Web) du hero : on les termine,
    // comme elles le sont en temps réel au bout d'une seconde et demie.
    await page.evaluate(() =>
        document.getAnimations().forEach((a) => {
            if (a.effect?.getTiming().iterations !== Infinity) a.finish();
        }),
    );

    for (const [cle, debut, nombre] of CHAPITRES_HERO) {
        await allerA(page, debut + 1800);
        const { tuiles, titres } = await releverChapitre(page);
        verifier(tuiles.length === nombre && tuiles.every((t) => t.chapitre === cle), `${largeur} px : chapitre ${cle} (${(debut + 1800) / 1000} s), ${tuiles.length} tuile(s) sur ${nombre}, toutes du chapitre`);
        verifier(JSON.stringify(titres) === JSON.stringify([cle]), `${largeur} px : titre du chapitre ${cle} seul affiché`);
        verifier(tuiles.every((t) => t.dansCadre && t.dansVue), `${largeur} px : tuiles du chapitre ${cle} dans le cadre et dans l'écran`);
        const touches = tuiles.flatMap((t) => t.surTexte.map((x) => `${t.nom} / ${x}`));
        verifier(touches.length === 0, `${largeur} px : aucune tuile du chapitre ${cle} sur le texte du hero${touches.length ? ` (${touches.join(', ')})` : ''}`);
    }
    await allerA(page, FINALE_HERO + 2400);
    const finale = await releverChapitre(page);
    const grilleAttendue = largeur < 768 ? GRILLE_HERO.compact : GRILLE_HERO.large;
    verifier(finale.tuiles.length === grilleAttendue && finale.tuiles.every((t) => t.chapitre === 'grille' && t.dansCadre && t.dansVue && t.surTexte.length === 0), `${largeur} px : grille finale (${finale.tuiles.length} logos sur ${grilleAttendue}), dans le cadre, hors du texte`);
    await allerA(page, DUREE_HERO - 200);
    verifier((await releverChapitre(page)).tuiles.length === 0, `${largeur} px : plus aucune tuile avant la reprise de la boucle`);
    verifier(erreursNouvelles(erreurs, '/').length === 0, `${largeur} px : aucune erreur de console pendant la boucle`);
    await contexte.close();

    // Mouvement réduit : image fixe du téléphone, sans tuile ni grille.
    const reduit = await ouvrir(largeur, { reducedMotion: 'reduce' });
    await reduit.page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await attendre(reduit.page, 600);
    const tuilesReduit = await reduit.page.locator('[data-tuile], [data-grille]').count();
    verifier(tuilesReduit === 0, `${largeur} px : mouvement réduit, aucune tuile ni grille de logos`);
    await reduit.contexte.close();
}

// 9. Effets sobres.
console.log('\n9. Effets sobres');
/** Décors retirés : arcs et particule de Nos services, jauges, traits, courbes, grille, vagues. */
const RETIRES = [
    '[data-motion-reseau]', '[data-motion-particule]', '[data-motion-anneau]', '[data-motion-halo]',
    '[data-motion-jauge]', '[data-motion-souligne]', '[data-motion-courbe]', '[data-motion-pointe]',
    '[data-motion-fond]', '[data-motion-fond-grille]', '[data-motion-vagues]', '[data-motion-bouton-fond]',
].join(', ');
for (const largeur of [1440, 390]) {
    const { contexte, page } = await ouvrir(largeur, largeur < 768 ? { hasTouch: true, isMobile: true } : {});
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });

    // Cartes de Nos services : entrée en cascade (départs réguliers), glissement court, sans rotation.
    const entrees = await page.evaluate(() =>
        [...document.querySelectorAll('#services .grid > *')].map((carte) => {
            const a = carte.getAnimations()[0];
            const images = a?.effect?.getKeyframes() ?? [];
            return { duree: a?.effect?.getTiming().duration, depart: images[0]?.transform ?? '' };
        }),
    );
    const sobres = entrees.every((e) => e.duree >= 500 && e.duree <= 700 && /translate3d\(0px, 24px, 0px\)|translate3d\(0, 24px, 0\)/.test(e.depart) && !/rotate|scale/.test(e.depart));
    // Douze services depuis la branche services-ajouts.
    verifier(entrees.length === 12 && sobres, `${largeur} px : cartes de Nos services en attente d'une entrée nette (24 px, 500 à 700 ms, sans rotation)`);
    await page.locator('#services .grid').scrollIntoViewIfNeeded();
    await attendre(page, 120);
    const delais = await page.evaluate(() => [...document.querySelectorAll('#services .grid > *')].map((c) => c.getAnimations()[0]?.effect?.getTiming().delay ?? -1));
    const ecarts = delais.slice(1).map((d, i) => d - delais[i]);
    verifier(delais.every((d) => d >= 0) && ecarts.every((e) => e > 0 && e <= 120), `${largeur} px : cascade régulière (${ecarts.join(', ')} ms)`);
    await parcourir(page);
    await attendre(page, 1500);
    const etat = await page.evaluate((retires) => ({
        retires: document.querySelectorAll(retires).length,
        lumieres: document.querySelectorAll('[data-motion-lumiere]').length,
        imagesLumiere: document
            .getAnimations()
            .filter((a) => a.effect?.target?.closest?.('[data-motion-lumiere]'))
            .flatMap((a) => a.effect.getKeyframes().flatMap((k) => Object.keys(k).filter((c) => !['offset', 'easing', 'composite', 'computedOffset'].includes(c)))),
    }), RETIRES);
    verifier(etat.retires === 0, `${largeur} px : aucun arc, jauge, trait, courbe, grille ni particule dans le DOM`);
    // Le panneau bleu « compte » a laissé place au paysage de fin de page (refonte v0.27) : deux fonds bleus restent.
    verifier(etat.lumieres === 2, `${largeur} px : lumière douce sur le bandeau bleu et le pied de page (${etat.lumieres})`);
    verifier(etat.imagesLumiere.length > 0 && etat.imagesLumiere.every((c) => c === 'transform'), `${largeur} px : la lumière ne bouge que par transform`);

    if (largeur >= 768) {
        // Survol : projecteur, élévation et pictogramme.
        const carteDe = (titre) => page.locator('#services .grid > a').filter({ has: page.locator('h3', { hasText: new RegExp(`^\\s*${titre}$`) }) });
        const carte = carteDe('Transfert');
        await carte.hover();
        await attendre(page, 600);
        const survol = await carte.evaluate((c) => ({
            projecteur: Number(getComputedStyle(c, '::before').opacity),
            lumiere: getComputedStyle(c, '::before').backgroundColor,
            picto: getComputedStyle(c.querySelector('[data-picto] img')).transform,
        }));
        // Sur le panneau bleu (refonte v0.27), la ligne s'éclaire en blanc ; l'ombre au survol est celle des cartes blanches.
        verifier(survol.projecteur > 0.9 && /^rgba?\(255, 255, 255|^rgb\(255 255 255/.test(survol.lumiere), `${largeur} px : ligne de Nos services éclairée au survol (${survol.lumiere})`);
        const blanche = page.locator('#gestes .carte-section').first();
        const ombreRepos = await blanche.evaluate((c) => getComputedStyle(c).boxShadow);
        await blanche.hover();
        await attendre(page, 600);
        const ombreSurvol = await blanche.evaluate((c) => getComputedStyle(c).boxShadow);
        verifier(ombreSurvol !== 'none' && ombreSurvol !== ombreRepos, `${largeur} px : ombre d'une carte blanche renforcée au survol`);
        verifier(survol.picto !== 'none', `${largeur} px : flèches de Transfert retournées au survol (${survol.picto})`);
        const esim = carteDe('E-SIM');
        await esim.hover();
        await attendre(page, 700);
        const barres = await esim.evaluate((c) => [...c.querySelectorAll('[data-picto-signal] > i')].map((i) => Number(getComputedStyle(i).opacity)));
        verifier(barres.length === 3 && barres.every((o) => o > 0.95), `${largeur} px : barres de signal d'E-SIM montées au survol`);
        await page.mouse.move(2, 2);
    }

    // Chiffres clés : chiffres à largeur fixe, éclat une seule fois puis retiré.
    const { contexte: c2, page: p2 } = await ouvrir(largeur, largeur < 768 ? { hasTouch: true, isMobile: true } : {});
    await p2.goto(BASE + '/', { waitUntil: 'networkidle' });
    const tabulaires = await p2.$$eval('[data-motion-compteur]', (els) => els.every((e) => getComputedStyle(e).fontVariantNumeric.includes('tabular-nums')));
    verifier(tabulaires, `${largeur} px : chiffres clés à largeur fixe`);
    await p2.$eval('[data-motion-compteur]', (el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const releve = await p2.evaluate(
        () =>
            new Promise((fin) => {
                let max = 0;
                const debut = performance.now();
                const pas = () => {
                    max = Math.max(max, document.querySelectorAll('[data-motion-eclat]').length);
                    if (performance.now() - debut < 4500) requestAnimationFrame(pas);
                    else fin({ max, reste: document.querySelectorAll('[data-motion-eclat]').length });
                };
                requestAnimationFrame(pas);
            }),
    );
    verifier(releve.max >= 1 && releve.reste === 0, `${largeur} px : éclat de lumière sur les chiffres clés, une fois, puis retiré`);
    await c2.close();

    await contexte.close();

    // Numéros d'étapes illuminés à leur entrée.
    const { contexte: c3, page: p3 } = await ouvrir(largeur, largeur < 768 ? { hasTouch: true, isMobile: true } : {});
    await p3.goto(BASE + '/', { waitUntil: 'networkidle' });
    await p3.evaluate(() => {
        const h = [...document.querySelectorAll('h3')].find((e) => e.textContent.includes('Comment ça marche'));
        h.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    const halos = await p3.evaluate(
        () =>
            new Promise((fin) => {
                let max = 0;
                const debut = performance.now();
                const pas = () => {
                    max = Math.max(max, document.querySelectorAll('[data-motion-etape]').length);
                    if (performance.now() - debut < 3000) requestAnimationFrame(pas);
                    else fin({ max, reste: document.querySelectorAll('[data-motion-etape]').length });
                };
                requestAnimationFrame(pas);
            }),
    );
    verifier(halos.max >= 1 && halos.reste === 0, `${largeur} px : numéros d'étapes illuminés à l'entrée, puis rendus tels quels (${halos.max} au plus)`);
    await c3.close();
}
for (const chemin of PAGES) {
    const { contexte, page } = await ouvrir(1440, { reducedMotion: 'reduce' });
    await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
    await parcourir(page);
    const boucles = await page.evaluate(
        () =>
            document
                .getAnimations()
                .filter((a) => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity && !a.effect?.target?.closest?.('[data-hero-animation]')).length,
    );
    verifier(boucles === 0, `${chemin} : aucune boucle en mouvement réduit (${boucles})`);
    await contexte.close();
}

await navigateur.close();
console.log(echecs ? `\n${echecs} contrôle(s) en échec.` : '\nTous les contrôles sont réussis.');
process.exit(echecs ? 1 : 0);
