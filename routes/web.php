<?php

use App\Http\Controllers\SupportController;
use App\Support\Vitrine;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
 * Pages du site vitrine. Chaque page reçoit ses balises (titre, description)
 * et ses textes, tirés de lang/fr.
 */

Route::get('/', function () {
    $aide = Vitrine::textes('aide');
    $accueil = Vitrine::textes('accueil');
    // Extrait du Centre d'aide repris sur l'accueil : mêmes questions, mêmes réponses.
    $accueil['questions']['articles'] = array_values(array_filter(
        $aide['articles'],
        fn (array $article) => in_array($article['id'], $accueil['questions']['articles'], true),
    ));

    return Inertia::render('Home', [
        // Libellés des deux scènes du hero, en français quelle que soit la langue de l'application.
        'animationHero' => trans('vitrine.animation_hero', [], 'fr'),
        'scenePos' => trans('vitrine.scene_pos', [], 'fr'),
        // Textes d'exemple des écrans dessinés.
        'illustrations' => Vitrine::textes('vitrine.illustrations'),
        'meta' => Vitrine::meta('accueil'),
        'textes' => $accueil,
    ]);
})->name('accueil');

Route::get('/transactions', fn () => Inertia::render('Transactions', [
    'meta' => Vitrine::meta('transactions'),
    'textes' => Vitrine::textes('transactions'),
]))->name('transactions');

Route::get('/services', fn () => Inertia::render('Services', [
    'meta' => Vitrine::meta('services'),
    'textes' => Vitrine::textes('services'),
]))->name('services');

Route::get('/help', fn () => Inertia::render('Help', [
    'meta' => Vitrine::meta('aide'),
    'textes' => Vitrine::textes('aide'),
]))->name('help');

Route::get('/a-propos', fn () => Inertia::render('APropos', [
    'meta' => Vitrine::meta('apropos'),
    'textes' => Vitrine::textes('apropos'),
    'illustrations' => Vitrine::textes('vitrine.illustrations'),
]))->name('a-propos');

// Ancienne adresse de la page À propos.
Route::permanentRedirect('/about', '/a-propos');

// Consignes pour les moteurs de recherche et plan du site, d'après l'adresse réglée dans la configuration.
Route::get('/robots.txt', fn () => response(
    "User-agent: *\nDisallow:\n\nSitemap: ".Vitrine::adresse('/sitemap.xml')."\n",
    200,
    ['Content-Type' => 'text/plain; charset=UTF-8'],
))->name('robots');

Route::get('/sitemap.xml', function () {
    $adresses = array_map(fn (array $page) => Vitrine::adresse($page['chemin']), Vitrine::PAGES);

    return response()
        ->view('sitemap', ['adresses' => $adresses])
        ->header('Content-Type', 'application/xml; charset=UTF-8');
})->name('sitemap');

// Formulaire de contact du Centre d'aide.
Route::post('/support/contact', [SupportController::class, 'store'])->name('support.contact');
