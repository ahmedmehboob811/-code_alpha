
import React, { useState, useRef } from 'react';
import { User } from '../types';
import { mockApi } from '../services/mockApi';

interface SettingsPageProps {
  currentUser: User;
  onRefresh: () => void;
  onLogout: () => void;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ currentUser, onRefresh, onLogout }) => {
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    username: currentUser.username,
    bio: currentUser.bio,
    avatar: currentUser.avatar
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser = { ...currentUser, ...formData };
    mockApi.saveUser(updatedUser, currentUser.id);
    onRefresh();
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const randomizeAvatar = () => {
    const newSeed = Math.random().toString(36).substr(2, 9);
    setFormData({ ...formData, avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${newSeed}` });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Account Settings</h2>

      <div className="bg-white dark:bg-[#242526] rounded-xl shadow-sm border border-slate-200 dark:border-white/5 p-8">
        <form onSubmit={handleUpdate} className="space-y-8">
          {success && (
            <div className="p-4 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-xl text-center font-bold text-sm border border-green-200 dark:border-green-800">
              Identity Matrix Updated Successfully
            </div>
          )}

          <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-8 pb-8 border-b border-slate-100 dark:border-white/5">
            <div className="relative group">
              <img src={formData.avatar} className="w-32 h-32 rounded-full object-cover ring-4 ring-fb-100 dark:ring-fb-900 shadow-xl" alt="" />
              <div className="absolute -bottom-2 -right-2 flex space-x-1">
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2.5 bg-fb-500 text-white rounded-full shadow-xl active:scale-90 transition transform hover:bg-fb-600"
                  title="Upload Custom Image"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  </svg>
                </button>
                <button 
                  type="button"
                  onClick={randomizeAvatar}
                  className="p-2.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-white rounded-full shadow-xl active:scale-90 transition transform hover:bg-slate-200"
                  title="Randomize"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>
              <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleFileUpload} />
            </div>
            <div className="text-center md:text-left">
              <h3 className="text-xl font-black text-slate-900 dark:text-white">Profile Picture</h3>
              <p className="text-sm text-slate-500 font-medium">Update your public face on Facebook</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Username</label>
              <input 
                type="text" 
                className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 rounded-xl px-5 py-4 font-bold text-slate-800 dark:text-white focus:ring-2 focus:ring-fb-500 outline-none transition"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Profile Visibility</label>
              <div className="flex items-center h-full pt-2">
                <span className="text-sm font-bold text-slate-600 dark:text-slate-400 mr-3">Public Profile</span>
                <div className="w-12 h-6 bg-fb-500 rounded-full relative">
                  <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Bio</label>
            <textarea 
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-white/5 rounded-xl px-5 py-4 font-bold text-slate-800 dark:text-white focus:ring-2 focus:ring-fb-500 outline-none transition min-h-[120px] resize-none"
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            ></textarea>
          </div>

          <div className="pt-10 flex flex-col md:flex-row justify-between space-y-4 md:space-y-0">
            <button 
              type="button"
              onClick={onLogout}
              className="px-8 py-4 bg-red-50 dark:bg-red-900/10 text-red-500 font-bold rounded-xl hover:bg-red-100 transition active:scale-95 text-xs uppercase tracking-widest"
            >
              Log Out
            </button>
            <button 
              type="submit"
              className="px-12 py-4 bg-fb-500 text-white font-bold rounded-xl hover:bg-fb-600 transition shadow-lg active:scale-95 text-xs uppercase tracking-widest"
            >
              Update Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsPage;
