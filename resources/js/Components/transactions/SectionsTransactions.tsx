/**
 * Sections de la page Transactions placées sous la liste des services : les
 * opérations, leur déroulement, les statuts, l'historique et les reçus, les
 * bons réflexes de sécurité, et quoi faire en cas de problème.
 * Les textes viennent de lang/fr/transactions.php.
 */
import {
    ArrowDownToLine,
    ArrowUpRight,
    Check,
    Clock,
    FileDown,
    ListChecks,
    Plus,
    ReceiptText,
    RefreshCw,
    Search,
    ShieldCheck,
    Store,
    Undo2,
    X,
} from 'lucide-react';
import { CARTE, LienFleche, Pastille, Section } from '@/Components/Blocs';
import { useTextes } from '@/lib/vitrine';

type Carte = { icone: string; titre: string; texte: string };

export type TextesTransactions = {
    operations: { titre: string; texte: string; cartes: Carte[] };
    deroulement: { titre: string; texte: string; etapes: { titre: string; texte: string }[] };
    statuts: { titre: string; texte: string; liste: { ton: string; nom: string; texte: string }[] };
    historique: { titre: string; texte: string; points: Carte[] };
    securite: { titre: string; texte: string; reflexes: string[] };
    probleme: { titre: string; texte: string; aide: string; ecrire: string };
    compte: { titre: string };
};

const ICONES = {
    depot: Plus,
    envoi: ArrowUpRight,
    retrait: ArrowDownToLine,
    paiement: Store,
    recherche: Search,
    detail: ListChecks,
    recu: ReceiptText,
    export: FileDown,
};

/** Pictogramme d'un statut, d'après son libellé (mêmes statuts que dans l'application). */
const ICONES_STATUT: Record<string, typeof Clock> = {
    'En attente': Clock,
    'En cours de confirmation': RefreshCw,
    Réussie: Check,
    Échouée: X,
    Remboursée: Undo2,
};

export default function SectionsTransactions() {
    const { operations, deroulement, statuts, historique, securite, probleme } = useTextes<TextesTransactions>();
    const icone = (nom: string) => ICONES[nom as keyof typeof ICONES] ?? ReceiptText;

    return (
        <>
            {/* Les opérations */}
            <Section id="operations" fond="brume" titre={operations.titre} texte={operations.texte}>
                <div className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
                    {operations.cartes.map((carte) => {
                        const Icone = icone(carte.icone);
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
            </Section>

            {/* Le déroulement d'une opération */}
            <Section id="deroulement" fond="blanc" titre={deroulement.titre} texte={deroulement.texte}>
                <ol className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
                    {deroulement.etapes.map((etape, index) => (
                        <li key={etape.titre} className={CARTE}>
                            <div
                                aria-hidden="true"
                                className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0646D8] font-bold text-white"
                            >
                                {index + 1}
                            </div>
                            <h3 className="mt-4 font-semibold text-[#071A4D]">{etape.titre}</h3>
                            <p className="mt-2 text-sm leading-6 text-[#667085]">{etape.texte}</p>
                        </li>
                    ))}
                </ol>
            </Section>

            {/* Les statuts */}
            <Section id="statuts" fond="brume" titre={statuts.titre} texte={statuts.texte}>
                <dl className="mx-auto grid max-w-4xl gap-3 md:grid-cols-2 md:gap-4">
                    {statuts.liste.map((statut) => {
                        const Icone = ICONES_STATUT[statut.nom] ?? Clock;
                        return (
                            <div key={statut.nom} className="flex gap-4 rounded-2xl border border-[#EEF2F6] bg-white p-4 shadow-sm md:p-5">
                                <Pastille>
                                    <Icone size={20} />
                                </Pastille>
                                <div>
                                    <dt className="font-semibold text-[#071A4D]">{statut.nom}</dt>
                                    <dd className="mt-1 text-sm leading-6 text-[#667085]">{statut.texte}</dd>
                                </div>
                            </div>
                        );
                    })}
                </dl>
            </Section>

            {/* L'historique et les reçus */}
            <Section id="historique" fond="blanc" titre={historique.titre} texte={historique.texte}>
                <div className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
                    {historique.points.map((point) => {
                        const Icone = icone(point.icone);
                        return (
                            <div key={point.titre} className={CARTE}>
                                <Pastille>
                                    <Icone size={22} />
                                </Pastille>
                                <h3 className="mt-4 font-semibold text-[#071A4D]">{point.titre}</h3>
                                <p className="mt-2 text-sm leading-6 text-[#667085]">{point.texte}</p>
                            </div>
                        );
                    })}
                </div>
            </Section>

            {/* Les bons réflexes */}
            <Section id="securite" fond="brume" titre={securite.titre} texte={securite.texte}>
                <ul className="mx-auto grid max-w-4xl gap-3 md:grid-cols-2 md:gap-4">
                    {securite.reflexes.map((reflexe) => (
                        <li key={reflexe} className="flex gap-3 rounded-2xl border border-[#EEF2F6] bg-white p-4 shadow-sm md:p-5">
                            <ShieldCheck size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-[#0646D8]" />
                            <span className="text-sm leading-6 text-[#071A4D]">{reflexe}</span>
                        </li>
                    ))}
                </ul>
            </Section>

            {/* En cas de problème */}
            <Section id="probleme" fond="blanc" titre={probleme.titre} texte={probleme.texte}>
                <div className="flex flex-col items-center justify-center gap-x-8 gap-y-1 sm:flex-row">
                    <LienFleche href="/help">{probleme.aide}</LienFleche>
                    <LienFleche href="/help#contact">{probleme.ecrire}</LienFleche>
                </div>
            </Section>
        </>
    );
}
