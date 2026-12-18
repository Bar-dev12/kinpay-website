/**
 * Sections de l'accueil placées après « Pourquoi » : le déroulement d'une
 * opération, la sécurité, un extrait des questions fréquentes et le contact.
 * Les gestes, les commerçants et les pays couverts sont placés dans Home.tsx.
 * Les textes viennent de lang/fr/accueil.php.
 */
import { BadgeCheck, KeyRound, ReceiptText, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { CONTENEUR, LienFleche, Section, bande } from '@/Components/Blocs';
import Etapes from '@/Components/Etapes';
import ListeQuestions from '@/Components/help/ListeQuestions';
import SceneAccord from '@/Components/visuels/SceneAccord';
import { useTextes } from '@/lib/vitrine';
import type { HelpArticle } from '@/types/help';

export type TextesAccueil = {
    parcours: { titre: string; texte: string; etapes: { titre: string; texte: string }[]; lien: string };
    securite: { titre: string; texte: string; cartes: { icone: string; titre: string; texte: string }[]; lien: string };
    questions: { titre: string; texte: string; articles: HelpArticle[]; lien: string };
    contact: { titre: string; texte: string; ecrire: string; aide: string };
};

const ICONES_SECURITE = { code: KeyRound, pin: BadgeCheck, frais: ReceiptText, retour: Undo2 };

export default function SectionsAccueil() {
    const { parcours, securite, questions, contact } = useTextes<TextesAccueil>();
    const [ouverte, setOuverte] = useState<string | null>(questions.articles[0]?.id ?? null);

    return (
        <>
            {/* Une opération, étape par étape */}
            <Section id="parcours" fond="brume" titre={parcours.titre} texte={parcours.texte}>
                <Etapes etapes={parcours.etapes} />
                <div className="mt-8 text-center">
                    <LienFleche href="/transactions">{parcours.lien}</LienFleche>
                </div>
            </Section>

            {/* Sécurité : le texte et le téléphone côte à côte, puis les quatre protections */}
            <section id="securite" data-bloc="" className={bande('blanc')}>
                <div className={CONTENEUR}>
                    <div className="flex flex-col items-center gap-12 lg:flex-row lg:gap-16">
                        <div className="lg:w-1/2">
                            <h2 className="titre-section max-w-[12em] text-marine">{securite.titre}</h2>
                            <p className="mt-6 max-w-[480px] text-lg leading-7 text-texte">{securite.texte}</p>
                            <div className="mt-5">
                                <LienFleche href="/transactions#securite">{securite.lien}</LienFleche>
                            </div>
                        </div>
                        <div className="w-full lg:w-1/2">
                            <SceneAccord />
                        </div>
                    </div>
                    <ul className="mt-14 grid gap-9 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4 lg:gap-8">
                        {securite.cartes.map((carte) => {
                            const Icone = ICONES_SECURITE[carte.icone as keyof typeof ICONES_SECURITE] ?? BadgeCheck;
                            return (
                                <li key={carte.titre}>
                                    <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-full bg-or text-nuit">
                                        <Icone size={21} strokeWidth={2.1} />
                                    </span>
                                    <h3 className="mt-5 text-xl font-semibold leading-6 tracking-tight text-marine">{carte.titre}</h3>
                                    <p className="mt-3 text-base leading-6 text-texte">{carte.texte}</p>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </section>

            {/* Questions : le titre à gauche, les réponses à droite */}
            <section id="questions" data-bloc="" className={bande('brume')}>
                <div className={`${CONTENEUR} flex flex-col gap-8 lg:flex-row lg:gap-16`}>
                    <div className="lg:w-5/12">
                        <h2 className="titre-section max-w-[10em] text-marine">{questions.titre}</h2>
                        <p className="mt-5 max-w-[420px] text-lg leading-7 text-texte">{questions.texte}</p>
                        <div className="mt-4">
                            <LienFleche href="/help">{questions.lien}</LienFleche>
                        </div>
                    </div>
                    <div className="lg:-mt-5 lg:w-7/12">
                        <ListeQuestions
                            articles={questions.articles}
                            ouverte={ouverte}
                            basculer={(id) => setOuverte((courante) => (courante === id ? null : id))}
                        />
                    </div>
                </div>
            </section>

            {/* Nous contacter */}
            <Section fond="blanc" titre={contact.titre} texte={contact.texte}>
                <div className="-mt-4 flex flex-col items-center justify-center gap-x-8 gap-y-1 sm:flex-row">
                    <LienFleche href="/help#contact">{contact.ecrire}</LienFleche>
                    <LienFleche href="/help">{contact.aide}</LienFleche>
                </div>
            </Section>
        </>
    );
}
