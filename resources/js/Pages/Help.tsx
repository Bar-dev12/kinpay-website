import PublicLayout from '@/Layouts/PublicLayout';
import { useMemo, useState } from 'react';
import { Search, ArrowRight, MessageCircle } from 'lucide-react';
import {
    KeyRound,
    BadgeCheck,
    Receipt,
    UserRound,
    CreditCard,
    ArrowLeftRight,
    Smartphone,
    WalletCards,
    Globe2,
    ShieldCheck,
    CircleHelp,
} from 'lucide-react';
import helpData from '@/data/help.json';
import type { HelpArticle, HelpCategory } from '../types/help';
import { searchHelpArticles } from '../utils/help-search';
import BackToTopButton from '@/Components/BackToTopButton';
import SupportContact from '@/Components/help/SupportContact';
import ListeQuestions from '@/Components/help/ListeQuestions';
import Entete from '@/Components/Entete';
import Final from '@/Components/Final';
import Footer from '@/Components/Footer';
import Ouverture from '@/Components/Ouverture';
import { COMPANY } from '@/config/company';
import { CARTE, CONTENEUR, TeteSection, bande } from '@/Components/Blocs';
import { useTextes } from '@/lib/vitrine';
import LogoService, { fondLogo } from '@/Components/LogoService';
import { type CleLogo } from '@/config/logos';

export function parseHelpData<T>(data: T): T {
    return JSON.parse(
        JSON.stringify(data).replace(
            /\{appName\}/g,
            COMPANY.name
        )
    );
}

const parsedHelpData = parseHelpData(helpData);

/** Catégories d'aide qui portent le logo d'un service (public/images/logos). */
const LOGOS_CATEGORIES: Partial<Record<string, CleLogo>> = { visa: 'visa' };

const categoryIcons = {
    UserRound,
    CreditCard,
    ArrowLeftRight,
    Smartphone,
    WalletCards,
    Globe2,
    ShieldCheck,
    CircleHelp,
    KeyRound,
    BadgeCheck,
    Receipt,
    MessageCircle,
};

/** Catégories et questions ajoutées (lang/fr/aide.php), à la suite de celles de help.json. */
type TextesAide = {
    ouverture: { surtitre: string; titre: string; texte: string; recherche: string };
    categories: HelpCategory[];
    articles: HelpArticle[];
};

