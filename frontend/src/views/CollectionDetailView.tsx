import React from 'react';
import {
  Calendar,
  Users,
  BarChart3,
  Share2,
  Plus,
  FileText,
  Megaphone,
  FileVideo,
  Image as ImageIcon,
  UploadCloud,
  FolderPlus,
} from 'lucide-react';
import { Collection } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { CAMPAIGNS, ASSET_FILES } from '../data/mockData';

interface CollectionDetailViewProps {
  collection: Collection;
  onOpenAnalytics: () => void;
}

export const CollectionDetailView: React.FC<CollectionDetailViewProps> = ({
  collection,
  onOpenAnalytics,
}) => {
  return (
    <div className="max-w-[1200px] mx-auto space-y-8">
      {/* Detail Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col lg:flex-row justify-between items-start gap-6">
          <div className="flex gap-6">
            <div className="w-24 h-24 rounded-xl bg-slate-50 border border-gray-200 flex-shrink-0 overflow-hidden p-2">
              <img
                src={collection.image}
                className="w-full h-full object-contain mix-blend-multiply"
                alt={collection.name}
              />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-4">
                {collection.name}
                <StatusBadge status={collection.status} />
              </h1>
              <p className="text-slate-500 mt-3 leading-relaxed max-w-2xl">
                {collection.description ||
                  `Comprehensive set of digital assets tailored for the ${collection.name} launch campaign.`}
              </p>
              <div className="flex items-center gap-6 mt-5 text-xs font-medium text-slate-400">
                <div className="flex items-center gap-1.5">
                  <Calendar size={14} /> Created: {collection.date}
                </div>
                <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
                <div className="flex items-center gap-1.5">
                  <Users size={14} /> By {collection.createdBy || 'Admin'}
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-3 w-full lg:w-auto">
            <button
              onClick={onOpenAnalytics}
              className="flex-1 lg:flex-none px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2"
            >
              <BarChart3 size={16} /> Overview
            </button>
            <button className="flex-1 lg:flex-none px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2">
              <Share2 size={16} /> Share
            </button>
            <button className="flex-1 lg:flex-none px-4 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 shadow-sm hover:shadow transition-all flex items-center justify-center gap-2">
              <Plus size={18} /> Add Campaign
            </button>
          </div>
        </div>
      </div>

      {/* Campaigns Section */}
      <div>
        <div className="flex justify-between items-end mb-5">
          <h2 className="text-xl font-bold text-slate-900">Campaigns</h2>
          <button className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline">
            View All
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CAMPAIGNS.slice(0, 2).map((campaign) => (
            <div
              key={campaign.id}
              className="bg-white p-5 rounded-xl border border-gray-200 flex items-center justify-between hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                    campaign.type === 'Email'
                      ? 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white'
                      : 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white'
                  }`}
                >
                  {campaign.type === 'Email' ? <FileText size={22} /> : <Megaphone size={22} />}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{campaign.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">{campaign.range}</p>
                </div>
              </div>
              <span className="text-[10px] font-bold bg-slate-100 px-2 py-1 rounded text-slate-600 uppercase tracking-wide">
                {campaign.type}
              </span>
            </div>
          ))}

          <button className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center p-4 cursor-pointer hover:bg-white hover:border-blue-300 hover:text-blue-600 transition-all text-slate-400 h-[88px] group">
            <Plus size={24} className="group-hover:scale-110 transition-transform" />
            <span className="text-xs font-semibold mt-1">Add Campaign</span>
          </button>
        </div>
      </div>

      {/* Assets Section */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 mb-5">Assets</h2>

        <div className="space-y-6">
          {/* Video Section */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-slate-800 flex items-center gap-2.5">
                <div className="p-1.5 bg-red-50 rounded-lg text-red-500">
                  <FileVideo size={20} />
                </div>
                Video
              </h3>
              <span className="text-xs font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded">
                1/20 files
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {ASSET_FILES.filter((f) => f.type === 'video').map((file) => (
                <div
                  key={file.id}
                  className="group relative aspect-video bg-slate-900 rounded-xl overflow-hidden cursor-pointer shadow-sm hover:shadow-lg transition-all"
                >
                  <div className="absolute inset-0 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white border border-white/30">
                      <div className="ml-1 w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-white border-b-[6px] border-b-transparent"></div>
                    </div>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
                    <p className="text-white text-sm font-medium truncate">{file.name}</p>
                    <p className="text-slate-300 text-[10px] font-medium">{file.size}</p>
                  </div>
                </div>
              ))}
              <button className="border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-slate-400 aspect-video hover:bg-gray-50 hover:border-blue-300 hover:text-blue-600 transition-all cursor-pointer">
                <UploadCloud size={28} />
                <span className="text-xs font-semibold mt-2">Drop video here</span>
              </button>
            </div>
          </div>

          {/* Social Material Section */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-slate-800 flex items-center gap-2.5">
                <div className="p-1.5 bg-purple-50 rounded-lg text-purple-500">
                  <ImageIcon size={20} />
                </div>
                Social Material
              </h3>
              <span className="text-xs font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded">
                1/20 files
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
              {ASSET_FILES.filter((f) => f.type === 'image' && f.name.includes('Social')).map(
                (file) => (
                  <div
                    key={file.id}
                    className="group relative aspect-square bg-slate-50 rounded-xl overflow-hidden cursor-pointer border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all"
                  >
                    <div className="absolute inset-0 flex items-center justify-center text-slate-300 group-hover:text-purple-400 transition-colors">
                      <ImageIcon size={36} />
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-white border-t border-gray-100">
                      <p className="text-slate-700 text-xs font-semibold truncate">{file.name}</p>
                      <p className="text-slate-400 text-[10px] font-medium">{file.size}</p>
                    </div>
                  </div>
                )
              )}
              <button className="border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-slate-400 aspect-square hover:bg-gray-50 hover:border-blue-300 hover:text-blue-600 transition-all cursor-pointer">
                <FolderPlus size={28} />
                <span className="text-xs font-semibold mt-2">New Folder</span>
              </button>
            </div>
          </div>

          {/* Image Section */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-bold text-slate-800 flex items-center gap-2.5">
                <div className="p-1.5 bg-blue-50 rounded-lg text-blue-500">
                  <ImageIcon size={20} />
                </div>
                Website Banner
              </h3>
              <span className="text-xs font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded">
                1/20 files
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4">
              <div className="border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-slate-400 h-36 hover:bg-blue-50/30 hover:border-blue-300 transition-all cursor-pointer group">
                <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <UploadCloud size={24} />
                </div>
                <span className="text-sm font-medium text-slate-600">
                  Drop files here or click to upload
                </span>
                <span className="text-xs text-slate-400 mt-1">
                  Supports JPG, PNG, SVG up to 20MB
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
