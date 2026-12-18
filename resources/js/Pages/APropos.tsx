import { CONTENEUR, LienFleche, Section, bande } from '@/Components/Blocs';
import Entete from '@/Components/Entete';
import Final from '@/Components/Final';
import Footer from '@/Components/Footer';
import Ouverture from '@/Components/Ouverture';
import SceneAccord from '@/Components/visuels/SceneAccord';
import PublicLayout from '@/Layouts/PublicLayout';
import { useTextes } from '@/lib/vitrine';

type Ligne = { titre: string; texte: string };

/** Textes de la page (lang/fr/apropos.php). */
type TextesAPropos = {
    hero: { surtitre: string; titre: string; texte: string };
    mission: { titre: string; texte: string };
    activite: { titre: string; texte: string; cartes: Ligne[]; lien: string };
    valeurs: { titre: string; texte: string; cartes: Ligne[] };
    securite: { titre: string; texte: string; lien: string };
    joindre: { titre: string; texte: string; ecrire: string; aide: string };
};

export default function APropos() {
    const { hero, mission, activite, valeurs, securite, joindre } = useTextes<TextesAPropos>();

    return (
        <PublicLayout>
            <Entete />

            <Ouverture surtitre={hero.surtitre} titre={hero.titre} texte={hero.texte} />

            {/* Notre mission */}
            <Section id="mission" fond="blanc" titre={mission.titre}>
                <p className="mx-auto -mt-3 max-w-2xl text-balance text-center text-xl leading-8 text-marine md:-mt-5 md:text-2xl md:leading-9">
                    {mission.texte}
                </p>
            </Section>

            {/* Ce que fait l'application : les quatre gestes, en liste */}
            <section id="activite" data-bloc="" className={bande('brume')}>
                <div className={`${CONTENEUR} flex flex-col gap-10 lg:flex-row lg:gap-16`}>
                    <div className="lg:w-5/12">
                        <h2 className="titre-section text-marine">{activite.titre}</h2>
                        <p className="mt-5 max-w-[420px] text-lg leading-7 text-texte">{activite.texte}</p>
                        <div className="mt-4">
                            <LienFleche href="/services">{activite.lien}</LienFleche>
                        </div>
                    </div>
                    <dl className="lg:w-7/12">
                        {activite.cartes.map((geste) => (
                            <div key={geste.titre} data-motion-apparition="" className="flex flex-col gap-1 border-t border-marine/20 py-6 md:flex-row md:gap-6">
                                <dt className="shrink-0 text-xl font-semibold leading-7 tracking-tight text-marine md:w-40">{geste.titre}</dt>
                                <dd className="text-lg leading-7 text-texte">{geste.texte}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            {/* Notre façon de travailler, avec le téléphone au moment de confirmer */}
            <section id="valeurs" data-bloc="" className={bande('blanc')}>
                <div className={`${CONTENEUR} flex flex-col items-center gap-12 lg:flex-row lg:gap-16`}>
                    <div className="lg:w-1/2">
                        <h2 className="titre-section text-marine">{valeurs.titre}</h2>
                        <p className="mt-5 text-lg leading-7 text-texte">{valeurs.texte}</p>
                        <ul className="mt-9 grid gap-7">
                            {valeurs.cartes.map((principe) => (
                                <li key={principe.titre}>
                                    <h3 className="text-xl font-semibold leading-6 tracking-tight text-marine">{principe.titre}</h3>
                                    <p className="mt-2 max-w-[46ch] text-base leading-6 text-texte">{principe.texte}</p>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="w-full lg:w-1/2">
                        <SceneAccord />
                    </div>
                </div>
            </section>

            {/* La sécurité, en bref */}
            <Section id="securite" fond="brume" titre={securite.titre} texte={securite.texte}>
                <div className="-mt-4 text-center">
                    <LienFleche href="/transactions#securite">{securite.lien}</LienFleche>
                </div>
            </Section>

            {/* Nous joindre */}
            <Section id="joindre" fond="blanc" titre={joindre.titre} texte={joindre.texte}>
                <div className="-mt-4 flex flex-col items-center justify-center gap-x-8 gap-y-1 sm:flex-row">
                    <LienFleche href="/help#contact">{joindre.ecrire}</LienFleche>
                    <LienFleche href="/help">{joindre.aide}</LienFleche>
                </div>
            </Section>

            <Final />

            <Footer />
        </PublicLayout>
    );
}
