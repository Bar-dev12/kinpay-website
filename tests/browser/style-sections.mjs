/**
 * Style des sections, repris de la section Couverture (Components/Blocs.tsx).
 *
 *   1. Accueil : la section « Moyens de paiement pris en charge » est absente,
 *      aucun lien ne mène vers elle, et chaque lien d'ancre du site mène à une
 *      cible qui existe.
 *   2. Couverture : la RD Congo est le premier pays affiché ; les 22 pays de
 *      lang/fr/accueil.php restent accessibles par la pagination, dans l'ordre,
 *      sans doublon.
 *   2 bis. Accueil, aux six largeurs : ordre exact des sections après le hero
 *      (Nos services, Chiffres clés, Couverture, puis les autres dans leur ordre
 *      relatif), affichées dans cet ordre ; deux bandes voisines n'ont jamais le
 *      même fond, sauf quand un panneau bleu les sépare.
 *   3. Sur les cinq pages, hors hero, barre de sous-navigation et pied de page :
 *      - têtes de section : chaque titre h2 est dans une tête commune
 *        (.tete-section, composant TeteSection), sauf les titres de carte
 *        (.carte-section) et ceux des panneaux bleus ; titre 700, #071A4D,
 *        36 px dès 768 px (24 px dessous, 18 px pour les têtes compactes de
 *        Nos services et Chiffres clés) ; sous-titre #667085, 18 px dès 768 px
 *        (14 px dessous) ; badge en pilule, 13 px, #0646D8 ; conteneur de
 *        1152 px au plus ;
 *      - bandes : fond blanc ou brume (#F7F9FC), alternés d'une tête de section
 *        à la suivante ; marges de 64 px dès 768 px, 40 px dessous (sauf les
 *        bandes compactes sous 768 px) ;
 *      - cartes (.carte-section, constantes CARTE et CARTE_CADRE) : rayon de
 *        16 px, filet de 1 px #EEF2F6, fond blanc, ombre ; plus aucune carte à
 *        l'ancien filet #E4E7EC ni à rayon de 24 px avec filet.
 *   4. Aux six largeurs (360, 390, 412, 768, 1280, 1440) et sur les cinq pages :
 *      aucun débordement horizontal, aucune image cassée, aucune erreur de
 *      console ; dans les têtes et les cartes : textes de 13 px au moins
 *      (sauf les tuiles compactes de Nos services et Chiffres clés sous 768 px,
 *      conservées pour que les chiffres restent visibles à l'ouverture),
 *      contraste AA ; liens et boutons des bandes de 44 px au moins.
 *   5. Fluidité à 360 px, processeur ralenti ×4, en défilant chaque page ;
 *      CLS nul ; poids de chaque page au plus 50 Ko au-dessus de la v0.18.
 *
 *   node tests/browser/style-sections.mjs
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR, CHROMIUM_PATH.
 */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parcourir } from './contenu-conserve.mjs';

const ici = dirname(fileURLToPath(import.meta.url));
const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');
const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:8190').replace(/\/$/, '');
const PAGES = ['/', '/services', '/transactions', '/help', '/a-propos'];
const LARGEURS = [360, 390, 412, 768, 1280, 1440];

/** Poids de chaque page sur la v0.18 (octets transférés, page parcourue en entier). */
const POIDS_V018 = {
    1440: { '/': 792_066, '/services': 6_370_790, '/transactions': 16_689_683, '/help': 523_773, '/a-propos': 495_093 },
    390: { '/': 808_309, '/services': 6_392_094, '/transactions': 16_699_127, '/help': 531_357, '/a-propos': 502_475 },
};
const MARGE_POIDS = 50 * 1024;

let echecs = 0;
const verifier = (condition, message, detail = '') => {
    console.log(`${condition ? 'ok   ' : 'ÉCHEC'} ${message}${detail ? ` : ${detail}` : ''}`);
    if (!condition) echecs++;
};

const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function ouvrir(largeur, chemin, options = {}) {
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
    page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
    page.on('pageerror', (e) => erreurs.push(e.message));
    await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
    return { contexte, page, erreurs };
}

