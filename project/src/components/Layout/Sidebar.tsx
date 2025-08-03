import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3, FileText } from 'lucide-react';
import { KivoLogo } from '../UI/KivoLogo';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggle }) => {
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: BarChart3 },
    { path: '/worklog', label: 'Worklog', icon: FileText }
  ];

  const renderLogo = () => {
    if (isCollapsed) {
      return (
        <img 
          src="/kivo-favicon.png" 
          alt="Kivo" 
          className="w-8 h-8"
        />
      );
    }
    
    try {
      return <KivoLogo width={100} height={64} />;
    } catch (error) {
      return <div className="text-[#40518A] font-bold text-lg">KIVO</div>;
    }
  };

  return (
    <div className={`${isCollapsed ? 'w-16' : 'w-64'} bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-full transition-all duration-300 flex flex-col z-10`}>
      <div className="p-3 sm:p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-center">
        <div className="flex items-center justify-center">
          {renderLogo()}
        </div>
      </div>
      
      <nav className="flex-1 p-3 sm:p-4">
        <ul className="space-y-1 sm:space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-3'} px-2 sm:px-3 py-2 sm:py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-[#40518A]/10 text-[#40518A] border-r-2 border-[#40518A]'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                  {!isCollapsed && (
                    <span className="font-medium truncate text-sm sm:text-base">{item.label}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
};