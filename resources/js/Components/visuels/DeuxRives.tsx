/**
 * Paysage de fin de page : deux villes, une de chaque côté de l'eau. Dessin original, fixe.
 * Le ciel part du fond brume de la section ; le bas se fond dans le bleu du pied de page.
 */
export default function DeuxRives({ className = '' }: { className?: string }) {
    const fenetres = (x: number, y: number, c: number, l: number, px = 17, py = 24) =>
        Array.from({ length: c * l }, (_, i) => ((i * 7 + x) % 5 < 3 ? <rect key={`${x}-${y}-${i}`} x={x + (i % c) * px} y={y + Math.floor(i / c) * py} width="7" height="11" rx="1" /> : null));
    return (
        <svg aria-hidden="true" viewBox="0 0 1440 640" preserveAspectRatio="xMidYMax slice" className={className}>
            <defs>
                <linearGradient id="dr-ciel" x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="#eaf1ff" />
                    <stop offset=".3" stopColor="#bcd3ff" />
                    <stop offset=".5" stopColor="#3d8bff" />
                    <stop offset=".74" stopColor="#a9c8ff" />
                </linearGradient>
                <radialGradient id="dr-lueur" cx=".5" cy="1" r="1">
                    <stop stopColor="#ffe9ae" stopOpacity="1" />
                    <stop offset=".45" stopColor="#ffe2a0" stopOpacity=".55" />
                    <stop offset="1" stopColor="#f5c542" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="dr-eau" x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="#1d6bff" />
                    <stop offset=".4" stopColor="#0a2a8f" />
                    <stop offset="1" stopColor="#04113a" />
                </linearGradient>
                <linearGradient id="dr-rive" x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="#071a4d" />
                    <stop offset="1" stopColor="#04113a" />
                </linearGradient>
            </defs>
            <rect width="1440" height="640" fill="url(#dr-ciel)" />
            <ellipse cx="720" cy="478" rx="560" ry="180" fill="url(#dr-lueur)" />
            <circle cx="720" cy="470" r="62" fill="#f5c542" />
            <rect y="474" width="1440" height="166" fill="url(#dr-eau)" />
            {/* reflets */}
            <g fill="#ffd766">
                {[[640, 482, 160, .8], [668, 496, 110, .6], [628, 511, 178, .42], [684, 527, 76, .34], [650, 545, 138, .22]].map(([x, y, l, o]) => (
                    <rect key={y} x={x} y={y} width={l} height="5" rx="2.5" opacity={o} />
                ))}
            </g>
            <g fill="#fff" opacity=".16">
                {[[420, 500, 90], [890, 506, 120], [500, 536, 70], [930, 552, 90], [430, 566, 120], [800, 580, 80]].map(([x, y, l]) => (
                    <rect key={`${x}-${y}`} x={x} y={y} width={l} height="3" rx="1.5" />
                ))}
            </g>
            {/* arrière-plans */}
            <g fill="#0a3fc4" opacity=".75">
                <path d="M0 478V356h52v-30h44v46h58v-72l24-28 24 28v72h52v-40h46v62h44v24h66v60zM1440 478V330h-60v56h-40v-76h-64v92h-54v-46h-58v62h-66v34h-64v26z" />
            </g>
            {/* rive gauche : pignons, clocher */}
            <g fill="url(#dr-rive)">
                <path d="M0 520V392h34v-28l26-28 26 28v28h14v-44l30-32 30 32v44h16v-78h10l20-92 20 92h10v78h16v-30l28-30 28 30v30h12v-18h62v46h40v34q60 8 108 30z" />
                <path d="M0 500q250-40 560 22l60 34q-200 40-620 84z" />
            </g>
            <g fill="#ffd766">
                {fenetres(44, 378, 2, 4)}
                {fenetres(112, 364, 3, 4)}
                {fenetres(189, 326, 2, 6, 15)}
                {fenetres(258, 382, 3, 3)}
                {fenetres(328, 396, 3, 2)}
            </g>
            {/* rive droite : tour à quatre fûts, immeubles, palmiers */}
            <g fill="url(#dr-rive)">
                <path d="M1440 520V372h-58v34h-16v-88h-72v104h-18v-30h-60v54h-40v30q-70 8-130 32z" />
                <path d="M1440 494q-260-36-540 30l-70 34q220 46 610 82z" />
                <path d="M1118 486l10-210h9l3 210zM1146 486l2-210h9l5 210zM1166 486l-3-210h9l9 210z" />
                <path d="M1108 292h84l-10 22h-64zM1120 262h60l8 22h-76zM1134 238h32l6 18h-44zM1148 190h4v50h-4z" />
            </g>
            <circle cx="1150" cy="189" r="5" fill="#ffd766" />
            <g fill="#ffd766">
                {fenetres(1222, 406, 3, 2)}
                {fenetres(1304, 334, 4, 6, 15)}
                {fenetres(1392, 388, 3, 4, 16)}
            </g>
            {[[1046, 508, 1], [1004, 516, 0.8], [1252, 512, 0.9]].map(([x, y, e]) => (
                <g key={x} transform={`translate(${x} ${y}) scale(${e})`} fill="#04113a">
                    <path d="M-3 0q6-50-2-92l7-1q8 46 4 93z" />
                    <path d="M1-92q-34-16-52 14 28-18 52-10zM1-92q-26-34-56-18 34 0 54 20zM3-92q-4-38 26-42-16 16-22 44zM3-92q34-22 56 8-30-14-56-4zM3-90q32 2 38 34-14-24-40-30zM0-90q-28 6-30 36 12-24 32-30z" />
                </g>
            ))}
            {/* pirogue */}
            <g transform="translate(776 530)">
                <path d="M-70 0q70 26 150-4-10 24-36 26h-74Q-58 22-70 0z" fill="#04113a" />
                <path d="M18 2v-30q0-9 8-9t8 9V2z" fill="#071a4d" />
                <circle cx="26" cy="-45" r="8" fill="#04113a" />
                <path d="M34-24l30 50" stroke="#04113a" strokeWidth="4" strokeLinecap="round" />
            </g>
            <rect y="525" width="1440" height="115" fill="url(#dr-fondu)" />
            <defs>
                <linearGradient id="dr-fondu" x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="#0646d8" stopOpacity="0" />
                    <stop offset=".85" stopColor="#0646d8" />
                </linearGradient>
            </defs>
        </svg>
    );
}