// 1. Section supprimée et liens d'ancre.
console.log('1. Section « Moyens de paiement pris en charge » et liens d’ancre');
{
    const { contexte, page } = await ouvrir(1280, '/', { reducedMotion: 'reduce' });
    await parcourir(page);
    const absente = await page.evaluate(() => {
        const texte = document.querySelector('main')?.innerText ?? document.body.innerText;
        return {
            titre: [...document.querySelectorAll('h2')].some((h) => h.textContent.trim() === 'Moyens de paiement pris en charge'),
            liste: !!document.querySelector('[aria-label="Opérateurs Mobile Money pris en charge"]'),
            texte: texte.includes('Moyens de paiement pris en charge') || texte.includes('Voir le service Mobile Money'),
        };
    });
    verifier(!absente.titre && !absente.liste && !absente.texte, 'accueil : la section est absente', JSON.stringify(absente));
    await contexte.close();

    // Toutes les ancres du site : la cible existe sur la page visée.
    const liens = new Map();
    for (const chemin of PAGES) {
        const { contexte: c, page: p } = await ouvrir(1280, chemin, { reducedMotion: 'reduce' });
        const hrefs = await p.$$eval('a[href*="#"]', (as) => as.map((a) => a.href));
        for (const href of hrefs) {
            const u = new URL(href);
            if (u.origin !== new URL(p.url()).origin || !u.hash || u.hash === '#') continue;
            if (!liens.has(u.pathname)) liens.set(u.pathname, new Set());
            liens.get(u.pathname).add(decodeURIComponent(u.hash.slice(1)));
        }
        await c.close();
    }
    const morts = [];
    for (const [chemin, ids] of liens) {
        const { contexte: c, page: p } = await ouvrir(1280, chemin, { reducedMotion: 'reduce' });
        for (const id of ids) if (!(await p.evaluate((i) => !!document.getElementById(i), id))) morts.push(`${chemin}#${id}`);
        await c.close();
    }
    const versMoyens = [...liens.values()].some((ids) => [...ids].some((id) => /moyens/i.test(id)));
    verifier(morts.length === 0 && !versMoyens, `aucun lien d’ancre mort (${[...liens.values()].reduce((n, s) => n + s.size, 0)} cibles vérifiées)`, morts.join(', '));
}

