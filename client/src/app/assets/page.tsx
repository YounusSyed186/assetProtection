'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Shield, List, Search, Filter, Image as ImageIcon, Film, Clock, AlertTriangle, ExternalLink, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function AssetsPage() {
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchAssets = async () => {
      try {
        const res = await api.get('/assets');
        setAssets(res.data);
      } catch (err) {
        console.error('Failed to fetch assets');
      } finally {
        setLoading(false);
      }
    };
    fetchAssets();
  }, []);

  const filteredAssets = assets.filter(a => filter === 'all' || a.type === filter);

  return (
    <div className="min-h-screen bg-slate-950 text-white md:ml-64 p-8">
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <List className="text-purple-500" />
            My Protected Assets
          </h1>
          <p className="text-slate-400 mt-2">Manage your digital content and monitor fingerprinting status.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-900/50 p-1 rounded-xl border border-slate-800">
            <button 
              onClick={() => setFilter('all')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === 'all' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-white'}`}
            >
              All
            </button>
            <button 
              onClick={() => setFilter('image')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === 'image' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-white'}`}
            >
              Images
            </button>
            <button 
              onClick={() => setFilter('video')}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${filter === 'video' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-white'}`}
            >
              Videos
            </button>
          </div>
          <Link 
            href="/upload"
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-500/20"
          >
            Upload New
          </Link>
        </div>
      </header>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-64 rounded-3xl bg-slate-900/30 border border-slate-800 animate-pulse" />
          ))}
        </div>
      ) : filteredAssets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-slate-900/20 rounded-3xl border border-dashed border-slate-800">
          <div className="w-20 h-20 rounded-2xl bg-slate-800/50 flex items-center justify-center mb-6">
            <ImageIcon className="w-10 h-10 text-slate-600" />
          </div>
          <h2 className="text-xl font-bold">No assets found</h2>
          <p className="text-slate-500 mt-2 max-w-xs text-center">Start by uploading your first digital asset to secure it with DocAuth protection.</p>
          <Link href="/upload" className="mt-8 text-blue-500 font-bold hover:underline">Upload something now</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredAssets.map((asset, i) => (
            <motion.div
              key={asset.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="group bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden hover:border-slate-700 hover:bg-slate-900/60 transition-all flex flex-col"
            >
              <div className="aspect-video relative overflow-hidden bg-slate-950">
                {asset.type === 'image' ? (
                  <img 
                    src={`http://localhost:4000/api/assets/${asset.id}/view?token=${typeof window !== 'undefined' ? localStorage.getItem('token') : ''}`} 
                    alt={asset.title}
                    className="w-full h-full object-cover opacity-80 group-hover:scale-110 group-hover:opacity-100 transition-all duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-slate-800/50">
                    <Film className="w-12 h-12 text-slate-600" />
                  </div>
                )}
                <div className="absolute top-4 right-4 flex gap-2">
                  {asset.alerts?.length > 0 && (
                    <div className="bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded-md flex items-center gap-1 shadow-lg animate-bounce">
                      <AlertTriangle className="w-3 h-3" /> {asset.alerts.length} ALERTS
                    </div>
                  )}
                  <div className="bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded-md border border-slate-700">
                    {asset.type.toUpperCase()}
                  </div>
                </div>
              </div>
              
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-xl font-bold mb-1 truncate">{asset.title}</h3>
                <div className="flex items-center gap-4 text-xs text-slate-500 mb-6">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(asset.createdAt).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-blue-500" />
                    {asset.fingerprints?.length || 0} Hash Points
                  </div>
                </div>

                <div className="mt-auto pt-4 border-t border-slate-800/50 flex items-center justify-between">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${asset.fingerprints?.length > 0 ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-amber-500/10 text-amber-500 border-amber-500/20 animate-pulse'}`}>
                    {asset.fingerprints?.length > 0 ? 'SECURED' : 'PROCESSING'}
                  </span>
                  <Link 
                    href={`/assets/${asset.id}`}
                    className="text-slate-400 hover:text-white transition-colors p-2 hover:bg-slate-800 rounded-xl"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
