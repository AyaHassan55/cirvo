import { ReactNode } from "react";

interface IProps {
    children: ReactNode;
}

const layout = ({ children }: IProps) => {
    return <>{children}</>;
}

export default layout
