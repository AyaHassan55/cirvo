import type { ReactNode } from "react";
import { Inter } from "next/font/google";


const inter = Inter({ subsets: ["latin"] });
interface IProps {
    children: ReactNode;
}


export default function DashboardGroupLayout({ children }: IProps) {
    return (
        <div
            className={`${inter.className}`}
        >
            {children}
        </div>
    );
}
