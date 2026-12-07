@php
    // Balises de la page affichée (routes/web.php), et textes communs sans JavaScript.
    $meta = $page['props']['meta'] ?? null;
    $marque = config('vitrine.marque');
    $sansScript = \App\Support\Vitrine::textes('commun.sans_script');
@endphp
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8">

    <meta name="viewport" content="width=device-width, initial-scale=1">

    <title data-inertia>{{ $meta['titre'] ?? $marque }}</title>
@if ($meta)
    <meta name="description" content="{{ $meta['description'] }}" data-inertia="description">
    <link rel="canonical" href="{{ $meta['adresse'] }}" data-inertia="canonical">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="fr_FR">
    <meta property="og:site_name" content="{{ $marque }}">
    <meta property="og:title" content="{{ $meta['titre'] }}" data-inertia="og:title">
    <meta property="og:description" content="{{ $meta['description'] }}" data-inertia="og:description">
    <meta property="og:url" content="{{ $meta['adresse'] }}" data-inertia="og:url">
    <meta property="og:image" content="{{ $meta['image'] }}">
    <meta name="twitter:card" content="summary">
@endif

    <link rel="preload" href="/fonts/instrument-sans/latin.woff2" as="font" type="font/woff2" crossorigin>

    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])

    @inertiaHead
</head>
<body>
    @inertia

    <noscript>
        <div style="max-width: 36rem; margin: 0 auto; padding: 3rem 1.5rem; font-family: system-ui, sans-serif; color: #071A4D; line-height: 1.6;">
            <p style="margin: 0; font-size: 1.5rem; font-weight: 700;">{{ $marque }}</p>
            <p style="margin: 1rem 0 1.5rem;">{{ $sansScript['texte'] }}</p>
            <a href="{{ config('vitrine.liens.connexion') }}" style="display: inline-block; padding: 0.75rem 1.25rem; border-radius: 0.75rem; background: #0646D8; color: #fff; font-weight: 600; text-decoration: none;">{{ $sansScript['lien'] }}</a>
        </div>
    </noscript>
</body>
</html>
