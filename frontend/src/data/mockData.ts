import { Collection, AssetFile, Campaign, RetailerStats, AnalyticsDataPoint } from '../types';

export const COLLECTIONS: Collection[] = [
  {
    id: 1,
    name: 'Land-Dweller',
    status: 'Valid Indefinitely',
    date: '05/05/2025',
    image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&q=80&w=400',
    type: 'watch',
    createdBy: 'Oliver Smith',
  },
  {
    id: 2,
    name: 'Day-Date',
    status: 'Expired',
    date: '07/31/2025',
    image: 'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?auto=format&fit=crop&q=80&w=400',
    type: 'watch',
    createdBy: 'Admin',
  },
  {
    id: 3,
    name: 'Sky-Dweller',
    status: '07/31/2025',
    date: '07/31/2025',
    image: 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&q=80&w=400',
    type: 'watch',
    createdBy: 'Admin',
  },
  {
    id: 4,
    name: 'Submariner',
    status: 'Valid Indefinitely',
    date: '08/15/2025',
    image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&q=80&w=400',
    type: 'watch',
    createdBy: 'Sophia Johnson',
  },
  {
    id: 5,
    name: 'Yacht-Master',
    status: 'Valid Indefinitely',
    date: '09/01/2025',
    image: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&q=80&w=400',
    type: 'watch',
    createdBy: 'Admin',
  },
];

export const ASSET_FILES: AssetFile[] = [
  { id: 1, name: 'Campaign Video 4K', type: 'video', size: '108MB', updated: '05/04/2025', downloads: 48 },
  { id: 2, name: 'Social Post Square', type: 'image', size: '4MB', updated: '05/04/2025', downloads: 32 },
  { id: 3, name: 'Website Banner Main', type: 'image', size: '12MB', updated: '05/05/2025', downloads: 56 },
  { id: 4, name: 'Product Brochure', type: 'document', size: '8MB', updated: '05/03/2025', downloads: 24 },
];

export const CAMPAIGNS: Campaign[] = [
  { id: 1, name: 'Holiday Season', type: 'Email', range: 'May 1 - Jun 30, 2025', status: 'Active' },
  { id: 2, name: 'Celebrate Easter Day', type: 'SMS', range: 'Apr 14 - 30, 2025', status: 'Completed' },
  { id: 3, name: 'Summer Collection', type: 'Social', range: 'Jun 1 - Aug 31, 2025', status: 'Scheduled' },
];

export const ANALYTICS_DATA: AnalyticsDataPoint[] = [
  { date: '04 May', views: 12, downloads: 35 },
  { date: '05 May', views: 25, downloads: 58 },
  { date: '06 May', views: 10, downloads: 42 },
  { date: '07 May', views: 30, downloads: 34 },
  { date: '08 May', views: 32, downloads: 39 },
  { date: '09 May', views: 21, downloads: 36 },
  { date: '10 May', views: 39, downloads: 43 },
  { date: '11 May', views: 37, downloads: 45 },
];

export const RETAILERS: RetailerStats[] = [
  { name: 'Oliver Smith', views: 48, downloads: 20, rate: '42.40%', date: '05/04/2025' },
  { name: 'Sophia Johnson', views: 42, downloads: 18, rate: '38.29%', date: '05/04/2025' },
  { name: 'Ethan Brown', views: 36, downloads: 30, rate: '89.20%', date: '05/04/2025' },
  { name: 'Mia Williams', views: 30, downloads: 11, rate: '34.02%', date: '05/04/2025' },
  { name: 'Lucas Jones', views: 29, downloads: 8, rate: '36.47%', date: '05/04/2025' },
  { name: 'Ava Garcia', views: 29, downloads: 8, rate: '36.47%', date: '05/04/2025' },
  { name: 'Noah Martinez', views: 29, downloads: 8, rate: '36.47%', date: '05/04/2025' },
  { name: 'Liam Rodriguez', views: 29, downloads: 8, rate: '36.47%', date: '05/04/2025' },
];
