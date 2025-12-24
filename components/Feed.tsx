
import React, { useState, useRef } from 'react';
import { User, Post } from '../types';
import { mockApi } from '../services/mockApi';
import { geminiService } from '../services/geminiService';
import PostCard from './PostCard';

interface FeedProps {
  currentUser: User;
  posts: Post[];
  title?: string;
  onRefresh: () => void;
  onUserClick: (userId: string) => void;
  showComposer?: boolean;
  showToast?: (msg: string) => void;
}

const Feed: React.FC<FeedProps> = ({ currentUser, posts, title = "Feed", onRefresh, onUserClick, showComposer = true, showToast }) => {
  const [newPostContent, setNewPostContent] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [vibeResult, setVibeResult] = useState<string | null>(null);
  const [isGeneratingMedia, setIsGeneratingMedia] = useState<'image' | 'video' | null>(null);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [generatedMedia, setGeneratedMedia] = useState<{ url: string; type: 'image' | 'video' } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCreatePost = async () => {
    if (!newPostContent.trim() && !generatedMedia && !uploadedImage) return;
    setIsPosting(true);
    
    const newPost: Post = {
      id: Math.random().toString(36).substr(2, 9),
      userId: currentUser.id,
      username: currentUser.username,
      userAvatar: currentUser.avatar,
      content: newPostContent,
      timestamp: new Date().toISOString(),
      likes: [],
      comments: [],
      image: uploadedImage || (generatedMedia?.type === 'image' ? generatedMedia.url : undefined),
      video: generatedMedia?.type === 'video' ? generatedMedia.url : undefined,
      isAiGenerated: !!generatedMedia && !uploadedImage
    };

    mockApi.savePost(newPost);
    setNewPostContent('');
    setGeneratedMedia(null);
    setUploadedImage(null);
    setVibeResult(null);
    setIsPosting(false);
    onRefresh();
    if (showToast) showToast("Neural Signal Transmitted!");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
        setGeneratedMedia(null); // Clear any AI generated media if user uploads their own
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVibeCheck = async () => {
    if (!newPostContent.trim()) return;
    setIsAnalyzing(true);
    try {
      const response = await geminiService.getAi().models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze this social media post for sentiment and engagement potential. Be brief and punchy. Post: "${newPostContent}"`,
      });
      setVibeResult(response.text || "Neural sensors unclear.");
    } catch (e) {
      setVibeResult("Vibe sensor offline.");
    }
    setIsAnalyzing(false);
  };

  const handleGenerateImage = async () => {
    if (!newPostContent.trim()) return;
    setIsGeneratingMedia('image');
    setUploadedImage(null);
    const imgUrl = await geminiService.generateImage(newPostContent);
    if (imgUrl) setGeneratedMedia({ url: imgUrl, type: 'image' });
    setIsGeneratingMedia(null);
  };

  const handleGenerateVideo = async () => {
    if (!newPostContent.trim()) return;
    setIsGeneratingMedia('video');
    setUploadedImage(null);
    const vidUrl = await geminiService.generateVideo(newPostContent);
    if (vidUrl) setGeneratedMedia({ url: vidUrl, type: 'video' });
    setIsGeneratingMedia(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white uppercase px-2">{title}</h2>
      </div>

      {showComposer && (
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white/20 p-6 sm:p-8">
          <div className="flex space-x-4 mb-6">
            <img 
              src={currentUser.avatar} 
              alt={currentUser.username} 
              className="w-14 h-14 rounded-[1.25rem] object-cover shadow-lg border-2 border-white dark:border-slate-800"
            />
            <div className="flex-1">
              <textarea 
                className="w-full p-4 bg-slate-50/50 dark:bg-slate-800/40 rounded-3xl border-none focus:ring-4 focus:ring-nexus-500/10 focus:bg-white dark:focus:bg-slate-800 resize-none min-h-[120px] text-lg text-slate-800 dark:text-slate-100 transition-all placeholder:text-slate-400 font-medium"
                placeholder={`Broadcast to the Nexus, ${currentUser.username}...`}
                value={newPostContent}
                onChange={(e) => {
                  setNewPostContent(e.target.value);
                  setVibeResult(null);
                }}
              ></textarea>

              {vibeResult && (
                <div className="mt-4 p-4 bg-nexus-500/5 dark:bg-nexus-500/10 border border-nexus-500/20 rounded-2xl animate-in slide-in-from-top-2 duration-300">
                  <div className="flex items-start space-x-3">
                    <span className="text-lg">🤖</span>
                    <div>
                      <p className="text-[10px] font-black uppercase text-nexus-500 tracking-widest mb-1">Neural Analysis</p>
                      <p className="text-xs text-slate-700 dark:text-slate-300 font-medium italic">"{vibeResult}"</p>
                    </div>
                  </div>
                </div>
              )}

              {isGeneratingMedia && (
                <div className="mt-4 w-full aspect-video bg-slate-200/50 dark:bg-slate-800/50 rounded-3xl overflow-hidden relative border-4 border-nexus-500/20">
                  <div className="absolute inset-0 shimmer opacity-50"></div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 dark:text-slate-400">
                    <span className="text-5xl animate-bounce">{isGeneratingMedia === 'image' ? '🎨' : '🎬'}</span>
                    <p className="font-black text-xs mt-4 uppercase tracking-[0.2em] animate-pulse">Neural Synthesis...</p>
                  </div>
                </div>
              )}

              {(generatedMedia || uploadedImage) && !isGeneratingMedia && (
                <div className="mt-4 relative group">
                  {uploadedImage ? (
                     <img src={uploadedImage} className="w-full aspect-square object-cover rounded-3xl shadow-2xl" />
                  ) : generatedMedia?.type === 'image' ? (
                    <img src={generatedMedia.url} className="w-full aspect-square object-cover rounded-3xl shadow-2xl" />
                  ) : (
                    <video src={generatedMedia?.url} className="w-full aspect-video object-cover rounded-3xl shadow-2xl" autoPlay loop muted />
                  )}
                  <button 
                    onClick={() => { setGeneratedMedia(null); setUploadedImage(null); }}
                    className="absolute top-4 right-4 p-2 bg-white/90 dark:bg-slate-900/90 text-red-500 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition backdrop-blur-md"
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap gap-2">
              <input 
                type="file" 
                accept="image/*" 
                hidden 
                ref={fileInputRef} 
                onChange={handleFileUpload}
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-3 text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-all"
                title="Upload Image"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              </button>

              <button 
                onClick={handleVibeCheck}
                disabled={isAnalyzing || !newPostContent}
                className="flex items-center space-x-2 px-4 py-2.5 text-nexus-600 dark:text-nexus-400 bg-nexus-50 dark:bg-nexus-900/30 hover:bg-nexus-100 dark:hover:bg-nexus-900/50 rounded-2xl transition-all disabled:opacity-40"
              >
                {isAnalyzing ? <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg> : '✨'}
                <span className="text-[10px] font-black uppercase tracking-widest">Vibe Check</span>
              </button>

              <button 
                onClick={handleGenerateImage}
                disabled={isGeneratingMedia !== null || !newPostContent}
                className="flex items-center space-x-2 px-4 py-2.5 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 rounded-2xl transition-all disabled:opacity-40"
              >
                <span className="text-[10px] font-black uppercase tracking-widest">Synthesis</span>
              </button>

              <button 
                onClick={handleGenerateVideo}
                disabled={isGeneratingMedia !== null || !newPostContent}
                className="flex items-center space-x-2 px-4 py-2.5 text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30 hover:bg-purple-100 dark:hover:bg-purple-900/50 rounded-2xl transition-all disabled:opacity-40"
              >
                <span className="text-[10px] font-black uppercase tracking-widest">Veo Clip</span>
              </button>
            </div>

            <button 
              onClick={handleCreatePost}
              disabled={isPosting || (!newPostContent.trim() && !generatedMedia && !uploadedImage)}
              className="px-10 py-3.5 bg-gradient-to-tr from-nexus-600 to-indigo-700 text-white font-black rounded-2xl shadow-xl hover:shadow-nexus-500/40 disabled:opacity-40 transition-all active:scale-95 text-xs uppercase tracking-widest"
            >
              Deploy Pulse
            </button>
          </div>
        </div>
      )}

      <div className="space-y-10 pb-20">
        {posts.map(post => (
          <PostCard key={post.id} post={post} currentUser={currentUser} onRefresh={onRefresh} onUserClick={onUserClick} />
        ))}
      </div>
    </div>
  );
};

export default Feed;
