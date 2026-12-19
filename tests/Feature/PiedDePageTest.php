<?php

namespace Tests\Feature;

use App\Support\Vitrine;
use Tests\TestCase;

class PiedDePageTest extends TestCase
{
    /** Bande des pays : désactivée par défaut, rien n'est transmis aux pages. */
    public function test_la_bande_des_pays_est_desactivee_par_defaut(): void
    {
        $this->assertFalse(config('vitrine.bande_pays.affichee'));
        $this->assertSame([], Vitrine::partage()['bande_pays']);

        // Une liste sans activation ne suffit pas.
        config(['vitrine.bande_pays.pays' => ['cd']]);
        $this->assertSame([], Vitrine::partage()['bande_pays']);
    }

    /** Activée, elle ne montre que des pays connus, une fois chacun, avec leur drapeau. */
    public function test_la_bande_des_pays_activee_ne_montre_que_des_pays_connus(): void
    {
        config(['vitrine.bande_pays' => ['affichee' => true, 'pays' => ['cd', 'cg', 'cd', 'zz']]]);

        $pays = Vitrine::partage()['bande_pays'];
        $this->assertSame(['cd', 'cg'], array_column($pays, 'code'));
        $this->assertSame('RD Congo', $pays[0]['nom']);
        foreach ($pays as ['code' => $code]) {
            $this->assertFileExists(public_path("images/drapeaux/$code.png"));
        }
        $this->get('/')->assertOk();
    }

    /** Les textes du pied de page ne nomment aucune page absente ni aucune couverture géographique. */
    public function test_les_textes_du_pied_de_page_restent_verifiables(): void
    {
        $pied = Vitrine::textes('commun.pied');
        $this->assertSame('Votre argent vous accompagne partout.', $pied['accroche']);
        $this->assertSame('© :annee KinPay Cash. Tous droits réservés.', $pied['droits']);

        unset($pied['bande_pays']);
        $this->assertDoesNotMatchRegularExpression('/tarifs|carrières|actualités|signaler|vérifier une|afrique|monde|pays/iu', json_encode($pied, JSON_UNESCAPED_UNICODE));
    }

    /** Chaque logo du pied de page a son fichier ; la carte décorative reste légère. */
    public function test_les_images_du_pied_de_page_existent(): void
    {
        $config = file_get_contents(resource_path('js/config/partenaires.ts'));
        preg_match_all("/(?:services|mobileMoney): \[([^\]]*)\],/", $config, $listes);
        preg_match_all("/'([a-z-]+)'/", implode(',', $listes[1]), $cles);
        $this->assertCount(14, $cles[1]);
        foreach ($cles[1] as $cle) {
            $this->assertFileExists(public_path("images/logos/web/$cle-96.webp"));
        }
        preg_match_all("#image: '(/images/[^']+)'#", $config, $cryptos);
        $this->assertCount(3, $cryptos[1]);
        foreach ($cryptos[1] as $image) {
            $this->assertFileExists(public_path($image));
        }
        $this->assertLessThan(15 * 1024, filesize(public_path('images/decor/afrique-points.svg')));
    }
}
