<?php

/*
 * Liens du site vitrine vers l'application de compte KinPay Cash.
 *
 * Les adresses se règlent dans le fichier .env (APP_LOGIN_URL,
 * APP_REGISTER_URL). Les valeurs ci-dessous ne servent que si ces
 * variables sont absentes.
 */

return [

    'liens' => [
        'connexion' => env('APP_LOGIN_URL', 'https://cps.kinpaycash.com/login'),
        'inscription' => env('APP_REGISTER_URL', 'https://cps.kinpaycash.com/inscription'),
    ],

];
