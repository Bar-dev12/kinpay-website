<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <title>Page introuvable - KinPay Cash</title>
    <link rel="preload" href="/fonts/instrument-sans/latin.woff2" as="font" type="font/woff2" crossorigin>
    <style>
        @font-face {
            font-family: 'Instrument Sans';
            font-style: normal;
            font-weight: 400 700;
            font-display: swap;
            src: url('/fonts/instrument-sans/latin.woff2') format('woff2');
        }
        *, *::before, *::after { box-sizing: border-box; }
        html, body { margin: 0; }
        body {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            background: #f5f6f8;
            color: #101a3a;
            font-family: 'Instrument Sans', ui-sans-serif, system-ui, sans-serif;
        }
        header {
            position: relative;
            z-index: 1;
            background: #0646d8;
        }
        /* Ligne dorée sous la barre, comme sur les autres pages. */
        .ligne-doree {
            position: absolute;
            left: 0;
            right: 0;
            top: 100%;
            height: 1.5px;
            pointer-events: none;
            background: linear-gradient(90deg, rgb(234 179 8 / 0), #eab308 22%, #f5c542 50%, #eab308 78%, rgb(234 179 8 / 0));
        }
        .ligne-doree::after {
            content: '';
            position: absolute;
            left: 8%;
            right: 8%;
            top: -3px;
            height: 7px;
            border-radius: 9999px;
            background: linear-gradient(90deg, rgb(234 179 8 / 0), rgb(245 197 66 / 0.55) 30%, rgb(245 197 66 / 0.7) 50%, rgb(245 197 66 / 0.55) 70%, rgb(234 179 8 / 0));
            filter: blur(4px);
        }
        .barre {
            max-width: 1280px;
            height: 60px;
            margin: 0 auto;
            padding: 0 16px;
            display: flex;
            align-items: center;
        }
        .barre a { display: inline-flex; border-radius: 6px; }
        .barre img { height: 56px; width: auto; }
        main {
            flex: 1;
            display: flex;
            align-items: center;
            padding: 64px 16px 96px;
            background: #f5f6f8 url('/images/hero/hero-bg-01.webp') right bottom / cover no-repeat;
        }
        .contenu {
            width: 100%;
            max-width: 1280px;
            margin: 0 auto;
        }
        .contenu > div { max-width: 560px; }
        h1 {
            margin: 0;
            font-size: clamp(32px, 6vw, 56px);
            line-height: 1.08;
            font-weight: 700;
            color: #071a4d;
        }
        p {
            margin: 16px 0 32px;
            font-size: 17px;
            line-height: 1.6;
            color: #475467;
        }
        .bouton {
            display: inline-flex;
            align-items: center;
            min-height: 48px;
            padding: 0 28px;
            border-radius: 12px;
            background: #0646d8;
            color: #fff;
            font-size: 16px;
            font-weight: 600;
            text-decoration: none;
            transition: background-color 200ms ease;
        }
        .bouton:hover { background: #0538ad; }
        :focus-visible { outline: 2px solid #0646d8; outline-offset: 2px; }
        header :focus-visible { outline-color: #fff; }
        @media (min-width: 768px) {
            .barre { padding: 0 24px; }
        }
    </style>
</head>
<body>
    <header>
        <div class="barre">
            <a href="/" aria-label="KinPay Cash - Accueil">
                @php($logo = config('vitrine.logo.chemin'))
                <img src="{{ str_replace('{largeur}', '84', $logo) }}" srcset="{{ str_replace('{largeur}', '84', $logo) }} 1x, {{ str_replace('{largeur}', '168', $logo) }} 2x" alt="KinPay Cash" width="84" height="56">
            </a>
        </div>
        <span class="ligne-doree" aria-hidden="true"></span>
    </header>

    <main>
        <div class="contenu">
            <div>
                <h1>Page introuvable</h1>
                <p>La page demandée n'existe pas ou a été déplacée. Vous pouvez revenir à l'accueil pour retrouver nos services.</p>
                <a class="bouton" href="/">Retour à l'accueil</a>
            </div>
        </div>
    </main>
</body>
</html>
