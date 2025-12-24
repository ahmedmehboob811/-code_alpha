
import React, { useState } from 'react';
import { User } from '../types';
import { mockApi } from '../services/mockApi';

interface FriendsPageProps {
  currentUser: User;
  allUsers: User[];
  onUserClick: (userId: string) => void;
  onRefresh: () => void;
}

const FriendsPage: React.FC<FriendsPageProps> = ({ currentUser, allUsers, onUserClick, onRefresh }) => {
  const [tab, setTab] = useState<'Following' | 'Followers'>('Following');

  const list = tab === 'Following' 
    ? allUsers.filter(u => currentUser.following.includes(u.id))
    : allUsers.filter(u => currentUser.followers.includes(u.id));

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Connections</h2>
      </div>

      <div className="flex space-x-2 p-1.5 bg-slate-100 dark:bg-slate-900 rounded-2xl w-max shadow-inner">
        {['Following', 'Followers'].map((t) => (
          <button 
            key={t}
            onClick={() => setTab(t as any)}
            className={`px-8 py-2.5 rounded-xl font-black text-sm tracking-tight transition-all ${
              tab === t 
                ? 'bg-white dark:bg-slate-800 text-nexus-600 dark:text-white shadow-xl' 
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {list.length > 0 ? (
          list.map(user => (
            <div key={user.id} className="bg-white dark:bg-slate-900 p-5 rounded-[2rem] border border-slate-100 dark:border-slate-800 flex items-center justify-between shadow-lg group">
              <div className="flex items-center space-x-4 cursor-pointer" onClick={() => onUserClick(user.id)}>
                <img src={user.avatar} className="w-16 h-16 rounded-2xl object-cover shadow-md group-hover:scale-105 transition" alt={user.username} />
                <div>
                  <p className="font-black text-slate-900 dark:text-white group-hover:text-nexus-500 transition">{user.username}</p>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{user.followers.length} Followers</p>
                </div>
              </div>
              <button 
                onClick={() => { mockApi.toggleFollow(currentUser.id, user.id); onRefresh(); }}
                className={`px-6 py-2.5 rounded-xl font-black text-xs transition-all ${
                  currentUser.following.includes(user.id)
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    : 'bg-nexus-600 text-white shadow-lg'
                }`}
              >
                {currentUser.following.includes(user.id) ? 'Unfollow' : 'Follow Back'}
              </button>
            </div>
          ))
        ) : (
          <div className="text-center py-20 bg-white dark:bg-slate-900/50 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
            <p className="text-5xl mb-4 grayscale opacity-30">🤝</p>
            <p className="text-slate-400 font-black text-xl uppercase tracking-tighter">No signals found in this frequency</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FriendsPage;
