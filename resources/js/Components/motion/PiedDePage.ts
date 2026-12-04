/**
 * Pied de page : une vague bleu profond, bordée d'une crête bleu vif, dérive
 * lentement en haut du pied de page et glisse en parallaxe au défilement.
 * Elle fonce le fond sous le texte, elle ne l'éclaircit pas.
 */
import { type Nettoyage, borner, pauserHorsEcran, suivreDefilement } from '@/lib/mouvement';
import { retenirStyle } from './decor';
import { type Contexte } from './effet';
import { creerVagues } from './FinanceBackground';

export function vagueDuPied(pied: HTMLElement, ctx: Contexte): Nettoyage {
    const restaurations = [retenirStyle(pied, true)];
    pied.style.isolation = 'isolate';
    pied.style.overflow = 'hidden';
    for (const enfant of [...pied.children] as HTMLElement[]) {
        restaurations.push(retenirStyle(enfant, true));
        enfant.style.zIndex = '1';
    }
    const vagues = creerVagues(ctx, 'haut');
    pied.prepend(vagues.calque);
    vagues.animations.forEach((a) => a.pause());
    const nettoyages: Nettoyage[] = [];
    if (!ctx.reduit) {
        nettoyages.push(pauserHorsEcran(pied, () => vagues.animations));
        nettoyages.push(
            suivreDefilement(() => {
                const r = pied.getBoundingClientRect();
                const vue = window.innerHeight;
                if (r.bottom < 0 || r.top > vue) return;
                vagues.parallaxe(borner((vue - r.top) / (vue + r.height), 0, 1));
            }),
        );
    }
    return () => {
        nettoyages.forEach((n) => n());
        vagues.animations.forEach((a) => a.cancel());
        vagues.calque.remove();
        restaurations.reverse().forEach((r) => r());
    };
}
