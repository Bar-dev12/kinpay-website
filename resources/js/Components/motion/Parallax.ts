/**
 * Parallaxe légère des grandes images dans leur cadre : l'image, un peu
 * agrandie, glisse plus lentement que la page. Ordinateur seulement.
 */
import { MOTION } from '@/config/motion';
import { type Nettoyage, borner, suivreDefilement, suivreVisibilite } from '@/lib/mouvement';
import { type Contexte } from './effet';

export function parallaxeImages(images: HTMLElement[], ctx: Contexte): Nettoyage {
    if (ctx.reduit || ctx.mobile || !images.length) return () => {};
    const { amplitude, echelle } = MOTION.parallaxe;
    const visibles = new Set<HTMLElement>();

    const placer = (img: HTMLElement) => {
        const cadre = (img.parentElement ?? img).getBoundingClientRect();
        const vue = window.innerHeight;
        const ecart = borner((cadre.top + cadre.height / 2 - vue / 2) / (vue / 2 + cadre.height / 2), -1, 1);
        img.style.transform = `translate3d(0, ${(-ecart * amplitude).toFixed(1)}px, 0) scale(${echelle})`;
    };

    images.forEach(placer);
    const finVisibilite = suivreVisibilite(images, (el, visible) => {
        if (visible) visibles.add(el as HTMLElement);
        else visibles.delete(el as HTMLElement);
    });
    const finDefilement = suivreDefilement(() => visibles.forEach(placer));

    return () => {
        finVisibilite();
        finDefilement();
        images.forEach((img) => (img.style.transform = ''));
    };
}
