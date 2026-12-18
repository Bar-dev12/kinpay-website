import { useIllustrations } from '@/lib/vitrine';

/**
 * Scène dessinée : un comptoir le soir, le terminal et le téléphone d'un client.
 * Dessin original, fixe. Textes d'exemple de lang/fr/vitrine.php (illustrations).
 */
export default function SceneCommerce({ className = '' }: { className?: string }) {
    const { comptoir } = useIllustrations();
    const bandes = Array.from({ length: 11 }, (_, i) => i);
    return (
        <svg aria-hidden="true" viewBox="0 0 1440 760" preserveAspectRatio="xMaxYMid slice" className={className}>
            <defs>
                <linearGradient id="sc-ciel" x1="0" y1="0" x2="1" y2="1">
                    <stop stopColor="#04113a" />
                    <stop offset=".55" stopColor="#0a2a8f" />
                    <stop offset="1" stopColor="#0646d8" />
                </linearGradient>
                <radialGradient id="sc-lampe">
                    <stop stopColor="#ffe08a" stopOpacity=".95" />
                    <stop offset=".35" stopColor="#f5c542" stopOpacity=".42" />
                    <stop offset="1" stopColor="#f5c542" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="sc-mur" x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="#123a9f" />
                    <stop offset="1" stopColor="#0a2470" />
                </linearGradient>
                <linearGradient id="sc-comptoir" x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="#f5c542" />
                    <stop offset="1" stopColor="#cf9a14" />
                </linearGradient>
                <linearGradient id="sc-ecran" x1="0" y1="0" x2="0" y2="1">
                    <stop stopColor="#3d8bff" />
                    <stop offset="1" stopColor="#0646d8" />
                </linearGradient>
                <linearGradient id="sc-bord" x1="0" y1="0" x2="1" y2="0">
                    <stop stopColor="#04113a" />
                    <stop offset=".5" stopColor="#1a3f9e" />
                    <stop offset="1" stopColor="#04113a" />
                </linearGradient>
                <clipPath id="sc-auvent">
                    <path d="M560 70h900v104H540z" />
                </clipPath>
            </defs>
            <rect width="1440" height="760" fill="url(#sc-ciel)" />
            {/* rue au loin */}
            <g fill="#0b2c8a" opacity=".75">
                <path d="M0 560V350h90v-60h110v130h80V310h130v150h70v300H0z" />
            </g>
            {/* échoppe */}
            <rect x="590" y="150" width="870" height="470" fill="url(#sc-mur)" />
            <rect x="590" y="150" width="12" height="470" fill="#071a4d" />
            {/* étagères */}
            {[268, 372].map((y, r) => (
                <g key={y}>
                    <rect x="640" y={y} width="820" height="9" rx="2" fill="#f5c542" opacity=".85" />
                    {Array.from({ length: 17 }, (_, i) => {
                        const x = 656 + i * 47;
                        const t = (i * 5 + r * 3) % 5;
                        const c = ['#eaf1ff', '#3d8bff', '#f5c542', '#1d6bff', '#bcd3ff'][(i * 3 + r) % 5];
                        if (t === 0) return <rect key={i} x={x} y={y - 46} width="32" height="46" rx="4" fill={c} />;
                        if (t === 1) return <path key={i} d={`M${x + 8} ${y}v-40q0-8 5-12v-14h8v14q5 4 5 12v40z`} fill={c} />;
                        if (t === 2) return <g key={i}><rect x={x} y={y - 34} width="34" height="34" rx="3" fill={c} /><rect x={x} y={y - 24} width="34" height="11" fill="#071a4d" opacity=".35" /></g>;
                        if (t === 3) return <g key={i}><rect x={x + 3} y={y - 50} width="26" height="50" rx="7" fill={c} /><rect x={x + 3} y={y - 34} width="26" height="16" fill="#fff" opacity=".7" /></g>;
                        return <g key={i}><circle cx={x + 10} cy={y - 10} r="10" fill="#f5c542" /><circle cx={x + 28} cy={y - 10} r="10" fill="#ffd766" /><circle cx={x + 19} cy={y - 25} r="10" fill="#f5c542" /></g>;
                    })}
                </g>
            ))}
            {/* lampe */}
            <circle cx="1060" cy="236" r="300" fill="url(#sc-lampe)" />
            <path d="M1060 120v78" stroke="#04113a" strokeWidth="3" />
            <path d="M1030 226q4-30 30-30t30 30z" fill="#04113a" />
            <circle cx="1060" cy="229" r="11" fill="#fff3c9" />
            {/* auvent */}
            <g clipPath="url(#sc-auvent)">
                {bandes.map((i) => (
                    <path key={i} d={`M${560 + i * 82} 70h82l-2 104h-82z`} fill={i % 2 ? '#eaf1ff' : '#1d6bff'} />
                ))}
            </g>
            {bandes.map((i) => (
                <path key={i} d={`M${548 + i * 82} 173h82a41 34 0 0 1-82 0z`} fill={i % 2 ? '#d5e2ff' : '#0646d8'} />
            ))}
            <rect x="552" y="56" width="900" height="16" fill="#071a4d" />
            {/* comptoir */}
            <rect x="520" y="588" width="940" height="26" rx="4" fill="url(#sc-comptoir)" />
            <rect x="548" y="614" width="912" height="160" fill="#071a4d" />
            {Array.from({ length: 9 }, (_, i) => (
                <rect key={i} x={566 + i * 100} y="632" width="84" height="140" rx="4" fill="#0a2a8f" opacity=".7" />
            ))}
            {/* cagette */}
            <g>
                {[[1290, 536], [1326, 530], [1362, 536], [1398, 532], [1308, 514], [1346, 510], [1384, 514]].map(([x, y]) => (
                    <circle key={x} cx={x} cy={y} r="21" fill={x % 4 ? '#f5c542' : '#ffd766'} />
                ))}
                <path d="M1262 542h170l-8 47h-154z" fill="#b78512" />
                <path d="M1264 558h166M1266 573h162" stroke="#8f660a" strokeWidth="3" />
            </g>
            {/* terminal */}
            <g transform="translate(944 282)">
                <path d="M52 46q0-22 22-22h84l8 24-104 22z" fill="#eaf1ff" />
                <rect x="60" y="-34" width="104" height="92" fill="#fff" />
                <g fill="#071a4d" opacity=".7">
                    <rect x="72" y="-20" width="46" height="5" rx="2" />
                    <rect x="72" y="-8" width="80" height="4" rx="2" opacity=".5" />
                    <rect x="72" y="3" width="62" height="4" rx="2" opacity=".5" />
                </g>
                <rect x="24" y="22" width="176" height="288" rx="24" fill="#04113a" />
                <rect x="24" y="22" width="176" height="288" rx="24" fill="none" stroke="#3d8bff" strokeOpacity=".5" strokeWidth="2" />
                <rect x="38" y="42" width="148" height="160" rx="10" fill="url(#sc-ecran)" />
                <text x="112" y="76" textAnchor="middle" fill="#fff" fontSize="14" opacity=".9">{comptoir.encaisser}</text>
                <text x="112" y="108" textAnchor="middle" fill="#fff" fontSize="27" fontWeight="600" letterSpacing="-.6">{comptoir.montant}</text>
                <g transform="translate(112 152)" fill="none" stroke="#f5c542" strokeWidth="5" strokeLinecap="round">
                    <path d="M-17-10q8 10 0 20M-5-17q14 17 0 34M8-24q20 24 0 48" />
                </g>
                {Array.from({ length: 9 }, (_, i) => (
                    <rect key={i} x={46 + (i % 3) * 46} y={217 + Math.floor(i / 3) * 27} width="38" height="20" rx="5" fill="#15307e" />
                ))}
            </g>
            {/* téléphone du client, tenu au-dessus */}
            <g transform="translate(730 300) rotate(14 80 140)">
                <path d="M-60 430q10-120 34-190l34-60 30 20 96 130 20 40q-6 50-12 80z" fill="#6b3f26" />
                <rect x="0" y="0" width="156" height="300" rx="25" fill="url(#sc-bord)" />
                <rect x="7" y="7" width="142" height="286" rx="19" fill="#f5f7fb" />
                <rect x="54" y="15" width="48" height="11" rx="5.5" fill="#04113a" />
                <text x="78" y="66" textAnchor="middle" fill="#475467" fontSize="12">{comptoir.payer}</text>
                <text x="78" y="96" textAnchor="middle" fill="#071a4d" fontSize="25" fontWeight="600" letterSpacing="-.6">{comptoir.montant}</text>
                <text x="78" y="118" textAnchor="middle" fill="#475467" fontSize="12">{comptoir.marchand}</text>
                <circle cx="78" cy="182" r="35" fill="#0646d8" />
                <path d="M63 183l11 11 20-23" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                <rect x="24" y="238" width="108" height="32" rx="5" fill="#dfe9ff" />
                <text x="78" y="259" textAnchor="middle" fill="#0646d8" fontSize="13" fontWeight="600">{comptoir.recu}</text>
                {/* doigts */}
                <g fill="#7b4a2e">
                    <rect x="130" y="130" width="42" height="27" rx="13.5" />
                    <rect x="132" y="166" width="42" height="27" rx="13.5" />
                    <rect x="130" y="202" width="40" height="26" rx="13" />
                    <path d="M-26 250q-8-70 8-112 8-20 24-14 12 5 8 24-10 50 4 92z" />
                </g>
            </g>
            {/* manche */}
            <path d="M610 760q10-60 48-92l126 60q10 14 6 32z" fill="#3d8bff" />
        </svg>
    );
}
