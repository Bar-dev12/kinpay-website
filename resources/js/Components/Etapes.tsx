/** Étapes d'une opération : grands numéros bleus, sous un trait de marque. */
export default function Etapes({ etapes }: { etapes: { titre: string; texte: string }[] }) {
    return (
        <ol className={`grid gap-9 sm:gap-8 ${etapes.length > 3 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'}`}>
            {etapes.map((etape, index) => (
                <li key={etape.titre} className="border-t-2 border-marque pt-5">
                    <span aria-hidden="true" className="block text-[44px] font-semibold leading-none tracking-[-0.04em] text-marque">
                        {index + 1}
                    </span>
                    <h3 className="mt-4 text-xl font-semibold tracking-tight text-marine">{etape.titre}</h3>
                    <p className="mt-2 max-w-[36ch] text-base leading-6 text-texte">{etape.texte}</p>
                </li>
            ))}
        </ol>
    );
}
