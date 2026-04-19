'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { AlertTriangle, Shield, Clock, ExternalLink, Download, ArrowRight, Eye, Trash2, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        // Fetch all assets and flatten their alerts
        const res = await api.get('/assets');
        const allAlerts = res.data.flatMap((asset: any) => 
          asset.alerts.map((alert: any) => ({
            ...alert,
            assetTitle: asset.title,
            assetType: asset.type,
            assetPath: asset.path
          }))
        ).sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        
        setAlerts(allAlerts);
      } catch (err) {
        console.error('Failed to fetch alerts');
      } finally {
        setLoading(false);
      }
    };
    fetchAlerts();
  }, []);

  const handleDownloadDMCA = async (alertId: string) => {
    try {
      const response = await api.get(`/alerts/${alertId}/dmca`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `DMCA_Notice_${alertId}.pdf`);
      document.body.appendChild(link);
      link.click();
    } catch (err) {
      alert('Failed to generate DMCA PDF');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white md:ml-64 p-8">
      <header className="mb-12">
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <AlertTriangle className="text-red-500" />
          Security Alerts
        </h1>
        <p className="text-slate-400 mt-2">Detected potential copyright infringements and leaks.</p>
      </header>

      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 rounded-3xl bg-slate-900/30 border border-slate-800 animate-pulse" />
          ))}
        </div>
      ) : alerts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 bg-slate-900/20 rounded-3xl border border-dashed border-slate-800">
          <div className="w-20 h-20 rounded-2xl bg-green-500/10 flex items-center justify-center mb-6">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-xl font-bold">No threats detected</h2>
          <p className="text-slate-500 mt-2 max-w-xs text-center">Your digital assets are currently secure. DocAuth is monitoring the web for matches.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {alerts.map((alert, i) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="group bg-slate-900/40 border border-slate-800 rounded-3xl p-6 hover:border-red-500/30 transition-all flex flex-col md:flex-row items-start md:items-center gap-6"
            >
              {/* Asset Preview */}
              <div className="w-24 h-24 rounded-2xl bg-slate-950 overflow-hidden border border-slate-800 flex-shrink-0">
                {alert.assetType === 'image' ? (
                  <img 
                    src={`http://localhost:4000/uploads/${alert.assetPath}`} 
                    className="w-full h-full object-cover"
                    alt=""
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <AlertTriangle className="w-8 h-8 text-red-500/50" />
                  </div>
                )}
              </div>

              {/* Alert Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <span className="bg-red-500/10 text-red-500 text-[10px] font-black px-2 py-0.5 rounded-full border border-red-500/20">
                    CRITICAL MATCH
                  </span>
                  <span className="text-slate-500 text-xs flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {new Date(alert.createdAt).toLocaleString()}
                  </span>
                </div>
                <h3 className="text-lg font-bold truncate">Potential Leak: {alert.assetTitle}</h3>
                <p className="text-sm text-slate-400 mt-1 flex items-center gap-1">
                  Detected at: <span className="text-blue-500 underline truncate">{alert.sourceUrl}</span>
                </p>
                
                <div className="mt-4 flex items-center gap-6">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Similarity</span>
                    <span className="text-xl font-black text-red-500">{alert.similarity}%</span>
                  </div>
                  <div className="h-8 w-px bg-slate-800" />
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Status</span>
                    <span className="text-xs font-bold text-amber-500 flex items-center gap-1 mt-1">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      UNRESOLVED
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-2 w-full md:w-auto">
                <Link
                  href={`/assets/${alert.assetId}`}
                  className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
                >
                  <Eye className="w-4 h-4" />
                  View Asset
                </Link>
                <button
                  onClick={() => handleDownloadDMCA(alert.id)}
                  className="bg-white text-slate-950 hover:bg-slate-200 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  DMCA Notice
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
