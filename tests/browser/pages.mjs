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
 * Services (branche services-ajouts) :
 *   - l'accueil présente exactement douze services, dans l'ordre de SERVICES ;
 *   - chaque service a sa place sur la page Services (dans la catégorie dont
 *     l'ancre est donnée) et son entrée sur la page Transactions, avec son lien
 *     dans la navigation rapide ; les entrées de Transactions et leurs liens
 *     suivent l'ordre de l'accueil ; chaque ancre amène son bloc à l'écran ;
 *   - aucune mention « Bientôt », « Prochainement » ou « coming soon » dans le
 *     rendu (texte, alt, libellés, texte pour lecteurs d'écran) de l'Accueil, de
 *     Services, de Transactions, de l'Aide et d'À propos, hors EXCEPTIONS_BIENTOT ;
 *   - textes des quatre services ajoutés sans chiffre ni mot interdit ;
 *   - aucune image cassée sur Accueil, Services et Transactions aux six largeurs.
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

/**
 * Les douze services de l'accueil, dans l'ordre : titre sur l'accueil, ancre de sa catégorie
 * sur la page Services et nom qu'il y porte, ancre et titre de son entrée sur Transactions.
 */
const SERVICES = [
    ['Paiement', 'paiement', 'Paiement KinPay Cash', 'paiement', 'Paiement'],
    ['Transfert', 'transfert', 'Transfert KinPay Cash', 'transfert', "Transfert d'argent"],
    ['Carte Visa', 'paiement', 'Carte Visa Virtuelle', 'visa', 'Carte Visa virtuelle'],
    ['Virement bancaire', 'transfert', 'Virement bancaire', 'virement-bancaire', 'Virement bancaire'],
    ['Alibaba & AliExpress', 'paiement', 'Alibaba', 'alibaba', 'Alibaba & AliExpress'],
    ['E-SIM', 'esim', 'E-SIM Internationale', 'esim', 'E-SIM Internationale'],
    ['Mobile Money', 'mobile-money', 'Mobile Money', 'mobile-money', 'Mobile Money'],
    ['Puce NFC', 'paiement', 'Puce NFC', 'puce-nfc', 'Puce NFC'],
    ['Crypto', 'crypto', 'Crypto', 'crypto', 'Crypto'],
    ['Western Union', 'transfert', 'Western Union', 'western-union', 'Western Union'],
    ['Ria', 'transfert', 'Ria Money Transfer', 'ria', 'Ria Money Transfer'],
    ['PayPal', 'paiement', 'PayPal', 'paypal', 'PayPal'],
];
const AJOUTES = ['Virement bancaire', 'Puce NFC', 'Crypto', 'PayPal'];
/**
 * Mentions « Bientôt » admises, et elles seules : l'animation du hero de l'accueil
 * (libellé « Crypto · Bientôt » et sa légende pour lecteurs d'écran « Crypto
 * (bientôt) »), laissée telle quelle parce que le hero est intouchable. Voir
 * docs/services-ajouts/RAPPORT.md, « À CONFIRMER PAR PATRICK ».
 */
const EXCEPTIONS_BIENTOT = 'figure:has([data-hero-animation])';
const BIENTOT = /bient[oô]t|prochainement|coming soon/i;
/** Mots interdits dans les textes des services ajoutés. */
const INTERDITS = /\d|instantan|FCFA|frais|délai|limite|100 ?%|sécuris|partenaire|pays|plus (rapide|simple|sûr)|meilleur/i;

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

// 5. Services : douze services, ancres, mentions « Bientôt », textes ajoutés, images.
console.log('\n5. Services de l’accueil, de Services et de Transactions');
{
    const { contexte, page } = await ouvrir(1440);
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const accueil = await page.evaluate((ajoutes) => {
        const cartes = [...document.querySelectorAll('#services a')];
        return {
            titres: cartes.map((a) => a.querySelector('h3')?.textContent.trim()),
            liens: cartes.map((a) => a.getAttribute('href')),
            textes: cartes.filter((a) => ajoutes.includes(a.querySelector('h3')?.textContent.trim())).map((a) => a.querySelector('p')?.textContent.trim() ?? ''),
        };
    }, AJOUTES);
    verifier(JSON.stringify(accueil.titres) === JSON.stringify(SERVICES.map((s) => s[0])), `accueil : les ${SERVICES.length} services, dans l'ordre`, accueil.titres.join(', '));
    verifier(accueil.liens.every((h) => h === '/services'), 'accueil : chaque carte mène à la page Services');

    await page.goto(BASE + '/services', { waitUntil: 'networkidle' });
    const services = await page.evaluate(
        ([liste, ajoutes]) => ({
            absents: liste.filter(([, ancre, nom]) => {
                const bloc = document.getElementById(ancre);
                return !bloc || ![...bloc.querySelectorAll('h2, h3')].some((h) => h.textContent.trim() === nom);
            }).map((s) => s[0]),
            navigation: [...document.querySelectorAll('section.sticky a')].map((a) => a.getAttribute('href')),
            textes: [...document.querySelectorAll('h3')].filter((h) => ajoutes.includes(h.textContent.trim())).map((h) => h.parentElement.querySelector('p')?.textContent.trim() ?? ''),
            sections: [...document.querySelectorAll('section[id]')].map((s) => s.id),
        }),
        [SERVICES, AJOUTES],
    );
    verifier(services.absents.length === 0, `Services : les ${SERVICES.length} services ont leur carte ou leur catégorie`, services.absents.join(', '));
    verifier(services.navigation.every((h) => services.sections.includes(h.slice(1))) && services.navigation.includes('#crypto'), `Services : navigation rapide vers ${services.navigation.length} catégories existantes, Crypto comprise`, services.navigation.join(' '));

    await page.goto(BASE + '/transactions', { waitUntil: 'networkidle' });
    const transactions = await page.evaluate((ajoutes) => {
        const entrees = [...document.querySelectorAll('[id].scroll-mt-28')].filter((e) => e.querySelector('h2'));
        return {
            ids: entrees.map((e) => e.id),
            titres: entrees.map((e) => e.querySelector('h2').textContent.trim()),
            navigation: [...document.querySelectorAll('section.sticky a')].map((a) => a.getAttribute('href')),
            avantages: entrees.map((e) => e.querySelectorAll('.grid .rounded-xl').length),
            textes: entrees.filter((e) => ajoutes.includes(e.querySelector('h2').textContent.trim())).flatMap((e) => [e.querySelector('h2 + p')?.textContent.trim() ?? '', ...[...e.querySelectorAll('.grid .rounded-xl')].map((x) => x.textContent.trim())]),
        };
    }, AJOUTES);
    verifier(JSON.stringify(transactions.ids) === JSON.stringify(SERVICES.map((s) => s[3])), `Transactions : ${transactions.ids.length} entrées, dans l'ordre de l'accueil`, transactions.ids.join(' '));
    verifier(JSON.stringify(transactions.titres) === JSON.stringify(SERVICES.map((s) => s[4])), 'Transactions : titres des entrées', transactions.titres.join(', '));
    verifier(JSON.stringify(transactions.navigation) === JSON.stringify(SERVICES.map((s) => `#${s[3]}`)), 'Transactions : navigation rapide vers chaque entrée, dans le même ordre', transactions.navigation.join(' '));
    verifier(transactions.avantages.every((n) => n >= 1), 'Transactions : chaque entrée a au moins un avantage');

    // Ancres : l'adresse avec ancre amène le bloc à l'écran, sous la navigation collante.
    const horsEcran = [];
    for (const [chemin, ancres] of [['/services', [...new Set(SERVICES.map((s) => s[1]))]], ['/transactions', SERVICES.map((s) => s[3])]]) {
        for (const ancre of ancres) {
            await page.goto(`${BASE}${chemin}#${ancre}`, { waitUntil: 'networkidle' });
            // La page finit de se mettre en place avant que le navigateur ne rejoigne l'ancre : 4 s au plus.
            await page.waitForFunction((id) => { const t = document.getElementById(id)?.getBoundingClientRect().top; return t !== undefined && t >= -1 && t <= 200; }, ancre, { timeout: 4000 }).catch(() => {});
            const haut = await page.evaluate((id) => document.getElementById(id)?.getBoundingClientRect().top ?? null, ancre);
            if (haut === null || haut < -1 || haut > 200) horsEcran.push(`${chemin}#${ancre} (${haut === null ? 'absent' : Math.round(haut) + ' px'})`);
        }
    }
    verifier(horsEcran.length === 0, 'ancres de Services et de Transactions : chaque bloc arrive en haut de l’écran', horsEcran.join(' | '));

    const textes = [...accueil.textes, ...services.textes, ...transactions.textes];
    const fautifs = textes.filter((t) => !t || INTERDITS.test(t));
    verifier(textes.length >= 4 * 3 && fautifs.length === 0, `${textes.length} textes des services ajoutés, sans chiffre ni mot interdit`, fautifs.join(' | '));
    await contexte.close();
}
for (const largeur of [390, 1440]) {
    const { contexte, page } = await ouvrir(largeur);
    for (const chemin of PAGES) {
        await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
        await parcourir(page);
        const r = await page.evaluate(
            ([exception, motif]) => {
                const re = new RegExp(motif, 'i');
                const trouves = [];
                let admis = 0;
                const marcheur = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
                for (let n = marcheur.nextNode(); n; n = marcheur.nextNode()) {
                    if (!re.test(n.textContent)) continue;
                    if (n.parentElement.closest(exception)) admis++;
                    else trouves.push(n.textContent.trim().slice(0, 60));
                }
                for (const el of document.querySelectorAll('[alt], [aria-label], [title], [placeholder]')) {
                    for (const a of ['alt', 'aria-label', 'title', 'placeholder']) {
                        if (!re.test(el.getAttribute(a) ?? '')) continue;
                        if (el.closest(exception)) admis++;
                        else trouves.push(`${a} « ${el.getAttribute(a)} »`);
                    }
                }
                if (re.test(document.title)) trouves.push(`titre « ${document.title} »`);
                return { trouves, admis };
            },
            [EXCEPTIONS_BIENTOT, BIENTOT.source],
        );
        verifier(r.trouves.length === 0, `${chemin} @ ${largeur} : aucune mention « Bientôt » ni « Prochainement »${r.admis ? ` (${r.admis} dans l'animation du hero, exception listée)` : ''}`, r.trouves.join(' | '));
    }
    await contexte.close();
}
for (const largeur of LARGEURS) {
    const { contexte, page, imagesEnEchec } = await ouvrir(largeur);
    const cassees = [];
    for (const chemin of ['/', '/services', '/transactions']) {
        await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
        await parcourir(page);
        const etat = await page.evaluate(() => ({
            vides: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute('src')),
            deborde: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        }));
        cassees.push(...etat.vides.map((v) => `${chemin} ${v}`));
        if (etat.deborde > 0) cassees.push(`${chemin} : débordement de ${etat.deborde} px`);
    }
    verifier(cassees.length === 0 && imagesEnEchec.length === 0, `${largeur} px : Accueil, Services et Transactions sans image cassée ni débordement`, [...cassees, ...imagesEnEchec].slice(0, 4).join(' | '));
    await contexte.close();
}

await navigateur.close();
console.log(echecs ? `\n${echecs} contrôle(s) en échec.` : '\nTous les contrôles des pages sont réussis.');
process.exit(echecs ? 1 : 0);
