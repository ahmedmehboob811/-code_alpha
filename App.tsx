
import React, { useState, useEffect } from 'react';
import { User, Post, AuthState } from './types';
import { mockApi } from './services/mockApi';
import { geminiService } from './services/geminiService';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Feed from './components/Feed';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import ProfilePage from './components/ProfilePage';
import FriendsPage from './components/FriendsPage';
import MessagesPage from './components/MessagesPage';
import SettingsPage from './components/SettingsPage';
import LiveAssistant from './components/LiveAssistant';

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
  });
  const [view, setView] = useState<'feed' | 'profile' | 'login' | 'register' | 'bookmarks' | 'friends' | 'messages' | 'settings'>('login');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [trends, setTrends] = useState<{ tag: string; context: string }[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [isLiveAssistantOpen, setIsLiveAssistantOpen] = useState(false);

  useEffect(() => {
    // Check for existing session on load
    const user = mockApi.getCurrentUser();
    if (user) {
      setAuth({ user, isAuthenticated: true });
      setView('feed');
    } else {
      setView('login');
    }

    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setIsDarkMode(prefersDark);
    
    refreshData();
    fetchTrends();
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const fetchTrends = async () => {
    const latestTrends = await geminiService.getRealTimeTrends();
    setTrends(latestTrends);
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const refreshData = () => {
    setPosts(mockApi.getPosts());
    setAllUsers(mockApi.getUsers());
    
    const current = mockApi.getCurrentUser();
    if (current) {
      setAuth({ user: current, isAuthenticated: true });
    }
  };

  const handleLogin = (user: User) => {
    setAuth({ user, isAuthenticated: true });
    setView('feed');
    refreshData();
    showToast(`Welcome to Facebook, ${user.username}!`);
  };

  const handleLogout = () => {
    mockApi.logout();
    setAuth({ user: null, isAuthenticated: false });
    setView('login');
  };

  const navigateToProfile = (userId: string) => {
    setSelectedUserId(userId);
    setView('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSidebarNav = (target: string) => {
    const mapping: Record<string, typeof view> = {
      'Feed': 'feed',
      'Bookmarks': 'bookmarks',
      'Friends': 'friends',
      'Messages': 'messages',
      'Settings': 'settings'
    };
    if (mapping[target]) setView(mapping[target]);
  };

  if (!auth.isAuthenticated) {
    return view === 'register' 
      ? <RegisterPage onLogin={handleLogin} onSwitchToLogin={() => setView('login')} /> 
      : <LoginPage onLogin={handleLogin} onSwitchToRegister={() => setView('register')} />;
  }

  const getFilteredPosts = () => {
    if (view === 'bookmarks') {
      return posts.filter(p => auth.user?.savedPosts.includes(p.id));
    }
    return posts;
  };

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-500 overflow-x-hidden">
      {/* Facebook Fluid Background */}
      <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden bg-fb-50 dark:bg-[#18191a]">
        <div className={`absolute top-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[150px] opacity-10 transition-all duration-1000 bg-fb-500`}></div>
      </div>

      <Navbar 
        currentUser={auth.user} 
        onLogout={handleLogout} 
        onGoHome={() => setView('feed')} 
        onGoProfile={() => navigateToProfile(auth.user!.id)}
        isDarkMode={isDarkMode}
        toggleTheme={() => setIsDarkMode(!isDarkMode)}
        onOpenNeuralLink={() => setIsLiveAssistantOpen(true)}
      />
      
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-top duration-300">
          <div className="bg-fb-900 dark:bg-white text-white dark:text-fb-900 px-6 py-3 rounded-full font-bold text-sm shadow-2xl flex items-center space-x-3">
            <span>{toast}</span>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 mb-20 lg:mb-0">
        <div className="hidden lg:block lg:col-span-3">
          <Sidebar 
            user={auth.user!} 
            allUsers={allUsers}
            activeView={view.charAt(0).toUpperCase() + view.slice(1)}
            onProfileClick={navigateToProfile}
            onNavClick={handleSidebarNav}
          />
        </div>

        <div className="col-span-1 lg:col-span-6">
          {view === 'feed' || view === 'bookmarks' ? (
            <Feed 
              currentUser={auth.user!} 
              posts={getFilteredPosts()} 
              title={view === 'bookmarks' ? 'Saved Posts' : 'News Feed'}
              onRefresh={refreshData}
              onUserClick={navigateToProfile}
              showComposer={view === 'feed'}
              showToast={showToast}
            />
          ) : view === 'profile' && selectedUserId ? (
            <ProfilePage 
              userId={selectedUserId} 
              currentUser={auth.user!}
              onUserClick={navigateToProfile}
              onRefresh={refreshData}
            />
          ) : view === 'friends' ? (
            <FriendsPage 
              currentUser={auth.user!}
              allUsers={allUsers}
              onUserClick={navigateToProfile}
              onRefresh={refreshData}
            />
          ) : view === 'messages' ? (
            <MessagesPage 
              currentUser={auth.user!}
              allUsers={allUsers}
            />
          ) : view === 'settings' ? (
            <SettingsPage 
              currentUser={auth.user!}
              onRefresh={refreshData}
              onLogout={handleLogout}
            />
          ) : null}
        </div>

        <div className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 space-y-4">
             {/* Sponsored / Ads Placeholder */}
             <div className="bg-white dark:bg-[#242526] rounded-xl p-4 shadow-sm border border-slate-200 dark:border-white/5">
                <h3 className="text-slate-500 font-bold text-sm mb-3">Sponsored</h3>
                <div className="space-y-4">
                   <div className="flex space-x-3 items-center group cursor-pointer">
                      <div className="w-20 h-20 bg-slate-200 dark:bg-slate-700 rounded-lg overflow-hidden">
                         <img src="https://picsum.photos/seed/fb-ads/200/200" className="object-cover w-full h-full" alt="" />
                      </div>
                      <div className="flex-1">
                         <p className="text-xs font-bold dark:text-white">Learn to Build Apps</p>
                         <p className="text-[10px] text-slate-500">nexus-training.dev</p>
                      </div>
                   </div>
                </div>
             </div>

            <div className="bg-white dark:bg-[#242526] rounded-xl shadow-sm border border-slate-200 dark:border-white/5 p-4">
              <h3 className="font-bold text-slate-500 text-sm mb-4">Trending for You</h3>
              <div className="space-y-3">
                {trends.length > 0 ? trends.map((trend, i) => (
                  <div key={i} className="group cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 p-2 rounded-lg transition">
                    <p className="text-xs font-bold text-fb-600 dark:text-fb-200">{trend.tag}</p>
                    <p className="text-[10px] text-slate-400 font-medium line-clamp-1">{trend.context}</p>
                  </div>
                )) : (
                  <div className="space-y-3">
                    {[1,2,3].map(n => <div key={n} className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full animate-pulse w-full"></div>)}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white dark:bg-[#242526] rounded-xl shadow-sm border border-slate-200 dark:border-white/5 p-4">
               <h3 className="font-bold text-slate-500 text-sm mb-4">Contacts</h3>
               <div className="space-y-3">
                  {allUsers.filter(u => u.id !== auth.user?.id).slice(0, 5).map(u => (
                    <div key={u.id} className="flex items-center space-x-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 p-2 rounded-lg transition" onClick={() => navigateToProfile(u.id)}>
                       <div className="relative">
                          <img src={u.avatar} className="w-8 h-8 rounded-full" alt="" />
                          <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white dark:border-[#242526] rounded-full"></div>
                       </div>
                       <span className="text-sm font-medium dark:text-white">{u.username}</span>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        </div>
      </main>

      <LiveAssistant isOpen={isLiveAssistantOpen} onClose={() => setIsLiveAssistantOpen(false)} />
    </div>
  );
};

export default App;