// 2. Couverture : la RD Congo d'abord, les 22 pays accessibles.
console.log('\n2. Couverture : ordre et accès aux pays');
{
    const php = readFileSync(join(ici, '..', '..', 'lang', 'fr', 'accueil.php'), 'utf8');
    const bloc = php.slice(php.indexOf("'pays' => ["));
    const attendus = [...bloc.matchAll(/'nom' => (?:'([^']*)'|"([^"]*)")/g)].map((m) => m[1] ?? m[2]);
    for (const largeur of [390, 1280]) {
        const { contexte, page } = await ouvrir(largeur, '/', { reducedMotion: 'reduce' });
        await parcourir(page);
        const lus = [];
        const pages = await page.$$eval('#pays-couverts [data-page-pays]', (u) => u.length);
        for (let n = 1; n <= pages; n++) {
            await page.click(`#pays-couverts nav button[aria-label="Page ${n}"]`);
            lus.push(...(await page.$$eval('#pays-couverts [data-page-pays][aria-hidden="false"] h3', (hs) => hs.filter((h) => h.getBoundingClientRect().height > 0).map((h) => h.textContent.trim()))));
        }
        verifier(lus[0] === 'RD Congo', `@ ${largeur} : la RD Congo ouvre la page 1`, lus[0]);
        verifier(
            attendus.length === 22 && lus.length === 22 && new Set(lus).size === 22 && JSON.stringify(lus) === JSON.stringify(attendus),
            `@ ${largeur} : les 22 pays sont accessibles, dans l’ordre, sans doublon`,
            `${lus.length} lus`,
        );
        await contexte.close();
    }
}

// 2 bis. Ordre des sections de l'accueil (branche ordre-accueil) : la Couverture
// juste après « Chiffres clés », les autres dans leur ordre relatif ; deux bandes
// voisines n'ont jamais le même fond, sauf quand un panneau bleu les sépare.
console.log('\n2 bis. Ordre des sections de l’accueil');
{
    const ORDRE = [
        '#services',
        'Chiffres clés',
        '#pays-couverts',
        'Une plateforme simple, rapide et sécurisée',
        'Une opération, étape par étape',
        'Pour qui ?',
        'Sécurité et confiance',
        'Questions fréquentes',
        'Nous contacter',
        'Ouvrir votre compte',
        'barre de confiance',
    ];
    for (const largeur of LARGEURS) {
        const { contexte, page } = await ouvrir(largeur, '/', { reducedMotion: 'reduce' });
        const sections = await page.evaluate(() =>
            [...document.querySelectorAll('section')]
                .filter((s) => !s.closest('footer, header') && !s.parentElement.closest('section'))
                .slice(1)
                .map((s) => {
                    const h2 = s.querySelector('h2');
                    const bleu = !!s.querySelector('[class*="bg-[#0646D8]"]');
                    return {
                        nom: s.id ? `#${s.id}` : h2 ? h2.textContent.trim() : bleu ? 'barre de confiance' : '?',
                        fond: getComputedStyle(s).backgroundColor,
                        haut: s.getBoundingClientRect().top + scrollY,
                        hauteur: s.getBoundingClientRect().height,
                        bleu,
                    };
                }),
        );
        const noms = sections.map((s) => s.nom);
        const rang = noms.indexOf('#pays-couverts');
        verifier(JSON.stringify(noms) === JSON.stringify(ORDRE), `@ ${largeur} : ordre exact des sections, sans doublon ni manque`, noms.join(' → '));
        verifier(rang > 0 && noms[rang - 1] === 'Chiffres clés', `@ ${largeur} : la Couverture suit immédiatement « Chiffres clés »`);
        verifier(sections.every((s, i) => s.hauteur > 0 && (i === 0 || s.haut >= sections[i - 1].haut + sections[i - 1].hauteur - 0.5)), `@ ${largeur} : affichées dans cet ordre, l’une sous l’autre`);
        const memeFond = sections.filter((s, i) => i > 0 && !s.bleu && !sections[i - 1].bleu && s.fond === sections[i - 1].fond).map((s) => s.nom);
        verifier(memeFond.length === 0, `@ ${largeur} : deux bandes voisines n’ont jamais le même fond (sauf panneau bleu)`, memeFond.join(', '));
        await contexte.close();
    }
}

// 3. Têtes, bandes et cartes.
console.log('\n3. Têtes de section, bandes et cartes');
for (const largeur of [390, 1280]) {
    for (const chemin of PAGES) {
        const { contexte, page } = await ouvrir(largeur, chemin, { reducedMotion: 'reduce' });
        await parcourir(page);
        const r = await page.evaluate((large) => {
            const main = document.querySelector('main') ?? document.body;
            const bandes = [...main.querySelectorAll('section')].filter((s) => !s.closest('footer, header'));
            // Hors champ : le hero (première section) et les barres de sous-navigation collantes.
            const hero = bandes[0];
            const horsChamp = (el) => hero.contains(el) || el.closest('section.sticky');
            const panneauBleu = (el) => el.closest('[class*="bg-[#0646D8]"]');
            const visible = (el) => el.getBoundingClientRect().height > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[aria-hidden="true"]');
            const px = (v) => Math.round(parseFloat(v));

            const titresHorsTete = [...main.querySelectorAll('h2')]
                .filter((h) => visible(h) && !horsChamp(h) && !panneauBleu(h) && !h.closest('.carte-section') && !h.closest('.tete-section'))
                .map((h) => h.textContent.trim().slice(0, 40));

            const tetes = [...main.querySelectorAll('.tete-section')].filter(visible);
            const tetesFautives = [];
            for (const t of tetes) {
                const h2 = t.querySelector('h2');
                const st = getComputedStyle(h2);
                const compacte = !!t.closest('#services') || t.textContent.includes('Chiffres clés');
                const taille = large ? 36 : compacte ? 18 : 24;
                const p = t.querySelector('p');
                const badge = t.querySelector(':scope > span');
                const conteneur = t.parentElement;
                const fautes = [];
                if (px(st.fontSize) !== taille) fautes.push(`titre ${st.fontSize}`);
                if (st.fontWeight !== '700' || st.color !== 'rgb(7, 26, 77)') fautes.push(`titre ${st.fontWeight} ${st.color}`);
                if (p && (px(getComputedStyle(p).fontSize) !== (large ? 18 : 14) || getComputedStyle(p).color !== 'rgb(102, 112, 133)')) fautes.push(`sous-titre ${getComputedStyle(p).fontSize}`);
                if (badge && (parseFloat(getComputedStyle(badge).borderRadius) < 9999 || px(getComputedStyle(badge).fontSize) !== 13 || getComputedStyle(badge).color !== 'rgb(6, 70, 216)')) fautes.push('badge');
                if (conteneur.getBoundingClientRect().width > 1152.5) fautes.push(`conteneur ${conteneur.getBoundingClientRect().width}`);
                if (fautes.length) tetesFautives.push(`${h2.textContent.trim().slice(0, 30)} (${fautes.join(', ')})`);
            }

            // Bandes portant une tête : fond, marges, alternance.
            const bandesTetes = [...new Set(tetes.map((t) => t.closest('section')))];
            const fonds = [];
            const bandesFautives = [];
            for (const b of bandesTetes) {
                const st = getComputedStyle(b);
                const fond = st.backgroundColor;
                fonds.push(fond === 'rgb(255, 255, 255)' ? 'blanc' : fond === 'rgb(247, 249, 252)' ? 'brume' : fond);
                const compacte = !large && (b.id === 'services' || b.textContent.includes('Chiffres clés'));
                const marge = large ? 64 : 40;
                if (!compacte && (px(st.paddingTop) !== marge || px(st.paddingBottom) !== marge)) bandesFautives.push(`${b.querySelector('h2').textContent.trim().slice(0, 25)} (${st.paddingTop} / ${st.paddingBottom})`);
            }
            const alternance = fonds.every((f, i) => (f === 'blanc' || f === 'brume') && (i === 0 || f !== fonds[i - 1]));

            const cartes = [...main.querySelectorAll('.carte-section')].filter(visible);
            const cartesFautives = cartes
                .filter((c) => {
                    const st = getComputedStyle(c);
                    return st.borderTopLeftRadius !== '16px' || st.borderTopWidth !== '1px' || st.borderTopColor !== 'rgb(238, 242, 246)' || st.backgroundColor !== 'rgb(255, 255, 255)' || st.boxShadow === 'none';
                })
                .map((c) => c.textContent.trim().slice(0, 30));
            const anciennes = [...main.querySelectorAll('div, a, li, button, article')]
                .filter((el) => visible(el) && !horsChamp(el) && !el.closest('form'))
                .filter((el) => {
                    const st = getComputedStyle(el);
                    const filet = parseFloat(st.borderTopWidth) >= 1 && st.borderTopStyle !== 'none';
                    return (filet && st.borderTopColor === 'rgb(228, 231, 236)') || (filet && px(st.borderTopLeftRadius) === 24);
                })
                .map((el) => el.textContent.trim().slice(0, 30));
            return { titresHorsTete, tetes: tetes.length, tetesFautives, fonds, alternance, bandesFautives, cartes: cartes.length, cartesFautives, anciennes };
        }, largeur >= 768);
        const cle = `${chemin} @ ${largeur}`;
        verifier(r.tetes >= 1 && r.titresHorsTete.length === 0, `${cle} : ${r.tetes} têtes de section communes, aucun titre hors tête`, r.titresHorsTete.join(' | '));
        verifier(r.tetesFautives.length === 0, `${cle} : titres, sous-titres et badges au style de Couverture`, r.tetesFautives.join(' | '));
        verifier(r.alternance, `${cle} : bandes blanc / brume alternées`, r.fonds.join(' → '));
        verifier(r.bandesFautives.length === 0, `${cle} : marges des bandes de ${largeur >= 768 ? 64 : 40} px`, r.bandesFautives.join(' | '));
        verifier(r.cartesFautives.length === 0, `${cle} : ${r.cartes} cartes au style de Couverture`, r.cartesFautives.slice(0, 3).join(' | '));
        verifier(r.anciennes.length === 0, `${cle} : plus aucune carte à l’ancien style`, r.anciennes.slice(0, 3).join(' | '));
        await contexte.close();
    }
}

// 4. Six largeurs : débordement, images, console, tailles, contraste, cibles.
console.log('\n4. Six largeurs');
for (const largeur of LARGEURS) {
    for (const chemin of PAGES) {
        const { contexte, page, erreurs } = await ouvrir(largeur, chemin);
        await parcourir(page);
        await page.waitForTimeout(400);
        const r = await page.evaluate((large) => {
            const toile = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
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
            const visible = (el) => {
                const r = el.getBoundingClientRect();
                return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[aria-hidden="true"], .sr-only, button:disabled');
            };
            const compacte = (el) => !large && (el.closest('#services') || el.closest('section')?.textContent.includes('Chiffres clés'));
            const zones = [...document.querySelectorAll('.tete-section, .carte-section')];
            const petits = [];
            const faibles = [];
            for (const z of zones) {
                for (const el of [z, ...z.querySelectorAll('*')]) {
                    if (!visible(el) || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
                    const st = getComputedStyle(el);
                    const taille = parseFloat(st.fontSize);
                    if (taille < 13 && !compacte(el)) petits.push(`${el.textContent.trim().slice(0, 25)} (${taille} px)`);
                    const arriere = fond(el);
                    const texte = melanger(rgba(st.color), arriere);
                    const [a, b] = [lum(texte), lum(arriere)].sort((x, y) => y - x);
                    const ratio = (a + 0.05) / (b + 0.05);
                    const grand = taille >= 24 || (taille >= 18.66 && Number(st.fontWeight) >= 700);
                    if (ratio < (grand ? 3 : 4.5)) faibles.push(`${el.textContent.trim().slice(0, 25)} (${ratio.toFixed(2)}:1)`);
                }
            }
            const bandes = [...new Set(zones.map((z) => z.closest('section')).filter(Boolean))];
            const cibles = [];
            for (const b of bandes) {
                for (const el of b.querySelectorAll('a, button')) {
                    if (!visible(el)) continue;
                    const r = el.getBoundingClientRect();
                    if (r.width < 44 || r.height < 44) cibles.push(`${(el.getAttribute('aria-label') ?? el.textContent).trim().slice(0, 25)} (${Math.round(r.width)} × ${Math.round(r.height)})`);
                }
            }
            return {
                deborde: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                cassees: [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && visible(i)).map((i) => i.getAttribute('src')),
                petits,
                faibles,
                cibles,
            };
        }, largeur >= 768);
        const cle = `${chemin} @ ${largeur}`;
        verifier(r.deborde <= 0, `${cle} : aucun débordement horizontal`, `${r.deborde} px`);
        verifier(r.cassees.length === 0, `${cle} : aucune image cassée`, r.cassees.join(', '));
        verifier(erreurs.length === 0, `${cle} : aucune erreur de console`, erreurs.slice(0, 2).join(' | '));
        verifier(r.petits.length === 0, `${cle} : textes des têtes et cartes de 13 px au moins`, r.petits.slice(0, 3).join(' | '));
        verifier(r.faibles.length === 0, `${cle} : contraste AA dans les têtes et cartes`, r.faibles.slice(0, 3).join(' | '));
        verifier(r.cibles.length === 0, `${cle} : liens et boutons des bandes de 44 px au moins`, r.cibles.slice(0, 3).join(' | '));
        await contexte.close();
    }
}

// 5. Fluidité, CLS et poids.
console.log('\n5. Fluidité, CLS et poids');
for (const chemin of PAGES) {
    const { contexte, page } = await ouvrir(360, chemin);
    const cdp = await contexte.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.waitForTimeout(500);
    const m = await page.evaluate(
        () =>
            new Promise((fin) => {
                const instants = [];
                const duree = 6000;
                const debut = performance.now();
                const hauteur = document.documentElement.scrollHeight - innerHeight;
                const pas = (t) => {
                    instants.push(t);
                    window.scrollTo({ top: ((t - debut) / duree) * hauteur, behavior: 'instant' });
                    if (t - debut < duree) requestAnimationFrame(pas);
                    else {
                        const ecarts = instants.slice(1).map((v, i) => v - instants[i]);
                        fin({ fps: ecarts.length / ((instants.at(-1) - instants[0]) / 1000), longues: ecarts.filter((e) => e > 34).length, cls: window.__cls });
                    }
                };
                requestAnimationFrame(pas);
            }),
    );
    verifier(m.fps >= 55, `${chemin} @ 360 (processeur ×4) : ${m.fps.toFixed(1)} images/s en défilant`, `${m.longues} image(s) > 34 ms`);
    verifier(m.cls < 0.001, `${chemin} @ 360 : CLS nul`, m.cls.toFixed(4));
    await contexte.close();
}
for (const [largeur, hauteur, densite] of [[1440, 900, 1], [390, 844, 2]]) {
    for (const chemin of PAGES) {
        const contexte = await navigateur.newContext({ viewport: { width: largeur, height: hauteur }, deviceScaleFactor: densite });
        const page = await contexte.newPage();
        const cdp = await contexte.newCDPSession(page);
        await cdp.send('Network.enable');
        let octets = 0;
        cdp.on('Network.loadingFinished', (e) => (octets += e.encodedDataLength));
        await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
        await parcourir(page);
        await page.waitForTimeout(3500);
        const reference = POIDS_V018[largeur][chemin];
        const ecart = octets - reference;
        verifier(ecart <= MARGE_POIDS, `${chemin} @ ${largeur} : ${(octets / 1024).toFixed(0)} Ko (${ecart >= 0 ? '+' : ''}${(ecart / 1024).toFixed(1)} Ko par rapport à la v0.18)`);
        await contexte.close();
    }
}

await navigateur.close();
console.log(echecs ? `\n${echecs} échec(s).` : '\nTous les contrôles du style des sections sont réussis.');
process.exit(echecs ? 1 : 0);
