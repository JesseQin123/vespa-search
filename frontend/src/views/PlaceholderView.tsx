import React from 'react';
import { Settings } from 'lucide-react';
import { NavigationItem } from '../types';

interface PlaceholderViewProps {
  activeNav: NavigationItem;
}

export const PlaceholderView: React.FC<PlaceholderViewProps> = ({ activeNav }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-slate-300">
      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6 animate-pulse">
        <Settings size={40} className="text-gray-300" />
      </div>
      <h2 className="text-2xl font-bold text-slate-400">Coming Soon</h2>
      <p className="text-slate-400 mt-2 font-medium">
        The {activeNav} module is under development.
      </p>
    </div>
  );
};
