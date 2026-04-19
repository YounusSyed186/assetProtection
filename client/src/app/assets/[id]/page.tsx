'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Shield, Clock, AlertTriangle, Download, ChevronLeft, Fingerprint, BarChart3, Activity, Zap, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';

export default function AssetDetailPage() {
  const { id } = useParams();
  const [asset, setAsset] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const router = useRouter();

  const fetchAsset = async () => {
    try {
      const res = await api.get(`/assets/${id}`);
      setAsset(res.data);
    } catch (err) {
      console.error('Failed to fetch asset');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAsset();
  }, [id]);

  const handleSimulate = async () => {
    setSimulating(true);
    try {
      await api.post('/alerts/simulate', {
        assetId: id,
        sourceUrl: `https://mock-piracy-site.com/leak/${Math.floor(Math.random() * 10000)}`,
        similarity: (95 + Math.random() * 5).toFixed(1)
      });
      await fetchAsset();
    } catch (err) {
      console.error('Simulation failed');
    } finally {
      setSimulating(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-slate-950 flex items-center justify-center"><Zap className="w-10 h-10 text-blue-500 animate-pulse" /></div>;
  if (!asset) return <div className="min-h-screen bg-slate-950 flex items-center justify-center">Asset not found</div>;

  return (
    <div className="min-h-screen bg-slate-950 text-white md:ml-64 p-8">
      <Link href="/assets" className="flex items-center gap-2 text-slate-500 hover:text-white mb-8 transition-colors group">
        <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        Back to Assets
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column: Asset Preview & Info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-slate-900/50 border border-slate-800 rounded-3xl overflow-hidden">
            <div className="aspect-video bg-slate-950 flex items-center justify-center relative">
              {asset.type === 'image' ? (
                <img 
                  src={`http://localhost:4000/api/assets/${asset.id}/view?token=${typeof window !== 'undefined' ? localStorage.getItem('token') : ''}`} 
                  className="w-full h-full object-contain"
                  alt={asset.title}
                />
              ) : (
                <div className="flex flex-col items-center">
                  <Shield className="w-16 h-16 text-slate-800 mb-4" />
                  <span className="text-slate-500 font-bold">Video Preview Protected</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent pointer-events-none" />
              <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
                <div>
                  <h1 className="text-3xl font-bold tracking-tight">{asset.title}</h1>
                  <p className="text-slate-400 mt-1 flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4" />
                    Uploaded on {new Date(asset.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="bg-blue-600/20 text-blue-500 text-xs font-black px-3 py-1.5 rounded-xl border border-blue-500/20 flex items-center gap-2">
                  <Shield className="w-4 h-4" /> SECURE
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl bg-slate-900/30 border border-slate-800">
              <div className="flex items-center gap-3 mb-4">
                <Fingerprint className="w-6 h-6 text-purple-500" />
                <h3 className="font-bold">AI Fingerprint</h3>
              </div>
              <div className="space-y-4">
                {asset.fingerprints?.map((f: any, i: number) => (
                  <div key={f.id} className="flex flex-col gap-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Hash Point {i + 1}</span>
                    <code className="bg-slate-950/50 p-3 rounded-xl text-xs text-purple-400 block border border-slate-800 truncate">
                      {f.hash}
                    </code>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-slate-900/30 border border-slate-800">
              <div className="flex items-center gap-3 mb-4">
                <BarChart3 className="w-6 h-6 text-blue-500" />
                <h3 className="font-bold">Protection Analytics</h3>
              </div>
              <div className="space-y-6">
                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-slate-500">Global Coverage</span>
                    <span className="text-blue-400 font-bold">100%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full w-full bg-blue-500" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-slate-500">Hashing Integrity</span>
                    <span className="text-purple-400 font-bold">99.9%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full w-[99%] bg-purple-500" />
                  </div>
                </div>
                <div className="pt-2">
                  <p className="text-xs text-slate-500 leading-relaxed italic">
                    "This asset is actively being monitored by our global scraper network."
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Alerts & Controls */}
        <div className="space-y-8">
          <div className="p-8 rounded-3xl bg-slate-900/50 border border-slate-800 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-[40px] pointer-events-none" />
            <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
              <Activity className="w-6 h-6 text-red-500" />
              Security Incidents
            </h3>
            
            <div className="space-y-4 mb-8">
              {asset.alerts?.length === 0 ? (
                <div className="py-12 flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
                    <Shield className="w-8 h-8 text-slate-600" />
                  </div>
                  <p className="text-slate-500 text-sm">No leaks detected for this asset</p>
                </div>
              ) : (
                asset.alerts.map((alert: any) => (
                  <div key={alert.id} className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex flex-col gap-3">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">CRITICAL LEAK</span>
                      <span className="text-xl font-black text-white">{alert.similarity}%</span>
                    </div>
                    <p className="text-xs text-slate-400 truncate">{alert.sourceUrl}</p>
                    <Link href="/alerts" className="text-[10px] text-red-400 font-bold hover:underline flex items-center gap-1">
                      VIEW FULL REPORT <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                ))
              )}
            </div>

            <button
              onClick={handleSimulate}
              disabled={simulating}
              className="w-full bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
            >
              {simulating ? (
                <Zap className="w-5 h-5 animate-spin text-amber-500" />
              ) : (
                <>
                  <Zap className="w-5 h-5 text-amber-500" />
                  Simulate Leak
                </>
              )}
            </button>
            <p className="text-[10px] text-slate-600 mt-4 text-center px-4 uppercase tracking-tighter">
              Used for testing the piracy detection pipeline and alert notifications
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-blue-600 text-white shadow-xl shadow-blue-500/20">
            <h3 className="text-xl font-bold mb-2">Watermarking</h3>
            <p className="text-blue-100 text-sm mb-6 leading-relaxed">
              Your unique user ID and upload timestamp are dynamically embedded into this asset's metadata and visual layer.
            </p>
            <div className="p-4 bg-white/10 rounded-2xl border border-white/20">
              <div className="flex justify-between text-xs mb-1">
                <span className="opacity-60">Status</span>
                <span className="font-bold">ACTIVE</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="opacity-60">Type</span>
                <span className="font-bold">Invisible Perceptual</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
