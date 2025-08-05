import { ReactNode } from "react";
import TopNavigation from "./top-navigation";

interface MobileContainerProps {
  children: ReactNode;
  showTopNav?: boolean;
}

export default function MobileContainer({ children, showTopNav = true }: MobileContainerProps) {
  return (
    <div className="mobile-container">
      {/* Top Navigation */}
      {showTopNav && <TopNavigation />}
      
      {/* Main Content */}
      <div className={`${showTopNav ? 'pt-0' : ''} pb-4`}>
        {children}
      </div>
    </div>
  );
}
