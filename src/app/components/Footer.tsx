import React from 'react';
import { Gavel, Github, Twitter, Linkedin, Mail, Phone, MapPin } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-[#071121] pt-20 pb-10 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <Gavel className="w-8 h-8 text-amber-500" />
              <div className="flex flex-col">
                <span className="text-xl font-bold text-white tracking-wider">EGYPTIAN LAW</span>
                <span className="text-[10px] text-amber-500 uppercase tracking-widest">Criminal Justice Hub</span>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Advancing justice through technology. Providing tools for forensic media analysis and legal education to the people of Egypt.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:bg-amber-500 hover:text-white transition-all">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:bg-amber-500 hover:text-white transition-all">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 hover:bg-amber-500 hover:text-white transition-all">
                <Github className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6">Quick Links</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><a href="#home" className="hover:text-amber-500 transition-colors">Home</a></li>
              <li><a href="#forgery" className="hover:text-amber-500 transition-colors">Forgery Detection</a></li>
              <li><a href="#chatbot" className="hover:text-amber-500 transition-colors">Legal AI Chat</a></li>
              <li><a href="#" className="hover:text-amber-500 transition-colors">Penal Code Docs</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6">Support</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li><a href="#" className="hover:text-amber-500 transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-amber-500 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-amber-500 transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-amber-500 transition-colors">Contact Us</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-6">Contact</h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li className="flex gap-3">
                <MapPin className="w-5 h-5 text-amber-500 shrink-0" />
                <span>Smart Village, Cairo-Alexandria Desert Rd, Egypt</span>
              </li>
              <li className="flex gap-3">
                <Phone className="w-5 h-5 text-amber-500 shrink-0" />
                <span>+20 2 1234 5678</span>
              </li>
              <li className="flex gap-3">
                <Mail className="w-5 h-5 text-amber-500 shrink-0" />
                <span>info@egyptlaw-hub.gov.eg</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
          <p>© 2026 Egyptian Criminal Justice Hub. All rights reserved.</p>
          <p>Powered by Advanced Forensic AI & Local Legal Experts</p>
        </div>
      </div>
    </footer>
  );
};
