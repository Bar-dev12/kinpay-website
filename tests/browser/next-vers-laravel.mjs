/**
 * Refonte v0.27 : chaque page et chaque section reprise du nouveau design.
 *
 *   1. Présence, ordre et textes : sur les cinq pages, aux six largeurs (360, 390,
 *      412, 768, 1280, 1440), chaque section attendue est visible, dans l'ordre,
 *      avec son titre ; les textes attendus viennent de lang/fr, pas du test ;
 *   2. Mise en page : aucun débordement horizontal, aucune image cassée, aucune
 *      erreur de console, aucune requête hors du site ;
 *   3. Lisibilité, hors hero de l'accueil, barre et pied de page : textes de 13 px
 *      au moins (sauf les tuiles serrées de Nos services et Chiffres clés sous
 *      768 px, gardées pour que les chiffres restent visibles à l'ouverture),
 *      contraste AA, cibles de 44 px au moins ;
 *   4. Liens : aucune adresse vide ni « # » ; chaque page et chaque ancre internes
 *      existent ;
 *   5. Décisions gardées : nom « KinPay Cash » seul, aucun « Bientôt », douze
 *      services dans l'ordre, aucun bouton de pause dans la Couverture, dessins
 *      masqués aux lecteurs d'écran et accompagnés de la mention d'illustration ;
 *   6. Mouvement réduit : tout le contenu visible, aucun panneau flottant animé.
 *
 *   node tests/browser/next-vers-laravel.mjs
 *
 * Variables : BASE_URL (défaut http://127.0.0.1:8190), PLAYWRIGHT_DIR, CHROMIUM_PATH.
 */
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { parcourir } from './contenu-conserve.mjs';

const require = createRequire(process.env.PLAYWRIGHT_DIR ? join(process.env.PLAYWRIGHT_DIR, '/') : import.meta.url);
const { chromium } = require('playwright');
const BASE = (process.env.BASE_URL ?? 'http://127.0.0.1:8190').replace(/\/$/, '');
const LARGEURS = [360, 390, 412, 768, 1280, 1440];

let echecs = 0;
const verifier = (condition, message, detail = '') => {
    console.log(`${condition ? 'ok   ' : 'ÉCHEC'} ${message}${!condition && detail ? ` : ${detail}` : ''}`);
    if (!condition) echecs++;
};

/**
 * Sections attendues par page, dans l'ordre : sélecteur et textes, pris dans les
 * textes que la page a reçus (t : textes de la page, c : textes communs).
 */
const PAGES = {
    '/': {
        sections: (t, c, i) => [
            ['#services', ['Nos services', 'Paiement', 'PayPal']],
            [null, ['Chiffres clés']],
            ['#pays-couverts', [t.couverture.titre_debut + t.couverture.titre_mot_cle + t.couverture.titre_fin, 'RD Congo', t.couverture.note]],
            ['#gestes', [t.gestes.titre, t.gestes.texte, ...Object.values(t.gestes.cartes).flatMap((x) => [x.titre, x.texte]), i.mention]],
            ['#commercants', [t.commercants.titre, t.commercants.texte, t.commercants.creer, t.commercants.lien]],
            [null, ['Une plateforme simple, rapide et sécurisée']],
            ['#parcours', [t.parcours.titre, ...t.parcours.etapes.map((e) => e.titre)]],
            ['#securite', [t.securite.titre, ...t.securite.cartes.map((x) => x.titre)]],
            ['#questions', [t.questions.titre, ...t.questions.articles.map((a) => a.title)]],
            [null, [t.contact.titre, t.contact.ecrire]],
            ['[data-final]', [c.compte.titre, c.compte.texte, c.compte.creer, c.compte.connexion]],
        ],
    },
    '/services': {
        sections: (t, c) => [
            ['[data-ouverture]', [t.ouverture.surtitre, t.ouverture.titre, t.ouverture.texte, t.ouverture.creer]],
            ['[data-final]', [c.compte.titre, c.compte.texte, c.compte.creer]],
        ],
    },
    '/transactions': {
        sections: (t, c) => [
            ['[data-ouverture]', [t.ouverture.titre, t.ouverture.texte]],
            ['#operations', [t.operations.titre, ...t.operations.cartes.map((x) => x.titre)]],
            ['#deroulement', [t.deroulement.titre, ...t.deroulement.etapes.map((e) => e.titre)]],
            ['#statuts', [t.statuts.titre, ...t.statuts.liste.map((s) => s.nom)]],
            ['#historique', [t.historique.titre]],
            ['#securite', [t.securite.titre, ...t.securite.reflexes]],
            ['#probleme', [t.probleme.titre, t.probleme.aide]],
            ['[data-final]', [t.fin.titre, t.fin.texte, c.compte.creer]],
        ],
    },
    '/help': {
        sections: (t, c) => [
            ['[data-ouverture]', [t.ouverture.surtitre, t.ouverture.titre, t.ouverture.texte]],
            [null, ['Que recherchez-vous ?', ...t.categories.map((x) => x.title)]],
            [null, ['Les réponses aux questions les plus courantes', ...t.articles.map((a) => a.title)]],
            ['#contact', []],
            ['[data-final]', [c.compte.titre, c.compte.creer]],
        ],
    },
    '/a-propos': {
        sections: (t, c) => [
            ['[data-ouverture]', [t.hero.surtitre, t.hero.titre, t.hero.texte]],
            ['#mission', [t.mission.titre, t.mission.texte]],
            ['#activite', [t.activite.titre, ...t.activite.cartes.flatMap((x) => [x.titre, x.texte])]],
            ['#valeurs', [t.valeurs.titre, ...t.valeurs.cartes.map((x) => x.titre)]],
            ['#securite', [t.securite.titre, t.securite.lien]],
            ['#joindre', [t.joindre.titre, t.joindre.ecrire]],
            ['[data-final]', [c.compte.titre, c.compte.creer]],
        ],
    },
};
const ANCIEN_NOM = ['L-Kin', 'Pay'].join('');
const SERVICES = ['Paiement', 'Transfert', 'Carte Visa', 'Virement bancaire', 'Alibaba & AliExpress', 'E-SIM', 'Mobile Money', 'Puce NFC', 'Crypto', 'Western Union', 'Ria', 'PayPal'];

