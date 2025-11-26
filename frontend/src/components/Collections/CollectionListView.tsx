import React from 'react';
import { MoreHorizontal } from 'lucide-react';
import { Collection } from '../../types';
import { StatusBadge } from '../common/StatusBadge';

interface CollectionListViewProps {
  collections: Collection[];
  onCollectionClick: (collection: Collection) => void;
}

export const CollectionListView: React.FC<CollectionListViewProps> = ({
  collections,
  onCollectionClick,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
      <table className="w-full text-sm text-left">
        <thead className="text-xs font-semibold text-slate-500 uppercase bg-gray-50/50 border-b border-gray-100">
          <tr>
            <th className="px-6 py-4">Name</th>
            <th className="px-6 py-4">Valid Period</th>
            <th className="px-6 py-4">Created By</th>
            <th className="px-6 py-4 text-center">Views</th>
            <th className="px-6 py-4 text-center">Downloads</th>
            <th className="px-6 py-4 text-right">Last Updated</th>
            <th className="px-6 py-4"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {collections.map((col) => (
            <tr
              key={col.id}
              className="group hover:bg-slate-50 transition-colors cursor-pointer"
              onClick={() => onCollectionClick(col)}
            >
              <td className="px-6 py-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-slate-100 border border-gray-200 overflow-hidden p-1">
                    <img
                      src={col.image}
                      className="w-full h-full object-contain mix-blend-multiply"
                      alt={col.name}
                    />
                  </div>
                  <span className="font-semibold text-slate-900">{col.name}</span>
                </div>
              </td>
              <td className="px-6 py-4">
                <StatusBadge status={col.status} />
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-[10px] font-bold">
                    {col.createdBy?.split(' ').map(n => n[0]).join('') || 'UN'}
                  </div>
                  <span className="text-slate-600">{col.createdBy || 'Unknown'}</span>
                </div>
              </td>
              <td className="px-6 py-4 text-center text-slate-600 font-medium">294</td>
              <td className="px-6 py-4 text-center text-slate-600 font-medium">193</td>
              <td className="px-6 py-4 text-right text-slate-500 tabular-nums">{col.date}</td>
              <td className="px-6 py-4 text-right">
                <button
                  className="text-slate-300 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-all"
                  onClick={(e) => {
                    e.stopPropagation();
                    // Handle menu click
                  }}
                >
                  <MoreHorizontal size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="p-4 flex justify-between items-center border-t border-gray-100 bg-gray-50/30">
        <span className="text-xs font-medium text-slate-500">Showing 1-{collections.length} of 50 items</span>
        <div className="flex gap-2">
          <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-slate-400 hover:border-gray-300 hover:text-slate-600 text-xs transition-colors">
            &lt;
          </button>
          <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-600 text-white text-xs font-semibold shadow-sm">
            1
          </button>
          <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-slate-600 hover:bg-gray-50 text-xs font-medium transition-colors">
            2
          </button>
          <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-slate-400 hover:border-gray-300 hover:text-slate-600 text-xs transition-colors">
            &gt;
          </button>
        </div>
      </div>
    </div>
  );
};
