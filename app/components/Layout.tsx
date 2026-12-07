import { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
  className?: string;
}

// Centered single column shared by the header, footer and content pages.
// Content width is 720px (760px minus px-5 padding on each side).
const Layout = ({ children, className = "" }: LayoutProps) => {
  return (
    <div className={`mx-auto w-full max-w-[760px] px-5 ${className}`}>
      {children}
    </div>
  );
};

export default Layout;