const navigateur = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function ouvrir(largeur, chemin, options = {}) {
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 }, ...options });
    const page = await contexte.newPage();
    const erreurs = [];
    const externes = [];
    page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
    page.on('pageerror', (e) => erreurs.push(e.message));
    page.on('request', (r) => /^https?:/.test(r.url()) && new URL(r.url()).origin !== new URL(BASE).origin && externes.push(r.url()));
    await page.goto(BASE + chemin, { waitUntil: 'networkidle' });
    await parcourir(page);
    return { contexte, page, erreurs, externes };
}

/** Données que le serveur a transmises à la page. */
const donnees = (page) =>
    page.evaluate(() => {
        const source = document.querySelector('script[data-page][type="application/json"]')?.textContent ?? document.querySelector('[data-page]')?.getAttribute('data-page');
        return JSON.parse(source).props;
    });

const relever = (page, attendues, large) =>
    page.evaluate(
        ([attendues, large]) => {
            const net = (texte) => texte.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
            const visible = (el) => {
                const r = el.getBoundingClientRect();
                return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
            };
            const opacite = (el) => {
                let o = 1;
                for (let e = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
                return o;
            };

            // 1. Sections attendues.
            const sections = [...document.querySelectorAll('section')].filter((s) => !s.closest('header, footer'));
            const absentes = [];
            const textesAbsents = [];
            let precedente = -Infinity;
            for (const [selecteur, textes] of attendues) {
                const section = selecteur
                    ? document.querySelector(selecteur)
                    : sections.find((s) => [...s.querySelectorAll('h2')].some((h) => net(h.textContent) === textes[0]));
                if (!section || !visible(section) || opacite(section) < 0.99) {
                    absentes.push(selecteur ?? textes[0]);
                    continue;
                }
                const haut = section.getBoundingClientRect().top + scrollY;
                if (haut <= precedente) absentes.push(`${selecteur ?? textes[0]} (hors de l'ordre)`);
                precedente = haut;
                const contenu = net(section.innerText);
                for (const texte of textes) if (!contenu.includes(net(texte))) textesAbsents.push(`${selecteur ?? textes[0]} : ${texte.slice(0, 60)}`);
            }
            const estompes = [...document.querySelectorAll('h1, h2, h3, section p')].filter((el) => visible(el) && !el.closest('[aria-hidden="true"], [data-hero-animation]') && opacite(el) < 0.99).map((el) => net(el.textContent).slice(0, 40));

            // 3. Lisibilité. Le fond d'un dégradé est lu à ses deux bouts : le moins contrasté compte.
            const toile = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
            const rgba = (couleur) => {
                toile.clearRect(0, 0, 1, 1);
                toile.fillStyle = couleur;
                toile.fillRect(0, 0, 1, 1);
                const [r, g, b, a] = toile.getImageData(0, 0, 1, 1).data;
                return [r, g, b, a / 255];
            };
            const melanger = (dessus, dessous) => dessus.slice(0, 3).map((c, i) => c * dessus[3] + dessous[i] * (1 - dessus[3])).concat(1);
            const fonds = (el) => {
                const couches = [];
                for (let e = el; e; e = e.parentElement) {
                    const st = getComputedStyle(e);
                    const bouts = st.backgroundImage.startsWith('linear-gradient') ? (st.backgroundImage.match(/(?:rgba?|oklab|oklch|color)\([^)]*\)/g) ?? []).map(rgba) : [];
                    if (bouts.length) {
                        couches.push(bouts);
                        if (bouts.every((c) => c[3] === 1)) break;
                    }
                    const c = rgba(st.backgroundColor);
                    if (c[3] > 0) couches.push([c]);
                    if (c[3] === 1) break;
                }
                return couches.reverse().reduce((dessous, couche) => dessous.flatMap((d) => couche.map((c) => melanger(c, d))), [[255, 255, 255, 1]]);
            };
            const lum = ([r, g, b]) => {
                const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
                return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
            };
            const hero = location.pathname === '/' ? sections[0] : null;
            const serree = (el) => !large && (el.closest('#services') || el.closest('section')?.textContent.includes('Chiffres clés'));
            const petits = [];
            const faibles = [];
            let textesLus = 0;
            for (const el of document.querySelectorAll('section *')) {
                if (el.closest('header, footer, .sr-only, button:disabled, [inert]') || hero?.contains(el) || !visible(el)) continue;
                // Les textes d'un dessin vectoriel suivent l'échelle du dessin : il est masqué aux lecteurs d'écran.
                if (el.closest('svg') || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
                textesLus++;
                const st = getComputedStyle(el);
                const taille = parseFloat(st.fontSize);
                const nom = net(el.textContent).slice(0, 30);
                if (taille < 13 && !serree(el)) petits.push(`${nom} (${taille} px)`);
                const ratio = Math.min(
                    ...fonds(el).map((fond) => {
                        const [a, b] = [lum(melanger(rgba(st.color), fond)), lum(fond)].sort((x, y) => y - x);
                        return (a + 0.05) / (b + 0.05);
                    }),
                );
                const grand = taille >= 24 || (taille >= 18.66 && Number(st.fontWeight) >= 700);
                if (ratio < (grand ? 3 : 4.5)) faibles.push(`${nom} (${ratio.toFixed(2)}:1)`);
            }
            const cibles = [...document.querySelectorAll('section a, section button, section input, section textarea, section select')]
                .filter((el) => visible(el) && !hero?.contains(el) && !el.closest('[aria-hidden="true"], [inert], .sr-only') && el.type !== 'hidden' && el.tabIndex >= 0)
                .map((el) => [el, el.getBoundingClientRect()])
                .filter(([, r]) => r.width < 43.5 || r.height < 43.5)
                .map(([el, r]) => `${net(el.getAttribute('aria-label') ?? el.textContent).slice(0, 30)} (${Math.round(r.width)} × ${Math.round(r.height)})`);

            return {
                absentes,
                textesAbsents,
                estompes,
                textesLus,
                petits,
                faibles,
                cibles,
                deborde: document.documentElement.scrollWidth - document.documentElement.clientWidth,
                cassees: [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && visible(i)).map((i) => i.getAttribute('src')),
                liens: [...document.querySelectorAll('a')].map((a) => a.getAttribute('href')),
                texte: document.body.innerText,
            };
        },
        [attendues, large],
    );

// 1 à 3, et relevé des liens.
console.log('1 à 3. Sections, mise en page et lisibilité');
const internes = new Set();
for (const [chemin, { sections }] of Object.entries(PAGES)) {
    const releves = await Promise.all(
        LARGEURS.map(async (largeur) => {
            const { contexte, page, erreurs, externes } = await ouvrir(largeur, chemin);
            const props = await donnees(page);
            const attendues = sections(props.textes, props.vitrine.textes, props.illustrations);
            const r = await relever(page, attendues, largeur >= 768);
            await contexte.close();
            return { largeur, attendues, r, erreurs, externes };
        }),
    );
    for (const { largeur, attendues, r, erreurs, externes } of releves) {
        const cle = `${chemin} @ ${largeur}`;
        verifier(r.absentes.length === 0, `${cle} : ${attendues.length} sections attendues, visibles et dans l'ordre`, r.absentes.join(' | '));
        verifier(r.textesAbsents.length === 0, `${cle} : ${attendues.flatMap((a) => a[1]).length} textes attendus présents`, r.textesAbsents.slice(0, 4).join(' | '));
        verifier(r.estompes.length === 0, `${cle} : aucun texte resté estompé après le défilement`, r.estompes.slice(0, 3).join(' | '));
        verifier(r.deborde <= 0, `${cle} : aucun débordement horizontal`, `${r.deborde} px`);
        verifier(r.cassees.length === 0, `${cle} : aucune image cassée`, r.cassees.join(', '));
        verifier(erreurs.length === 0, `${cle} : aucune erreur de console`, erreurs.slice(0, 2).join(' | '));
        verifier(externes.length === 0, `${cle} : aucune requête hors du site`, externes.slice(0, 2).join(' | '));
        verifier(r.textesLus > 0 && r.petits.length === 0, `${cle} : ${r.textesLus} textes de 13 px au moins`, r.petits.slice(0, 4).join(' | '));
        verifier(r.faibles.length === 0, `${cle} : contraste AA`, r.faibles.slice(0, 4).join(' | '));
        verifier(r.cibles.length === 0, `${cle} : cibles de 44 px au moins`, r.cibles.slice(0, 4).join(' | '));
        const vides = r.liens.filter((h) => !h || h === '#' || h.startsWith('javascript:'));
        verifier(vides.length === 0, `${cle} : aucun lien vide ni factice`, vides.join(', '));
        verifier(!r.texte.includes(ANCIEN_NOM) && !/bient[oô]t/i.test(r.texte), `${cle} : ni ancien nom, ni « Bientôt »`);
        for (const h of r.liens.filter(Boolean)) {
            const u = new URL(h, BASE + chemin);
            if (u.origin === new URL(BASE).origin) internes.add(u.pathname + u.hash);
        }
    }
}

// 4. Liens internes.
console.log('\n4. Liens internes');
{
    const { contexte, page } = await ouvrir(1280, '/', { reducedMotion: 'reduce' });
    const morts = [];
    for (const lien of internes) {
        const [chemin, ancre] = lien.split('#');
        const reponse = await page.goto(BASE + chemin, { waitUntil: ancre ? 'networkidle' : 'domcontentloaded' });
        if (reponse.status() !== 200) morts.push(`${lien} (${reponse.status()})`);
        else if (ancre && !(await page.evaluate((id) => !!document.getElementById(id), decodeURIComponent(ancre)))) morts.push(`${lien} (ancre absente)`);
    }
    verifier(internes.size > 5 && morts.length === 0, `${internes.size} adresses internes, aucune morte`, morts.join(', '));
    await contexte.close();
}

// 5 et 6. Décisions gardées et mouvement réduit.
console.log('\n5 et 6. Décisions gardées, mouvement réduit');
for (const largeur of [390, 1280]) {
    const { contexte, page } = await ouvrir(largeur, '/', { reducedMotion: 'reduce' });
    const r = await page.evaluate(() => ({
        services: [...document.querySelectorAll('#services .grid h3')].map((h) => h.textContent.trim()),
        pause: [...document.querySelectorAll('#pays-couverts button')].filter((b) => /pause|lecture/i.test(b.getAttribute('aria-label') ?? b.textContent)).length,
        dessins: [...document.querySelectorAll('#gestes article > div:last-child, #commercants > svg, #commercants > div[aria-hidden], [data-final] svg')].map((d) => !!d.closest('[aria-hidden="true"]')),
        masques: [...document.querySelectorAll('section h2, section h3')].filter((h) => h.getBoundingClientRect().height > 0 && !h.closest('[aria-hidden="true"]') && Number(getComputedStyle(h).opacity) < 1).length,
        flottants: document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target?.closest?.('#gestes, #commercants, #securite, [data-final]')).length,
    }));
    verifier(JSON.stringify(r.services) === JSON.stringify(SERVICES), `@ ${largeur} : douze services, dans l'ordre`, r.services.join(', '));
    verifier(r.pause === 0, `@ ${largeur} : aucun bouton de pause dans la Couverture`);
    verifier(r.dessins.length >= 5 && r.dessins.every(Boolean), `@ ${largeur} : ${r.dessins.length} dessins masqués aux lecteurs d'écran`);
    verifier(r.masques === 0, `@ ${largeur} : mouvement réduit, tous les titres visibles`);
    verifier(r.flottants === 0, `@ ${largeur} : mouvement réduit, aucun dessin animé`, String(r.flottants));
    await contexte.close();
}

await navigateur.close();
console.log(echecs ? `\n${echecs} échec(s).` : '\nToutes les sections reprises sont conformes.');
process.exit(echecs ? 1 : 0);
