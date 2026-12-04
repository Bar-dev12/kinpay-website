/**
 * Mise en mouvement d'une page publique.
 *
 * Appelé par la mise en page commune, juste après l'affichage du contenu et
 * avant le premier rendu à l'écran. Il repère les éléments d'après les règles
 * (regles.ts) et leur applique les effets. Rien n'est ajouté au contenu :
 * seuls des calques décoratifs, des attributs data-motion-* et des
 * animations temporaires. Au démontage, tout est rendu tel quel.
 */
import { type RefObject, useLayoutEffect } from 'react';
import { MOTION } from '@/config/motion';
import {
    type Nettoyage,
    ecranMobile,
    mouvementDisponible,
    mouvementReduit,
    quandVisible,
} from '@/lib/mouvement';
import { accordeons } from './Accordeon';
import { preparerCompteur } from './Counter';
import { type Contexte, type Effet, libererTout } from './effet';
import { poserFond } from './FinanceBackground';
import { cartesEnVerre, marquerBoutons } from './GlassCard';
import { preparerIcone } from './IconDraw';
import { preparerJauge } from './Jauge';
import { animerBarre } from './NavbarMotion';
import { transitionsDePage } from './PageTransition';
import { parallaxeImages } from './Parallax';
import { vagueDuPied } from './PiedDePage';
import { REGLES } from './regles';
import { animerServices } from './ReseauServices';
import { preparerApparition } from './Reveal';
import { preparerSeparateur } from './Separator';
import { preparerTitre } from './SplitLines';
import { preparerMotCle, preparerSouligne } from './TitreLumineux';

type Etape = { effet: Effet; dependants: { effet: Effet; delai: number }[] };
type Groupe = { declencheur: HTMLElement; membres: { el: HTMLElement; delai: number }[] };

const tous = <T extends Element = HTMLElement>(racine: ParentNode, selecteur: string) =>
    [...racine.querySelectorAll<T>(selecteur)].filter((el) => !el.closest(REGLES.exclus));

const enOrdre = (a: Element, b: Element) =>
    a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;

