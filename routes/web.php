<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\SupportController;

Route::get('/', function () {
    // Libellés de la scène POS du hero, en français quelle que soit la langue de l'application.
    return Inertia::render('Home', [
        'scenePos' => trans('vitrine.scene_pos', [], 'fr'),
    ]);
});

// Transactions route
Route::inertia('/transactions', 'Transactions')->name('transactions');

// Services route
Route::inertia('/services', 'Services')->name('services');

// Help route
Route::inertia('/help', 'Help')->name('help');

// Support route
Route::post('/support/contact', [SupportController::class, 'store'])->name('support.contact');
