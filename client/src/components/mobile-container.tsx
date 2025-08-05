import { ReactNode } from "react";
import BottomNavigation from "./bottom-navigation";

interface MobileContainerProps {
  children: ReactNode;
}

export default function MobileContainer({ children }: MobileContainerProps) {
  return (
    <div className="mobile-container">
      {/* Status Bar */}
      <div className="bg-black rounded-b-3xl px-6 py-2 flex justify-between items-center text-white text-sm font-medium">
        <div>9:41</div>
        <div className="bg-gray-800 rounded-full px-8 py-1">
          <div className="w-20 h-1 bg-black rounded-full"></div>
        </div>
        <div className="flex items-center space-x-1">
          <div className="flex space-x-1">
            <div className="w-1 h-1 bg-white rounded-full"></div>
            <div className="w-1 h-1 bg-white rounded-full"></div>
            <div className="w-1 h-1 bg-white rounded-full"></div>
          </div>
          <svg className="w-4 h-4 fill-white ml-1" viewBox="0 0 24 24">
            <path d="M2 17h20v2H2zm1.15-4.05L4 11.47l.85 1.48c.3.52.85.85 1.48.85H7c.63 0 1.18-.33 1.48-.85L9.33 11l.85 1.48c.3.52.85.85 1.48.85h.68c.63 0 1.18-.33 1.48-.85L15.67 11l.85 1.48c.3.52.85.85 1.48.85H19c.63 0 1.18-.33 1.48-.85L21.33 11 20.48 9.52C20.18 9 19.63 8.67 19 8.67h-.67c-.63 0-1.18.33-1.48.85L15.67 11l-.85-1.48C14.52 9 13.97 8.67 13.34 8.67h-.68c-.63 0-1.18.33-1.48.85L9.33 11l-.85-1.48C8.18 9 7.63 8.67 7 8.67H5.67c-.63 0-1.18.33-1.48.85L3.34 11l-.19-.05z"/>
          </svg>
          <span>83%</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="pb-20">
        {children}
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation />
    </div>
  );
}
