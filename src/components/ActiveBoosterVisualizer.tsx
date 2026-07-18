import React, { useState, useEffect } from "react";
import { Zap, Play, CheckCircle, Clock } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ActiveBoosterVisualizerProps {
  durationMinutes: number;
  targetViewers: number;
  startTime: string;
  orderId: string;
  status: string;
}

export default function ActiveBoosterVisualizer({ 
  durationMinutes, 
  targetViewers, 
  startTime,
  orderId,
  status
}: ActiveBoosterVisualizerProps) {
  const [progress, setProgress] = useState(0);
  const [currentViewers, setCurrentViewers] = useState(0);
  const [timeLeft, setTimeLeft] = useState("");
  const [isFinished, setIsFinished] = useState(false);

  const isPreparing = status === "Menunggu Diproses" || status === "Sedang Diproses";

  useEffect(() => {
    if (isPreparing) {
      setCurrentViewers(0);
      setTimeLeft("Menyiapkan...");
      setProgress(5);
      return;
    }

    const start = new Date(startTime).getTime();
    const durationMs = durationMinutes * 60 * 1000;
    
    const update = () => {
      const now = new Date().getTime();
      const elapsed = now - start;
      const calculatedProgress = Math.min((elapsed / durationMs) * 100, 100);
      
      setProgress(calculatedProgress);

      if (calculatedProgress >= 100) {
        setIsFinished(true);
        setCurrentViewers(0);
        setTimeLeft("Selesai");
        return;
      }

      // Simulate realistic viewer count
      // Ramps up quickly to target, then fluctuates slightly
      let viewers = 0;
      if (calculatedProgress < 5) {
        viewers = Math.floor((calculatedProgress / 5) * targetViewers);
      } else {
        const fluctuation = (Math.random() - 0.5) * (targetViewers * 0.05);
        viewers = Math.floor(targetViewers + fluctuation);
      }
      setCurrentViewers(viewers);

      // Time left calculation
      const remainingMs = durationMs - elapsed;
      const mins = Math.floor(remainingMs / 60000);
      const secs = Math.floor((remainingMs % 60000) / 1000);
      setTimeLeft(`${mins}:${secs < 10 ? '0' : ''}${secs}`);
    };

    const interval = setInterval(update, 1000);
    update();

    return () => clearInterval(interval);
  }, [startTime, durationMinutes, targetViewers]);

  return (
    <div className="mt-4 p-4 rounded-2xl bg-zinc-950/50 border border-brand-orange/20 relative overflow-hidden group">
      {/* Background Pulse */}
      <div className="absolute inset-0 bg-brand-orange/5 animate-pulse pointer-events-none"></div>
      
      <div className="relative z-10 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-orange/20 flex items-center justify-center">
              <Zap className={`w-4 h-4 text-brand-orange ${!isFinished && !isPreparing ? 'animate-bounce' : ''} ${isPreparing ? 'animate-spin' : ''}`} />
            </div>
            <div>
              <p className="text-[10px] font-black text-brand-orange uppercase tracking-widest">
                {isPreparing ? "Menyiapkan Sistem" : isFinished ? "Sesi Selesai" : "Booster Sedang Aktif"}
              </p>
              <h5 className="text-sm font-bold text-white">Live Viewer Booster</h5>
            </div>
          </div>

          <div className="text-right">
            <p className="text-[10px] font-bold text-zinc-500 uppercase">{isPreparing ? "Status" : "Sisa Waktu"}</p>
            <p className={`text-sm font-mono font-bold ${isFinished || isPreparing ? 'text-zinc-500' : 'text-white text-neon'}`}>
              {timeLeft}
            </p>
          </div>
        </div>

        {/* Progress Bar Container */}
        <div className="space-y-2">
          <div className="flex justify-between items-end">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isFinished ? 'bg-zinc-500' : isPreparing ? 'bg-blue-400' : 'bg-emerald-400'}`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${isFinished ? 'bg-zinc-500' : isPreparing ? 'bg-blue-500' : 'bg-emerald-500'}`}></span>
              </span>
              <span className={`text-[11px] font-bold ${isFinished ? 'text-zinc-500' : isPreparing ? 'text-blue-400' : 'text-emerald-400'}`}>
                {isPreparing ? "Antrian Server..." : isFinished ? "Sesi Berakhir" : `${currentViewers.toLocaleString()} Penonton Aktif`}
              </span>
            </div>
            <span className="text-[10px] font-mono text-zinc-500 font-bold">{Math.floor(progress)}%</span>
          </div>

          <div className="h-2 w-full bg-zinc-900 rounded-full overflow-hidden border border-white/5">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ type: "spring", bounce: 0, duration: 1 }}
              className={`h-full relative ${isFinished ? 'bg-zinc-700' : isPreparing ? 'bg-blue-500 animate-pulse' : 'bg-gradient-to-r from-brand-orange to-amber-400'}`}
            >
              {!isFinished && !isPreparing && (
                <div className="absolute top-0 right-0 h-full w-4 bg-white/30 blur-sm"></div>
              )}
            </motion.div>
          </div>
        </div>

        {(!isFinished || isPreparing) && (
          <div className="flex items-center gap-3 py-2 px-3 bg-white/5 rounded-xl border border-white/5">
            <div className="flex -space-x-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="w-5 h-5 rounded-full border border-zinc-950 bg-zinc-800 overflow-hidden">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${orderId}-${i}`} alt="user" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
            <p className="text-[10px] text-zinc-400 font-medium">
              {isPreparing 
                ? "Sistem sedang mengalokasikan server untuk username Anda..." 
                : "Sistem sedang mengirim penonton ke link Anda secara berkala..."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
