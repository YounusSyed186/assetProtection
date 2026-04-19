'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { Shield, Upload, List, AlertCircle, LogOut, User } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DashboardPage() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const stats = [
    { label: 'Protected Assets', value: '0', icon: Shield, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Recent Alerts', value: '0', icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-500/10' },
    { label: 'Leak Points', value: '0', icon: List, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 border-r border-slate-800 bg-slate-900/50 backdrop-blur-xl z-20 hidden md:block">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight">DocAuth</span>
        </div>

        <nav className="mt-8 px-4 space-y-2">
          <a href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-600/10 text-blue-500 font-medium">
            <Shield className="w-5 h-5" />
            Dashboard
          </a>
          <a href="/assets" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800/50 hover:text-white transition-all">
            <List className="w-5 h-5" />
            My Assets
          </a>
          <a href="/upload" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800/50 hover:text-white transition-all">
            <Upload className="w-5 h-5" />
            Upload New
          </a>
          <a href="/alerts" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800/50 hover:text-white transition-all">
            <AlertCircle className="w-5 h-5" />
            Security Alerts
          </a>
        </nav>

        <div className="absolute bottom-8 left-0 w-full px-6">
          <button 
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-500 transition-all"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="md:ml-64 p-8">
        <header className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-3xl font-bold">Hello, {user.name} 👋</h2>
            <p className="text-slate-400 mt-1">Here's your asset protection summary</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
              <User className="w-5 h-5 text-slate-400" />
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-3xl bg-slate-900/50 border border-slate-800 backdrop-blur-sm"
            >
              <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-4`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <p className="text-slate-400 text-sm">{stat.label}</p>
              <p className="text-3xl font-bold mt-1 tracking-tight">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Action Needed Section */}
        <section className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/20 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-xl">
            <h3 className="text-xl font-bold">Secure Your First Asset</h3>
            <p className="text-slate-400 mt-2">Upload your creative content now to generate unique AI fingerprints and start monitoring for potential leaks across the web.</p>
          </div>
          <button className="bg-white text-slate-950 font-bold px-8 py-3.5 rounded-2xl hover:bg-slate-200 transition-all flex items-center gap-2 whitespace-nowrap">
            <Upload className="w-5 h-5" />
            Start Uploading
          </button>
        </section>
      </main>
    </div>
  );
}
