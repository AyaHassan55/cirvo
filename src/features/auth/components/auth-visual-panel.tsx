import Image from "next/image";
import panelImage from '@/assets/images/art-panel.svg'
export function AuthVisualPanel() {
    return (
        <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden  lg:flex">
            <Image src={panelImage} alt="auth-illustration" className="object-contain" />

        </aside>
    );
}