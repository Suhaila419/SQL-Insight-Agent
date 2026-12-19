import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, User, Bot, Scale, Info, ChevronRight, BookOpen } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

export const LegalChatbot = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'bot',
      content: 'Welcome to the Egyptian Criminal Law Assistant. I can help you with questions about the Penal Code, Criminal Procedures, and legal rights. How can I assist you today?',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const botResponse = getMockResponse(input);
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'bot',
        content: botResponse,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botMsg]);
      setIsTyping(false);
    }, 1500);
  };

  const getMockResponse = (query: string): string => {
    const q = query.toLowerCase();
    if (q.includes('theft') || q.includes('سرقة')) {
      return 'According to Article 311 of the Egyptian Penal Code, anyone who takes property belonging to another with the intent of ownership is guilty of theft. Penalties vary based on whether it was simple theft or aggravated (with weapons or at night).';
    }
    if (q.includes('murder') || q.includes('قتل')) {
      return 'Article 230 of the Penal Code states that premeditated murder is punishable by death. If there was no premeditation, Article 234 applies with hard labor for life or temporary hard labor.';
    }
    if (q.includes('fraud') || q.includes('نصب')) {
      return 'Article 336 of the Penal Code addresses fraud. It involves using deceptive methods to misappropriate money or property. Punishment usually includes imprisonment for up to 3 years.';
    }
    if (q.includes('lawyer') || q.includes('محامي')) {
      return 'Under the Egyptian Constitution, every citizen has the right to legal counsel. If you cannot afford one, the court will appoint a lawyer for you in criminal cases.';
    }
    return "I'm sorry, I don't have the specific article for that yet. However, generally speaking, Egyptian Criminal Law is governed by the Penal Code of 1937 and its subsequent amendments. For a precise legal opinion, please consult a registered attorney.";
  };

  const suggestions = [
    "What is the penalty for fraud?",
    "Premeditated vs Manslaughter",
    "Rights during police detention",
    "Forgery laws in Egypt"
  ];

  return (
    <section id="chatbot" className="py-24 bg-[#0a192f] relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-amber-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row gap-12">
          
          <div className="lg:w-1/3 space-y-8">
            <div>
              <div className="inline-flex items-center gap-2 text-amber-500 font-bold text-sm tracking-widest uppercase mb-4">
                <BookOpen className="w-4 h-4" />
                Legal Knowledge Base
              </div>
              <h2 className="text-4xl font-bold text-white mb-6">Ask Anything about <span className="text-amber-500">Criminal Law</span></h2>
              <p className="text-gray-400 leading-relaxed">
                Get instant answers based on the Egyptian Penal Code and Criminal Procedure Law. Our AI assistant is trained on official legal texts.
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="text-white font-semibold">Common Questions:</h4>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button 
                    key={s}
                    onClick={() => setInput(s)}
                    className="text-xs bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 px-3 py-2 rounded-lg transition-all text-left"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#1a2c4e] p-6 rounded-2xl border border-white/5">
               <div className="flex gap-4 items-start">
                 <Info className="w-5 h-5 text-amber-500 shrink-0 mt-1" />
                 <p className="text-xs text-gray-400">
                   This AI provides information for educational purposes. It does not constitute legal advice. Always consult with a qualified lawyer for legal matters.
                 </p>
               </div>
            </div>
          </div>

          <div className="lg:w-2/3">
            <div className="bg-[#1a2c4e] rounded-3xl border border-white/10 shadow-2xl overflow-hidden flex flex-col h-[600px]">
              {/* Chat Header */}
              <div className="p-6 bg-[#233554] border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center">
                    <Scale className="w-6 h-6 text-[#0a192f]" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold">Criminal Law Assistant</h3>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      <span className="text-[10px] text-gray-400 font-medium uppercase tracking-tighter">AI Online</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Messages Area */}
              <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10"
              >
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-amber-600' : 'bg-white/10'}`}>
                        {msg.role === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-amber-500" />}
                      </div>
                      <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                        msg.role === 'user' 
                        ? 'bg-amber-600 text-white rounded-tr-none' 
                        : 'bg-[#233554] text-gray-200 border border-white/5 rounded-tl-none'
                      }`}>
                        {msg.content}
                      </div>
                    </div>
                  </motion.div>
                ))}
                
                {isTyping && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                        <Bot className="w-4 h-4 text-amber-500" />
                      </div>
                      <div className="bg-[#233554] p-4 rounded-2xl rounded-tl-none flex gap-1">
                        <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" />
                        <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Chat Input */}
              <div className="p-6 border-t border-white/5 bg-[#1a2c4e]">
                <div className="relative">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Type your legal question..."
                    className="w-full bg-[#0a192f] border border-white/10 rounded-xl py-4 pl-6 pr-14 text-white text-sm focus:outline-none focus:border-amber-500/50 transition-colors"
                  />
                  <button 
                    onClick={handleSend}
                    disabled={!input.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
