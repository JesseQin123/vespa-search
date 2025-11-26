import React from 'react';
import {
  ArrowLeft,
  Eye,
  Download,
  ChevronRight,
  List as ListIcon,
  BarChart3,
  FileVideo,
  Image as ImageIcon,
} from 'lucide-react';
import { Collection } from '../types';
import { LineChart } from '../components/Charts/LineChart';
import { ANALYTICS_DATA, RETAILERS, ASSET_FILES } from '../data/mockData';

interface AnalyticsViewProps {
  collection: Collection;
  onBack: () => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ collection, onBack }) => {
  return (
    <div className="max-w-[1200px] mx-auto space-y-6">
      {/* Back Button */}
      <div className="flex items-center gap-2 mb-2">
        <button
          onClick={onBack}
          className="group text-slate-500 hover:text-slate-800 flex items-center gap-2 text-sm font-medium transition-colors"
        >
          <div className="w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center group-hover:border-gray-300">
            <ArrowLeft size={14} />
          </div>
          Back to Collection
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Stats & Chart */}
        <div className="lg:col-span-2 space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-soft">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-slate-500 font-semibold text-sm">Total Views</h3>
                <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                  <Eye size={20} />
                </div>
              </div>
              <div className="text-4xl font-bold text-slate-900 tracking-tight">283</div>
              <div className="inline-flex items-center gap-1.5 mt-3 px-2 py-1 bg-green-50 rounded-md">
                <span className="text-xs font-bold text-green-600">+12.5%</span>
                <span className="text-xs font-medium text-slate-400">from last month</span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-soft">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-slate-500 font-semibold text-sm">Total Downloads</h3>
                <div className="p-2 bg-pink-50 rounded-lg text-pink-600">
                  <Download size={20} />
                </div>
              </div>
              <div className="text-4xl font-bold text-slate-900 tracking-tight">145</div>
              <div className="inline-flex items-center gap-1.5 mt-3 px-2 py-1 bg-green-50 rounded-md">
                <span className="text-xs font-bold text-green-600">+8.2%</span>
                <span className="text-xs font-medium text-slate-400">from last month</span>
              </div>
            </div>
          </div>

          {/* Chart */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-soft">
            <div className="flex justify-between items-center mb-8">
              <h3 className="font-bold text-slate-900 text-lg">Last 7 Days Visit Statistics</h3>
              <div className="relative">
                <select className="appearance-none bg-gray-50 border border-gray-200 text-slate-600 text-xs font-semibold rounded-lg pl-3 pr-8 py-2 cursor-pointer hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                  <option>Last 7 Days</option>
                  <option>Last 30 Days</option>
                </select>
                <ChevronRight
                  className="absolute right-2 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none"
                  size={12}
                />
              </div>
            </div>
            <LineChart data={ANALYTICS_DATA} />
          </div>
        </div>

        {/* Right Column: Retailer List */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-soft flex flex-col h-full">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h3 className="font-bold text-slate-900">Retailer Download Details</h3>
            <button className="text-blue-600 text-xs font-semibold hover:underline">
              View All
            </button>
          </div>
          <div className="flex-1 overflow-y-auto max-h-[500px]">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50/80 sticky top-0 backdrop-blur-sm text-slate-400 font-semibold">
                <tr>
                  <th className="px-5 py-3">Retailer Name</th>
                  <th className="px-2 py-3 text-center">Views</th>
                  <th className="px-2 py-3 text-center">Down.</th>
                  <th className="px-5 py-3 text-right">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {RETAILERS.map((r, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5 font-semibold text-slate-700">{r.name}</td>
                    <td className="px-2 py-3.5 text-center text-slate-500">{r.views}</td>
                    <td className="px-2 py-3.5 text-center text-slate-500">{r.downloads}</td>
                    <td
                      className={`px-5 py-3.5 text-right font-bold ${
                        parseInt(r.rate) > 80 ? 'text-green-600' : 'text-blue-600'
                      }`}
                    >
                      {r.rate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bottom Section: File Details */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-soft overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white">
          <h3 className="font-bold text-slate-900">Downloads Detail</h3>
          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
            <button className="p-1.5 bg-white rounded-md shadow-sm text-slate-800">
              <ListIcon size={14} />
            </button>
            <button className="p-1.5 text-slate-400 hover:text-slate-600">
              <BarChart3 size={14} />
            </button>
          </div>
        </div>
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-400 uppercase bg-gray-50/50 font-semibold">
            <tr>
              <th className="px-6 py-3.5">File Name</th>
              <th className="px-6 py-3.5">File Size</th>
              <th className="px-6 py-3.5">Total Downloads</th>
              <th className="px-6 py-3.5 text-right">Updated Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {ASSET_FILES.map((file) => (
              <tr key={file.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-3">
                  <div
                    className={`p-1.5 rounded-md ${
                      file.type === 'video'
                        ? 'bg-red-50 text-red-500'
                        : 'bg-blue-50 text-blue-500'
                    }`}
                  >
                    {file.type === 'video' ? <FileVideo size={16} /> : <ImageIcon size={16} />}
                  </div>
                  {file.name}
                </td>
                <td className="px-6 py-4 text-slate-500 font-medium">{file.size}</td>
                <td className="px-6 py-4 text-slate-600 font-semibold">{file.downloads || 48}</td>
                <td className="px-6 py-4 text-right text-slate-400 tabular-nums">{file.updated}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
