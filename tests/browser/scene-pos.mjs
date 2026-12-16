/**
 * Scène POS du hero de l'accueil (resources/js/Components/home/ScenePos.tsx).
 *
 * Boucle de 33 s sur une seule horloge : téléphone (0 à 20 s), transition
 * (20 à 21,2 s), terminal de paiement (21,2 à 31,8 s), transition (31,8 à 33 s).
 * Branche hero-logos : la scène téléphone passe de 16 à 20 s (chapitres de logos) ;
 * la transition, la scène POS et le retour gardent leur contenu et leur durée, leurs
 * instants de départ se décalent de 4 s. Contrôles adaptés :
 *   - « solde revenu au montant initial » devient « contenu du téléphone revenu à
 *     l'état du début de la boucle » : l'écran est désormais fixe, et ce sont les
 *     tuiles, les textes et la grille finale qui doivent être effacés au retour ;
 *   - la légende pour lecteurs d'écran attendue est la nouvelle (accroche, quatre
 *     chapitres et leurs logos, puis la scène POS), en mouvement réduit aussi.
 * Les instants sont atteints avec l'horloge simulée de Playwright (page.clock),
 * que suit requestAnimationFrame. À 360, 390, 412, 768, 1280 et 1440 px :
 *   - transition de sortie du téléphone : aucun élément visible coupé par le cadre ;
 *   - terminal et reçu entièrement dans le cadre (et dans l'écran, sur mobile) ;
 *   - le reçu (coche « Transaction réussie ») apparaît avant la liste des fonctions ;
 *   - les cinq fonctions apparaissent dans l'ordre, chacune avec sa cible de l'écran
 *     illuminée (et elle seule) ; sur mobile, une seule à la fois sur la ligne du bas ;
 *   - les trois caractéristiques apparaissent après les fonctions, à la fin ;
 *   - retour au téléphone sans saut, à l'état du début de la boucle ;
 *   - textes de la scène à 10 px au moins et jamais sur les textes du hero ;
 *   - aucun débordement horizontal, aucun décalage de mise en page ;
 *   - aucune requête vers une vidéo ou un GIF, aucune erreur sur une boucle complète.
 * Puis, en mouvement réduit : scène POS absente, image fixe, légende de l'animation.
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR, CHROMIUM_PATH.
 */
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');
const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:8190').replace(/\/$/, '');

const SEL = '[data-hero-animation]';
const BOUCLE = 33_000;
const TELEPHONE = 20_000;
/** Instants de la scène POS (ms depuis la fin du téléphone), repris de config/hero-animation.ts. */
const POS = { recuSucces: 3_450, fonctions: 4_000, pas: 960, caracteristiques: 9_000, pasMobile: 930, sortie: 11_800 };
const CIBLES = ['nfc', 'mobile_money', 'carte', 'historique', 'retrait'];
/** Chapitres de la scène téléphone : titre, phrase, logos (grand écran), logos (cadre compact). */
const CHAPITRES = [
    ['Mobile Money', 'Vos portefeuilles mobiles réunis', ['M-Pesa', 'Airtel Money', 'Orange Money', 'Afrimoney', 'MTN MoMo'], ['M-Pesa', 'Airtel Money', 'Orange Money']],
    ['Banques et paiements en ligne', 'Reliez votre banque à votre application', ['Equity BCDC', 'Rawbank', 'PayPal']],
    ['Transferts internationaux', 'Envoyez et recevez au-delà des frontières', ['Ria', 'Western Union', 'MoneyGram']],
    ['Crypto-monnaies', 'Monnaie classique et crypto au même endroit', ['Tether (USDT)', 'Ethereum', 'Bitcoin']],
];
/** Légende attendue de la scène téléphone (le cadre compact, sous 768 px, montre moins de logos). */
const legendeTelephone = (largeur) =>
    'KinPay Cash, deux scènes animées. Application sur téléphone : Votre argent vous accompagne partout. ' +
    CHAPITRES.map(([titre, phrase, logos, compacts]) => `${titre}. ${phrase} : ${(largeur < 768 && compacts ? compacts : logos).join(', ')}.`).join(' ');
