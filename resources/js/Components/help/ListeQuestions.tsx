import { ChevronDown } from 'lucide-react';
import type { HelpArticle } from '@/types/help';

type ListeQuestionsProps = {
    articles: HelpArticle[];
    /** Identifiant de la question ouverte, ou null. */
    ouverte: string | null;
    basculer: (id: string) => void;
};

/** La ponctuation double ne passe jamais seule à la ligne. */
const sansOrphelin = (titre: string) => titre.replace(/ ([?!:;»])/g, '\u00a0$1');

/**
 * Liste de questions repliables (Centre d'aide, extrait de l'accueil).
 * Une seule réponse est ouverte à la fois ; l'ouverture est animée par
 * Components/motion/Accordeon.ts, d'après l'identifiant « faq-… ».
 */
export default function ListeQuestions({ articles, ouverte, basculer }: ListeQuestionsProps) {
    return (
        <div className="border-b border-marine/20">
            {articles.map((article, index) => {
                const estOuverte = ouverte === article.id;
                return (
                    <div key={article.id} id={`faq-${article.id}`} className={`overflow-hidden ${index ? 'border-t border-marine/20' : ''}`}>
                        <button
                            type="button"
                            onClick={() => basculer(article.id)}
                            aria-expanded={estOuverte}
                            aria-controls={`reponse-${article.id}`}
                            className="flex min-h-11 w-full items-center justify-between gap-6 px-1 py-5 text-left transition-colors hover:text-marque md:py-6 text-marine"
                        >
                            <span className="text-lg font-semibold leading-6 tracking-tight">{sansOrphelin(article.title)}</span>
                            <ChevronDown
                                size={20}
                                aria-hidden="true"
                                className={`shrink-0 text-marque transition-transform duration-300 ${estOuverte ? 'rotate-180' : ''}`}
                            />
                        </button>

                        {estOuverte && (
                            <div id={`reponse-${article.id}`} className="px-1 pb-7">
                                <p className="max-w-[62ch] text-base leading-7 text-texte">{article.content}</p>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
