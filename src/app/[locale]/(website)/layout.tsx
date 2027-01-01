import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { ReactNode } from "react";
import { Inter, Manrope, Readex_Pro } from "next/font/google";

interface IProps {
  children: ReactNode;
}

const inter = Inter({ subsets: ["latin"], variable: "--nj-inter" });
const manrope = Manrope({ subsets: ["latin"], variable: "--nj-manrope" });
const readex = Readex_Pro({ subsets: ["latin"], variable: "--nj-readex" });

const layout = ({ children }: IProps) => {
  return (
    <div
      className={`${inter.variable} ${manrope.variable} ${readex.variable} font-inter flex min-h-screen flex-col`}
    >
      <Navbar />

      <main className="flex-1">{children}</main>

      <Footer />
    </div>
  );
};

export default layout;
