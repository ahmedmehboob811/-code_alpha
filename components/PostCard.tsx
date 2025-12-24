
import React, { useState } from 'react';
import { Post, User } from '../types';
import { mockApi } from '../services/mockApi';
import { formatDistanceToNow } from 'date-fns';

interface PostCardProps {
  post: Post & { video?: string };
  currentUser: User;
  onRefresh: () => void;
  onUserClick: (userId: string) => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, currentUser, onRefresh, onUserClick }) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');

  const handleLike = () => {
    mockApi.toggleLike(post.id, currentUser.id);
    onRefresh();
  };

  const handleSave = () => {
    mockApi.toggleSavePost(currentUser.id, post.id);
    onRefresh();
  };

  const handleDelete = () => {
    if (confirm('Delete signal permanently?')) {
      // Fixed: Added currentUser.id as the second argument for requesterId
      mockApi.deletePost(post.id, currentUser.id);
      onRefresh();
    }
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    const newComment = {
      id: Math.random().toString(36).substr(2, 9),
      userId: currentUser.id,
      username: currentUser.username,
      content: commentText,
      timestamp: new Date().toISOString()
    };
    mockApi.addComment(post.id, newComment);
    setCommentText('');
    onRefresh();
  };

  const isLiked = post.likes.includes(currentUser.id);
  const isSaved = currentUser.savedPosts?.includes(post.id);
  const isOwner = post.userId === currentUser.id;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-xl border border-slate-100 dark:border-slate-800/50 overflow-hidden group/card hover:border-nexus-500/30 transition-all duration-500">
      <div className="p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4 cursor-pointer group/author" onClick={() => onUserClick(post.userId)}>
            <img src={post.userAvatar} className="w-12 h-12 rounded-[1.25rem] object-cover ring-2 ring-transparent group-hover/author:ring-nexus-500 transition-all" alt="" />
            <div>
              <p className="text-base font-black text-slate-900 dark:text-white group-hover/author:text-nexus-500 transition">{post.username}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{formatDistanceToNow(new Date(post.timestamp))} ago</p>
            </div>
          </div>
          {isOwner && (
            <button onClick={handleDelete} className="opacity-0 group-hover/card:opacity-100 p-2 text-slate-400 hover:text-red-500 transition">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
          )}
        </div>

        <div className="space-y-4">
          <p className="text-slate-800 dark:text-slate-200 text-lg leading-relaxed font-medium">{post.content}</p>
          
          {post.image && (
            <div className="relative rounded-3xl overflow-hidden border border-slate-100 dark:border-slate-800 shadow-lg">
              <img src={post.image} className="w-full h-auto max-h-[500px] object-cover" alt="" />
              {post.isAiGenerated && <div className="absolute top-4 left-4 glass px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter">AI Synthesized</div>}
            </div>
          )}

          {post.video && (
            <div className="relative rounded-3xl overflow-hidden border border-slate-100 dark:border-slate-800 shadow-lg aspect-video bg-black">
              <video src={post.video} className="w-full h-full object-cover" controls autoPlay loop muted />
              <div className="absolute top-4 left-4 glass px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter text-white">Veo Clip</div>
            </div>
          )}
        </div>

        <div className="mt-8 flex items-center justify-between pt-6 border-t border-slate-50 dark:border-slate-800/50">
          <div className="flex items-center space-x-6">
            <button onClick={handleLike} className={`flex items-center space-x-2.5 transition ${isLiked ? 'text-pink-500 scale-110' : 'text-slate-400 hover:text-pink-500'}`}>
              <svg className={`h-7 w-7 ${isLiked ? 'fill-current' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
              <span className="text-sm font-black">{post.likes.length}</span>
            </button>
            <button onClick={() => setShowComments(!showComments)} className="flex items-center space-x-2.5 text-slate-400 hover:text-nexus-500 transition">
              <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
              <span className="text-sm font-black">{post.comments.length}</span>
            </button>
          </div>
          <button onClick={handleSave} className={`transition ${isSaved ? 'text-nexus-500' : 'text-slate-400 hover:text-nexus-500'}`}>
            <svg className={`h-7 w-7 ${isSaved ? 'fill-current' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" /></svg>
          </button>
        </div>
      </div>

      {showComments && (
        <div className="bg-slate-50 dark:bg-slate-800/20 border-t border-slate-100 dark:border-slate-800 p-6 space-y-6">
          <form onSubmit={handleComment} className="flex space-x-4">
            <img src={currentUser.avatar} className="w-10 h-10 rounded-xl object-cover" alt="" />
            <input 
              type="text" 
              placeholder="Post a reply..." 
              className="flex-1 px-5 py-3 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-nexus-500 outline-none"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
          </form>
          <div className="space-y-4 max-h-60 overflow-y-auto custom-scrollbar">
            {post.comments.map(c => (
              <div key={c.id} className="bg-white dark:bg-slate-900 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
                <p className="text-sm font-black text-slate-900 dark:text-white mb-1">{c.username}</p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{c.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PostCard;
