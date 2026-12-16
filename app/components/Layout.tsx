import { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
  className?: string;
}

// Centered single column shared by the header, footer and content pages.
// Content width is 680px (720px minus px-5 padding on each side).
// If you change max-w here, update the calc() in Sidebar.tsx to half of it.
const Layout = ({ children, className = "" }: LayoutProps) => {
  return (
    <div className={`mx-auto w-full max-w-[720px] px-5 ${className}`}>
      {children}
    </div>
  );
};

export default Layout;
