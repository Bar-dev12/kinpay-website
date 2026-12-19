/**
 * Pied de page, commun aux cinq pages, aux six largeurs (360 à 1440 px).
 *
 * 1. Contenu : logo, phrase, liens attendus et dans l'ordre, rien d'autre ;
 *    aucun lien vers une page qui n'existe pas ; logos des moyens de paiement
 *    présents, chargés, nommés, à leurs proportions, chargés à l'approche de
 *    l'écran ; groupes libellés ; année en cours ; bande des pays absente ;
 *    boutiques et réseaux masqués tant que leur adresse n'est pas réglée.
 * 2. Mise en page : aucun débordement ; hauteur de HAUTEUR_MAX au plus sous
 *    768 px ; liens sur deux colonnes sous 1024 px, colonnes côte à côte
 *    au-delà ; tuiles de 40 px au moins ; carte décorative seulement à partir de
 *    1024 px ; cibles de 44 px sans chevauchement ; textes de 13 px au moins ;
 *    contraste AA mesuré sur le fond réellement peint, carte comprise ; aucune
 *    erreur de console.
 * 3. Liens internes : aucune page ni ancre absente ; FAQ, Sécurité et
 *    Contactez-nous amènent leur section à l'écran.
 *
 * La comparaison au pixel près avec l'ancien pied de page d'ordinateur a été
 * retirée avec lui.
 *
 *   node tests/browser/pied-de-page.mjs
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR,
 * CHROMIUM_PATH, LIEN_CONNEXION et LIEN_INSCRIPTION (valeurs de
 * config/vitrine.php sur le serveur testé).
 */
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');

const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:8190').replace(/\/$/, '');
const PAGES = ['/', '/services', '/transactions', '/help', '/a-propos'];
const LARGEURS = [360, 390, 412, 768, 1280, 1440];
const HAUTEUR_MAX = 520;
const CONNEXION = process.env.LIEN_CONNEXION ?? 'https://cps.kinpaycash.com/login';
const INSCRIPTION = process.env.LIEN_INSCRIPTION ?? 'https://cps.kinpaycash.com/inscription';

/** Liens affichés, colonne par colonne. Sans adresse réglée, aucune page légale, boutique ni réseau. */
const COLONNES = {
    'À propos': [
        ['Notre entreprise', '/a-propos'],
        ['Nos services', '/services'],
    ],
    'Aide & support': [
        ["Centre d'aide", '/help'],
        ['FAQ', '/#questions'],
        ['Contactez-nous', '/help#contact'],
        ['Sécurité', '/#securite'],
    ],
    'Liens rapides': [
        ['Créer un compte', INSCRIPTION],
        ['Se connecter', CONNEXION],
    ],
};
/** Logos, groupe par groupe : nom et proportions (largeur / hauteur) du fichier d'origine. */
const GROUPES = {
    'Cartes, transferts et banques': [['Ria', 1], ['Western Union', 2560 / 1440], ['MoneyGram', 1], ['PayPal', 1080 / 608], ['Visa', 1024 / 389], ['Mastercard', 1280 / 768], ['Alibaba', 1], ['Equity BCDC', 1], ['Rawbank', 2]],
    'Mobile Money': [['M-Pesa', 1], ['MTN MoMo', 1024 / 620], ['Orange Money', 1.5], ['Airtel Money', 330 / 442], ['Afrimoney', 416 / 203]],
    'Crypto-monnaies': [['Bitcoin', 1], ['Ethereum', null], ['Tether (USDT)', 1]],
};
const MENTIONS = ['Sécurisée. Fiable. Rapide.', 'Vos données sont protégées', 'Rien ne part sans votre accord.'];
/** Pages ou fonctions inexistantes, et textes non confirmés : jamais affichés. */
const INTERDITS = /Tarifs|Carrières|Actualités|Signaler un problème|Vérifier une transaction|Disponible dans|pays|Afrique|monde|bient[oô]t|TMB|XRP|Cardano|Solana|Tron|Litecoin|USDC|BNB/i;

let echecs = 0;
function verifier(condition, libelle, detail = '') {
    if (!condition) echecs++;
    console.log(`${condition ? 'ok   ' : 'ÉCHEC'} ${libelle}${detail ? ` : ${detail}` : ''}`);
}

