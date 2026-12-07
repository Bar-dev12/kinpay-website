import { Head } from '@inertiajs/react';
import { useMeta } from '@/lib/vitrine';

/**
 * Balises de la page : titre, description et balises de partage. Le serveur
 * les écrit déjà dans la page (resources/views/app.blade.php) ; elles sont
 * reprises ici pour suivre les changements de page sans rechargement.
 */
export default function Entete() {
    const meta = useMeta();
    return (
        <Head>
            <title>{meta.titre}</title>
            <meta head-key="description" name="description" content={meta.description} />
            <link head-key="canonical" rel="canonical" href={meta.adresse} />
            <meta head-key="og:title" property="og:title" content={meta.titre} />
            <meta head-key="og:description" property="og:description" content={meta.description} />
            <meta head-key="og:url" property="og:url" content={meta.adresse} />
        </Head>
    );
}
