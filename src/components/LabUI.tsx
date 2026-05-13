/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Upload, 
  Play, 
  Settings2, 
  ChevronRight, 
  Activity, 
  Ruler, 
  Weight, 
  MoveHorizontal, 
  Zap,
  Info,
  AlertCircle,
  FileVideo,
  Database
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { LabParameters, AnalysisResult, DEFAULT_PARAMS } from '../types';
import { calculateFriction } from '../lib/physicsUtils';
import { analyzePhysicsVideo } from '../services/geminiService';
import { cn } from '../lib/utils';

export default function LabUI() {
  const [params, setParams] = useState<LabParameters>(DEFAULT_PARAMS);
  const [video, setVideo] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideo(file);
      setVideoUrl(URL.createObjectURL(file));
      setResult(null);
      setError(null);
    }
  };

  const handleParamChange = (key: keyof LabParameters, value: string) => {
    setParams(prev => ({
      ...prev,
      [key]: parseFloat(value) || 0
    }));
  };

  const runAnalysis = async () => {
    if (!video) {
      setError("Vui lòng tải lên video trước khi phân tích.");
      return;
    }
    setError(null);
    setIsAnalyzing(true);
    
    try {
      const prompt = `Phân tích video thí nghiệm vật lý này. 
      Thông số: m=${params.mass}kg, Angle=${params.inclineAngle}°, F_pull=${params.pullForce}N, Distance=${params.distance}m.
      
      Nhiệm vụ quan trọng:
      1. Quan sát thời điểm vật bắt đầu "thắng" lực ma sát nghỉ (static friction) để bắt đầu trượt. Hãy xác định chính xác giây thứ mấy vật bắt đầu chuyển động.
      2. Xác định thời gian (giây) vật đi hết quãng đường ${params.distance}m.
      3. Giải thích khoảnh khắc chuyển từ "ma sát nghỉ cực đại" sang "ma sát trượt". Trong video, vật có bị khựng lại hay lực kéo có thay đổi trước khi trượt không?
      4. Phân tích loại ma sát: ma sát trượt, ma sát lăn, hay ma sát nghỉ (nếu vật không di chuyển).
      
      Trả về JSON: {"timeSeconds": 1.25, "frictionType": "ma sát trượt", "observations": "Vật thắng ma sát nghỉ tại 0.45s, quan sát thấy sự rung nhẹ của sợi dây trước khi vật trượt hẳn."}.`;
      
      const aiResponse = await analyzePhysicsVideo(video, prompt);
      
      const jsonMatch = aiResponse.match(/\{.*\}/s);
      if (jsonMatch) {
        const data = JSON.parse(jsonMatch[0]);
        const time = data.timeSeconds;
        const frictionType = data.frictionType || "ma sát trượt";
        
        const finalResult = calculateFriction(params, time, frictionType);
        setResult({
          ...finalResult,
          summary: `${finalResult.summary}\n\n**Nhận xét từ AI Vision:** ${data.observations}`
        });
      } else {
        throw new Error("Không thể trích xuất dữ liệu từ AI.");
      }
    } catch (err: any) {
      console.error(err);
      setError("Đã xảy ra lỗi khi phân tích video: " + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 p-6 selection:bg-indigo-500/30">
      <header className="max-w-[1400px] mx-auto flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Zap className="w-6 h-6 text-white fill-current" />
          </div>
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 tracking-tight">
            FrictionAI <span className="text-indigo-400">Pro</span>
          </h1>
        </div>
        <div className="flex gap-4">
          <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-medium flex items-center gap-2">
            <span className={cn("w-2 h-2 rounded-full", isAnalyzing ? "bg-amber-500 animate-pulse" : "bg-emerald-500")}></span> 
            AI Engine: {isAnalyzing ? "Analyzing" : "Active"}
          </span>
          <div className="text-xs font-mono text-slate-500 items-center hidden sm:flex border border-slate-800 px-3 py-1 rounded-lg">
            SYSTEM_STABLE_v2.4
          </div>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 auto-rows-max lg:auto-rows-[120px]">
        {/* Main Video Box */}
        <div className="md:col-span-8 lg:row-span-4 bg-black/40 rounded-[2rem] border border-slate-800 relative overflow-hidden flex flex-col min-h-[400px]">
          <div className="absolute top-4 left-4 z-10 flex gap-2">
            <span className="px-2 py-1 bg-indigo-600/80 text-[10px] uppercase font-bold rounded tracking-wider text-white backdrop-blur">COMPUTER VISION</span>
            <span className="px-2 py-1 bg-black/60 text-[10px] uppercase font-bold rounded tracking-wider text-slate-300">STATUS: READY</span>
          </div>
          <div className="flex-grow flex items-center justify-center relative bg-[#050505]">
            {videoUrl ? (
              <video ref={videoRef} src={videoUrl} controls className="w-full h-full object-contain" />
            ) : (
              <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all group">
                <div className="w-20 h-20 rounded-full bg-slate-800/50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform border border-slate-700">
                  <Upload className="w-8 h-8 text-indigo-400" />
                </div>
                <span className="text-slate-400 font-medium">Bấm để tải video thí nghiệm</span>
                <span className="text-[10px] text-slate-600 mt-2 uppercase tracking-widest font-mono">MP4 / WEBM / MOV</span>
                <input type="file" className="hidden" accept="video/*" onChange={handleVideoUpload} />
              </label>
            )}
          </div>
          <div className="h-20 bg-slate-900/80 border-t border-slate-800/50 p-4 flex items-center justify-between px-8">
            <div className="flex gap-6 items-center flex-1">
              <button 
                disabled={!video}
                onClick={() => videoRef.current?.play()}
                className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform active:scale-95 disabled:opacity-50"
              >
                <Play className="w-5 h-5 fill-current ml-0.5" />
              </button>
              <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden max-w-md hidden sm:block">
                <div className={cn("h-full bg-indigo-500", !video && "w-0", video && "w-1/3")}></div>
              </div>
            </div>
            <button 
              onClick={() => { setVideo(null); setVideoUrl(null); setResult(null); }}
              className="text-[10px] uppercase font-bold tracking-widest text-slate-500 hover:text-slate-300 px-4"
            >
              Đặt lại
            </button>
          </div>
        </div>

        {/* Input Parameters */}
        <div className="md:col-span-4 lg:row-span-4 bg-slate-800/20 rounded-[2rem] border border-slate-800 p-6 flex flex-col">
          <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-6">Thông số hệ thống</h3>
          <div className="space-y-4 flex-grow overflow-y-auto custom-scrollbar">
            <InputGroup 
              label="Khối lượng vật" unit="kg" 
              value={params.mass} onChange={(v) => handleParamChange('mass', v)} 
              icon={<Weight className="w-3.5 h-3.5" />}
            />
            <div className="grid grid-cols-2 gap-4">
              <InputGroup label="Góc nghiêng" unit="°" value={params.inclineAngle} onChange={(v) => handleParamChange('inclineAngle', v)} icon={<Activity className="w-3.5 h-3.5" />} />
              <InputGroup label="Gia tốc g" unit="m/s²" value={params.gravity} onChange={(v) => handleParamChange('gravity', v)} icon={<Database className="w-3.5 h-3.5" />} />
            </div>
            <InputGroup label="Quãng đường" unit="m" value={params.distance} onChange={(v) => handleParamChange('distance', v)} icon={<Ruler className="w-3.5 h-3.5" />} />
            <InputGroup label="Lực kéo F" unit="N" value={params.pullForce} onChange={(v) => handleParamChange('pullForce', v)} icon={<MoveHorizontal className="w-3.5 h-3.5" />} />
            <InputGroup label="µ Lý thuyết" unit="ref" value={params.theoreticalMu} onChange={(v) => handleParamChange('theoreticalMu', v)} icon={<Info className="w-3.5 h-3.5" />} />
          </div>
          <button 
            disabled={!video || isAnalyzing}
            onClick={runAnalysis}
            className={cn(
              "w-full py-4 rounded-2xl font-bold text-sm mt-6 transition-all shadow-xl flex items-center justify-center gap-2",
              isAnalyzing ? "bg-slate-800 text-slate-500" : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20"
            )}
          >
            {isAnalyzing ? <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" /> : <Play className="w-4 h-4 fill-current" />}
            {isAnalyzing ? "ĐANG XỬ LÝ..." : "PHÂN TÍCH VIDEO"}
          </button>
          {error && <p className="mt-4 text-[10px] text-red-400 font-mono text-center uppercase tracking-wider">{error}</p>}
        </div>

        {/* Results Bento Items */}
        <AnimatePresence mode="wait">
          {result ? (
            <>
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                className="md:col-span-3 lg:row-span-2 bg-indigo-600 rounded-[2rem] p-6 flex flex-col justify-between shadow-lg shadow-indigo-600/10"
              >
                <div className="flex justify-between items-start">
                  <span className="text-indigo-200 text-[10px] font-bold uppercase tracking-widest">Lực ma sát thực</span>
                  <Activity className="w-4 h-4 text-indigo-300/50" />
                </div>
                <div>
                  <span className="text-5xl font-light text-white tracking-tighter">{result.frictionForce}</span>
                  <span className="text-xl ml-1 text-indigo-200 font-mono">N</span>
                </div>
                <div className="text-[10px] text-indigo-100/60 font-mono tracking-tighter">HỆ SỐ µ: {result.frictionCoefficient}</div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
                className="md:col-span-3 lg:row-span-2 bg-slate-800/30 rounded-[2rem] border border-slate-800 p-6 flex flex-col"
              >
                <div className="flex justify-between items-start">
                  <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Phân tích sai số</span>
                  <span className={cn("text-[10px] font-bold uppercase px-2 py-0.5 rounded", result.errorPercentage < 5 ? "text-emerald-400 bg-emerald-400/10" : "text-amber-400 bg-amber-400/10")}>
                    {result.errorPercentage < 5 ? "THẤP" : "TRUNG BÌNH"}
                  </span>
                </div>
                <div className="mt-auto flex flex-col items-center">
                  <span className="text-4xl font-bold text-white tracking-tighter">± {result.errorPercentage}%</span>
                  <div className="w-full h-1 bg-slate-800 rounded-full mt-4 overflow-hidden border border-white/5">
                    <div 
                      className={cn("h-full transition-all duration-1000", result.errorPercentage < 5 ? "bg-emerald-500" : "bg-amber-500")}
                      style={{ width: `${Math.max(5, 100 - result.errorPercentage)}%` }}
                    ></div>
                  </div>
                  <span className="text-[9px] mt-2 text-slate-500 uppercase tracking-widest font-mono">So với µ tham chiếu ({params.theoreticalMu})</span>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
                className="md:col-span-6 lg:row-span-2 bg-slate-800/30 rounded-[2rem] border border-slate-800 p-6 flex flex-col"
              >
                <div className="flex justify-between items-center mb-4">
                  <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Động lực học</span>
                  <div className="flex gap-2 text-[10px] font-mono text-slate-500">
                    <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div> Vận tốc</span>
                    <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div> Vị trí</span>
                  </div>
                </div>
                <div className="flex-grow">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={result.motionData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="gridGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                      <XAxis dataKey="time" hide />
                      <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '10px' }} />
                      <Area type="monotone" dataKey="position" stroke="#10b981" fillOpacity={0} strokeWidth={2} />
                      <Area type="monotone" dataKey="velocity" stroke="#6366f1" fill="url(#gridGrad)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                className="md:col-span-12 bg-slate-800/10 rounded-[2.5rem] border border-slate-800 p-8 mt-4"
              >
                 <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                      <Zap className="w-4 h-4 text-indigo-400" />
                    </div>
                    <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-300">Báo cáo phân tích chuyên sâu</h3>
                 </div>
                 <div className="markdown-body text-slate-400 py-2 border-t border-slate-800/50 pt-6">
                   <Markdown>{result.summary}</Markdown>
                 </div>
              </motion.div>
            </>
          ) : (
            <div className="md:col-span-12 lg:row-span-2 bg-slate-800/10 rounded-[2rem] border border-slate-800/50 border-dashed p-10 flex flex-col items-center justify-center gap-4 text-slate-500">
              <Activity className="w-8 h-8 opacity-20" />
              <p className="text-xs uppercase tracking-widest font-medium">Chưa có dữ liệu phân tích</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      <footer className="max-w-[1400px] mx-auto mt-12 py-8 border-t border-slate-800 flex justify-between text-[10px] text-slate-600 font-mono uppercase tracking-[0.3em]">
        <span>Advanced Physics Analytics Engine</span>
        <span>© 2026 AI-Studio Dynamics</span>
      </footer>
    </div>
  );
}

function InputGroup({ label, unit, value, onChange, icon }: { 
  label: string; 
  unit: string; 
  value: number; 
  onChange: (v: string) => void;
  icon: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5 flex-shrink-0">
      <div className="flex items-center justify-between text-[9px] font-bold text-slate-500 uppercase tracking-[0.1em] pl-1">
        <label className="flex items-center gap-1.5 whitespace-nowrap">
          <span className="text-indigo-500/50">{icon}</span>
          {label}
        </label>
        <span className="opacity-40 font-mono italic">{unit}</span>
      </div>
      <div className="relative">
        <input
          type="number"
          step="0.01"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 font-mono text-sm focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 transition-all appearance-none"
        />
      </div>
    </div>
  );
}


