import React from 'react';
import {
  LayoutDashboard,
  Briefcase,
  Megaphone,
  Users,
  BarChart3,
  Settings,
} from 'lucide-react';
import { SidebarItem } from './SidebarItem';
import { NavigationItem } from '../../types';

interface SidebarProps {
  activeNav: NavigationItem;
  onNavClick: (nav: NavigationItem) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeNav, onNavClick }) => {
  return (
    <aside className="w-[260px] bg-white border-r border-gray-200 flex flex-col flex-shrink-0 z-20 shadow-[1px_0_4px_rgba(0,0,0,0.02)]">
      {/* Logo */}
      <div className="p-6 mb-2">
        <div className="flex items-center gap-3 font-bold text-xl text-slate-900 tracking-tight">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-blue-200 shadow-lg">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-5 h-5"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          CrownSync AI
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-2 space-y-1 overflow-y-auto">
        <SidebarItem
          icon={LayoutDashboard}
          label="Dashboard"
          active={activeNav === 'Dashboard'}
          onClick={() => onNavClick('Dashboard')}
        />
        <SidebarItem
          icon={Briefcase}
          label="Brand Assets"
          active={activeNav === 'Brand Assets'}
          onClick={() => onNavClick('Brand Assets')}
        />
        <SidebarItem
          icon={Megaphone}
          label="Campaign"
          active={activeNav === 'Campaign'}
          onClick={() => onNavClick('Campaign')}
        />
        <SidebarItem
          icon={Users}
          label="Retailers Management"
          active={activeNav === 'Retailers Management'}
          onClick={() => onNavClick('Retailers Management')}
        />
        <SidebarItem
          icon={BarChart3}
          label="Analytics"
          active={activeNav === 'Analytics'}
          onClick={() => onNavClick('Analytics')}
        />
        <SidebarItem
          icon={Settings}
          label="Settings"
          active={activeNav === 'Settings'}
          onClick={() => onNavClick('Settings')}
        />
      </nav>

      {/* User Profile */}
      <div className="p-5 border-t border-gray-100 bg-gray-50/50">
        <div className="flex items-center gap-3.5">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-slate-200 to-slate-300 border border-white shadow-sm"></div>
          <div>
            <div className="text-sm font-semibold text-slate-900">Admin User</div>
            <div className="text-xs text-slate-500 font-medium">admin@crownsync.ai</div>
          </div>
        </div>
      </div>
    </aside>
  );
};
