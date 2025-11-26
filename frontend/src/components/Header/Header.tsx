import React from 'react';
import { Search, Settings } from 'lucide-react';
import { Breadcrumb } from '../common/Breadcrumb';

interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
  active?: boolean;
}

interface HeaderProps {
  breadcrumbs: BreadcrumbItem[];
}

export const Header: React.FC<HeaderProps> = ({ breadcrumbs }) => {
  return (
    <header className="h-[72px] bg-white border-b border-gray-200 flex items-center justify-between px-8 flex-shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.02)] z-10">
      {/* Breadcrumbs */}
      <Breadcrumb items={breadcrumbs} />

      {/* Right Actions */}
      <div className="flex items-center gap-5">
        <div className="relative group">
          <Search
            size={18}
            className="text-slate-400 group-hover:text-slate-600 transition-colors cursor-pointer"
          />
        </div>
        <div className="w-px h-4 bg-gray-200"></div>
        <div className="relative group">
          <Settings
            size={18}
            className="text-slate-400 group-hover:text-slate-600 transition-colors cursor-pointer"
          />
        </div>
      </div>
    </header>
  );
};
