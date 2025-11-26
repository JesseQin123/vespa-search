import React from 'react';
import { MoreHorizontal, Calendar } from 'lucide-react';
import { Collection } from '../../types';
import { StatusBadge } from '../common/StatusBadge';

interface CollectionCardProps {
  collection: Collection;
  onClick: () => void;
}

export const CollectionCard: React.FC<CollectionCardProps> = ({ collection, onClick }) => {
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-soft hover:shadow-soft-lg hover:border-blue-200 transition-all duration-300 group cursor-pointer flex flex-col"
    >
      {/* Image */}
      <div className="relative h-52 bg-slate-50 flex items-center justify-center overflow-hidden p-6">
        <img
          src={collection.image}
          alt={collection.name}
          className="object-contain w-full h-full mix-blend-multiply group-hover:scale-110 transition-transform duration-500 ease-out"
        />
        <div className="absolute top-3 right-3">
          <StatusBadge status={collection.status} />
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="font-bold text-slate-900 text-lg">{collection.name}</h3>
            <div className="flex items-center gap-2 mt-1.5 text-xs font-medium text-slate-400">
              <Calendar size={12} />
              <span>{collection.date}</span>
            </div>
          </div>
          <button
            className="text-slate-300 hover:text-slate-600 transition-colors p-1"
            onClick={(e) => {
              e.stopPropagation();
              // Handle menu click
            }}
          >
            <MoreHorizontal size={20} />
          </button>
        </div>

        {/* Footer */}
        <div className="mt-auto pt-5 flex items-center justify-between">
          <div className="flex items-center -space-x-2">
            {[1, 2].map((_, i) => (
              <div
                key={i}
                className="w-7 h-7 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-[8px] text-slate-500 font-bold overflow-hidden"
              >
                <img
                  src={`https://i.pravatar.cc/100?img=${10 + i}`}
                  className="w-full h-full object-cover"
                  alt={`User ${i}`}
                />
              </div>
            ))}
          </div>
          <div className="text-[10px] font-bold tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md uppercase border border-blue-100/50">
            ROLEX
          </div>
        </div>
      </div>
    </div>
  );
};
