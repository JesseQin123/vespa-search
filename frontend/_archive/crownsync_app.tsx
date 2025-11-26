import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Briefcase, 
  Megaphone, 
  Users, 
  BarChart3, 
  Settings, 
  Search, 
  Grid, 
  List as ListIcon, 
  MoreHorizontal, 
  Plus, 
  Share2, 
  ArrowLeft, 
  ChevronRight, 
  FileVideo, 
  Image as ImageIcon, 
  FileText, 
  UploadCloud, 
  FolderPlus,
  Filter,
  Eye,
  Download,
  Calendar
} from 'lucide-react';

// --- STYLE INJECTION FOR FONTS ---
const FontStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
    
    body {
      font-family: 'Inter', sans-serif;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }
    
    /* Custom Scrollbar for a cleaner look */
    ::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    ::-webkit-scrollbar-track {
      background: transparent; 
    }
    ::-webkit-scrollbar-thumb {
      background: #E2E8F0; 
      border-radius: 3px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: #CBD5E1; 
    }
  `}</style>
);

// --- MOCK DATA ---

const COLLECTIONS = [
  { id: 1, name: "Land-Dweller", status: "Valid Indefinitely", date: "05/05/2025", image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&q=80&w=400", type: "watch" },
  { id: 2, name: "Day-Date", status: "Expired", date: "07/31/2025", image: "https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?auto=format&fit=crop&q=80&w=400", type: "watch" },
  { id: 3, name: "Sky-Dweller", status: "07/31/2025", date: "07/31/2025", image: "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&q=80&w=400", type: "watch" },
  { id: 4, name: "Submariner", status: "Valid Indefinitely", date: "08/15/2025", image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&q=80&w=400", type: "watch" },
  { id: 5, name: "Yacht-Master", status: "Valid Indefinitely", date: "09/01/2025", image: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&q=80&w=400", type: "watch" },
];

const ASSET_FILES = [
  { id: 1, name: "Campaign Video 4K", type: "video", size: "108MB", updated: "05/04/2025" },
  { id: 2, name: "Social Post Square", type: "image", size: "4MB", updated: "05/04/2025" },
  { id: 3, name: "Website Banner Main", type: "image", size: "12MB", updated: "05/05/2025" },
];

const CAMPAIGNS = [
  { id: 1, name: "Holiday Season", type: "Email", range: "May 1 - Jun 30, 2025" },
  { id: 2, name: "Celebrate Easter Day", type: "SMS", range: "Apr 14 - 30, 2025" },
];

const ANALYTICS_DATA = [
  { date: '04 May', views: 12, downloads: 35 },
  { date: '05 May', views: 25, downloads: 58 },
  { date: '06 May', views: 10, downloads: 42 },
  { date: '07 May', views: 30, downloads: 34 },
  { date: '08 May', views: 32, downloads: 39 },
  { date: '09 May', views: 21, downloads: 36 },
  { date: '10 May', views: 39, downloads: 43 },
  { date: '11 May', views: 37, downloads: 45 },
];

const RETAILERS = [
  { name: "Oliver Smith", views: 48, downloads: 20, rate: "42.40%", date: "05/04/2025" },
  { name: "Sophia Johnson", views: 42, downloads: 18, rate: "38.29%", date: "05/04/2025" },
  { name: "Ethan Brown", views: 36, downloads: 30, rate: "89.20%", date: "05/04/2025" },
  { name: "Mia Williams", views: 30, downloads: 11, rate: "34.02%", date: "05/04/2025" },
  { name: "Lucas Jones", views: 29, downloads: 8, rate: "36.47%", date: "05/04/2025" },
  { name: "Ava Garcia", views: 29, downloads: 8, rate: "36.47%", date: "05/04/2025" },
  { name: "Noah Martinez", views: 29, downloads: 8, rate: "36.47%", date: "05/04/2025" },
  { name: "Liam Rodriguez", views: 29, downloads: 8, rate: "36.47%", date: "05/04/2025" },
];

// --- COMPONENTS ---

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
  <div 
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-all text-sm font-medium rounded-lg mx-3 mb-1
    ${active 
      ? 'bg-blue-50 text-blue-600' 
      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
    }`}
  >
    <Icon size={20} strokeWidth={active ? 2.5 : 2} />
    <span>{label}</span>
  </div>
);

