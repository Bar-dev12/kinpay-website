<?php

namespace App\Support;

/**
 * Textes, liens et balises du site vitrine.
 *
 * Les textes viennent de lang/fr, toujours en français : « :marque » y est
 * remplacé par le nom réglé dans config/vitrine.php. Les liens viennent de la
 * même configuration ; une adresse vide ou factice n'est jamais transmise aux
 * pages, si bien que le bouton correspondant n'est pas affiché.
 */
final class Vitrine
{
    /** Pages du menu : chemin, composant, fichier de textes, clé des balises. */
    public const PAGES = [
        'accueil' => ['chemin' => '/', 'composant' => 'Home', 'textes' => 'accueil'],
        'services' => ['chemin' => '/services', 'composant' => 'Services', 'textes' => 'services'],
        'transactions' => ['chemin' => '/transactions', 'composant' => 'Transactions', 'textes' => 'transactions'],
        'aide' => ['chemin' => '/help', 'composant' => 'Help', 'textes' => 'aide'],
        'apropos' => ['chemin' => '/a-propos', 'composant' => 'APropos', 'textes' => 'apropos'],
    ];

    public static function marque(): string
    {
        return (string) config('vitrine.marque');
    }

    /**
     * Textes d'un fichier de lang/fr (ou d'une de ses clés), nom de marque en place.
     *
     * @return array<mixed>|string
     */
    public static function textes(string $cle): array|string
    {
        $textes = trans($cle, [], 'fr');
        $remplacer = fn (string $texte) => str_replace(':marque', self::marque(), $texte);
        if (is_string($textes)) {
            return $remplacer($textes);
        }
        array_walk_recursive($textes, function (&$valeur) use ($remplacer) {
            if (is_string($valeur)) {
                $valeur = $remplacer($valeur);
            }
        });

        return $textes;
    }

    /** Une adresse affichable : complète, en http(s), et sans identifiant factice. */
    public static function lienValide(mixed $adresse): bool
    {
        return is_string($adresse)
            && preg_match('#^https?://[^\s/]+\.[^\s/]+#i', $adresse) === 1
            && ! str_contains($adresse, 'id000000000')
            && ! str_contains($adresse, 'XXXX');
    }

    /**
     * Adresses d'un groupe de la configuration, sans celles qui ne sont pas affichables.
     *
     * @return array<string, string>
     */
    public static function liens(string $groupe): array
    {
        return array_filter((array) config("vitrine.$groupe"), self::lienValide(...));
    }

    /**
     * Pays de la bande du pied de page : aucun tant qu'elle est désactivée, et
     * jamais un code inconnu de la section Pays couverts.
     *
     * @return list<array{code: string, nom: string}>
     */
    public static function bandePays(): array
    {
        if (config('vitrine.bande_pays.affichee') !== true) {
            return [];
        }
        $noms = array_column(self::textes('accueil.couverture.pays'), 'nom', 'code');
        $codes = array_unique(array_filter((array) config('vitrine.bande_pays.pays'), fn ($code) => isset($noms[$code])));

        return array_values(array_map(fn ($code) => ['code' => $code, 'nom' => $noms[$code]], $codes));
    }

    /** Adresse publique complète d'un chemin du site. */
    public static function adresse(string $chemin = '/'): string
    {
        return config('vitrine.site.url').($chemin === '/' ? '/' : $chemin);
    }

    /**
     * Balises d'une page : titre, description, adresse et image de partage.
     *
     * @return array{titre: string, description: string, adresse: string, image: string, marque: string}
     */
    public static function meta(string $page): array
    {
        $meta = self::textes("commun.meta.$page");

        return [
            'titre' => $meta['titre'].' - '.self::marque(),
            'description' => $meta['description'],
            'adresse' => self::adresse(self::PAGES[$page]['chemin']),
            'image' => self::adresse((string) config('vitrine.partage.image')),
            'marque' => self::marque(),
        ];
    }

    /**
     * Réglages transmis à toutes les pages.
     *
     * @return array<string, mixed>
     */
    public static function partage(): array
    {
        return [
            'liens' => config('vitrine.liens'),
            'logo' => config('vitrine.logo'),
            'legal' => self::liens('legal'),
            'telechargement' => self::liens('telechargement'),
            'reseaux' => self::liens('reseaux'),
            'bande_pays' => self::bandePays(),
            'textes' => [
                'pied' => self::textes('commun.pied'),
                'compte' => self::textes('commun.compte'),
            ],
        ];
    }
}
