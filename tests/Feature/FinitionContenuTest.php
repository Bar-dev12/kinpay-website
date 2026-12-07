<?php

namespace Tests\Feature;

use App\Support\Vitrine;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class FinitionContenuTest extends TestCase
{
    /** @return array<string, array{string, string}> */
    public static function pages(): array
    {
        return [
            'accueil' => ['/', 'Accueil - KinPay Cash'],
            'services' => ['/services', 'Services - KinPay Cash'],
            'transactions' => ['/transactions', 'Transactions - KinPay Cash'],
            'aide' => ['/help', "Centre d'aide - KinPay Cash"],
            'à propos' => ['/a-propos', 'À propos - KinPay Cash'],
        ];
    }

    #[DataProvider('pages')]
    public function test_chaque_page_du_menu_a_son_titre_sa_description_et_sa_langue(string $chemin, string $titre): void
    {
        $response = $this->get($chemin);

        $response->assertOk();
        $response->assertSee('<html lang="fr">', false);
        $response->assertSee('<title data-inertia>'.e($titre).'</title>', false);
        $response->assertSee('<meta name="description" content="', false);
        $response->assertSee('<meta property="og:title" content="'.e($titre).'"', false);
        $response->assertSee('<meta property="og:image" content="', false);
        $response->assertSee('<noscript>', false);
        $response->assertDontSee('Laravel');
    }

    public function test_l_ancienne_adresse_de_la_page_a_propos_redirige(): void
    {
        $this->get('/about')->assertRedirect('/a-propos')->assertStatus(301);
    }

    public function test_robots_et_plan_du_site_utilisent_l_adresse_de_la_configuration(): void
    {
        config(['vitrine.site.url' => 'https://exemple.test']);

        $this->get('/robots.txt')->assertOk()->assertSee('Sitemap: https://exemple.test/sitemap.xml');

        $plan = $this->get('/sitemap.xml')->assertOk();
        foreach (Vitrine::PAGES as $page) {
            $plan->assertSee('<loc>https://exemple.test'.$page['chemin'].'</loc>', false);
        }
    }

    public function test_un_lien_vide_ou_factice_n_est_jamais_transmis_aux_pages(): void
    {
        config([
            'vitrine.telechargement' => ['google_play' => '#', 'app_store' => 'https://apps.apple.com/app/kinpay/id000000000'],
            'vitrine.reseaux' => ['facebook' => '#', 'instagram' => '', 'linkedin' => null, 'x' => 'https://x.com/exemple'],
            'vitrine.legal' => ['conditions' => 'https://exemple.test/pages/conditions', 'confidentialite' => null, 'mentions' => ''],
        ]);

        $partage = Vitrine::partage();

        $this->assertSame([], $partage['telechargement']);
        $this->assertSame(['x' => 'https://x.com/exemple'], $partage['reseaux']);
        $this->assertSame(['conditions' => 'https://exemple.test/pages/conditions'], $partage['legal']);
    }

    public function test_le_nom_de_marque_est_le_meme_dans_la_configuration_et_dans_les_composants(): void
    {
        $composants = file_get_contents(resource_path('js/config/company.ts'));

        $this->assertStringContainsString("name: '".config('vitrine.marque')."'", $composants);
        $this->assertStringNotContainsString(':marque', json_encode(Vitrine::textes('accueil'), JSON_UNESCAPED_UNICODE));
    }

    /**
     * Véracité : les nouveaux textes ne portent ni chiffre, ni pourcentage, ni
     * montant, ni durée, ni formule de promesse. Le seul chiffre admis est
     * celui du sigle « 2FA », mot-clé de recherche d'une question de l'aide.
     */
    public function test_les_nouveaux_textes_ne_contiennent_ni_chiffre_ni_promesse(): void
    {
        $interdits = ['garanti', '100 %', '100%', 'instantané', 'sans frais', 'immédiat', 'gratuit', 'toujours', 'jamais de frais'];

        foreach (['commun', 'accueil', 'services', 'transactions', 'aide', 'apropos'] as $fichier) {
            $textes = [];
            $valeurs = Vitrine::textes($fichier);
            array_walk_recursive($valeurs, function ($valeur) use (&$textes) {
                if (is_string($valeur) && ! str_starts_with($valeur, '/images/')) {
                    $textes[] = $valeur;
                }
            });

            foreach ($textes as $texte) {
                $this->assertDoesNotMatchRegularExpression('/\d/', str_replace(['2FA', 'KinPay Cash'], '', $texte), "$fichier : chiffre dans « $texte »");
                foreach ($interdits as $mot) {
                    $this->assertStringNotContainsStringIgnoringCase($mot, $texte, "$fichier : « $mot » dans « $texte »");
                }
            }
        }
    }
}