function animerContenu(main: HTMLElement, ctx: Contexte): Nettoyage {
    const { apparition, titres } = MOTION;
    const etapes = new Map<HTMLElement, Etape>();
    const groupes: Groupe[] = [];
    const nettoyages: Nettoyage[] = [];
    const ajouterEtape = (el: HTMLElement, effet: Effet) => etapes.set(el, { effet, dependants: [] });
    const annuler = () => {
        nettoyages.splice(0).forEach((n) => n());
        for (const etape of etapes.values()) {
            etape.effet.annuler();
            etape.dependants.forEach((d) => d.effet.annuler());
        }
    };

    try {
        // 1. Hero : le titre, puis ses voisins en cascade (dont la scène animée de l'accueil).
        const hero = main.querySelector<HTMLElement>('section');
        const h1 = hero?.querySelector<HTMLElement>('h1') ?? null;
        const membresHero: { el: HTMLElement; delai: number }[] = [];
        if (hero && h1) {
            ajouterEtape(h1, preparerTitre(h1, ctx));
            membresHero.push({ el: h1, delai: titres.delaiPrincipal });
            const colonne = h1.parentElement!;
            const voisins = [...colonne.children].filter((el) => el !== h1) as HTMLElement[];
            if (colonne.parentElement && colonne !== hero && colonne.parentElement !== hero) {
                voisins.push(...([...colonne.parentElement.children].filter((el) => el !== colonne) as HTMLElement[]));
            }
            voisins
                .filter((el) => getComputedStyle(el).position !== 'absolute')
                .forEach((el, i) => {
                    ajouterEtape(el, preparerApparition(el, ctx));
                    membresHero.push({ el, delai: apparition.delaiHero + i * apparition.cascade * 1.5 });
                });
        }

        // 2. Blocs : un bloc contenu dans un autre suit son parent.
        const candidats = tous(main, REGLES.apparitions).filter((el) => !hero?.contains(el));
        const ensemble = new Set(candidats);
        const blocs = candidats.filter((el) => {
            for (let p = el.parentElement; p && p !== main; p = p.parentElement) if (ensemble.has(p)) return false;
            return true;
        });
        const dansUnBloc = (el: Element) => blocs.some((b) => b.contains(el));

        // 3. Titres de section, révélés avec leurs voisins (surtitre, paragraphe).
        const titresSection = tous(main, REGLES.titres).filter((el) => !hero?.contains(el) && !dansUnBloc(el));
        const separateurs = new Set(tous(main, REGLES.separateurs));
        for (const titre of titresSection) {
            ajouterEtape(titre, preparerTitre(titre, ctx));
            // Trait lumineux sous le titre, s'il n'est pas déjà encadré de traits.
            const encadre = [...titre.parentElement!.children].some((el) => separateurs.has(el as HTMLElement));
            if (!encadre) {
                const { effet, retirer } = preparerSouligne(titre, ctx);
                nettoyages.push(retirer);
                if (effet) etapes.get(titre)!.dependants.push({ effet, delai: titres.duree * 0.4 });
            }
            const membres = [{ el: titre, delai: 0 }];
            const voisins = [...titre.parentElement!.children].filter(
                (el) => el !== titre && !separateurs.has(el as HTMLElement) && !ensemble.has(el as HTMLElement),
            ) as HTMLElement[];
            voisins.forEach((el, i) => {
                ajouterEtape(el, preparerApparition(el, ctx));
                const avant = titre.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING;
                membres.push({ el, delai: avant ? 0 : 220 + i * apparition.cascade });
            });
            groupes.push({ declencheur: titre, membres });
        }
        for (const bloc of blocs) {
            const eleve = bloc.matches(REGLES.elevation);
            const lisere = !eleve && bloc.matches(REGLES.cartes) && !bloc.querySelector(REGLES.compteurs);
            ajouterEtape(bloc, preparerApparition(bloc, ctx, eleve ? 'elevation' : 'simple', lisere));
            groupes.push({ declencheur: bloc, membres: [{ el: bloc, delai: 0 }] });
        }

        // 4. Détails : icônes, chiffres clés et séparateurs suivent l'élément qui les porte.
        const details: { el: HTMLElement; effet: Effet | null; delai: number }[] = [
            ...tous<SVGSVGElement>(main, REGLES.icones).map((svg) => ({
                el: svg as unknown as HTMLElement,
                effet: preparerIcone(svg, ctx),
                delai: MOTION.icones.delai,
            })),
            ...tous(main, REGLES.compteurs).flatMap((el) => [
                { el, effet: preparerCompteur(el, ctx), delai: MOTION.compteurs.delai },
                { el, effet: preparerJauge(el, ctx), delai: MOTION.compteurs.delai },
            ]),
            ...[...separateurs].map((el) => ({ el, effet: preparerSeparateur(el, ctx), delai: 0 })),
        ];
        for (const { el, effet, delai } of details) {
            if (!effet) continue;
            let porteur: Etape | undefined;
            const titreVoisin = [...(el.parentElement?.children ?? [])].find((c) => etapes.has(c as HTMLElement) && c.matches('h1, h2, [data-motion-titre]'));
            if (titreVoisin) porteur = etapes.get(titreVoisin as HTMLElement);
            for (let p = el.parentElement; !porteur && p && p !== main.parentElement; p = p.parentElement) porteur = etapes.get(p);
            if (porteur) {
                porteur.dependants.push({ effet, delai });
            } else {
                ajouterEtape(el, effet);
                groupes.push({ declencheur: el, membres: [{ el, delai: 0 }] });
            }
        }

        // Mot clé bleu des titres : balayage après la révélation du titre.
        for (const mot of tous(main, REGLES.motsCles)) {
            const titre = mot.closest<HTMLElement>('h1, h2');
            const etape = titre ? etapes.get(titre) : undefined;
            const effet = preparerMotCle(mot, ctx);
            if (etape && effet) etape.dependants.push({ effet, delai: MOTION.motCle.delai });
        }

        // Nos services : réseau entre les cartes, après leur entrée.
        for (const grille of tous(main, REGLES.reseau)) {
            const { effet, nettoyage } = animerServices(grille, ctx);
            nettoyages.push(nettoyage);
            ajouterEtape(grille, effet);
            groupes.push({ declencheur: grille, membres: [{ el: grille, delai: MOTION.elevation.duree * 0.7 }] });
        }

        const jouer = (el: HTMLElement, delai: number) => {
            const etape = etapes.get(el);
            if (!etape) return;
            etape.effet.jouer(delai);
            etape.dependants.forEach((d) => d.effet.jouer(delai + d.delai));
        };

        // 5. Lecture : le hero tout de suite, le reste à l'entrée dans l'écran.
        membresHero.forEach(({ el, delai }) => jouer(el, delai));
        const debut = performance.now();
        const parDeclencheur = new Map(groupes.map((g) => [g.declencheur as Element, g]));
        nettoyages.push(
            quandVisible([...parDeclencheur.keys()], (visibles) => {
                // Au chargement, ce qui est déjà visible attend la fin de l'entrée du hero.
                const attente = Math.max(0, apparition.delaiHero + 200 - (performance.now() - debut));
                visibles.sort(enOrdre).forEach((declencheur, i) => {
                    const decalage = attente + Math.min(i, apparition.cascadeMax) * apparition.cascade;
                    parDeclencheur.get(declencheur)!.membres.forEach(({ el, delai }) => jouer(el, decalage + delai));
                });
            }),
        );

        // 6. Fonds financiers, parallaxe, cartes et boutons.
        if (hero) nettoyages.push(poserFond(hero, ctx, 'clair', !!hero.querySelector(REGLES.exclus)));
        tous(main, REGLES.fondsSombres).forEach((panneau) => nettoyages.push(poserFond(panneau, ctx, 'sombre')));
        nettoyages.push(parallaxeImages(tous(main, REGLES.images), ctx));
        nettoyages.push(cartesEnVerre(main, tous(main, REGLES.cartes), ctx));
        nettoyages.push(marquerBoutons(tous(main.parentElement ?? main, REGLES.boutons), tous(main, REGLES.fleches), ctx));
        nettoyages.push(accordeons(main, ctx));
        tous(main, REGLES.pied).forEach((pied) => nettoyages.push(vagueDuPied(pied, ctx)));
    } catch (erreur) {
        // Ce qui a déjà été préparé est rendu tel quel avant de signaler l'échec.
        annuler();
        throw erreur;
    }

    return annuler;
}

