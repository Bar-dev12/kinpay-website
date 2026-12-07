import { ArrowUpRight, History, Plus, Store } from 'lucide-react';
import { CARTE, LienFleche, PanneauCompte, Pastille, Section } from '@/Components/Blocs';
import Entete from '@/Components/Entete';
import Footer from '@/Components/Footer';
import PublicLayout from '@/Layouts/PublicLayout';
import { useTextes } from '@/lib/vitrine';

type Carte = { icone?: string; titre: string; texte: string };

/** Textes de la page (lang/fr/apropos.php). */
type TextesAPropos = {
    hero: { surtitre: string; titre: string; titre_cle: string; texte: string };
    mission: { titre: string; texte: string };
    activite: { titre: string; texte: string; cartes: Carte[]; lien: string };
    valeurs: { titre: string; texte: string; cartes: Carte[] };
    securite: { titre: string; texte: string; lien: string };
    joindre: { titre: string; texte: string; ecrire: string; aide: string };
    compte: { titre: string; texte: string };
};

const ICONES = { depot: Plus, envoi: ArrowUpRight, paiement: Store, suivi: History };

export default function APropos() {
    const { hero, mission, activite, valeurs, securite, joindre, compte } = useTextes<TextesAPropos>();

    return (
        <PublicLayout>
            <Entete />

            {/* Hero */}
            <section className="bg-[#F7F9FC] py-14 md:py-24">
                <div className="mx-auto max-w-[1000px] px-4 text-center md:px-6">
                    <span className="inline-flex rounded-full bg-[#0646D8]/10 px-4 py-2 text-sm font-medium text-[#0646D8]">
                        {hero.surtitre}
                    </span>

                    <h1 className="mt-6 text-4xl font-bold leading-tight text-[#071A4D] md:text-6xl">
                        {hero.titre}
                        <span className="block text-[#0646D8]">{hero.titre_cle}</span>
                    </h1>

                    <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-[#667085] md:text-lg">{hero.texte}</p>
                </div>
            </section>

            {/* Notre mission */}
            <Section id="mission" fond="blanc" titre={mission.titre}>
                <p className="mx-auto -mt-3 max-w-2xl text-center text-lg leading-8 text-[#071A4D] md:-mt-5 md:text-2xl md:leading-10">
                    {mission.texte}
                </p>
            </Section>

            {/* Ce que fait l'application */}
            <Section id="activite" fond="brume" titre={activite.titre} texte={activite.texte}>
                <div className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
                    {activite.cartes.map((carte) => {
                        const Icone = ICONES[carte.icone as keyof typeof ICONES] ?? Plus;
                        return (
                            <div key={carte.titre} className={CARTE}>
                                <Pastille>
                                    <Icone size={22} />
                                </Pastille>
                                <h3 className="mt-4 text-lg font-semibold text-[#071A4D]">{carte.titre}</h3>
                                <p className="mt-2 text-sm leading-6 text-[#667085]">{carte.texte}</p>
                            </div>
                        );
                    })}
                </div>
                <div className="mt-6 text-center">
                    <LienFleche href="/services">{activite.lien}</LienFleche>
                </div>
            </Section>

            {/* Notre façon de travailler */}
            <Section id="valeurs" fond="blanc" titre={valeurs.titre} texte={valeurs.texte}>
                <div className="grid gap-4 sm:grid-cols-2 md:gap-6">
                    {valeurs.cartes.map((carte) => (
                        <div key={carte.titre} className={CARTE}>
                            <h3 className="text-lg font-semibold text-[#071A4D]">{carte.titre}</h3>
                            <p className="mt-2 text-sm leading-6 text-[#667085]">{carte.texte}</p>
                        </div>
                    ))}
                </div>
            </Section>

            {/* La sécurité, en bref */}
            <Section id="securite" fond="brume" titre={securite.titre} texte={securite.texte}>
                <div className="-mt-2 text-center">
                    <LienFleche href="/transactions#securite">{securite.lien}</LienFleche>
                </div>
            </Section>

            {/* Nous joindre */}
            <Section id="joindre" fond="blanc" titre={joindre.titre} texte={joindre.texte}>
                <div className="-mt-2 flex flex-col items-center justify-center gap-x-8 gap-y-1 sm:flex-row">
                    <LienFleche href="/help#contact">{joindre.ecrire}</LienFleche>
                    <LienFleche href="/help">{joindre.aide}</LienFleche>
                </div>
            </Section>

            <PanneauCompte titre={compte.titre} texte={compte.texte} />

            <Footer />
        </PublicLayout>
    );
}
