import { ReactNode } from "react";

interface MobileContainerProps {
  children: ReactNode;
  showTopNav?: boolean;
}

export default function MobileContainer({ children, showTopNav = false }: MobileContainerProps) {
  return (
    <div className="mobile-container min-h-screen bg-background">
      {/* Main Content with extra bottom padding for floating nav */}
      <div className="pt-[0px] pb-[0px]">
        {children}
      </div>
    </div>
  );
}
