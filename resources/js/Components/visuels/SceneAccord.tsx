import { Delete } from 'lucide-react';
import { useIllustrations } from '@/lib/vitrine';
import { Panneau } from './Objets';

const TOUCHES = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'x'];

/** Téléphone dessiné au moment de confirmer : récapitulatif et clavier du PIN. Textes de lang/fr/vitrine.php. */
export default function SceneAccord() {
    const { accord } = useIllustrations();
    return (
        <div aria-hidden="true" data-motion-apparition="" className="relative mx-auto w-full max-w-[540px]">
            <div className="relative aspect-square overflow-hidden rounded-carte bg-linear-to-br from-azur via-marque to-profond">
                <svg viewBox="0 0 600 600" className="absolute inset-0 size-full" fill="none" stroke="#fff">
                    {Array.from({ length: 9 }, (_, i) => (
                        <circle key={i} cx="430" cy="640" r={150 + i * 62} strokeOpacity={0.34 - i * 0.033} strokeWidth="1.5" />
                    ))}
                </svg>
                <div className="absolute left-[34%] top-[11%] w-[52%] rounded-[36px] bg-nuit p-[7px] shadow-[18px_18px_0_rgb(4_17_58/0.22)]">
                    <div className="rounded-[29px] bg-nacre px-[9%] pb-28 pt-3 text-marine">
                        <div className="mx-auto h-[18px] w-[30%] rounded-full bg-nuit" />
                        <p className="mt-6 text-center text-[13px] text-texte">{accord.total}</p>
                        <p className="whitespace-nowrap text-center text-[15px] font-semibold leading-6 tracking-tight sm:text-xl">{accord.question}</p>
                        <p className="mt-4 flex justify-center gap-3">
                            {[1, 1, 0, 0].map((plein, i) => (
                                <span key={i} className={`size-3.5 rounded-full border-2 border-marque ${plein ? 'bg-marque' : ''}`} />
                            ))}
                        </p>
                        <div className="mt-6 flex flex-wrap justify-between gap-y-2.5 text-center text-lg font-semibold sm:text-xl">
                            {TOUCHES.map((t) => (
                                <span
                                    key={t || 'vide'}
                                    className={`flex aspect-[6/5] w-[30%] items-center justify-center rounded-full ${t && t !== 'x' ? 'bg-white shadow-[0_1px_0_rgb(7_26_77/0.12)]' : ''}`}
                                >
                                    {t === 'x' ? <Delete size={20} /> : t}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
            <Panneau flotte className="absolute left-0 top-[14%] px-5 py-4 text-marine sm:px-6 sm:py-5 xl:-left-[8%]">
                <p className="text-[34px] font-semibold leading-none tracking-[-0.04em] sm:text-[48px]">{accord.aucun}</p>
                <p className="mt-2 text-[15px] font-semibold leading-5">
                    {accord.envoi}
                    <br />
                    {accord.pin}
                </p>
            </Panneau>
        </div>
    );
}
