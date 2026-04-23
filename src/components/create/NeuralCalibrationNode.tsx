"use client";

import React from 'react';
import { useIntelligenceStore } from '@/lib/intelligence-store';
import { useSocialSync } from '@/hooks/useSocialSync';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, 
  Activity, 
  CheckCircle2, 
  ChevronRight,
  RefreshCcw,
  AlertCircle
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function NeuralCalibrationNode() {
  const { dna, isSyncing, setDNA, setSyncing, setError } = useIntelligenceStore();
  const { platforms, checkAllStatus } = useSocialSync();
  const [manualHandle, setManualHandle] = React.useState('');

  const instagram = platforms['instagram'];
  const handle = instagram?.metrics?.username || manualHandle;

  React.useEffect(() => {
    checkAllStatus();
  }, [checkAllStatus]);

  const handleSync = async () => {
    const targetHandle = handle;
    if (!targetHandle) {
      toast.error("Protocol Error: No Social Handle Detected");
      return;
    }
    
    setSyncing(true);
    try {
      const res = await fetch('/api/creator/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ handle: targetHandle }),
      });
      
      if (!res.ok) throw new Error("Synchronization Sequence Failed");
      
      const data = await res.json();
      setDNA(data);
      toast.success("Strategic Resonance Synchronized");
    } catch (err: any) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="industrial-card p-8 border-indigo-500/10 space-y-8 min-h-[320px] flex flex-col group">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <span className="section-label">Neural Calibration</span>
          <h3 className="text-xl font-bold text-white uppercase tracking-tighter italic">Strategic Node</h3>
        </div>
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-md border text-[9px] font-black uppercase tracking-widest transition-all ${
          dna ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.2)]' : 'bg-slate-900 border-slate-800 text-slate-500'
        }`}>
          {dna ? 'Sync Verified' : 'Awaiting Data'}
        </div>
      </div>

      <div className="flex-1 space-y-6">
        <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
          Inject real-time performance intelligence from your social infrastructure. 
          The engine will synthesize your historical resonance patterns to calibrate 
          the current creation sequence.
        </p>

        <AnimatePresence mode="wait">
          {!dna ? (
            <motion.div 
              key="uncalibrated"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              className="space-y-4"
            >
              {!instagram?.connected && (
                <div className="relative group/input">
                  <input 
                    type="text" 
                    value={manualHandle}
                    onChange={(e) => setManualHandle(e.target.value)}
                    placeholder="@instagram_handle"
                    className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500/50 transition-all placeholder:text-slate-700"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 opacity-50">
                    <Activity className="w-3 h-3 text-slate-700" />
                  </div>
                </div>
              )}
              
              <button 
                onClick={handleSync}
                disabled={isSyncing || (!handle && !instagram?.connected)}
                className="w-full h-12 bg-white text-black font-black text-[10px] uppercase tracking-[0.2em] rounded-xl hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-xl flex items-center justify-center gap-3 overflow-hidden"
              >
                {isSyncing ? (
                  <>
                    <RefreshCcw className="w-4 h-4 animate-spin" />
                    <span>Analyzing Pulse...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-3 h-3 fill-black" />
                    <span>Run Bio-Synthesis</span>
                  </>
                )}
              </button>
            </motion.div>
          ) : (
            <motion.div 
              key="calibrated"
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-5 rounded-xl bg-indigo-500/5 border border-indigo-500/10 space-y-6"
            >
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-lg font-black text-white uppercase shadow-lg shadow-indigo-500/20">
                   {handle?.[0] || 'U'}
                 </div>
                 <div className="flex-1">
                   <p className="text-sm font-black text-white uppercase tracking-tighter">@{handle}</p>
                   <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">Resonance Active</p>
                 </div>
                 <button 
                   onClick={handleSync}
                   disabled={isSyncing}
                   className="p-2 hover:bg-white/5 rounded-lg transition-colors border border-white/5 text-slate-500 hover:text-white"
                 >
                   <RefreshCcw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-indigo-400' : ''}`} />
                 </button>
              </div>

              <div className="grid grid-cols-2 gap-3 pb-2">
                 <div className="space-y-1">
                   <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Tone Vector</span>
                   <p className="text-[11px] font-bold text-white truncate">{dna.toneVoice}</p>
                 </div>
                 <div className="space-y-1">
                   <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Primary Hook</span>
                   <p className="text-[11px] font-bold text-white truncate">{dna.hookStyles[0]?.type || 'Standard'}</p>
                 </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="pt-4 border-t border-slate-800/40 flex items-center justify-between text-[9px] font-black uppercase tracking-widest">
        <span className="text-slate-600">Calibration Progress</span>
        <span className={dna ? 'text-indigo-400' : 'text-slate-700'}>{dna ? '100%' : '0%'}</span>
      </div>
    </div>
  );
}
