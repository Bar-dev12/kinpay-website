<?php

use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\SupportController;

Route::get('/', function () {
    // Logos déposés dans public/images/partenaires/ (vitrine animée de l'accueil).
    $dossier = public_path('images/partenaires');
    $logos = is_dir($dossier)
        ? collect(File::files($dossier))
            ->map(fn ($fichier) => $fichier->getFilename())
            ->filter(fn ($nom) => preg_match('/^[a-z0-9-]+\.(svg|png)$/', $nom))
            ->values()
            ->all()
        : [];

    return Inertia::render('Home', ['logosPartenaires' => $logos]);
});

// Transactions route
Route::inertia('/transactions', 'Transactions')->name('transactions');

// Services route
Route::inertia('/services', 'Services')->name('services');

// Help route
Route::inertia('/help', 'Help')->name('help');

// Support route
Route::post('/support/contact', [SupportController::class, 'store'])->name('support.contact');