/** Met en mouvement la page contenue dans `racine`. */
export function useMouvementDuSite(racine: RefObject<HTMLElement | null>) {
    useLayoutEffect(() => {
        const el = racine.current;
        if (!el || !mouvementDisponible()) return;
        const ctx: Contexte = { reduit: mouvementReduit(), mobile: ecranMobile() };
        const nettoyages: Nettoyage[] = [];
        const toutRetirer = () => {
            nettoyages.splice(0).reverse().forEach((n) => {
                try {
                    n();
                } catch {
                    // Un effet qui échoue ne doit pas empêcher les autres de se retirer.
                }
            });
            el.removeAttribute('data-motion');
        };

        try {
            el.setAttribute('data-motion', ctx.reduit ? 'reduit' : 'actif');
            const main = el.querySelector<HTMLElement>('main');
            const barre = el.querySelector<HTMLElement>('header');
            if (barre) nettoyages.push(animerBarre(barre, el, ctx));
            if (main) {
                nettoyages.push(transitionsDePage(main, ctx));
                nettoyages.push(animerContenu(main, ctx));
            }
        } catch {
            // En cas d'échec, le contenu reste tel quel, sans mouvement.
            toutRetirer();
            libererTout();
            el.querySelectorAll('[data-motion-fond], [data-motion-courbe], [data-motion-decor]').forEach((n) => n.remove());
        }
        return toutRetirer;
    }, [racine]);
}

