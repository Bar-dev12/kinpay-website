/**
 * « Déposez, envoyez, payez. » : trois gestes, chacun avec un écran dessiné.
 * Sur ordinateur, la carte du milieu est plus haute que ses voisines. Textes de
 * lang/fr/accueil.php (gestes) ; textes des écrans, avec des valeurs d'exemple,
 * de lang/fr/vitrine.php (illustrations).
 */
import { Check, LockKeyhole, Store } from 'lucide-react';
import { type ReactNode } from 'react';
import { Bouton, CARTE_CADRE, FONDS, LienSimple, RYTHME, TeteSection, type Fond } from '@/Components/Blocs';
import LogoService from '@/Components/LogoService';
import { Panneau, QrIllustre } from '@/Components/visuels/Objets';
import { LOGOS, type CleLogo } from '@/config/logos';
import { useIllustrations, useLiensVitrine, useTextes } from '@/lib/vitrine';

type TexteCarte = { etiquette: string; titre: string; texte: string };
export type TextesGestes = {
    titre: string;
    texte: string;
    cartes: { depot: TexteCarte; envoi: TexteCarte; paiement: TexteCarte };
    creer: string;
    detail: string;
};

export default function SectionGestes({ fond = 'brume' }: { fond?: Fond }) {
    const { gestes } = useTextes<{ gestes: TextesGestes }>();
    const { mention } = useIllustrations();
    const { depot, envoi, paiement } = gestes.cartes;
    return (
        <section id="gestes" data-bloc="" className={`scroll-mt-20 overflow-x-clip ${RYTHME} ${FONDS[fond]}`}>
            <div className="mx-auto max-w-[1280px] px-4 md:px-6">
                <TeteSection titre={gestes.titre} texte={gestes.texte} />
                <div className="mx-auto grid max-w-md gap-8 lg:mt-28 lg:max-w-none lg:grid-cols-3 lg:items-start lg:gap-6">
                    <Carte {...depot} creer={gestes.creer} detail={gestes.detail} lien="/services#mobile-money" className="lg:mt-24">
                        <VisuelDepot />
                    </Carte>
                    <Carte {...envoi} creer={gestes.creer} detail={gestes.detail} lien="/services#transfert">
                        <VisuelEnvoi />
                    </Carte>
                    <Carte {...paiement} creer={gestes.creer} detail={gestes.detail} lien="/services#paiement" className="lg:mt-24">
                        <VisuelPaiement />
                    </Carte>
                </div>
                <p className="mx-auto mt-10 max-w-2xl text-center text-[13px] leading-5 text-texte">{mention}</p>
            </div>
        </section>
    );
}

type CarteProps = TexteCarte & { creer: string; detail: string; lien: string; className?: string; children: ReactNode };

function Carte({ etiquette, titre, texte, creer, detail, lien, className = '', children }: CarteProps) {
    const liens = useLiensVitrine();
    return (
        <div className={`relative ${className}`}>
            {/* Étiquette reliée à la carte par une tige. */}
            <div aria-hidden="true" className="absolute inset-x-0 -top-[78px] hidden flex-col items-center lg:flex">
                <span className="rounded-lg bg-nacre px-4 py-2 text-[15px] font-semibold text-marine shadow-relief">{etiquette}</span>
                <span className="h-6 w-0.5 bg-marque" />
                <span className="size-3.5 rounded-full border-[3px] border-marque bg-white" />
            </div>
            <article className={`flex h-full flex-col overflow-hidden ${CARTE_CADRE}`}>
                <div className="flex flex-1 flex-col p-6 xl:p-8">
                    <h3 className="titre-carte max-w-[11em] text-marine">{titre}</h3>
                    <p className="mt-4 text-base leading-6 text-texte">{texte}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-1 pt-6">
                        <Bouton href={liens.inscription}>{creer}</Bouton>
                        <LienSimple href={lien} libelle={`${detail} : ${titre}`}>
                            {detail}
                        </LienSimple>
                    </div>
                </div>
                <div aria-hidden="true" className="relative h-[370px] shrink-0 bg-linear-to-b from-electrique via-marque to-nuit text-marine">
                    {children}
                </div>
            </article>
        </div>
    );
}

const OPERATEURS: CleLogo[] = ['m-pesa', 'orange-money', 'airtel-money'];

