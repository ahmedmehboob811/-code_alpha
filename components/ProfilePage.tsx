
import React, { useState, useEffect } from 'react';
import { User, Post } from '../types';
import { mockApi } from '../services/mockApi';
import { geminiService } from '../services/geminiService';
import PostCard from './PostCard';

interface ProfilePageProps {
  userId: string;
  currentUser: User;
  onRefresh: () => void;
  onUserClick: (userId: string) => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ userId, currentUser, onRefresh, onUserClick }) => {
  const [user, setUser] = useState<User | null>(null);
  const [displayPosts, setDisplayPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState<'Posts' | 'Saved' | 'Likes'>('Posts');
  const [isFollowing, setIsFollowing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editBio, setEditBio] = useState('');
  const [isBioLoading, setIsBioLoading] = useState(false);

  useEffect(() => {
    const users = mockApi.getUsers();
    const targetUser = users.find(u => u.id === userId);
    if (targetUser) {
      setUser(targetUser);
      setEditBio(targetUser.bio);
      setIsFollowing(currentUser.following.includes(targetUser.id));
      
      const allPosts = mockApi.getPosts();
      if (activeTab === 'Posts') {
        setDisplayPosts(allPosts.filter(p => p.userId === userId));
      } else if (activeTab === 'Saved') {
        setDisplayPosts(allPosts.filter(p => targetUser.savedPosts?.includes(p.id)));
      } else if (activeTab === 'Likes') {
        setDisplayPosts(allPosts.filter(p => p.likes.includes(userId)));
      }
    }
  }, [userId, currentUser, onRefresh, activeTab]);

  const handleFollow = () => {
    if (!user) return;
    mockApi.toggleFollow(currentUser.id, user.id);
    onRefresh();
  };

  const handleSaveBio = () => {
    if (!user) return;
    const updatedUser = { ...user, bio: editBio };
    // Fixed: Added currentUser.id as the second argument for requesterId
    mockApi.saveUser(updatedUser, currentUser.id);
    setUser(updatedUser);
    setIsEditing(false);
    onRefresh();
  };

  const handleSuggestBio = async () => {
    setIsBioLoading(true);
    const suggestion = await geminiService.suggestBio(editBio || "Technology, Art, Adventure");
    setEditBio(suggestion);
    setIsBioLoading(false);
  };

  if (!user) return <div className="text-center py-20">User not found</div>;

  const isOwnProfile = currentUser.id === user.id;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden">
        <div className="h-48 bg-gradient-to-br from-nexus-500 via-indigo-600 to-purple-700 relative">
          <div className="absolute inset-0 bg-white/10 backdrop-blur-[2px]"></div>
        </div>
        <div className="px-8 pb-10 -mt-16 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between space-y-6 md:space-y-0">
            <div className="flex items-end space-x-6">
              <div className="relative">
                <img 
                  src={user.avatar} 
                  alt={user.username} 
                  className="w-36 h-36 rounded-[2.5rem] border-8 border-white dark:border-slate-900 object-cover shadow-2xl"
                />
                <div className="absolute bottom-4 right-0 w-8 h-8 bg-green-500 border-4 border-white dark:border-slate-900 rounded-full shadow-lg"></div>
              </div>
              <div className="pb-3">
                <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter">{user.username}</h1>
                <p className="text-sm font-bold text-slate-400 flex items-center">
                  <span className="mr-1.5 inline-block w-2 h-2 rounded-full bg-nexus-500"></span>
                  Joined {new Date(user.joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
            
            <div className="flex space-x-3 pb-2">
              {isOwnProfile ? (
                <button 
                  onClick={() => setIsEditing(!isEditing)}
                  className={`px-8 py-3 rounded-2xl font-black text-sm transition-all shadow-lg active:scale-95 ${
                    isEditing 
                      ? 'bg-red-50 dark:bg-red-900/20 text-red-500 border-2 border-red-500/20' 
                      : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  }`}
                >
                  {isEditing ? 'Discard Changes' : 'Edit Identity'}
                </button>
              ) : (
                <>
                  <button className="px-8 py-3 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-black rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition active:scale-95 shadow-md">
                    Message
                  </button>
                  <button 
                    onClick={handleFollow}
                    className={`px-8 py-3 font-black rounded-2xl transition shadow-xl active:scale-95 ${
                      isFollowing 
                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200' 
                        : 'bg-nexus-600 text-white hover:bg-nexus-700'
                    }`}
                  >
                    {isFollowing ? 'Unfollow' : 'Follow User'}
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-10 max-w-md border-y border-slate-50 dark:border-slate-800 py-6">
            <div className="text-center group cursor-pointer">
              <p className="text-2xl font-black text-slate-900 dark:text-white group-hover:text-nexus-500 transition">{displayPosts.length}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Activity</p>
            </div>
            <div className="text-center group cursor-pointer">
              <p className="text-2xl font-black text-slate-900 dark:text-white group-hover:text-nexus-500 transition">{user.followers.length}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Followers</p>
            </div>
            <div className="text-center group cursor-pointer">
              <p className="text-2xl font-black text-slate-900 dark:text-white group-hover:text-nexus-500 transition">{user.following.length}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Following</p>
            </div>
          </div>

          <div className="mt-8">
            {isEditing ? (
              <div className="space-y-4 bg-slate-50 dark:bg-slate-800/40 p-6 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Profile Bio</label>
                <textarea 
                  className="w-full p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-nexus-500/20 focus:border-nexus-500 outline-none resize-none min-h-[100px] font-medium"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Tell your story to the Nexus..."
                ></textarea>
                <div className="flex justify-between items-center">
                  <button 
                    onClick={handleSuggestBio}
                    disabled={isBioLoading}
                    className="group px-4 py-2 text-xs font-black text-nexus-600 dark:text-nexus-400 flex items-center space-x-2 uppercase tracking-widest hover:bg-nexus-50 dark:hover:bg-nexus-900/30 rounded-xl transition"
                  >
                    <span className={`transition-transform duration-700 ${isBioLoading ? 'animate-spin' : 'group-hover:rotate-12'}`}>✨</span>
                    <span>AI Brainstorm Bio</span>
                  </button>
                  <button 
                    onClick={handleSaveBio}
                    className="px-8 py-2 bg-nexus-600 text-white rounded-xl font-black text-sm shadow-xl hover:shadow-nexus-500/20 transition active:scale-95"
                  >
                    Confirm Changes
                  </button>
                </div>
              </div>
            ) : (
              <div className="max-w-2xl">
                <p className="text-slate-700 dark:text-slate-300 text-lg leading-relaxed font-medium italic">
                   "{user.bio}"
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex space-x-2 p-1.5 bg-slate-100 dark:bg-slate-900 rounded-[1.25rem] w-max mx-auto md:mx-0 shadow-inner">
        {['Posts', 'Saved', 'Likes'].map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`px-8 py-2.5 rounded-xl font-black text-sm tracking-tight transition-all ${
              activeTab === tab 
                ? 'bg-white dark:bg-slate-800 text-nexus-600 dark:text-white shadow-xl scale-105' 
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="space-y-8 pb-10">
        {displayPosts.length > 0 ? (
          displayPosts.map(post => (
            <PostCard 
              key={post.id} 
              post={post} 
              currentUser={currentUser} 
              onRefresh={onRefresh}
              onUserClick={onUserClick}
            />
          ))
        ) : (
          <div className="text-center py-24 bg-white dark:bg-slate-900/50 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center">
            <div className="text-5xl mb-4 grayscale opacity-50">🕳️</div>
            <p className="text-slate-500 dark:text-slate-400 font-black text-xl tracking-tight">Nothing to see here yet</p>
            <p className="text-slate-400 dark:text-slate-500 font-medium max-w-xs mt-2">
              This space is waiting for some Nexus energy. {activeTab === 'Saved' ? 'Save some posts to find them here!' : 'Start posting to fill this up!'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
