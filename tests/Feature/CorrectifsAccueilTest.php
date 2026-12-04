<?php

namespace Tests\Feature;

use Tests\TestCase;

class CorrectifsAccueilTest extends TestCase
{
    public function test_une_adresse_inconnue_affiche_la_page_introuvable_en_francais(): void
    {
        $response = $this->get('/a-propos');

        $response->assertStatus(404);
        $response->assertSee('<html lang="fr">', false);
        $response->assertSee('Page introuvable');
        $response->assertSee('href="/"', false);
        $response->assertSee("Retour à l'accueil", false);
    }

    public function test_les_liens_vers_l_application_viennent_de_la_configuration(): void
    {
        config([
            'vitrine.liens.connexion' => 'https://exemple.test/login',
            'vitrine.liens.inscription' => 'https://exemple.test/inscription',
        ]);

        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('https:\/\/exemple.test\/login', false);
        $response->assertSee('https:\/\/exemple.test\/inscription', false);
    }
}
