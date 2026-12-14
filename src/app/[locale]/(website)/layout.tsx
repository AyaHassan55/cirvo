import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { ReactNode } from "react";

interface IProps {
  children: ReactNode;


}

const layout = ({ children }: IProps) => {
  return (

    <>
      <Navbar />

      <main>{children}</main>

      <Footer />
    </>
  );

}

export default layout