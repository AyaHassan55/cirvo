import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { ReactNode } from "react";
import { Inter } from "next/font/google";
interface IProps {
  children: ReactNode;


}
const inter = Inter({ subsets: ["latin"] });
const layout = ({ children }: IProps) => {
  return (

    <div className={`${inter.className}`}>
      <Navbar />

      <main>{children}</main>

      <Footer />
    </div>
  );

}

export default layout