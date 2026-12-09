/**
 * Sections de l'accueil placées après « Pourquoi choisir » : le déroulement
 * d'une opération, les publics, les moyens de paiement, les pays couverts,
 * la sécurité, un extrait des questions fréquentes, le contact et
 * l'ouverture de compte.
 * Les textes viennent de lang/fr/accueil.php.
 */
import LogoService, { fondLogo } from '@/Components/LogoService';
import { estLogo } from '@/config/logos';
import { BadgeCheck, KeyRound, ReceiptText, Smartphone, Store, Undo2, UserRound } from 'lucide-react';
import { useState } from 'react';
import { CARTE, LienFleche, PanneauCompte, Pastille, Section } from '@/Components/Blocs';
import ListeQuestions from '@/Components/help/ListeQuestions';
import SectionCouverture from '@/Components/home/SectionCouverture';
import { useLiensVitrine, useTextes } from '@/lib/vitrine';
import type { HelpArticle } from '@/types/help';

type Etape = { titre: string; texte: string };
type CartePublic = { titre: string; texte: string; lien: string };

export type TextesAccueil = {
    parcours: { titre: string; texte: string; etapes: Etape[]; lien: string };
    pour_qui: { titre: string; texte: string; cartes: { particuliers: CartePublic; commercants: CartePublic } };
    moyens: { titre: string; texte: string; liste: string; operateurs: { nom: string; logo: string | null }[]; lien: string };
    securite: { titre: string; texte: string; cartes: { icone: string; titre: string; texte: string }[]; lien: string };
    questions: { titre: string; texte: string; articles: HelpArticle[]; lien: string };
    compte: { titre: string; texte: string };
    contact: { titre: string; texte: string; ecrire: string; aide: string };
};

const ICONES_SECURITE = { code: KeyRound, pin: BadgeCheck, frais: ReceiptText, retour: Undo2 };

export default function SectionsAccueil() {
    const textes = useTextes<TextesAccueil>();
    const liens = useLiensVitrine();
    const [ouverte, setOuverte] = useState<string | null>(null);
    const { parcours, pour_qui: pourQui, moyens, securite, questions, compte, contact } = textes;

    return (
        <>
            {/* Une opération, étape par étape */}
            <Section fond="blanc" titre={parcours.titre} texte={parcours.texte}>
                <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
                    {parcours.etapes.map((etape, index) => (
                        <li key={etape.titre} className={`${CARTE} flex gap-4`}>
                            <div
                                aria-hidden="true"
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0646D8] font-bold text-white"
                            >
                                {index + 1}
                            </div>
                            <div>
                                <h3 className="font-semibold text-[#071A4D]">{etape.titre}</h3>
                                <p className="mt-1 text-sm leading-6 text-[#667085]">{etape.texte}</p>
                            </div>
                        </li>
                    ))}
                </ol>
                <div className="mt-6 text-center">
                    <LienFleche href="/transactions">{parcours.lien}</LienFleche>
                </div>
            </Section>

            {/* Pour qui ? */}
            <Section fond="brume" titre={pourQui.titre} texte={pourQui.texte}>
                <div className="grid gap-4 md:grid-cols-2 md:gap-6">
                    <div className={CARTE}>
                        <Pastille>
                            <UserRound size={22} />
                        </Pastille>
                        <h3 className="mt-4 text-lg font-semibold text-[#071A4D]">{pourQui.cartes.particuliers.titre}</h3>
                        <p className="mt-2 text-sm leading-6 text-[#667085]">{pourQui.cartes.particuliers.texte}</p>
                        <div className="mt-3">
                            <LienFleche href={liens.inscription} externe>
                                {pourQui.cartes.particuliers.lien}
                            </LienFleche>
                        </div>
                    </div>
                    <div className={CARTE}>
                        <Pastille>
                            <Store size={22} />
                        </Pastille>
                        <h3 className="mt-4 text-lg font-semibold text-[#071A4D]">{pourQui.cartes.commercants.titre}</h3>
                        <p className="mt-2 text-sm leading-6 text-[#667085]">{pourQui.cartes.commercants.texte}</p>
                        <div className="mt-3">
                            <LienFleche href="/services#paiement">{pourQui.cartes.commercants.lien}</LienFleche>
                        </div>
                    </div>
                </div>
            </Section>

            {/* Moyens de paiement pris en charge */}
            <Section fond="blanc" titre={moyens.titre} texte={moyens.texte}>
                <ul aria-label={moyens.liste} className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-3 sm:gap-4">
                    {moyens.operateurs.map((operateur) => (
                        <li key={operateur.nom} className="flex items-center gap-3 rounded-2xl border border-[#EEF2F6] bg-white px-4 py-3 shadow-sm">
                            <span
                                aria-hidden="true"
                                className={`flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl text-[#0646D8] ${
                                    estLogo(operateur.logo) ? fondLogo(operateur.logo) : 'bg-[#F7F9FC] ring-1 ring-inset ring-[#DCE3F0]'
                                }`}
                            >
                                {estLogo(operateur.logo) ? (
                                    <LogoService logo={operateur.logo} largeur={44} className="h-11 w-11" />
                                ) : (
                                    <Smartphone size={20} />
                                )}
                            </span>
                            <span className="text-sm font-semibold text-[#071A4D]">{operateur.nom}</span>
                        </li>
                    ))}
                </ul>
                <div className="mt-6 text-center">
                    <LienFleche href="/services#mobile-money">{moyens.lien}</LienFleche>
                </div>
            </Section>

            {/* Pays couverts (fond brume) : les sections suivantes alternent à partir du blanc. */}
            <SectionCouverture />

            {/* Sécurité et confiance */}
            <Section fond="blanc" titre={securite.titre} texte={securite.texte}>
                <div className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
                    {securite.cartes.map((carte) => {
                        const Icone = ICONES_SECURITE[carte.icone as keyof typeof ICONES_SECURITE] ?? BadgeCheck;
                        return (
                            <div key={carte.titre} className={CARTE}>
                                <Pastille>
                                    <Icone size={22} />
                                </Pastille>
                                <h3 className="mt-4 font-semibold text-[#071A4D]">{carte.titre}</h3>
                                <p className="mt-2 text-sm leading-6 text-[#667085]">{carte.texte}</p>
                            </div>
                        );
                    })}
                </div>
                <div className="mt-6 text-center">
                    <LienFleche href="/transactions#securite">{securite.lien}</LienFleche>
                </div>
            </Section>

            {/* Questions fréquentes */}
            <Section fond="brume" titre={questions.titre} texte={questions.texte}>
                <div className="mx-auto max-w-[900px]">
                    <ListeQuestions
                        articles={questions.articles}
                        ouverte={ouverte}
                        basculer={(id) => setOuverte((courante) => (courante === id ? null : id))}
                    />
                </div>
                <div className="mt-6 text-center">
                    <LienFleche href="/help">{questions.lien}</LienFleche>
                </div>
            </Section>

            {/* Nous contacter */}
            <Section fond="blanc" titre={contact.titre} texte={contact.texte}>
                <div className="flex flex-col items-center justify-center gap-x-8 gap-y-1 sm:flex-row">
                    <LienFleche href="/help#contact">{contact.ecrire}</LienFleche>
                    <LienFleche href="/help">{contact.aide}</LienFleche>
                </div>
            </Section>

            {/* Ouvrir votre compte */}
            <PanneauCompte titre={compte.titre} texte={compte.texte} />
        </>
    );
}
