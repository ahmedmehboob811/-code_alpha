
import React from 'react';
import { User } from '../types';

interface SidebarProps {
  user: User;
  allUsers: User[];
  activeView: string;
  onProfileClick: (userId: string) => void;
  onNavClick: (label: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, allUsers, activeView, onProfileClick, onNavClick }) => {
  const navItems = [
    { icon: '🏠', label: 'Feed' },
    { icon: '👥', label: 'Friends' },
    { icon: '💬', label: 'Messages' },
    { icon: '🔖', label: 'Bookmarks' },
    { icon: '⚙️', label: 'Settings' }
  ];

  return (
    <div className="space-y-6 sticky top-24">
      {/* User Card */}
      <div className="bg-white dark:bg-[#242526] rounded-xl shadow-sm border border-slate-200 dark:border-white/5 overflow-hidden group">
        <div className="h-20 bg-fb-500 transition-all group-hover:h-24"></div>
        <div className="px-5 pb-5 -mt-10 relative z-10">
          <div className="flex flex-col items-center">
            <div className="relative">
              <img 
                src={user.avatar} 
                alt={user.username} 
                className="w-20 h-20 rounded-full border-4 border-white dark:border-[#242526] object-cover shadow-xl mb-3 cursor-pointer active:scale-95 transition transform"
                onClick={() => onProfileClick(user.id)}
              />
              <div className="absolute bottom-4 right-0 w-5 h-5 bg-green-500 border-4 border-white dark:border-[#242526] rounded-full"></div>
            </div>
            <h2 
              className="text-lg font-black text-slate-900 dark:text-white hover:underline cursor-pointer transition"
              onClick={() => onProfileClick(user.id)}
            >
              {user.username}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 text-center px-4 line-clamp-2 italic font-medium">"{user.bio}"</p>
          </div>
          
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-white/5">
            <div className="text-center group/stat cursor-pointer" onClick={() => onNavClick('Friends')}>
              <p className="text-base font-black text-slate-900 dark:text-white group-hover/stat:text-fb-500 transition">{user.following.length}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Following</p>
            </div>
            <div className="text-center group/stat cursor-pointer" onClick={() => onNavClick('Friends')}>
              <p className="text-base font-black text-slate-900 dark:text-white group-hover/stat:text-fb-500 transition">{user.followers.length}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Followers</p>
            </div>
          </div>
        </div>
      </div>

      {/* Nav Menu */}
      <div className="bg-white dark:bg-[#242526] rounded-xl shadow-sm border border-slate-200 dark:border-white/5 p-2 space-y-1">
        {navItems.map((item) => {
          const isActive = activeView === item.label;
          return (
            <button 
              key={item.label}
              onClick={() => onNavClick(item.label)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all group ${
                isActive 
                  ? 'bg-fb-50 dark:bg-fb-900/10 text-fb-500 font-bold' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/5 font-medium'
              }`}
            >
              <div className="flex items-center space-x-3">
                <span className={`text-xl transition-transform group-hover:scale-110`}>{item.icon}</span>
                <span className="text-sm tracking-tight">{item.label}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Sidebar;
