'use client';

import React, { useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { Upload, File, X, CheckCircle, AlertCircle, Loader2, Image as ImageIcon, Film, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const router = useRouter();

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      const allowed = ['image/jpeg', 'image/png', 'video/mp4'];
      if (allowed.includes(droppedFile.type)) {
        setFile(droppedFile);
        if (!title) setTitle(droppedFile.name.split('.')[0]);
      } else {
        setError('Only JPG, PNG and MP4 files are supported.');
      }
    }
  }, [title]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      if (!title) setTitle(e.target.files[0].name.split('.')[0]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title) return;

    setIsUploading(true);
    setError('');
    setProgress(10);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('title', title);

      setProgress(30);
      const res = await api.post('/assets/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 100));
          setProgress(30 + (percent * 0.7));
        }
      });

      setProgress(100);
      setTimeout(() => router.push('/assets'), 1000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Upload failed');
      setIsUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white md:ml-64 p-8">
      <div className="max-w-3xl mx-auto">
        <header className="mb-12">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Upload className="text-blue-500" />
            Protect New Asset
          </h1>
          <p className="text-slate-400 mt-2">Upload your media to generate unique AI fingerprints and secure it with dynamic watermarks.</p>
        </header>

        <form onSubmit={handleUpload} className="space-y-8">
          {/* File Drop Zone */}
          <div 
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`
              relative h-80 rounded-3xl border-2 border-dashed transition-all flex flex-col items-center justify-center p-8 text-center
              ${isDragging ? 'border-blue-500 bg-blue-500/10 scale-[1.02]' : 'border-slate-800 bg-slate-900/30 hover:bg-slate-900/50'}
              ${file ? 'border-solid border-blue-500/50' : ''}
            `}
          >
            <input 
              type="file" 
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
              accept="image/*,video/mp4"
            />
            
            <AnimatePresence mode="wait">
              {!file ? (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex flex-col items-center"
                >
                  <div className="w-20 h-20 rounded-2xl bg-slate-800 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Upload className="w-10 h-10 text-slate-400" />
                  </div>
                  <h3 className="text-xl font-bold">Drop your file here</h3>
                  <p className="text-slate-500 mt-2">or click to browse from your device</p>
                  <div className="mt-6 flex gap-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-800/50 px-3 py-1.5 rounded-full">
                      <ImageIcon className="w-3 h-3" /> Images
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-800/50 px-3 py-1.5 rounded-full">
                      <Film className="w-3 h-3" /> Videos
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="selected"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center w-full"
                >
                  <div className="w-20 h-20 rounded-2xl bg-blue-500/20 flex items-center justify-center mb-4 text-blue-500">
                    {file.type.startsWith('video') ? <Film className="w-10 h-10" /> : <ImageIcon className="w-10 h-10" />}
                  </div>
                  <h3 className="text-xl font-bold truncate max-w-xs">{file.name}</h3>
                  <p className="text-blue-500/80 mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB • Ready to secure</p>
                  <button 
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                    className="mt-4 p-2 rounded-full hover:bg-red-500/20 text-slate-500 hover:text-red-500 transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider ml-1">Asset Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl py-4 px-6 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 transition-all"
                placeholder="Give your asset a name"
                required
              />
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-6 py-4 rounded-2xl text-sm flex items-center gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                {error}
              </div>
            )}

            {isUploading ? (
              <div className="space-y-4">
                <div className="h-4 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-gradient-to-r from-blue-600 to-purple-600"
                  />
                </div>
                <div className="flex justify-between items-center text-sm font-medium">
                  <span className="text-blue-500 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {progress < 100 ? 'Securing your asset...' : 'Generating AI fingerprints...'}
                  </span>
                  <span className="text-slate-400">{Math.round(progress)}%</span>
                </div>
              </div>
            ) : (
              <button
                type="submit"
                disabled={!file || !title}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-500/20 flex items-center justify-center gap-3 transition-all active:scale-[0.98]"
              >
                <Shield className="w-6 h-6" />
                Secure and Upload
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
