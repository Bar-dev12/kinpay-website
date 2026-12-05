/**
 * Chiffres clés visibles dès l'ouverture de l'accueil sur mobile.
 *
 * À 360 × 700, 390 × 750 et 412 × 780 px, sans défiler :
 *   - à 390 et 412 px, le titre « Chiffres clés » et les quatre cartes sont
 *     entièrement visibles ;
 *   - à 360 × 700, le titre et les chiffres (le haut des cartes) le sont ; les
 *     libellés sous les chiffres passent sous le bas de l'écran (voir
 *     docs/chiffres-visibles/RAPPORT.md) ;
 *   - les compteurs démarrent à l'ouverture : ils partent de 0, montent sans
 *     jamais descendre, puis s'arrêtent une seule fois sur la valeur affichée
 *     par la page. « 1M+ » et « 24/7 » restent fixes, comme sur ordinateur (un
 *     nombre de moins de 10 sans décimale et une fréquence ne s'animent pas) ;
 *   - aucun débordement horizontal, aucun décalage de mise en page (CLS nul).
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR, CHROMIUM_PATH.
 */
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');
const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:8190').replace(/\/$/, '');

let echecs = 0;
const verifier = (condition, message, detail = '') => {
    console.log(`${condition ? 'ok   ' : 'ÉCHEC'} ${message}${detail ? ` : ${detail}` : ''}`);
    if (!condition) echecs++;
};

/** Tailles d'écran visées, et ce qui doit y être visible sans défiler. */
const TAILLES = [
    { largeur: 360, hauteur: 700, attendu: 'chiffres' },
    { largeur: 390, hauteur: 750, attendu: 'cartes' },
    { largeur: 412, hauteur: 780, attendu: 'cartes' },
];
const VALEURS = ['25K+', '1M+', '99,9%', '24/7'];
/** Valeurs qui montent ; les autres restent fixes. */
const ANIMEES = ['25K+', '99,9%'];

const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

for (const { largeur, hauteur, attendu } of TAILLES) {
    const cle = `${largeur} × ${hauteur}`;
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: hauteur }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await contexte.newPage();
    // Relevés posés avant tout script de la page : décalages de mise en page et textes des compteurs.
    await page.addInitScript(() => {
        window.__decalage = 0;
        new PerformanceObserver((liste) => {
            for (const e of liste.getEntries()) if (!e.hadRecentInput) window.__decalage += e.value;
        }).observe({ type: 'layout-shift', buffered: true });
        window.__textes = [[], [], [], []];
        const suivre = () => {
            document.querySelectorAll('[data-motion-compteur]').forEach((el, i) => {
                const liste = window.__textes[i];
                const t = el.textContent.trim();
                if (liste && liste[liste.length - 1] !== t) liste.push(t);
            });
            requestAnimationFrame(suivre);
        };
        requestAnimationFrame(suivre);
    });
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(4500);

    const etat = await page.evaluate(() => {
        const titre = [...document.querySelectorAll('main h2')].find((h) => h.textContent.trim() === 'Chiffres clés');
        const b = (el) => el.getBoundingClientRect();
        const compteurs = [...document.querySelectorAll('[data-motion-compteur]')];
        return {
            defilement: window.scrollY,
            titre: b(titre).bottom,
            chiffres: Math.max(...compteurs.map((c) => b(c).bottom)),
            cartes: Math.max(...compteurs.map((c) => b(c.parentElement).bottom)),
            gauche: Math.min(...compteurs.map((c) => b(c.parentElement).left)),
            droite: Math.max(...compteurs.map((c) => b(c.parentElement).right)),
            textes: window.__textes,
            joues: compteurs.filter((c) => c.getAttribute('data-motion-etat') === 'joue').length,
            decalage: window.__decalage,
            debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
    });

    verifier(etat.defilement === 0, `${cle} : page ouverte sans défilement`);
    verifier(etat.titre <= hauteur, `${cle} : titre « Chiffres clés » visible sans défiler`, `bas à ${Math.round(etat.titre)} px`);
    verifier(etat.chiffres <= hauteur, `${cle} : les quatre chiffres visibles sans défiler`, `bas à ${Math.round(etat.chiffres)} px`);
    if (attendu === 'cartes') verifier(etat.cartes <= hauteur, `${cle} : les quatre cartes entières visibles sans défiler`, `bas à ${Math.round(etat.cartes)} px`);
    else console.log(`info  ${cle} : bas des cartes à ${Math.round(etat.cartes)} px (libellés sous le bas de l'écran)`);
    verifier(etat.gauche >= 0 && etat.droite <= largeur, `${cle} : cartes dans la largeur de l'écran`);

    // Compteurs : départ à 0, montée, arrêt sur la valeur de la page, une seule fois.
    etat.textes.forEach((suite, i) => {
        if (!ANIMEES.includes(VALEURS[i])) {
            verifier(suite.length === 1 && suite[0] === VALEURS[i], `${cle} : « ${VALEURS[i]} » fixe, comme sur ordinateur`, suite.join(' → '));
            return;
        }
        // La page affiche d'abord la valeur finale ; le compteur repart de 0 à l'ouverture.
        const zero = suite.findIndex((t) => /^0(,0)?\D*$/.test(t));
        const nombres = suite.slice(Math.max(zero, 0)).map((t) => parseFloat(t.replace(/\s/g, '').replace(',', '.')));
        const croissant = nombres.every((n, k) => k === 0 || n >= nombres[k - 1]);
        verifier(
            zero !== -1 && suite.length >= 4 && croissant && suite[suite.length - 1] === VALEURS[i] && suite.filter((t) => t === VALEURS[i]).length <= 2,
            `${cle} : compteur « ${VALEURS[i]} » démarré à l'ouverture, montée de 0 à la valeur finale sans recul, une seule fois`,
            `${suite.length} valeurs, de « ${suite[zero] ?? suite[0]} » à « ${suite[suite.length - 1]} »`,
        );
    });
    verifier(etat.debord <= 0, `${cle} : aucun débordement horizontal`, `${etat.debord} px`);
    verifier(etat.decalage === 0, `${cle} : aucun décalage de mise en page (CLS ${etat.decalage.toFixed(4)})`);
    await contexte.close();
}

await navigateur.close();
console.log(echecs ? `\n${echecs} contrôle(s) en échec.` : '\nTous les contrôles sont réussis.');
process.exit(echecs ? 1 : 0);
