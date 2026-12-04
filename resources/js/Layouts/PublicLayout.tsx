import { PropsWithChildren, useRef } from 'react';
import Navbar from '@/Components/Navigation/Navbar';
import BackToTopButton from '@/Components/BackToTopButton';
import ScrollProgress from '@/Components/motion/ScrollProgress';
import { useMouvementDuSite } from '@/Components/motion/MotionScene';

export default function PublicLayout({
    children,
}: PropsWithChildren) {
    const racine = useRef<HTMLDivElement>(null);
    useMouvementDuSite(racine);

    return (
        <div ref={racine} className="min-h-screen bg-white text-[#101A3A]">
            <ScrollProgress />

            <Navbar />

            <main>{children}</main>

            <BackToTopButton />
        </div>
    );
}
