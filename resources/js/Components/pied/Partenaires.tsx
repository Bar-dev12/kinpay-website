import { type ReactNode } from 'react';
import { fondLogo } from '@/Components/LogoService';
import { LOGOS, sourcesLogo, type CleLogo } from '@/config/logos';
import { CRYPTOS, PARTENAIRES } from '@/config/partenaires';
import { useVitrine } from '@/lib/vitrine';

/** Place du logo dans sa tuile (largeur × hauteur, en pixels) : mobile, puis à partir de 768 px. */
const PLACE = { mobile: [44, 32], ordinateur: [76, 40] } as const;

/** Tuile : 50 × 40 px sur mobile, 92 × 56 px à partir de 768 px ; même filet et même ombre que les autres tuiles du site. */
const TUILE = 'flex h-10 w-[50px] items-center justify-center rounded-[10px] shadow-[3px_3px_0_rgb(4_17_58/0.22)] md:h-14 md:w-[92px] md:rounded-xl';

/** Logo sur sa tuile : proportions et fond d'origine, jamais rogné ni recoloré. */
function Tuile({ logo }: { logo: CleLogo }) {
    const { nom, largeur, hauteur } = LOGOS[logo];
    const affichee = ([l, h]: readonly [number, number]) => Math.round(Math.min(l, (h * largeur) / hauteur));
    const [mobile, ordinateur] = [affichee(PLACE.mobile), affichee(PLACE.ordinateur)];
    return (
        <li className={`${TUILE} ${fondLogo(logo)}`}>
            <img
                {...sourcesLogo(logo, ordinateur)}
                sizes={`(min-width: 768px) ${ordinateur}px, ${mobile}px`}
                alt={nom}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="h-8 w-11 object-contain md:h-10 md:w-[76px]"
            />
        </li>
    );
}

/** Groupe de logos libellé. Sous 768 px, ses tuiles rejoignent celles des autres groupes (display: contents). */
function Groupe({ nom, children }: { nom: string; children: ReactNode }) {
    return (
        <ul role="list" aria-label={nom} className="contents md:flex md:flex-wrap md:justify-center md:gap-3 lg:justify-start">
            {children}
        </ul>
    );
}

/**
 * Moyens de paiement, en logos. À partir de 768 px : cartes et services, puis
 * Mobile Money, et les crypto-monnaies dans leur cadre. Sous 768 px : une seule
 * zone de tuiles de 40 px, les crypto-monnaies à la fin.
 */
export default function Partenaires() {
    const { partenaires } = useVitrine().textes.pied;
    return (
        <div role="group" aria-labelledby="pied-partenaires" data-pied-partenaires="" className="mt-3 md:mt-12">
            <h3 id="pied-partenaires" className="text-center text-[13px] font-semibold leading-5 text-white md:text-base">
                <span className="md:inline-flex md:min-h-9 md:items-center md:rounded-full md:border md:border-white/25 md:bg-white/10 md:px-5">{partenaires.titre}</span>
            </h3>
            <div className="mx-auto mt-2 flex max-w-[330px] flex-wrap justify-center gap-x-[5px] gap-y-1.5 md:mt-6 md:max-w-none md:flex-col md:flex-nowrap md:items-center md:gap-6 lg:flex-row lg:items-stretch lg:justify-between">
                <div className="contents md:flex md:min-w-0 md:flex-col md:justify-center md:gap-3 lg:max-w-[924px]">
                    <Groupe nom={partenaires.services}>
                        {PARTENAIRES.services.map((logo) => (
                            <Tuile key={logo} logo={logo} />
                        ))}
                    </Groupe>
                    <Groupe nom={partenaires.mobile_money}>
                        {PARTENAIRES.mobileMoney.map((logo) => (
                            <Tuile key={logo} logo={logo} />
                        ))}
                    </Groupe>
                </div>
                <div className="contents md:flex md:shrink-0 md:flex-col md:items-center md:justify-center md:gap-3 md:rounded-carte md:border md:border-white/20 md:bg-white/[0.06] md:px-6 md:py-4">
                    <p aria-hidden="true" className="hidden text-sm font-semibold text-white md:block">
                        {partenaires.crypto}
                    </p>
                    <Groupe nom={partenaires.crypto}>
                        {CRYPTOS.map(({ nom, image }) => (
                            <li
                                key={nom}
                                className="flex h-10 w-[50px] items-center justify-center rounded-[10px] bg-white shadow-[3px_3px_0_rgb(4_17_58/0.22)] ring-1 ring-inset ring-[#DCE3F0] md:size-14 md:rounded-full"
                            >
                                <img src={image} alt={nom} width={40} height={40} loading="lazy" decoding="async" draggable={false} className="size-7 object-contain md:size-10" />
                            </li>
                        ))}
                    </Groupe>
                </div>
            </div>
        </div>
    );
}