function VisuelDepot() {
    const { depot } = useIllustrations();
    return (
        <div className="absolute inset-x-5 top-10 xl:inset-x-8">
            <div className="rounded-tuile bg-nacre p-4 shadow-relief">
                <p className="text-[13px] text-texte">{depot.titre}</p>
                <p className="mt-0.5 text-[30px] font-semibold leading-9 tracking-tight">{depot.montant}</p>
            </div>
            <div className="mt-3 flex gap-3">
                {OPERATEURS.map((cle, i) => (
                    <div
                        key={cle}
                        className={`flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-tuile bg-white p-2 ${i === 0 ? 'shadow-relief ring-2 ring-or' : ''}`}
                    >
                        <span className="flex h-11 w-full items-center justify-center">
                            <LogoService logo={cle} largeur={64} className="max-h-11 w-auto max-w-[90%]" />
                        </span>
                        <span className="text-[13px] font-medium leading-4">{LOGOS[cle].nom.replace(' Money', '')}</span>
                    </div>
                ))}
            </div>
            <Panneau flotte className="mt-5 flex items-center gap-3 p-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-or text-nuit">
                    <LockKeyhole size={17} />
                </span>
                <span className="text-sm font-medium leading-5">{depot.validation}</span>
            </Panneau>
        </div>
    );
}

function VisuelEnvoi() {
    const { envoi } = useIllustrations();
    return (
        <>
            <div className="absolute left-5 right-10 top-9 rounded-tuile bg-nacre p-5 shadow-relief xl:left-8 xl:right-14">
                <div className="flex items-center gap-3">
                    <span className="size-10 rounded-full bg-linear-to-br from-azur to-marque" />
                    <div>
                        <p className="text-[13px] leading-4 text-texte">{envoi.destinataire}</p>
                        <p className="font-semibold leading-5">{envoi.nom}</p>
                    </div>
                </div>
                <p className="mt-4 border-t border-marine/10 pt-3 text-[13px] text-texte">{envoi.titre}</p>
                <p className="text-[34px] font-semibold leading-10 tracking-tight">{envoi.montant}</p>
                <div className="mt-3 flex flex-col gap-2.5 text-sm">
                    {[envoi.frais, envoi.total].map((ligne) => (
                        <p key={ligne} className="flex items-center justify-between">
                            <span className="text-texte">{ligne}</span>
                            <span className="flex items-center gap-1.5 font-medium">
                                <Check size={15} strokeWidth={2.75} className="text-marque" />
                                {envoi.affiche}
                            </span>
                        </p>
                    ))}
                </div>
                <p className="mt-4 rounded-md bg-marque py-2.5 text-center text-[15px] font-semibold text-white">{envoi.confirmer}</p>
            </div>
            <Panneau flotte className="absolute right-4 top-[108px] px-5 py-3.5 xl:right-6">
                <p className="text-[13px] font-medium leading-4">{envoi.pin}</p>
                <p className="mt-2 flex gap-2">
                    {[1, 1, 1, 0].map((plein, i) => (
                        <span key={i} className={`size-3 rounded-full border-2 border-marque ${plein ? 'bg-marque' : ''}`} />
                    ))}
                </p>
            </Panneau>
        </>
    );
}

function VisuelPaiement() {
    const { paiement } = useIllustrations();
    return (
        <>
            <div className="absolute inset-x-12 top-8 rounded-tuile bg-nacre p-5 shadow-relief xl:inset-x-16">
                <p className="flex items-center justify-center gap-2 text-[15px] font-semibold">
                    <Store size={17} className="text-marque" />
                    {paiement.marchand}
                </p>
                <QrIllustre className="mx-auto mt-4 size-36" />
            </div>
            <Panneau flotte className="absolute inset-x-5 bottom-6 flex items-center justify-between gap-3 p-4 xl:inset-x-8">
                <span>
                    <span className="block text-[13px] leading-4 text-texte">{paiement.confirme}</span>
                    <span className="block text-2xl font-semibold leading-8 tracking-tight">{paiement.montant}</span>
                </span>
                <span className="flex size-10 items-center justify-center rounded-full bg-marque text-white">
                    <Check size={21} strokeWidth={2.75} />
                </span>
            </Panneau>
        </>
    );
}
