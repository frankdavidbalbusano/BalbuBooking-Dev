import { ReactNode } from "react";

interface MobileContainerProps {
  children: ReactNode;
  showTopNav?: boolean;
}

export default function MobileContainer({ children, showTopNav = false }: MobileContainerProps) {
  return (
    <div className="mobile-container min-h-screen bg-gray-50">
      {/* Main Content */}
      <div className="pb-4">
        {children}
      </div>
    </div>
  );
}
