
import React, { useState } from 'react';
import { User } from '../types';
import { geminiService } from '../services/geminiService';

interface NavbarProps {
  currentUser: User | null;
  onLogout: () => void;
  onGoHome: () => void;
  onGoProfile: () => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  onOpenNeuralLink: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentUser, onLogout, onGoHome, onGoProfile, isDarkMode, toggleTheme, onOpenNeuralLink }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    // Simple demo search
    setTimeout(() => setIsSearching(false), 1000);
  };

  return (
    <nav className="glass sticky top-0 z-[60] border-b border-slate-200 dark:border-white/10 h-14 bg-white/95 dark:bg-[#242526]/95">
      <div className="max-w-[1920px] mx-auto px-4 h-full">
        <div className="flex justify-between h-full items-center">
          {/* Left: Logo and Search */}
          <div className="flex items-center space-x-2">
            <div 
              className="w-10 h-10 bg-fb-500 rounded-full flex items-center justify-center text-white shadow-sm cursor-pointer active:scale-95 transition"
              onClick={onGoHome}
            >
              <span className="text-3xl font-black italic">f</span>
            </div>
            
            <div className="relative group hidden sm:block">
              <span className={`absolute inset-y-0 left-0 pl-3 flex items-center ${isSearching ? 'text-fb-500' : 'text-slate-500'}`}>
                {isSearching ? (
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                ) : (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                )}
              </span>
              <input 
                className="block w-[240px] pl-10 pr-4 py-2 bg-fb-50 dark:bg-slate-700/50 border-none rounded-full focus:outline-none focus:bg-white dark:focus:bg-slate-800 transition-all text-sm font-medium" 
                placeholder="Search Facebook" 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Center: Main Nav Links */}
          <div className="hidden lg:flex items-center h-full space-x-2">
             <button onClick={onGoHome} className="h-full px-10 border-b-4 border-fb-500 text-fb-500 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-white/5 transition">
                <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
             </button>
             <button className="h-full px-10 border-b-4 border-transparent text-slate-500 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-white/5 transition">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
             </button>
             <button className="h-full px-10 border-b-4 border-transparent text-slate-500 flex items-center justify-center hover:bg-slate-50 dark:hover:bg-white/5 transition">
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
             </button>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center space-x-2">
            <div className="flex items-center bg-fb-100 dark:bg-slate-700/50 p-1 px-3 rounded-full space-x-2 cursor-pointer hover:bg-fb-200 dark:hover:bg-slate-700 transition" onClick={onGoProfile}>
               <img src={currentUser?.avatar} className="w-7 h-7 rounded-full object-cover" alt="" />
               <span className="text-sm font-bold hidden md:block dark:text-white">{currentUser?.username.split(' ')[0]}</span>
            </div>

            <button 
              onClick={onOpenNeuralLink}
              className="w-10 h-10 bg-fb-100 dark:bg-slate-700/50 flex items-center justify-center text-slate-700 dark:text-white rounded-full hover:bg-fb-200 dark:hover:bg-slate-700 transition"
              title="Voice Assistant"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </button>

            <button 
              onClick={toggleTheme}
              className="w-10 h-10 bg-fb-100 dark:bg-slate-700/50 flex items-center justify-center text-slate-700 dark:text-white rounded-full hover:bg-fb-200 dark:hover:bg-slate-700 transition"
            >
              {isDarkMode ? (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              ) : (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
              )}
            </button>

            <div className="relative group">
               <button className="w-10 h-10 bg-fb-100 dark:bg-slate-700/50 flex items-center justify-center text-slate-700 dark:text-white rounded-full hover:bg-fb-200 dark:hover:bg-slate-700 transition">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"/></svg>
               </button>
               <div className="absolute right-0 top-12 w-48 bg-white dark:bg-[#242526] shadow-xl border border-slate-200 dark:border-white/10 rounded-lg py-2 hidden group-hover:block animate-in fade-in slide-in-from-top-2">
                  <button onClick={onGoProfile} className="w-full text-left px-4 py-2 hover:bg-slate-50 dark:hover:bg-white/5 text-sm font-bold dark:text-white">Profile Settings</button>
                  <div className="border-t border-slate-100 dark:border-white/5 my-1"></div>
                  <button onClick={onLogout} className="w-full text-left px-4 py-2 hover:bg-slate-50 dark:hover:bg-white/5 text-sm font-bold text-red-500">Log Out</button>
               </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
