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
    ecranEtroit,
    ecranMobile,
    mouvementDisponible,
    mouvementReduit,
    quandVisible,
} from '@/lib/mouvement';
import { accordeons } from './Accordeon';
import { marquerBoutons, projecteurSurCartes } from './Cartes';
import { preparerCompteur } from './Counter';
import { type Contexte, type Effet, libererTout } from './effet';
import { preparerEtape } from './Etapes';
import { poserLumiere } from './Lumiere';
import { preparerMotCle } from './MotCle';
import { animerBarre } from './NavbarMotion';
import { transitionsDePage } from './PageTransition';
import { parallaxeImages } from './Parallax';
import { REGLES } from './regles';
import { preparerApparition } from './Reveal';
import { preparerTitre } from './SplitLines';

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

        // 3. Titres de section, révélés avec leurs voisins (traits fixes, surtitre, paragraphe).
        const titresSection = tous(main, REGLES.titres).filter((el) => !hero?.contains(el) && !dansUnBloc(el));
        for (const titre of titresSection) {
            ajouterEtape(titre, preparerTitre(titre, ctx));
            const membres = [{ el: titre, delai: 0 }];
            const voisins = [...titre.parentElement!.children].filter(
                (el) => el !== titre && !ensemble.has(el as HTMLElement),
            ) as HTMLElement[];
            voisins.forEach((el, i) => {
                ajouterEtape(el, preparerApparition(el, ctx));
                const avant = titre.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING;
                membres.push({ el, delai: avant ? 0 : 220 + i * apparition.cascade });
            });
            groupes.push({ declencheur: titre, membres });
        }
        // Les cartes de Nos services entrent ensemble, en cascade régulière.
        const cartesServices = new Set(tous(main, REGLES.cartesServices));
        const cascadeCartes = new Map<HTMLElement, { el: HTMLElement; delai: number }[]>();
        for (const bloc of blocs) {
            const carte = cartesServices.has(bloc);
            ajouterEtape(bloc, preparerApparition(bloc, ctx, carte ? 'carte' : 'simple'));
            if (!carte) {
                groupes.push({ declencheur: bloc, membres: [{ el: bloc, delai: 0 }] });
                continue;
            }
            const grille = bloc.parentElement!;
            if (!cascadeCartes.has(grille)) {
                cascadeCartes.set(grille, []);
                groupes.push({ declencheur: grille, membres: cascadeCartes.get(grille)! });
            }
            const membres = cascadeCartes.get(grille)!;
            membres.push({ el: bloc, delai: membres.length * MOTION.cartes.cascade });
        }

        // 4. Détails : chiffres clés et numéros d'étapes suivent l'élément qui les porte.
        const details: { el: HTMLElement; effet: Effet | null; delai: number }[] = [
            ...tous(main, REGLES.compteurs).map((el) => ({ el, effet: preparerCompteur(el, ctx), delai: MOTION.compteurs.delai })),
            ...tous(main, REGLES.etapes).map((el, i, liste) => {
                // Rang de la pastille dans sa liste d'étapes : elles s'allument l'une après l'autre.
                const rang = liste.filter((autre) => autre.closest('[class*="rounded-"]:not(.rounded-full)') === el.closest('[class*="rounded-"]:not(.rounded-full)')).indexOf(el);
                return { el, effet: preparerEtape(el, ctx), delai: MOTION.etapes.delai + rang * MOTION.etapes.cascade };
            }),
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

        const jouer = (el: HTMLElement, delai: number) => {
            const etape = etapes.get(el);
            if (!etape) return;
            etape.effet.jouer(delai);
            etape.dependants.forEach((d) => d.effet.jouer(delai + d.delai));
        };

        // 5. Lecture : le hero tout de suite, le reste à l'entrée dans l'écran. Sous 768 px,
        //    ce qui est déjà à l'écran à l'ouverture (Chiffres clés compris) entre aussitôt.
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
            }, undefined, ecranEtroit()),
        );

        // 6. Lumière des fonds bleus, parallaxe, cartes, boutons et questions.
        tous(main, REGLES.fondsBleus).forEach((panneau) => nettoyages.push(poserLumiere(panneau, ctx)));
        nettoyages.push(parallaxeImages(tous(main, REGLES.images), ctx));
        nettoyages.push(projecteurSurCartes(main, tous(main, REGLES.cartes), ctx));
        nettoyages.push(marquerBoutons(tous(main.parentElement ?? main, REGLES.boutons), tous(main, REGLES.fleches)));
        nettoyages.push(accordeons(main, ctx));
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
            el.querySelectorAll('[data-motion-decor]').forEach((n) => n.remove());
        }
        return toutRetirer;
    }, [racine]);
}

