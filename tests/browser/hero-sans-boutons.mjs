/**
 * Hero sans boutons de compte : « Créer un compte » et « Se connecter » sont
 * retirés du hero de l'accueil et restent accessibles ailleurs, avec les mêmes
 * liens, tirés de config/vitrine.php (APP_REGISTER_URL et APP_LOGIN_URL) et
 * transmis aux pages par Inertia.
 *
 *   - absents du hero à 360, 768, 1280 et 1440 px ;
 *   - présents dans la barre à 1280 et 1440 px ;
 *   - présents dans le menu mobile (48 px de haut) à 360 et 390 px ;
 *   - à 768 px, la barre n'a pas de menu mobile (le bouton du menu n'apparaît
 *     que sous 640 px) : l'accès au compte passe par le menu Compte, contrôlé ici ;
 *   - le menu Compte propose les deux liens à toutes les largeurs d'ordinateur.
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

const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

/** Liens de la configuration, tels que le serveur les transmet à la page. */
const liensConfiguration = (page) =>
    page.evaluate(() => JSON.parse(document.querySelector('script[data-page="app"]').textContent).props.vitrine.liens);

/** Liens de compte visibles dans une zone : [texte, adresse, hauteur]. */
const liensCompte = (page, zone) =>
    page.$$eval(`${zone} a`, (as) =>
        as
            .filter((a) => ['Créer un compte', 'Se connecter'].includes(a.textContent.trim()))
            .filter((a) => a.getClientRects().length > 0 && getComputedStyle(a).visibility !== 'hidden')
            .map((a) => [a.textContent.trim(), a.getAttribute('href'), Math.round(a.getBoundingClientRect().height)]),
    );

for (const largeur of [360, 390, 768, 1280, 1440]) {
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 } });
    const page = await contexte.newPage();
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const config = await liensConfiguration(page);
    const attendus = { 'Créer un compte': config.inscription, 'Se connecter': config.connexion };
    const memesLiens = (liste) => liste.length === 2 && liste.every(([texte, href]) => attendus[texte] === href);

    // Hero : plus aucun bouton de compte, ni visible ni masqué.
    const hero = await page.$$eval('main section:first-of-type a', (as) =>
        as.filter((a) => /Créer un compte|Se connecter/.test(a.textContent)).map((a) => a.textContent.trim()),
    );
    verifier(hero.length === 0, `${largeur} px : aucun bouton de compte dans le hero`, hero.join(', '));

    if (largeur >= 1280) {
        const barre = await liensCompte(page, 'header');
        verifier(memesLiens(barre), `${largeur} px : « Se connecter » et « Créer un compte » dans la barre, liens de la configuration`, JSON.stringify(barre));
    }

    if (largeur < 640) {
        await page.click('header button[aria-label="Ouvrir le menu"]');
        const menu = await liensCompte(page, '#menu-mobile');
        verifier(
            memesLiens(menu) && menu.every(([, , h]) => h === 48),
            `${largeur} px : les deux liens dans le menu mobile, 48 px de haut, liens de la configuration`,
            JSON.stringify(menu),
        );
    } else {
        const menuMobile = await page.$$eval('header button[aria-label="Ouvrir le menu"]', (bs) => bs.filter((b) => b.getClientRects().length > 0).length);
        if (largeur < 1280) verifier(menuMobile === 0, `${largeur} px : pas de menu mobile à cette largeur (barre complète)`);
        await page.locator('header button', { hasText: 'Compte' }).click();
        const compte = await liensCompte(page, 'header [data-menu]');
        verifier(memesLiens(compte), `${largeur} px : les deux liens dans le menu Compte, liens de la configuration`, JSON.stringify(compte));
    }
    await contexte.close();
}

await navigateur.close();
console.log(echecs ? `\n${echecs} contrôle(s) en échec.` : '\nTous les contrôles sont réussis.');
process.exit(echecs ? 1 : 0);