const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function ouvrir(largeur, chemin) {
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
    const page = await contexte.newPage();
    const erreurs = [];
    page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
    page.on('pageerror', (e) => erreurs.push(e.message));
    await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
    await page.waitForSelector('footer');
    const hauteur = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= hauteur; y += 500) {
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
        await page.waitForTimeout(40);
    }
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await page.waitForTimeout(700);
    await page.evaluate(() => document.fonts.ready);
    return { contexte, page, erreurs };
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

// 1 et 2. Contenu et mise en page, sur chaque page et à chaque largeur.
console.log('1 et 2. Contenu et mise en page');
const internes = new Set();
for (const largeur of LARGEURS) {
    const mobile = largeur < 768;
    // Les cinq pages d'une même largeur sont contrôlées ensemble.
    await Promise.all(PAGES.map(async (chemin) => {
        const { contexte, page, erreurs } = await ouvrir(largeur, chemin);
        await figer(page);
        // La barre collante ne doit pas passer devant le pied de page photographié.
        await page.addStyleTag({ content: 'header { visibility: hidden !important; } header * { visibility: hidden !important; }' });
        const pied = page.locator('footer');
        const etat = await pied.evaluate((racine) => {
            const cadre = racine.getBoundingClientRect();
            const visible = (el) => {
                const r = el.getBoundingClientRect();
                return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
            };
            const net = (texte) => texte.replace(/\s+/g, ' ').trim();
            const lien = (a) => {
                const r = a.getBoundingClientRect();
                return { texte: net(a.textContent), href: a.getAttribute('href'), cadre: [r.left, r.top, r.right, r.bottom].map((v) => Math.round(v * 100) / 100) };
            };
            const textes = [];
            for (const el of racine.querySelectorAll('*')) {
                if (!visible(el) || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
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
                textes.push({ texte: net(el.textContent).slice(0, 34), taille: parseFloat(getComputedStyle(el).fontSize), couleur: [rr, gg, bb, aa / 255], cadres });
            }
            const nav = racine.querySelector('nav');
            const carte = racine.querySelector('[data-pied-carte]');
            const marque = [...racine.querySelectorAll('img')].filter((i) => i.alt === 'KinPay Cash' && visible(i));
            return {
                hauteur: Math.round(cadre.height * 10) / 10,
                largeurs: [document.documentElement.scrollWidth, innerWidth],
                marque: marque.map((i) => [i.naturalWidth > 0, Math.round(i.getBoundingClientRect().height)]),
                colonnes: Object.fromEntries([...nav.querySelectorAll('ul')].map((ul) => [ul.getAttribute('aria-label'), [...ul.querySelectorAll('a')].filter(visible).map((a) => [net(a.textContent), a.getAttribute('href')])])),
                abscisses: new Set([...nav.querySelectorAll('ul')].map((ul) => Math.round(ul.getBoundingClientRect().left))).size,
                navigation: nav.getAttribute('aria-label'),
                titres: [...nav.querySelectorAll('h3')].filter(visible).map((h) => net(h.textContent)),
                liens: [...racine.querySelectorAll('a, button')].filter(visible).map(lien),
                groupes: [...racine.querySelectorAll('[data-pied-partenaires] ul')].map((ul) => ({
                    nom: ul.getAttribute('aria-label'),
                    logos: [...ul.querySelectorAll('img')].map((i) => {
                        const r = i.getBoundingClientRect();
                        const t = i.closest('li').getBoundingClientRect();
                        return {
                            alt: i.alt,
                            charge: i.complete && i.naturalWidth > 0,
                            differe: i.loading === 'lazy',
                            entier: r.width > 0 && r.left >= t.left - 0.5 && r.right <= t.right + 0.5 && r.top >= t.top - 0.5 && r.bottom <= t.bottom + 0.5 && getComputedStyle(i).objectFit === 'contain',
                            bornes: [(i.naturalWidth - 1) / (i.naturalHeight + 1), (i.naturalWidth + 1) / Math.max(i.naturalHeight - 1, 0.5)],
                            tuile: [t.width, t.height, t.left, t.right],
                        };
                    }),
                })),
                etiquette: net(racine.querySelector('[data-pied-partenaires]').getAttribute('aria-labelledby') ? document.getElementById('pied-partenaires').textContent : ''),
                bande: !!racine.querySelector('[data-pied-pays]') || !!racine.querySelector('img[src*="drapeaux"]'),
                carte: carte && { visible: visible(carte), masquee: carte.getAttribute('aria-hidden') === 'true' && carte.alt === '' },
                cassees: [...racine.querySelectorAll('img')].filter((i) => visible(i) && !(i.complete && i.naturalWidth > 0)).map((i) => i.getAttribute('src')),
                boutiques: racine.querySelectorAll('img[src*="boutiques"], a[href*="play.google"], a[href*="apps.apple"]').length,
                reseaux: racine.querySelectorAll('a[href*="facebook"], a[href*="instagram"], a[href*="linkedin"], a[href*="x.com"], ul[aria-label="Nous suivre"]').length,
                texte: net(racine.innerText),
                textes,
            };
        });
        const cle = `${chemin} @ ${largeur}`;
        // Contenu.
        verifier(etat.marque.length === 1 && etat.marque[0][0] && etat.texte.includes('Votre argent vous accompagne partout.'), `${cle} : logo et phrase`);
        verifier(JSON.stringify(etat.colonnes) === JSON.stringify(COLONNES) && !!etat.navigation, `${cle} : trois listes de liens libellées, liens attendus et dans l'ordre`, JSON.stringify(etat.colonnes) === JSON.stringify(COLONNES) ? '' : JSON.stringify(etat.colonnes));
        verifier(etat.liens.length === Object.values(COLONNES).flat().length, `${cle} : aucun autre lien`, `${etat.liens.length} liens`);
        verifier(JSON.stringify(etat.titres) === JSON.stringify(mobile ? [] : Object.keys(COLONNES)), `${cle} : ${mobile ? 'aucun titre de colonne' : 'titres des trois colonnes'}`);
        const logos = etat.groupes.flatMap((g) => g.logos);
        verifier(
            etat.etiquette === 'Nos partenaires de paiement' && JSON.stringify(etat.groupes.map((g) => [g.nom, g.logos.map((l) => l.alt)])) === JSON.stringify(Object.entries(GROUPES).map(([nom, liste]) => [nom, liste.map((l) => l[0])])),
            `${cle} : ${logos.length} logos nommés, en trois groupes libellés`,
        );
        const attendues = Object.values(GROUPES).flat().map((l) => l[1]);
        const fautifs = logos.filter((l, i) => !l.charge || !l.differe || !l.entier || (attendues[i] && (attendues[i] < l.bornes[0] * 0.99 || attendues[i] > l.bornes[1] * 1.01)));
        verifier(fautifs.length === 0 && etat.cassees.length === 0, `${cle} : logos chargés, en chargement différé, entiers et à leurs proportions`, [...fautifs.map((l) => l.alt), ...etat.cassees].join(' | '));
        verifier(!etat.bande && !INTERDITS.test(etat.texte), `${cle} : bande des pays absente, aucun texte non confirmé`, etat.texte.match(INTERDITS)?.[0]);
        verifier(etat.boutiques === 0 && etat.reseaux === 0, `${cle} : boutiques et réseaux sociaux masqués`);
        verifier(etat.texte.includes(`© ${new Date().getFullYear()} KinPay Cash. Tous droits réservés.`), `${cle} : ligne de droits à l'année en cours`);
        verifier(mobile || (MENTIONS.every((m) => etat.texte.includes(m)) && etat.texte.includes('KinPay Cash simplifie les paiements, transferts d\'argent, Mobile Money, cartes virtuelles et E-SIM dans une seule application.')), `${cle} : ${mobile ? 'version compacte' : 'présentation et trois mentions'}`);
        verifier(etat.liens.every((l) => l.href && l.href !== '#'), `${cle} : aucun lien vide ni « # »`);
        // Mise en page.
        verifier(etat.largeurs[0] <= etat.largeurs[1], `${cle} : aucun débordement horizontal`);
        if (mobile) verifier(etat.hauteur <= HAUTEUR_MAX, `${cle} : hauteur de ${HAUTEUR_MAX} px au plus`, `${etat.hauteur} px`);
        verifier(etat.abscisses === (largeur < 1024 ? 2 : 3), `${cle} : liens sur ${largeur < 1024 ? 'deux' : 'trois'} colonnes`);
        verifier(logos.every((l) => l.tuile[0] >= 40 && l.tuile[1] >= 40 && l.tuile[2] >= 0 && l.tuile[3] <= largeur), `${cle} : tuiles de 40 px au moins, dans l'écran`);
        verifier(etat.carte?.masquee && etat.carte.visible === largeur >= 1024, `${cle} : carte décorative ${largeur >= 1024 ? 'affichée' : 'non affichée'}, masquée aux lecteurs d'écran`);
        // Au dixième de pixel : les cadres tombent rarement sur un pixel entier.
        const cote = (debut, fin) => Math.round((fin - debut) * 10) / 10;
        const basses = etat.liens.filter((l) => cote(l.cadre[1], l.cadre[3]) < 44 || cote(l.cadre[0], l.cadre[2]) < 44);
        verifier(basses.length === 0, `${cle} : cibles de 44 px au moins`, basses.map((l) => `${l.texte} ${cote(l.cadre[0], l.cadre[2])} × ${cote(l.cadre[1], l.cadre[3])}`).join(' | '));
        const chevauchements = [];
        etat.liens.forEach((a, i) =>
            etat.liens.slice(i + 1).forEach((b) => {
                if (a.cadre[0] < b.cadre[2] && b.cadre[0] < a.cadre[2] && a.cadre[1] < b.cadre[3] && b.cadre[1] < a.cadre[3]) chevauchements.push(`${a.texte} / ${b.texte}`);
            }),
        );
        verifier(chevauchements.length === 0, `${cle} : aucun chevauchement de cibles`, chevauchements.join(' | '));
        const petits = etat.textes.filter((t) => t.taille < 13);
        verifier(petits.length === 0, `${cle} : textes de 13 px au moins`, petits.map((t) => `${t.texte} ${t.taille}`).join(' | '));
        verifier(erreurs.length === 0, `${cle} : aucune erreur de console`, erreurs.slice(0, 2).join(' | '));
        for (const l of etat.liens) if (l.href?.startsWith('/')) internes.add(l.href);

        // Contraste sur le fond réellement peint : le pied de page photographié sans son texte, carte décorative comprise.
        await page.addStyleTag({ content: 'footer * { transition: none !important; color: transparent !important; text-decoration-color: transparent !important; } footer svg, footer img:not([data-pied-carte]) { visibility: hidden !important; }' });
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
    }));
}

// 3. Liens internes.
console.log('\n3. Liens internes');
{
    const { contexte, page } = await ouvrir(1440, '/a-propos');
    const morts = [];
    for (const href of internes) {
        const [chemin, ancre] = href.split('#');
        const reponse = await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
        if (reponse.status() !== 200) morts.push(`${href} (${reponse.status()})`);
        else if (ancre && !(await page.evaluate((id) => !!document.getElementById(id), ancre))) morts.push(`${href} (ancre absente)`);
    }
    verifier(internes.size === 6 && morts.length === 0, `${internes.size} liens internes distincts, aucun mort`, morts.join(' | '));
    await contexte.close();
}
for (const [depart, libelle, adresse, id] of [
    ['/a-propos', 'FAQ', '**/#questions', 'questions'],
    ['/', 'FAQ', '**/#questions', 'questions'],
    ['/services', 'Sécurité', '**/#securite', 'securite'],
    ['/transactions', 'Contactez-nous', '**/help#contact', 'contact'],
]) {
    for (const largeur of [390, 1280]) {
        const { contexte, page } = await ouvrir(largeur, depart);
        await page.locator('footer a', { hasText: libelle }).click();
        await page.waitForURL(adresse);
        const haut = await page
            .waitForFunction((cible) => {
                const r = document.getElementById(cible)?.getBoundingClientRect();
                return r && r.top > -60 && r.top < innerHeight / 2;
            }, id, { timeout: 8000 })
            .then(() => true)
            .catch(() => false);
        verifier(haut, `@ ${largeur} : « ${libelle} », depuis ${depart}, amène la section à l'écran`);
        await contexte.close();
    }
}

await navigateur.close();
console.log(echecs ? `\n${echecs} contrôle(s) en échec.` : '\nTous les contrôles du pied de page sont réussis.');
process.exit(echecs ? 1 : 0);
