import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Image as ImageIcon, Video, Mic, Search, CheckCircle2, AlertTriangle, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';

type MediaType = 'image' | 'video' | 'audio';

export const ForgeryDetector = () => {
  const [activeTab, setActiveTab] = useState<MediaType>('image');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<{status: 'authentic' | 'forged' | 'suspicious', confidence: number} | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      startAnalysis();
    }
  };

  const startAnalysis = () => {
    setIsAnalyzing(true);
    setResult(null);
    
    // Simulate complex AI analysis
    setTimeout(() => {
      setIsAnalyzing(false);
      const random = Math.random();
      if (random > 0.6) {
        setResult({ status: 'authentic', confidence: 98.4 });
        toast.success("Analysis complete: Content appears authentic.");
      } else if (random > 0.3) {
        setResult({ status: 'suspicious', confidence: 72.1 });
        toast.warning("Analysis complete: Minor inconsistencies detected.");
      } else {
        setResult({ status: 'forged', confidence: 94.8 });
        toast.error("Analysis complete: Potential forgery detected!");
      }
    }, 3000);
  };

  const reset = () => {
    setFileName(null);
    setResult(null);
    setIsAnalyzing(false);
  };

  const tabs = [
    { id: 'image', label: 'Image Analysis', icon: ImageIcon },
    { id: 'video', label: 'Video Analysis', icon: Video },
    { id: 'audio', label: 'Voice/Audio', icon: Mic },
  ];

  return (
    <section id="forgery" className="py-24 bg-[#0d2137]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl lg:text-5xl font-bold text-white mb-4">Forensic Media Analysis</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Our neural network engines analyze pixels, metadata, and frequencies to detect manipulations in criminal evidence files.
          </p>
        </div>

        <div className="bg-[#1a2c4e] rounded-3xl overflow-hidden border border-white/5 shadow-2xl">
          <div className="flex border-b border-white/10">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as MediaType);
                  reset();
                }}
                className={`flex-1 flex items-center justify-center gap-2 py-6 font-semibold transition-all ${
                  activeTab === tab.id 
                    ? 'text-amber-500 bg-amber-500/5 border-b-2 border-amber-500' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-8 lg:p-12">
            <AnimatePresence mode="wait">
              {!fileName ? (
                <motion.div
                  key="uploader"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-2xl p-16 hover:border-amber-500/30 transition-colors group cursor-pointer relative"
                >
                  <input
                    type="file"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={handleFileUpload}
                    accept={activeTab === 'image' ? 'image/*' : activeTab === 'video' ? 'video/*' : 'audio/*'}
                  />
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <Upload className="w-10 h-10 text-amber-500" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Drop your file here</h3>
                  <p className="text-gray-400 text-sm">Supports JPG, PNG, MP4, WAV (Max 50MB)</p>
                </motion.div>
              ) : (
                <motion.div
                  key="analysis"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-8"
                >
                  <div className="flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/10">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded bg-amber-500/20 flex items-center justify-center">
                        {activeTab === 'image' && <ImageIcon className="w-6 h-6 text-amber-500" />}
                        {activeTab === 'video' && <Video className="w-6 h-6 text-amber-500" />}
                        {activeTab === 'audio' && <Mic className="w-6 h-6 text-amber-500" />}
                      </div>
                      <div>
                        <div className="text-white font-medium">{fileName}</div>
                        <div className="text-xs text-gray-400">Ready for forensic processing</div>
                      </div>
                    </div>
                    <button onClick={reset} className="text-gray-400 hover:text-white">
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="grid lg:grid-cols-2 gap-8">
                    <div className="bg-black/20 rounded-2xl p-6 border border-white/5 min-h-[300px] flex flex-col">
                      <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Neural Scan</h4>
                      <div className="flex-1 flex flex-col items-center justify-center text-center">
                        {isAnalyzing ? (
                          <>
                            <Loader2 className="w-12 h-12 text-amber-500 animate-spin mb-4" />
                            <div className="text-white font-bold text-xl mb-2">Scanning Artifacts...</div>
                            <div className="w-full max-w-xs h-2 bg-white/10 rounded-full overflow-hidden">
                              <motion.div 
                                className="h-full bg-amber-500"
                                initial={{ width: "0%" }}
                                animate={{ width: "100%" }}
                                transition={{ duration: 3 }}
                              />
                            </div>
                          </>
                        ) : result ? (
                          <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                            {result.status === 'authentic' && (
                              <div className="flex flex-col items-center">
                                <CheckCircle2 className="w-20 h-20 text-green-500 mb-4" />
                                <div className="text-2xl font-bold text-white">Authentic Material</div>
                                <div className="text-green-500 font-medium">Confidence: {result.confidence}%</div>
                              </div>
                            )}
                            {result.status === 'suspicious' && (
                              <div className="flex flex-col items-center">
                                <AlertTriangle className="w-20 h-20 text-yellow-500 mb-4" />
                                <div className="text-2xl font-bold text-white">Suspicious Content</div>
                                <div className="text-yellow-500 font-medium">Potential metadata mismatch</div>
                              </div>
                            )}
                            {result.status === 'forged' && (
                              <div className="flex flex-col items-center">
                                <AlertTriangle className="w-20 h-20 text-red-500 mb-4" />
                                <div className="text-2xl font-bold text-white">Forgery Detected</div>
                                <div className="text-red-500 font-medium">Structural manipulation identified</div>
                              </div>
                            )}
                          </motion.div>
                        ) : null}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                        <h4 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">Technical Logs</h4>
                        <div className="space-y-3 font-mono text-[11px]">
                          <div className="flex justify-between text-gray-400">
                            <span>Hash SHA-256:</span>
                            <span className="text-amber-500/70">8f3b...e4a2</span>
                          </div>
                          <div className="flex justify-between text-gray-400">
                            <span>Metadata Scrub:</span>
                            <span className="text-green-500">Passed</span>
                          </div>
                          <div className="flex justify-between text-gray-400">
                            <span>ELA Analysis:</span>
                            <span className={isAnalyzing ? 'animate-pulse' : result?.status === 'forged' ? 'text-red-500' : 'text-green-500'}>
                              {isAnalyzing ? 'Processing...' : result ? (result.status === 'forged' ? 'Anomaly' : 'Clear') : 'Pending'}
                            </span>
                          </div>
                          <div className="flex justify-between text-gray-400">
                            <span>Noise Pattern:</span>
                            <span className={isAnalyzing ? 'animate-pulse' : 'text-green-500'}>
                                {isAnalyzing ? 'Analyzing...' : 'Uniform'}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-amber-500/10 p-6 rounded-2xl border border-amber-500/20">
                         <h4 className="text-amber-500 font-bold text-sm mb-2">Legal Admissibility</h4>
                         <p className="text-xs text-gray-400 leading-relaxed">
                           Under Art. 12 of the Criminal Procedure Code, digital evidence must be verified. This report serves as a preliminary technical evaluation.
                         </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