const LEGENDE_POS = 'Application Marchand sur terminal de paiement (POS)';

let echecs = 0;
const verifier = (condition, message, detail = '') => {
    console.log(`${condition ? 'ok   ' : 'ÉCHEC'} ${message}${detail ? ` : ${detail}` : ''}`);
    if (!condition) echecs++;
};

const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function ouvrir(largeur, hauteur, options = {}) {
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: hauteur }, deviceScaleFactor: 2, ...options });
    await contexte.addInitScript(() => {
        window.__decalages = [];
        new PerformanceObserver((liste) => {
            for (const e of liste.getEntries()) window.__decalages.push(e.value);
        }).observe({ type: 'layout-shift', buffered: true });
    });
    const page = await contexte.newPage();
    const erreurs = [];
    const medias = [];
    page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
    page.on('pageerror', (e) => erreurs.push(e.message));
    page.on('request', (r) => {
        if (r.resourceType() === 'media' || /\.(mp4|webm|mov|m4v|ogv|gif)(\?|#|$)/i.test(r.url())) medias.push(r.url());
    });
    return { contexte, page, erreurs, medias };
}

/** Ouvre l'accueil avec l'horloge simulée, termine les entrées ponctuelles, fige l'horloge. */
async function preparer(page) {
    await page.clock.install();
    await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await page.clock.runFor(2500);
    await page.waitForLoadState('networkidle');
    const maintenant = await page.evaluate(() => Date.now());
    await page.clock.pauseAt(maintenant + 50);
    await page.clock.runFor(100);
    await page.evaluate(() =>
        document.getAnimations().forEach((a) => {
            if (a.effect?.getTiming().iterations !== Infinity) a.finish();
        }),
    );
}

const tempsCourant = async (page) => Number(await page.locator(SEL).getAttribute('data-temps'));
/** Avance jusqu'à l'instant t de la boucle (à 100 ms près, comme data-temps). */
async function allerA(page, t) {
    const courant = await tempsCourant(page);
    await page.clock.runFor((t - courant + BOUCLE) % BOUCLE || BOUCLE);
    await page.waitForTimeout(40);
}

/** État de la scène : rectangles, opacités effectives (produit des ancêtres), textes. */
const etat = (page) =>
    page.evaluate((sel) => {
        const cadre = document.querySelector(sel);
        const c = cadre.getBoundingClientRect();
        const opacite = (el) => {
            let o = 1;
            for (let e = el; e && e !== document.body; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
            return o;
        };
        const boite = (el) => {
            if (!el) return null;
            const r = el.getBoundingClientRect();
            return { g: r.left, d: r.right, h: r.top, b: r.bottom, o: opacite(el) };
        };
        const tous = (s) => [...cadre.querySelectorAll(s)].map(boite);
        const lueurs = {};
        cadre.querySelectorAll('[data-lueur]').forEach((el) => {
            const cible = cadre.querySelector(`[data-cible="${el.dataset.lueur}"]`);
            lueurs[el.dataset.lueur] = { ...boite(el), cible: boite(cible) };
        });
        const papier = cadre.querySelector('[data-recu]');
        return {
            scene: cadre.dataset.scene,
            // tuiles, grille, textes de la scène téléphone encore visibles (opacité effective)
            visibles: [...cadre.querySelectorAll('[data-tuile], [data-grille], [data-titre], [data-phrase], [data-entete], [data-legende-finale]')].filter((el) => opacite(el) > 0.01).length,
            cadre: { g: c.left, d: c.right, h: c.top, b: c.bottom },
            vue: document.documentElement.clientWidth,
            debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            telephone: boite(cadre.querySelector('[data-calque="telephone"]')),
            portefeuille: boite(cadre.querySelector('[data-calque="portefeuille"]')),
            terminal: boite(cadre.querySelector('[data-terminal]')),
            recu: boite(papier),
            recuMasque: boite(papier?.parentElement),
            lignesRecu: tous('[data-recu-ligne]'),
            logo: boite(cadre.querySelector('[data-pos-logo]')),
            bandeau: boite(cadre.querySelector('[data-bandeau]')),
            fonctions: tous('[data-fonction]'),
            caracteristiques: tous('[data-caracteristique]'),
            lueurs,
            pos: boite(cadre.querySelector('[data-scene-pos]')),
        };
    }, SEL);

/** Le rectangle tient-il dans la zone (marge d'un pixel) ? */
const dans = (r, z) => r.g >= z.g - 1 && r.d <= z.d + 1 && r.h >= z.h - 1 && r.b <= z.b + 1;

const TAILLES = [
    [360, 700],
    [390, 750],
    [412, 780],
    [768, 1000],
    [1280, 800],
    [1440, 900],
];

for (const [largeur, hauteur] of TAILLES) {
    const cle = `${largeur} px`;
    const mobile = largeur < 768;
    const { contexte, page, erreurs, medias } = await ouvrir(largeur, hauteur);
    await preparer(page);
    const zoneVisible = (e) => ({ ...e.cadre, d: Math.min(e.cadre.d, e.vue) });

    // 1. Fin de la boucle téléphone et transition d'entrée : rien de visible n'est coupé.
    const coupes = [];
    let debord = 0;
    for (let t = TELEPHONE - 200; t <= TELEPHONE + 1_400; t += 100) {
        await allerA(page, t);
        const e = await etat(page);
        debord = Math.max(debord, e.debord);
        for (const [nom, r] of [
            ['téléphone', e.telephone],
            ['portefeuille', e.portefeuille],
        ]) {
            if (r.o > 0.05 && !dans(r, e.cadre)) coupes.push(`${t} ms ${nom}`);
        }
        for (const [nom, r] of [
            ['terminal', e.terminal],
            ['logo', e.logo],
        ]) {
            if (r.o > 0.05 && !dans(r, zoneVisible(e))) coupes.push(`${t} ms ${nom}`);
        }
    }
    verifier(coupes.length === 0, `${cle} : transition téléphone → terminal sans élément coupé`, coupes.slice(0, 4).join(', '));

    // 2. Scène POS : terminal, reçu et textes dans le cadre ; reçu avant la liste ; fonctions et lueurs.
    let recuVu = null;
    let listeVue = null;
    const horsCadre = [];
    const textesPetits = [];
    const ordre = [];
    const lueursFausses = [];
    const visiblesMobiles = [];
    for (let p = 1_400; p <= POS.sortie; p += 200) {
        await allerA(page, TELEPHONE + p);
        const e = await etat(page);
        debord = Math.max(debord, e.debord);
        const zone = zoneVisible(e);
        if (e.terminal.o > 0.5 && !dans(e.terminal, zone)) horsCadre.push(`${p} terminal`);
        if (e.recu.o > 0.5 && e.recu.b > e.recuMasque.h + 2 && !dans(e.recuMasque, zone)) horsCadre.push(`${p} reçu`);
        for (const [nom, liste] of [
            ['bandeau', [e.bandeau]],
            ['fonction', e.fonctions],
            ['caractéristique', e.caracteristiques],
        ]) {
            liste.forEach((r, i) => r.o > 0.3 && !dans(r, zone) && horsCadre.push(`${p} ${nom} ${i}`));
        }
        if (recuVu === null && e.lignesRecu.at(-1).o > 0.9) recuVu = p;
        if (listeVue === null && e.fonctions[0].o > 0.5) listeVue = p;
        if (mobile) visiblesMobiles.push(e.fonctions.filter((f) => f.o > 0.5).length + e.caracteristiques.filter((f) => f.o > 0.5).length);
    }
    verifier(horsCadre.length === 0, `${cle} : terminal, reçu et textes entièrement dans le cadre${mobile ? ' et dans l’écran' : ''}`, horsCadre.slice(0, 4).join(', '));
    verifier(recuVu !== null && listeVue !== null && recuVu < listeVue, `${cle} : le reçu (coche « Transaction réussie ») apparaît avant la liste`, `reçu à ${recuVu} ms, liste à ${listeVue} ms`);
    if (mobile) verifier(visiblesMobiles.every((n) => n <= 1), `${cle} : ligne du bas, une seule fonction ou caractéristique à la fois`);

    for (let i = 0; i < CIBLES.length; i++) {
        await allerA(page, TELEPHONE + POS.fonctions + i * POS.pas + 500);
        const e = await etat(page);
        const f = e.fonctions;
        const presente = f[i].o > 0.9 && f.slice(i + 1).every((x) => x.o < 0.05) && (mobile ? f.slice(0, i).every((x) => x.o < 0.05) : f.slice(0, i).every((x) => x.o > 0.9));
        if (presente) ordre.push(i);
        const allumees = CIBLES.filter((c) => e.lueurs[c].o > 0.5);
        const l = e.lueurs[CIBLES[i]];
        const autour = l.g <= l.cible.g && l.d >= l.cible.d && l.h <= l.cible.h && l.b >= l.cible.b;
        if (!(l.o > 0.9 && allumees.length === 1 && autour)) lueursFausses.push(`${CIBLES[i]} (${allumees.join(', ') || 'aucune'})`);
    }
    verifier(ordre.join() === '0,1,2,3,4', `${cle} : les cinq fonctions apparaissent dans l'ordre${mobile ? ', une à la fois' : ''}`, ordre.join(' → '));
    verifier(lueursFausses.length === 0, `${cle} : à chaque fonction, sa cible de l'écran s'illumine, et elle seule`, lueursFausses.join(', '));

    // 3. Caractéristiques : absentes pendant les fonctions, présentes à la fin.
    await allerA(page, TELEPHONE + POS.caracteristiques - 300);
    const avant = await etat(page);
    verifier(avant.caracteristiques.every((c) => c.o < 0.05), `${cle} : aucune caractéristique avant la fin des fonctions`);
    if (mobile) {
        const vues = [];
        for (let i = 0; i < 3; i++) {
            await allerA(page, TELEPHONE + POS.caracteristiques + i * POS.pasMobile + 500);
            const e = await etat(page);
            if (e.caracteristiques[i].o > 0.9 && e.caracteristiques.filter((c) => c.o > 0.05).length === 1) vues.push(i);
        }
        verifier(vues.join() === '0,1,2', `${cle} : les trois caractéristiques passent une à une sur la ligne du bas`, vues.join(' → '));
    } else {
        await allerA(page, TELEPHONE + POS.caracteristiques + 1_500);
        const e = await etat(page);
        verifier(e.caracteristiques.every((c) => c.o > 0.9), `${cle} : les trois caractéristiques apparaissent à la fin`);
    }

    // 4. Textes de la scène : 10 px au moins (taille rendue), jamais sur les textes du hero.
    await allerA(page, TELEPHONE + POS.caracteristiques + 1_500);
    const textes = await page.evaluate((sel) => {
        const scene = document.querySelector(`${sel} [data-scene-pos]`);
        const terminal = scene.querySelector('[data-terminal]');
        const petits = [];
        const rects = [];
        // boîtes des glyphes (et non des blocs), pour comparer ce qui est réellement écrit
        const glyphes = (el) => {
            const boites = [];
            for (const n of el.childNodes) {
                if (n.nodeType !== 3 || !n.textContent.trim()) continue;
                const r = document.createRange();
                r.selectNodeContents(n);
                boites.push(...[...r.getClientRects()].filter((b) => b.width > 0));
            }
            return boites;
        };
        scene.querySelectorAll('*').forEach((el) => {
            const propre = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
            if (!propre) return;
            // l'écran et le reçu du terminal sont un dessin (en mobile, ils n'ont aucun texte)
            const dessin = terminal.contains(el);
            const r = el.getBoundingClientRect();
            const taille = parseFloat(getComputedStyle(el).fontSize) * (r.width / (el.offsetWidth || r.width));
            if (!dessin && taille < 9.95) petits.push(`${el.textContent.trim().slice(0, 24)} (${taille.toFixed(1)} px)`);
            if (dessin && window.innerWidth < 768) petits.push(`texte dans le terminal : ${el.textContent.trim().slice(0, 24)}`);
            if (!dessin) for (const b of glyphes(el)) rects.push({ t: el.textContent.trim().slice(0, 24), g: b.left, d: b.right, h: b.top, b: b.bottom });
        });
        const section = scene.closest('section');
        const hero = [];
        section.querySelectorAll('h1, p, a, button, img, span, div').forEach((el) => {
            if (el.closest('figure') || el.closest('[aria-hidden="true"]')) return;
            const t = (el.textContent || el.getAttribute('alt') || el.tagName).trim().slice(0, 20);
            const r = el.getBoundingClientRect();
            // Badges des boutiques (branche style-sections) : comme pour les anciens boutons, dont
            // seules les lettres comptaient, on compare au texte et au logo dessinés dans le badge,
            // mesurés dans public/images/boutiques (plus petits retraits des deux badges : 6,3 % à gauche, 4,4 % à droite,
            // 11,1 % en haut, 10,3 % en bas), et non à la boîte de l'image.
            if (el.tagName === 'IMG' && el.getAttribute('src')?.startsWith('/images/boutiques/'))
                hero.push({ t, r: { left: r.left + r.width * 0.063, right: r.right - r.width * 0.044, top: r.top + r.height * 0.111, bottom: r.bottom - r.height * 0.103 } });
            else if (el.tagName === 'IMG') hero.push({ t, r });
            else for (const r of glyphes(el)) hero.push({ t, r });
        });
        const recouvrements = [];
        for (const a of rects) for (const b of hero) {
            const l = Math.min(a.d, b.r.right) - Math.max(a.g, b.r.left);
            const h = Math.min(a.b, b.r.bottom) - Math.max(a.h, b.r.top);
            if (l > 1 && h > 1) recouvrements.push(`${a.t} / ${b.t}`);
        }
        return { petits, recouvrements };
    }, SEL);
    verifier(textes.petits.length === 0, `${cle} : textes de la scène POS à 10 px au moins`, textes.petits.slice(0, 3).join(', '));
    verifier(textes.recouvrements.length === 0, `${cle} : aucun texte de la scène sur les textes du hero`, textes.recouvrements.slice(0, 3).join(', '));

    // 5. Retour au téléphone, sans saut : état et position d'avant le retour = celles du début de la boucle.
    const suivi = [];
    await allerA(page, BOUCLE - 400);
    for (let n = 0; n < 36; n++) {
        await page.clock.runFor(50);
        const e = await etat(page);
        suivi.push({ t: await tempsCourant(page), x: e.telephone.g, y: e.telephone.h, o: e.telephone.o, pos: e.pos?.o ?? 0, visibles: e.visibles, scene: e.scene });
    }
    const autourZero = suivi.filter((s) => s.t >= BOUCLE - 200 || s.t <= 300);
    let saut = 0;
    for (let i = 1; i < autourZero.length; i++) saut = Math.max(saut, Math.hypot(autourZero[i].x - autourZero[i - 1].x, autourZero[i].y - autourZero[i - 1].y));
    const apres = suivi.filter((s) => s.t <= 300);
    const finRetour = suivi.filter((s) => s.t >= BOUCLE - 100);
    // le fondu d'entrée du téléphone se termine à la reprise : il monte sans à-coup jusqu'à 1
    const retour = suivi.filter((s) => s.t >= BOUCLE - 1_000).map((s) => s.o);
    const monte = retour.every((o, i) => i === 0 || o >= retour[i - 1] - 0.001);
    const marche = finRetour.length && apres.length ? apres[0].o - finRetour.at(-1).o : 1;
    verifier(
        apres.length > 0 && finRetour.length > 0 && monte && marche < 0.05 && finRetour.every((s) => s.pos < 0.01) && apres.every((s) => s.o > 0.99 && s.scene === 'telephone'),
        `${cle} : retour au téléphone en fondu continu jusqu'à la reprise, scène POS effacée`,
        [...finRetour, ...apres].map((s) => `${s.t}:${s.o.toFixed(2)}/${s.pos.toFixed(2)}/${s.scene}`).join(' '),
    );
    verifier(saut < 2, `${cle} : reprise de la boucle sans saut du téléphone`, `écart maximal ${saut.toFixed(2)} px en 50 ms`);
    verifier(
        [...finRetour, ...apres].every((s) => s.visibles === 0),
        `${cle} : contenu du téléphone revenu à l'état du début de la boucle avant la reprise (aucune tuile, grille ni texte)`,
        [...finRetour, ...apres].map((s) => `${s.t}:${s.visibles}`).join(' '),
    );

    // 6. Boucle complète : débordement, décalages, médias, erreurs.
    await page.clock.runFor(BOUCLE);
    const decalage = await page.evaluate(() => window.__decalages.reduce((a, b) => a + b, 0));
    verifier(debord <= 0, `${cle} : aucun débordement horizontal pendant la scène POS`, `${debord} px`);
    verifier(decalage === 0, `${cle} : aucun décalage de mise en page sur la boucle (CLS ${decalage.toFixed(4)})`);
    verifier(medias.length === 0, `${cle} : aucune requête vers une vidéo ou un GIF`, medias.join(', '));
    verifier(erreurs.length === 0, `${cle} : aucune erreur dans la console sur une boucle complète`, erreurs.join(' | '));
    await contexte.close();
}

// 7. Mouvement réduit : la scène POS n'est pas jouée, image fixe, légende de l'animation.
for (const largeur of [360, 1440]) {
    const { contexte, page, erreurs, medias } = await ouvrir(largeur, 900, { reducedMotion: 'reduce' });
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    const r = await page.evaluate((sel) => {
        const cadre = document.querySelector(sel);
        return {
            etat: cadre.dataset.etat,
            scene: cadre.dataset.scene,
            pos: !!cadre.querySelector('[data-scene-pos]'),
            legende: cadre.closest('figure').querySelector('figcaption').textContent.replace(/\s+/g, ' ').trim(),
            montant: cadre.querySelector('[data-montant]').textContent.replace(/\s/g, ' '),
        };
    }, SEL);
    await page.waitForTimeout(3000);
    const ensuite = await page.evaluate((sel) => document.querySelector(sel).dataset.scene, SEL);
    verifier(
        r.etat === 'fixe' && !r.pos && r.scene === 'telephone' && ensuite === 'telephone' && r.montant === '1 430 000 CDF',
        `mouvement réduit ${largeur} px : image fixe du téléphone (solde final), scène POS absente`,
        JSON.stringify({ ...r, legende: undefined, ensuite }),
    );
    verifier(
        r.legende.startsWith(legendeTelephone(largeur)) && r.legende.includes(LEGENDE_POS),
        `mouvement réduit ${largeur} px : légende de l'animation (accroche, quatre chapitres et leurs logos, scène POS)`,
        r.legende.slice(0, 80),
    );
    verifier(medias.length === 0 && erreurs.length === 0, `mouvement réduit ${largeur} px : aucune vidéo, aucun GIF, aucune erreur`);
    await contexte.close();
}

// 8. Légende unique, lue une fois, qui décrit les deux scènes ; décor masqué aux lecteurs d'écran.
{
    const { contexte, page } = await ouvrir(1440, 900);
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const r = await page.evaluate((sel) => {
        const cadre = document.querySelector(sel);
        const figure = cadre.closest('figure');
        return {
            legendes: figure.querySelectorAll('figcaption').length,
            texte: figure.querySelector('figcaption').textContent.replace(/\s+/g, ' ').trim(),
            masque: cadre.getAttribute('aria-hidden'),
            etiquette: cadre.hasAttribute('aria-label') || cadre.hasAttribute('role'),
        };
    }, SEL);
    verifier(
        r.legendes === 1 && r.texte.startsWith(legendeTelephone(1440)) && r.texte.includes(LEGENDE_POS) && r.masque === 'true' && !r.etiquette,
        'légende unique décrivant les deux scènes, tout le décor en aria-hidden',
    );
    await contexte.close();
}

await navigateur.close();
console.log(echecs ? `\n${echecs} contrôle(s) en échec.` : '\nTous les contrôles de la scène POS sont réussis.');
process.exit(echecs ? 1 : 0);