export default function Help() {
    const textes = useTextes<TextesAide>();
    const { ouverture } = textes;
    const [query, setQuery] = useState('');
    const [openArticle, setOpenArticle] = useState<string | null>(null);

    const categories: HelpCategory[] = useMemo(() => [...parsedHelpData.categories, ...textes.categories], [textes]);
    const articles: HelpArticle[] = useMemo(() => [...parsedHelpData.articles, ...textes.articles], [textes]);

    const searchResults = useMemo(() => {
        return searchHelpArticles(articles, query);
    }, [articles, query]);

    // Questions regroupées par catégorie : chaque carte de catégorie mène à son groupe.
    const groupes = useMemo(
        () =>
            categories
                .map((category) => ({ category, articles: articles.filter((article) => article.category === category.id) }))
                .filter((groupe) => groupe.articles.length > 0),
        [categories, articles],
    );

    const toggleArticle = (id: string) => {
        setOpenArticle((current) => (current === id ? null : id));
    };

    const openSearchResult = (article: HelpArticle) => {
        setQuery('');
        setOpenArticle(article.id);

        setTimeout(() => {
            const element = document.getElementById(`faq-${article.id}`);

            if (element) {
                element.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                });
            }
        }, 100);
    };

    return (
        <PublicLayout>
            <Entete />

            <Ouverture surtitre={ouverture.surtitre} titre={ouverture.titre} texte={ouverture.texte}>
                <div className="relative mt-9 max-w-2xl">
                    <Search className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-texte" size={22} aria-hidden="true" />
                    <input
                        type="text"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder={ouverture.recherche}
                        aria-label={ouverture.recherche}
                        className="h-16 w-full rounded-xl border border-white/40 bg-white pl-14 pr-5 text-base text-marine outline-none transition placeholder:text-texte focus:ring-4 focus:ring-or"
                    />
                </div>
            </Ouverture>

            {/* Résultats de recherche */}
            {query.trim() && (
                <section className={bande('blanc')}>
                    <div className={CONTENEUR}>
                        <TeteSection
                            titre="Résultats de recherche"
                            texte={
                                searchResults.length > 0
                                    ? `${searchResults.length} résultat${searchResults.length > 1 ? 's' : ''} pour « ${query} »`
                                    : `Aucun résultat pour « ${query} »`
                            }
                        />

                        {searchResults.length > 0 ? (
                            <div className="grid gap-4 md:grid-cols-2">
                                {searchResults.map((article) => (
                                    <button
                                        key={article.id}
                                        type="button"
                                        onClick={() => openSearchResult(article)}
                                        className={`group ${CARTE} text-left`}
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <h3 className="font-semibold text-[#071A4D] transition group-hover:text-[#0646D8]">
                                                    {article.title}
                                                </h3>

                                                <p className="mt-2 text-base leading-6 text-texte">
                                                    {article.description}
                                                </p>

                                                <span className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#0646D8]">
                                                    Voir la réponse
                                                    <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                                                </span>
                                            </div>

                                            <ArrowRight size={18} className="mt-1 shrink-0 text-[#0646D8]" />
                                        </div>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-dashed border-[#D0D5DD] bg-[#F8FAFC] px-6 py-10 text-center">
                                <CircleHelp className="mx-auto text-[#98A2B3]" size={36} />

                                <h3 className="mt-4 font-semibold text-[#071A4D]">
                                    Nous n'avons pas trouvé de réponse
                                </h3>

                                <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-texte">
                                    Essayez avec d'autres mots-clés ou contactez directement
                                    notre équipe support.
                                </p>
                            </div>
                        )}
                    </div>
                </section>
            )}

            {/* Catégories */}
            {!query.trim() && (
                <section className={bande('blanc')}>
                    <div className={CONTENEUR}>
                        <TeteSection
                            badge="Assistance"
                            titre="Que recherchez-vous ?"
                            texte="Choisissez une catégorie pour accéder rapidement aux informations dont vous avez besoin."
                        />

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {categories.map((category) => {
                                const Icon = categoryIcons[
                                    category.icon as keyof typeof categoryIcons
                                ];

                                return (
                                    <a
                                        key={category.id}
                                        href={`#${category.id}`}
                                        className={`group ${CARTE}`}
                                    >
                                        {/* Catégorie d'un service dont le logo est fourni : son logo ; sinon un pictogramme. */}
                                        {LOGOS_CATEGORIES[category.id] ? (
                                            <div className={`flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl ${fondLogo(LOGOS_CATEGORIES[category.id]!)}`}>
                                                <LogoService logo={LOGOS_CATEGORIES[category.id]!} largeur={38} className="h-[38px] w-[38px]" />
                                            </div>
                                        ) : (
                                            <div className="flex h-12 w-12 items-center justify-center rounded-tuile bg-nacre text-marque shadow-relief transition group-hover:bg-[#0646D8] group-hover:text-white">
                                                <Icon size={23} />
                                            </div>
                                        )}

                                        <h3 className="mt-5 text-lg font-semibold leading-6 text-marine">
                                            {category.title}
                                        </h3>

                                        <p className="mt-2 text-base leading-6 text-texte">
                                            {category.description}
                                        </p>

                                        <div className="mt-4 flex items-center gap-2 text-sm font-medium text-[#0646D8]">
                                            Voir les articles
                                            <ArrowRight
                                                size={16}
                                                className="transition-transform group-hover:translate-x-1"
                                            />
                                        </div>
                                    </a>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* FAQ */}
            {!query.trim() && (
                <section className={bande('brume')}>
                    <div className={CONTENEUR}>
                        <TeteSection
                            badge="Questions fréquentes"
                            titre="Les réponses aux questions les plus courantes"
                            texte={`Retrouvez rapidement les informations essentielles sur l'utilisation de ${COMPANY.name}.`}
                        />

                        <div data-bloc="" className="flex flex-col gap-12 lg:gap-16">
                            {groupes.map(({ category, articles: questions }) => (
                                <div
                                    key={category.id}
                                    id={category.id}
                                    data-motion-apparition=""
                                    className="flex scroll-mt-24 flex-col gap-4 lg:flex-row lg:gap-16"
                                >
                                    <div className="lg:w-1/3">
                                        <h3 className="titre-carte text-marine">{category.title}</h3>
                                        <p className="mt-2 text-base leading-6 text-texte">{category.description}</p>
                                    </div>
                                    <div className="lg:-mt-5 lg:w-2/3">
                                        <ListeQuestions articles={questions} ouverte={openArticle} basculer={toggleArticle} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Support Contact */}
            <SupportContact />

            <Final />

            {/* Footer */}
            <Footer />

            <BackToTopButton />
        </PublicLayout>
    );
}
