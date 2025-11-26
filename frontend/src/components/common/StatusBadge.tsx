import React from 'react';
import { cn } from '../../utils/cn';
import { StatusBadgeProps } from '../../types';

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getStyles = () => {
    if (status === 'Valid Indefinitely') {
      return 'bg-[#DEF7EC] text-[#03543F]'; // Green
    }
    if (status === 'Expired') {
      return 'bg-[#FDE8E8] text-[#9B1C1C]'; // Red
    }
    if (status.includes('/')) {
      return 'bg-[#FFF8F1] text-[#92400E]'; // Orange/Yellow
    }
    return 'bg-slate-100 text-slate-600'; // Default
  };

  return (
    <span
      className={cn(
        'px-2.5 py-1 rounded-md text-[10px] font-semibold tracking-wide uppercase',
        getStyles()
      )}
    >
      {status}
    </span>
  );
};
