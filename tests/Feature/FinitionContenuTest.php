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
     *
     * Exception voulue par le client : la section « Pays couverts » de
     * l'accueil (clé « couverture ») reprend telle quelle celle de saspay.me,
     * frais compris. Elle est contrôlée à part, dans le test suivant.
     */
    public function test_les_nouveaux_textes_ne_contiennent_ni_chiffre_ni_promesse(): void
    {
        $interdits = ['garanti', '100 %', '100%', 'instantané', 'sans frais', 'immédiat', 'gratuit', 'toujours', 'jamais de frais'];

        foreach (['commun', 'accueil', 'services', 'transactions', 'aide', 'apropos'] as $fichier) {
            $textes = [];
            $valeurs = Vitrine::textes($fichier);
            if ($fichier === 'accueil') {
                unset($valeurs['couverture']);
            }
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

    /** Pays couverts : les vingt-deux pays de saspay.me, chacun avec son drapeau hébergé sur le site. */
    public function test_la_section_pays_couverts_reprend_la_liste_de_saspay(): void
    {
        $couverture = Vitrine::textes('accueil')['couverture'];

        $this->assertCount(22, $couverture['pays']);
        $this->assertSame('RD Congo', collect($couverture['pays'])->firstWhere('code', 'cd')['nom']);
        // Afrimoney parmi les Mobile Money de la RD Congo (demande de Patrick, branche couverture-slides).
        $this->assertSame(['Vodacom', 'Airtel Money', 'Orange Money', 'Afrimoney'], collect($couverture['pays'])->firstWhere('code', 'cd')['moyens']);
        // Le bouton Pause / Lecture est retiré : ses libellés aussi.
        foreach (['pause', 'lecture', 'annonce_pause', 'annonce_lecture'] as $cle) {
            $this->assertArrayNotHasKey($cle, $couverture, "libellé du bouton Pause / Lecture restant : $cle");
        }
        $this->assertSame('Slide :numero sur :total', $couverture['slide']);
        // Note sur les frais en CDF (correction de Patrick, branche couverture-logos) : plus aucune mention du FCFA.
        $this->assertSame(
            'Frais appliqués sur chaque transaction comprise entre 200 et 9 999 999 CDF. Les frais indiqués correspondent au moyen de paiement le moins cher disponible dans chaque pays.',
            $couverture['note'],
        );
        $this->assertStringNotContainsString('CFA', json_encode($couverture, JSON_UNESCAPED_UNICODE));
        $this->assertStringNotContainsString('CFA', file_get_contents(lang_path('fr/accueil.php')));
        // Groupes de logos, libellés pour les lecteurs d'écran ; les moyens de « + international » ne changent pas.
        $this->assertSame(['cartes' => 'Cartes bancaires', 'crypto' => 'Crypto-monnaies', 'banques' => 'Banques', 'paypal' => 'PayPal'], $couverture['groupes']);
        $this->assertSame(['Visa', 'Mastercard', 'Virement SWIFT'], collect($couverture['pays'])->firstWhere('code', 'un')['moyens']);
        foreach ($couverture['pays'] as $pays) {
            $this->assertFileExists(public_path("images/drapeaux/{$pays['code']}.png"), "drapeau manquant : {$pays['nom']}");
            $this->assertNotEmpty($pays['moyens'], "aucun moyen de paiement : {$pays['nom']}");
        }

        $this->get('/')->assertOk()->assertSee('Encaissez dans toute l', false);
    }

    /**
     * Services ajoutés (branche services-ajouts) : Virement bancaire, Puce NFC, Crypto et
     * PayPal ont leur fiche sur la page Services, avec un texte sans chiffre ni promesse ;
     * aucune mention « Bientôt » ou « Prochainement » dans les données des pages, les
     * textes ni les composants, sans exception : depuis la branche hero-logos,
     * l'animation du hero n'en porte plus.
     */
    public function test_les_services_ajoutes_ont_leur_fiche_sans_mention_bientot(): void
    {
        $categories = json_decode(file_get_contents(resource_path('js/data/services.json')), true);
        $fiches = collect($categories)->flatMap(fn ($c) => collect($c['services'])->map(fn ($s) => $s + ['categorie' => $c['id']]));
        $attendus = ['Puce NFC' => 'paiement', 'PayPal' => 'paiement', 'Virement bancaire' => 'transfert', 'Crypto' => 'crypto'];
        foreach ($attendus as $nom => $categorie) {
            $fiche = $fiches->firstWhere('name', $nom);
            $this->assertNotNull($fiche, "fiche absente : $nom");
            $this->assertSame($categorie, $fiche['categorie'], "catégorie de $nom");
            $this->assertDoesNotMatchRegularExpression('/\d|instantan|FCFA|frais|délai|limite|sécuris|partenaire|pays/i', $fiche['description'], "texte de $nom");
        }
        $this->assertFileExists(public_path('images/paiements/bitcoin.svg'));
        foreach ([64, 96, 128, 192, 320] as $largeur) {
            $this->assertFileExists(public_path("images/logos/web/paypal-$largeur.webp"));
        }

        $dossiers = [resource_path('js'), lang_path('fr'), app_path(), config_path(), base_path('routes')];
        foreach ($dossiers as $dossier) {
            $fichiers = new \RecursiveIteratorIterator(new \RecursiveDirectoryIterator($dossier, \FilesystemIterator::SKIP_DOTS));
            foreach ($fichiers as $fichier) {
                $this->assertDoesNotMatchRegularExpression('/bient[oô]t|prochainement|coming soon/iu', file_get_contents($fichier->getPathname()), "mention « Bientôt » : {$fichier->getPathname()}");
            }
        }
    }

    /**
     * Animation du téléphone du hero (branche hero-logos) : l'accroche, les quatre
     * chapitres (titre et phrase) et la légende finale viennent des textes du site ;
     * chaque logo de l'animation existe, aux largeurs prévues ; les logos à fournir
     * (USDC, BNB, Solana) ne sont ni dessinés ni remplacés.
     */
    public function test_l_animation_du_hero_a_ses_textes_et_ses_logos(): void
    {
        $textes = trans('vitrine.animation_hero', [], 'fr');
        $this->assertSame('Votre argent vous accompagne partout.', $textes['accroche']);
        $this->assertSame('Mobile Money · Banques · Transferts · Crypto', $textes['legende']);
        $attendus = [
            'mobile_money' => ['Mobile Money', 'Vos portefeuilles mobiles réunis'],
            'banques' => ['Banques et paiements en ligne', 'Reliez votre banque à votre application'],
            'transferts' => ['Transferts internationaux', 'Envoyez et recevez au-delà des frontières'],
            'crypto' => ['Crypto-monnaies', 'Monnaie classique et crypto au même endroit'],
        ];
        foreach ($attendus as $cle => [$titre, $phrase]) {
            $this->assertSame($titre, $textes['chapitres'][$cle]['titre'], "titre $cle");
            $this->assertSame($phrase, $textes['chapitres'][$cle]['phrase'], "phrase $cle");
        }

        $this->get('/')->assertOk()->assertInertia(fn ($page) => $page->where('animationHero.accroche', $textes['accroche']));

        foreach (['m-pesa', 'airtel-money', 'orange-money', 'afrimoney', 'mtn-momo', 'equity-bcdc', 'rawbank', 'paypal', 'ria', 'western-union-icone', 'moneygram'] as $cle) {
            foreach ([64, 96, 128, 192, 320] as $largeur) {
                $this->assertFileExists(public_path("images/logos/web/$cle-$largeur.webp"));
            }
        }
        foreach (['tether-usdt', 'ethereum', 'bitcoin'] as $nom) {
            $this->assertFileExists(public_path("images/paiements/$nom.svg"));
        }
        $config = file_get_contents(resource_path('js/config/hero-animation.ts'));
        $this->assertStringContainsString("LOGOS_MANQUANTS = ['USDC', 'BNB', 'Solana']", $config);
        foreach (['usdc', 'bnb', 'solana'] as $nom) {
            $this->assertEmpty(glob(public_path("images/*$nom*")), "aucun fichier pour $nom");
            $this->assertEmpty(glob(public_path("images/*/*$nom*")), "aucun fichier pour $nom");
        }
    }
}
