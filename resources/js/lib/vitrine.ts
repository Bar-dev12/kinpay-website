import { usePage } from '@inertiajs/react';

/** Liens vers l'application de compte, réglés dans config/vitrine.php (.env). */
export type LiensVitrine = {
    connexion: string;
    inscription: string;
};

type ProprietesVitrine = {
    vitrine: { liens: LiensVitrine };
};

export function useLiensVitrine(): LiensVitrine {
    return usePage<ProprietesVitrine>().props.vitrine.liens;
}