const StatusBadge = ({ status }) => {
  let styles = "bg-slate-100 text-slate-600";
  if (status === "Valid Indefinitely") styles = "bg-[#DEF7EC] text-[#03543F]"; // Green from PDF
  if (status === "Expired") styles = "bg-[#FDE8E8] text-[#9B1C1C]"; // Red from PDF
  if (status.includes("/")) styles = "bg-[#FFF8F1] text-[#92400E]"; // Orange/Yellow from PDF

  return (
    <span className={`px-2.5 py-1 rounded-md text-[10px] font-semibold tracking-wide uppercase ${styles}`}>
      {status}
    </span>
  );
};

const CustomLineChart = ({ data }) => {
  const height = 220;
  const width = 800;
  const padding = 40;
  const maxY = 70;
  
  const getX = (index) => padding + (index * ((width - padding * 2) / (data.length - 1)));
  const getY = (value) => height - padding - (value / maxY) * (height - padding * 2);

  const pointsViews = data.map((d, i) => `${getX(i)},${getY(d.views)}`).join(' ');
  const pointsDownloads = data.map((d, i) => `${getX(i)},${getY(d.downloads)}`).join(' ');

  const areaViews = `${pointsViews} ${getX(data.length - 1)},${height - padding} ${getX(0)},${height - padding}`;
  const areaDownloads = `${pointsDownloads} ${getX(data.length - 1)},${height - padding} ${getX(0)},${height - padding}`;

  return (
    <div className="w-full overflow-x-auto pb-2">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full min-w-[600px]">
        {/* Grid Lines */}
        {[0, 20, 40, 60].map((val, i) => (
          <line 
            key={i} 
            x1={padding} 
            y1={getY(val)} 
            x2={width - padding} 
            y2={getY(val)} 
            stroke="#F3F4F6" 
            strokeWidth="1" 
            strokeDasharray="4 4"
          />
        ))}
        
        {/* Y Labels */}
        {[0, 10, 20, 30, 40, 50, 60].map((val, i) => (
          <text key={i} x={10} y={getY(val) + 4} className="text-[10px] font-medium fill-gray-400">{val}</text>
        ))}

        {/* X Labels */}
        {data.map((d, i) => (
          <text key={i} x={getX(i)} y={height - 15} textAnchor="middle" className="text-[10px] font-medium fill-gray-400">{d.date}</text>
        ))}

        <defs>
          {/* Purple Gradient (Views) */}
          <linearGradient id="gradViews" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#818CF8" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#818CF8" stopOpacity="0" />
          </linearGradient>
          {/* Pink Gradient (Downloads) */}
          <linearGradient id="gradDownloads" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F472B6" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#F472B6" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path d={areaViews} fill="url(#gradViews)" />
        <path d={areaDownloads} fill="url(#gradDownloads)" />

        <polyline points={pointsViews} fill="none" stroke="#818CF8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={pointsDownloads} fill="none" stroke="#F472B6" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Data Points - Only show for specific indices to reduce clutter if needed, or all */}
        {data.map((d, i) => (
          <g key={i}>
            <circle cx={getX(i)} cy={getY(d.views)} r="4" fill="white" stroke="#818CF8" strokeWidth="2" />
            <circle cx={getX(i)} cy={getY(d.downloads)} r="4" fill="white" stroke="#F472B6" strokeWidth="2" />
          </g>
        ))}
      </svg>
      
      <div className="flex justify-center gap-8 mt-1">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <div className="w-2.5 h-2.5 border-2 border-[#818CF8] bg-[#E0E7FF] rounded-full"></div>
          Views
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
          <div className="w-2.5 h-2.5 border-2 border-[#F472B6] bg-[#FCE7F3] rounded-full"></div>
          Downloads
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---

export default function CrownSyncApp() {
  const [currentView, setCurrentView] = useState('grid'); 
  const [activeNav, setActiveNav] = useState('Brand Assets');
  const [selectedCollection, setSelectedCollection] = useState(null);

  const handleNavClick = (navItem) => {
    setActiveNav(navItem);
    if (navItem === 'Brand Assets') setCurrentView('grid');
    else if (navItem === 'Analytics') setCurrentView('analytics');
    else setCurrentView('placeholder');
  };

  const openCollection = (collection) => {
    setSelectedCollection(collection);
    setCurrentView('detail');
  };

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB] text-slate-800 font-sans overflow-hidden antialiased">
      <FontStyles />
      
      {/* SIDEBAR */}
      <aside className="w-[260px] bg-white border-r border-gray-200 flex flex-col flex-shrink-0 z-20 shadow-[1px_0_4px_rgba(0,0,0,0.02)]">
        <div className="p-6 mb-2">
          <div className="flex items-center gap-3 font-bold text-xl text-slate-900 tracking-tight">
            <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-blue-200 shadow-lg">
              <span className="text-lg">C</span>
            </div>
            CrownSync AI
          </div>
        </div>

        <nav className="flex-1 py-2 space-y-1 overflow-y-auto">
          <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeNav === 'Dashboard'} onClick={() => handleNavClick('Dashboard')} />
          <SidebarItem icon={Briefcase} label="Brand Assets" active={activeNav === 'Brand Assets'} onClick={() => handleNavClick('Brand Assets')} />
          <SidebarItem icon={Megaphone} label="Campaign" active={activeNav === 'Campaign'} onClick={() => handleNavClick('Campaign')} />
          <SidebarItem icon={Users} label="Retailers Management" active={activeNav === 'Retailers Management'} onClick={() => handleNavClick('Retailers Management')} />
          <SidebarItem icon={BarChart3} label="Analytics" active={activeNav === 'Analytics'} onClick={() => handleNavClick('Analytics')} />
          <SidebarItem icon={Settings} label="Settings" active={activeNav === 'Settings'} onClick={() => handleNavClick('Settings')} />
        </nav>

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

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col overflow-hidden relative bg-[#F9FAFB]">
        
        {/* TOP HEADER */}
        <header className="h-[72px] bg-white border-b border-gray-200 flex items-center justify-between px-8 flex-shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.02)] z-10">
          {/* Breadcrumbs */}
          <div className="flex items-center text-sm text-slate-500 font-medium">
            <span 
              className="hover:text-blue-600 cursor-pointer transition-colors" 
              onClick={() => handleNavClick('Dashboard')}
            >
              Home
            </span>
            <ChevronRight size={14} className="mx-2 text-slate-300" />
            <span 
              className={`transition-colors ${currentView === 'grid' || currentView === 'list' ? 'text-slate-900 font-semibold' : 'hover:text-blue-600 cursor-pointer'}`}
              onClick={() => handleNavClick('Brand Assets')}
            >
              Brand Assets
            </span>
            {(currentView === 'detail' || currentView === 'analytics') && (
              <>
                <ChevronRight size={14} className="mx-2 text-slate-300" />
                <span className={`transition-colors ${currentView === 'detail' ? 'text-slate-900 font-semibold' : 'hover:text-blue-600 cursor-pointer'}`}
                      onClick={() => currentView === 'analytics' && openCollection(selectedCollection)}>
                  {selectedCollection?.name || "Collection Name"}
                </span>
              </>
            )}
            {currentView === 'analytics' && (
              <>
                 <ChevronRight size={14} className="mx-2 text-slate-300" />
                 <span className="text-slate-900 font-semibold">Overview</span>
              </>
            )}
          </div>
          
          {/* Right Actions */}
          <div className="flex items-center gap-5">
            <div className="relative group">
              <Search size={18} className="text-slate-400 group-hover:text-slate-600 transition-colors" />
            </div>
            <div className="w-px h-4 bg-gray-200"></div>
            <div className="relative group">
              <Settings size={18} className="text-slate-400 group-hover:text-slate-600 transition-colors" />
            </div>
          </div>
        </header>

        {/* CONTENT SCROLL AREA */}
        <div className="flex-1 overflow-y-auto p-8">
          
          {/* === VIEW: GRID & LIST === */}
          {(currentView === 'grid' || currentView === 'list') && (
            <div className="max-w-[1400px] mx-auto space-y-6">
              
              {/* Page Title & Actions */}
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">Brand Assets</h1>
                  <p className="text-slate-500 text-sm max-w-2xl">Manage your brand collections and digital assets in one centralized hub.</p>
                </div>
                <button className="bg-blue-600 text-white px-6 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 active:scale-95 transition-all shadow-sm flex items-center gap-2 whitespace-nowrap">
                  <Plus size={18} strokeWidth={2.5} /> Create New
                </button>
              </div>

              {/* Large Search Box */}
              <div className="relative">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={24} />
                <input 
                  type="text" 
                  placeholder="Search collections by name, tag, or date..." 
                  className="w-full pl-14 pr-4 py-4 bg-white border border-gray-200 rounded-2xl text-lg font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-[0_4px_12px_rgba(0,0,0,0.03)] transition-all placeholder:text-slate-400" 
                />
              </div>

              {/* Filter & View Toggle Toolbar */}
              <div className="flex flex-wrap gap-4 justify-between items-center bg-white p-1.5 rounded-2xl border border-gray-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                <div className="flex items-center gap-2 px-3">
                  <button className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-gray-50 hover:text-slate-900 transition-colors flex items-center gap-2">
                    Update Time <Filter size={14} />
                  </button>
                  <div className="w-px h-4 bg-gray-200"></div>
                  <button className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-gray-50 hover:text-slate-900 transition-colors flex items-center gap-2">
                    All Status <Filter size={14} />
                  </button>
                </div>
                
                <div className="flex items-center gap-1 bg-gray-100/80 p-1 rounded-xl">
                  <button 
                    onClick={() => setCurrentView('grid')}
                    className={`p-2 rounded-lg transition-all duration-200 ${currentView === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <Grid size={18} />
                  </button>
                  <button 
                     onClick={() => setCurrentView('list')}
                     className={`p-2 rounded-lg transition-all duration-200 ${currentView === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <ListIcon size={18} />
                  </button>
                </div>
              </div>

              {/* GRID VIEW RENDER */}
              {currentView === 'grid' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                  {COLLECTIONS.map((col) => (
                    <div 
                      key={col.id} 
                      onClick={() => openCollection(col)}
                      className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-[0_2px_4px_rgba(0,0,0,0.02)] hover:shadow-[0_12px_24px_rgba(0,0,0,0.06)] hover:border-blue-200 transition-all duration-300 group cursor-pointer flex flex-col"
                    >
                      <div className="relative h-52 bg-slate-50 flex items-center justify-center overflow-hidden p-6">
                        <img 
                          src={col.image} 
                          alt={col.name} 
                          className="object-contain w-full h-full mix-blend-multiply group-hover:scale-110 transition-transform duration-500 ease-out" 
                        />
                        <div className="absolute top-3 right-3">
                          <StatusBadge status={col.status} />
                        </div>
                      </div>
                      
                      <div className="p-5 flex flex-col flex-1">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-bold text-slate-900 text-lg">{col.name}</h3>
                            <div className="flex items-center gap-2 mt-1.5 text-xs font-medium text-slate-400">
                              <Calendar size={12} />
                              <span>{col.date}</span>
                            </div>
                          </div>
                          <button className="text-slate-300 hover:text-slate-600 transition-colors p-1">
                            <MoreHorizontal size={20} />
                          </button>
                        </div>
                        
                        <div className="mt-auto pt-5 flex items-center justify-between">
                           <div className="flex items-center -space-x-2">
                             {[1,2].map((_, i) => (
                               <div key={i} className="w-7 h-7 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-[8px] text-slate-500 font-bold overflow-hidden">
                                 <img src={`https://i.pravatar.cc/100?img=${10+i}`} className="w-full h-full object-cover" />
                               </div>
                             ))}
                           </div>
                           <div className="text-[10px] font-bold tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md uppercase border border-blue-100/50">ROLEX</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* LIST VIEW RENDER */}
              {currentView === 'list' && (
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
                      {COLLECTIONS.map((col) => (
                        <tr key={col.id} className="group hover:bg-slate-50 transition-colors cursor-pointer" onClick={() => openCollection(col)}>
                          <td className="px-6 py-4">
                             <div className="flex items-center gap-4">
                               <div className="w-10 h-10 rounded-lg bg-slate-100 border border-gray-200 overflow-hidden p-1">
                                  <img src={col.image} className="w-full h-full object-contain mix-blend-multiply" />
                               </div>
                               <span className="font-semibold text-slate-900">{col.name}</span>
                             </div>
                          </td>
                          <td className="px-6 py-4"><StatusBadge status={col.status} /></td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-6 h-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center text-[10px] font-bold">OS</div>
                              <span className="text-slate-600">Oliver Smith</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-center text-slate-600 font-medium">294</td>
                          <td className="px-6 py-4 text-center text-slate-600 font-medium">193</td>
                          <td className="px-6 py-4 text-right text-slate-500 tabular-nums">{col.date}</td>
                          <td className="px-6 py-4 text-right">
                            <button className="text-slate-300 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-all">
                              <MoreHorizontal size={18} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {/* Pagination Footer */}
                  <div className="p-4 flex justify-between items-center border-t border-gray-100 bg-gray-50/30">
                     <span className="text-xs font-medium text-slate-500">Showing 1-5 of 50 items</span>
                     <div className="flex gap-2">
                       <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-slate-400 hover:border-gray-300 hover:text-slate-600 text-xs transition-colors">&lt;</button>
                       <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-600 text-white text-xs font-semibold shadow-sm">1</button>
                       <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-slate-600 hover:bg-gray-50 text-xs font-medium transition-colors">2</button>
                       <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white text-slate-400 hover:border-gray-300 hover:text-slate-600 text-xs transition-colors">&gt;</button>
                     </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* === VIEW: COLLECTION DETAIL === */}
          {currentView === 'detail' && (
            <div className="max-w-[1200px] mx-auto space-y-8">
              {/* Detail Header */}
              <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                <div className="flex flex-col lg:flex-row justify-between items-start gap-6">
                  <div className="flex gap-6">
                     <div className="w-24 h-24 rounded-xl bg-slate-50 border border-gray-200 flex-shrink-0 overflow-hidden p-2">
                        <img src={selectedCollection?.image} className="w-full h-full object-contain mix-blend-multiply" />
                     </div>
                     <div>
                       <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-4">
                         {selectedCollection?.name || "Collection Name"}
                         <StatusBadge status={selectedCollection?.status || "Valid Indefinitely"} />
                       </h1>
                       <p className="text-slate-500 mt-3 leading-relaxed max-w-2xl">
                         Here is the collection's description. This is a comprehensive set of digital assets tailored for the {selectedCollection?.name} launch campaign.
                       </p>
                       <div className="flex items-center gap-6 mt-5 text-xs font-medium text-slate-400">
                         <div className="flex items-center gap-1.5"><Calendar size={14}/> Created: 05/05/2025</div>
                         <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
                         <div className="flex items-center gap-1.5"><Users size={14}/> By Admin</div>
                       </div>
                     </div>
                  </div>
                  <div className="flex gap-3 w-full lg:w-auto">
                    <button 
                      onClick={() => setCurrentView('analytics')}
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
                  <button className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline">View All</button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {CAMPAIGNS.map(campaign => (
                    <div key={campaign.id} className="bg-white p-5 rounded-xl border border-gray-200 flex items-center justify-between hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group">
                       <div className="flex items-center gap-4">
                         <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${campaign.type === 'Email' ? 'bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white' : 'bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white'}`}>
                           {campaign.type === 'Email' ? <FileText size={22} /> : <Megaphone size={22} />}
                         </div>
                         <div>
                           <h3 className="font-bold text-slate-900 text-sm">{campaign.name}</h3>
                           <p className="text-xs text-slate-500 mt-0.5 font-medium">{campaign.range}</p>
                         </div>
                       </div>
                       <span className="text-[10px] font-bold bg-slate-100 px-2 py-1 rounded text-slate-600 uppercase tracking-wide">{campaign.type}</span>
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
                          <div className="p-1.5 bg-red-50 rounded-lg text-red-500"><FileVideo size={20} /></div> 
                          Video
                        </h3>
                        <span className="text-xs font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded">1/20 files</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                         {ASSET_FILES.filter(f => f.type === 'video').map(file => (
                           <div key={file.id} className="group relative aspect-video bg-slate-900 rounded-xl overflow-hidden cursor-pointer shadow-sm hover:shadow-lg transition-all">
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
                          <div className="p-1.5 bg-purple-50 rounded-lg text-purple-500"><ImageIcon size={20} /></div> 
                          Social Material
                        </h3>
                        <span className="text-xs font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded">1/20 files</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
                         {ASSET_FILES.filter(f => f.type === 'image' && f.name.includes('Social')).map(file => (
                           <div key={file.id} className="group relative aspect-square bg-slate-50 rounded-xl overflow-hidden cursor-pointer border border-gray-100 hover:border-blue-200 hover:shadow-md transition-all">
                              <div className="absolute inset-0 flex items-center justify-center text-slate-300 group-hover:text-purple-400 transition-colors">
                                 <ImageIcon size={36} />
                              </div>
                              <div className="absolute bottom-0 left-0 right-0 p-3 bg-white border-t border-gray-100">
                                <p className="text-slate-700 text-xs font-semibold truncate">{file.name}</p>
                                <p className="text-slate-400 text-[10px] font-medium">{file.size}</p>
                              </div>
                           </div>
                         ))}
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
                          <div className="p-1.5 bg-blue-50 rounded-lg text-blue-500"><ImageIcon size={20} /></div> 
                          Website Banner
                        </h3>
                        <span className="text-xs font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded">1/20 files</span>
                      </div>
                      <div className="grid grid-cols-1 gap-4">
                         <div className="border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-slate-400 h-36 hover:bg-blue-50/30 hover:border-blue-300 transition-all cursor-pointer group">
                           <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                             <UploadCloud size={24} />
                           </div>
                           <span className="text-sm font-medium text-slate-600">Drop files here or click to upload</span>
                           <span className="text-xs text-slate-400 mt-1">Supports JPG, PNG, SVG up to 20MB</span>
                         </div>
                      </div>
                   </div>

                 </div>
              </div>
            </div>
          )}

          {/* === VIEW: ANALYTICS / OVERVIEW === */}
          {currentView === 'analytics' && (
            <div className="max-w-[1200px] mx-auto space-y-6">
               <div className="flex items-center gap-2 mb-2">
                 <button onClick={() => openCollection(selectedCollection || COLLECTIONS[0])} className="group text-slate-500 hover:text-slate-800 flex items-center gap-2 text-sm font-medium transition-colors">
                   <div className="w-6 h-6 rounded-full bg-white border border-gray-200 flex items-center justify-center group-hover:border-gray-300"><ArrowLeft size={14} /></div>
                   Back to Collection
                 </button>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left Column: Stats & Chart */}
                  <div className="lg:col-span-2 space-y-6">
                     <div className="grid grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
                           <div className="flex justify-between items-start mb-3">
                             <h3 className="text-slate-500 font-semibold text-sm">Total Views</h3>
                             <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600"><Eye size={20} /></div>
                           </div>
                           <div className="text-4xl font-bold text-slate-900 tracking-tight">283</div>
                           <div className="inline-flex items-center gap-1.5 mt-3 px-2 py-1 bg-green-50 rounded-md">
                             <span className="text-xs font-bold text-green-600">+12.5%</span> 
                             <span className="text-xs font-medium text-slate-400">from last month</span>
                           </div>
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
                           <div className="flex justify-between items-start mb-3">
                             <h3 className="text-slate-500 font-semibold text-sm">Total Downloads</h3>
                             <div className="p-2 bg-pink-50 rounded-lg text-pink-600"><Download size={20} /></div>
                           </div>
                           <div className="text-4xl font-bold text-slate-900 tracking-tight">145</div>
                           <div className="inline-flex items-center gap-1.5 mt-3 px-2 py-1 bg-green-50 rounded-md">
                             <span className="text-xs font-bold text-green-600">+8.2%</span> 
                             <span className="text-xs font-medium text-slate-400">from last month</span>
                           </div>
                        </div>
                     </div>

                     <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-[0_2px_4px_rgba(0,0,0,0.02)]">
                       <div className="flex justify-between items-center mb-8">
                         <h3 className="font-bold text-slate-900 text-lg">Last 7 Days Visit Statistics</h3>
                         <div className="relative">
                            <select className="appearance-none bg-gray-50 border border-gray-200 text-slate-600 text-xs font-semibold rounded-lg pl-3 pr-8 py-2 cursor-pointer hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                              <option>Last 7 Days</option>
                              <option>Last 30 Days</option>
                            </select>
                            <ChevronRight className="absolute right-2 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none" size={12} />
                         </div>
                       </div>
                       <CustomLineChart data={ANALYTICS_DATA} />
                     </div>
                  </div>

                  {/* Right Column: Retailer List */}
                  <div className="bg-white rounded-2xl border border-gray-200 shadow-[0_2px_4px_rgba(0,0,0,0.02)] flex flex-col h-full">
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                      <h3 className="font-bold text-slate-900">Retailer Download Details</h3>
                      <button className="text-blue-600 text-xs font-semibold hover:underline">View All</button>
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
                              <td className={`px-5 py-3.5 text-right font-bold ${parseInt(r.rate) > 80 ? 'text-green-600' : 'text-blue-600'}`}>{r.rate}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
               </div>

               {/* Bottom Section: File Details */}
               <div className="bg-white rounded-2xl border border-gray-200 shadow-[0_2px_4px_rgba(0,0,0,0.02)] overflow-hidden">
                 <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white">
                    <h3 className="font-bold text-slate-900">Downloads Detail</h3>
                    <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
                      <button className="p-1.5 bg-white rounded-md shadow-sm text-slate-800"><ListIcon size={14} /></button>
                      <button className="p-1.5 text-slate-400 hover:text-slate-600"><BarChart3 size={14} /></button>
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
                            <div className={`p-1.5 rounded-md ${file.type === 'video' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'}`}>
                              {file.type === 'video' ? <FileVideo size={16} /> : <ImageIcon size={16} />}
                            </div>
                            {file.name}
                          </td>
                          <td className="px-6 py-4 text-slate-500 font-medium">{file.size}</td>
                          <td className="px-6 py-4 text-slate-600 font-semibold">48</td>
                          <td className="px-6 py-4 text-right text-slate-400 tabular-nums">{file.updated}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
               </div>
            </div>
          )}

          {/* PLACEHOLDER */}
          {currentView === 'placeholder' && (
             <div className="flex flex-col items-center justify-center h-full text-slate-300">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6 animate-pulse">
                   <Settings size={40} className="text-gray-300" />
                </div>
                <h2 className="text-2xl font-bold text-slate-400">Coming Soon</h2>
                <p className="text-slate-400 mt-2 font-medium">The {activeNav} module is under development.</p>
             </div>
          )}

        </div>
      </main>
    </div>
  );
}