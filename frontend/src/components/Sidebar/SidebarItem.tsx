import React from 'react';
import { cn } from '../../utils/cn';
import { SidebarItemProps } from '../../types';

export const SidebarItem: React.FC<SidebarItemProps> = ({ icon: Icon, label, active, onClick }) => {
  return (
    <div
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-all text-sm font-medium rounded-lg mx-3 mb-1',
        active
          ? 'bg-blue-50 text-blue-600'
          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
      )}
    >
      <Icon size={20} strokeWidth={active ? 2.5 : 2} />
      <span>{label}</span>
    </div>
  );
};
