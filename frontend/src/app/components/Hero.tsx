import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, MessageSquare, Scale } from 'lucide-react';
import { ImageWithFallback } from '@/app/components/figma/ImageWithFallback';

export const Hero = () => {
  return (
    <div id="home" className="relative pt-32 pb-20 overflow-hidden bg-[#0a192f]">
      {/* Background patterns */}
      <div className="absolute inset-0 z-0 opacity-20">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_70%)] from-amber-500/20" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 mb-6">
              <span className="flex h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-amber-500 text-xs font-bold tracking-widest uppercase">Official Criminal Law Portal</span>
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-extrabold text-white leading-[1.1] mb-6">
              Advanced <span className="text-amber-500">Legal Intelligence</span> for Egypt.
            </h1>
            
            <p className="text-lg text-gray-400 mb-10 max-w-xl">
              Equipping the Egyptian judicial system and citizens with state-of-the-art tools for digital forgery detection and instant legal guidance under the Egyptian Penal Code.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <a 
                href="#forgery"
                className="flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white px-8 py-4 rounded-xl font-bold transition-all transform hover:scale-105"
              >
                <ShieldCheck className="w-5 h-5" />
                Analyze Forgery
              </a>
              <a 
                href="#chatbot"
                className="flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 px-8 py-4 rounded-xl font-bold transition-all"
              >
                <MessageSquare className="w-5 h-5" />
                Ask Legal Chatbot
              </a>
            </div>

            <div className="mt-12 flex items-center gap-8 grayscale opacity-50">
               <div className="flex items-center gap-2">
                 <Scale className="w-5 h-5 text-white" />
                 <span className="text-sm text-white font-medium">Verified Law Data</span>
               </div>
               <div className="flex items-center gap-2">
                 <ShieldCheck className="w-5 h-5 text-white" />
                 <span className="text-sm text-white font-medium">AI Verification</span>
               </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative"
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-amber-900/40 border border-white/10">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1687289133469-b2a07a13b78b?auto=format&fit=crop&q=80&w=1000"
                alt="Justice Scales"
                className="w-full h-[500px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a192f] via-transparent to-transparent" />
            </div>
            
            {/* Floating Card */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-6 -left-6 bg-[#1a2c4e] p-6 rounded-2xl border border-amber-500/30 shadow-xl max-w-xs"
            >
              <div className="flex items-center gap-4 mb-2">
                <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <div className="text-xs text-amber-500 font-bold">LIVE ANALYSIS</div>
                  <div className="text-sm text-white font-bold">99.2% Accuracy</div>
                </div>
              </div>
              <div className="text-xs text-gray-400">
                Deep-fake and manipulated media detection engine active for all criminal evidence.
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
