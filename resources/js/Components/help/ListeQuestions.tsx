import { ChevronDown } from 'lucide-react';
import type { HelpArticle } from '@/types/help';

type ListeQuestionsProps = {
    articles: HelpArticle[];
    /** Identifiant de la question ouverte, ou null. */
    ouverte: string | null;
    basculer: (id: string) => void;
};

/**
 * Liste de questions repliables (Centre d'aide, extrait de l'accueil).
 * Une seule réponse est ouverte à la fois ; l'ouverture est animée par
 * Components/motion/Accordeon.ts, d'après l'identifiant « faq-… ».
 */
export default function ListeQuestions({ articles, ouverte, basculer }: ListeQuestionsProps) {
    return (
        <div className="space-y-3">
            {articles.map((article) => {
                const estOuverte = ouverte === article.id;
                return (
                    <div key={article.id} id={`faq-${article.id}`} className="overflow-hidden rounded-2xl border border-[#EEF2F6] bg-white shadow-sm">
                        <button
                            type="button"
                            onClick={() => basculer(article.id)}
                            aria-expanded={estOuverte}
                            aria-controls={`reponse-${article.id}`}
                            className="flex min-h-11 w-full items-center justify-between gap-4 px-5 py-5 text-left md:px-6"
                        >
                            <span className="font-semibold text-[#071A4D]">{article.title}</span>
                            <ChevronDown
                                size={20}
                                aria-hidden="true"
                                className={`shrink-0 text-[#0646D8] transition-transform duration-300 ${estOuverte ? 'rotate-180' : ''}`}
                            />
                        </button>

                        {estOuverte && (
                            <div id={`reponse-${article.id}`} className="border-t border-[#EEF2F6] px-5 pb-6 pt-4 md:px-6">
                                <p className="text-sm leading-7 text-[#667085]">{article.content}</p>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
