
import React, { useState, useEffect } from 'react';
import { User, Message } from '../types';
import { geminiService } from '../services/geminiService';
import { mockApi } from '../services/mockApi';

interface MessagesPageProps {
  currentUser: User;
  allUsers: User[];
}

const NEXUS_AI_ID = 'nexus-ai-bot';

const MessagesPage: React.FC<MessagesPageProps> = ({ currentUser, allUsers }) => {
  const [selectedUser, setSelectedUser] = useState<User | { id: string; username: string; avatar: string } | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(false);

  const friends = allUsers.filter(u => currentUser.following.includes(u.id) || currentUser.followers.includes(u.id));
  const contacts = [
    { id: NEXUS_AI_ID, username: 'Nexus AI Assistant', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=nexus' },
    ...friends
  ];

  useEffect(() => {
    if (selectedUser) {
      if (selectedUser.id === NEXUS_AI_ID) {
        // AI messages are transient in this demo unless we want to persist them too
        setMessages([]); 
      } else {
        const history = mockApi.getMessages(currentUser.id, selectedUser.id);
        setMessages(history);
      }
    }
  }, [selectedUser, currentUser.id]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !selectedUser) return;

    const currentChatId = selectedUser.id;
    const newMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: currentUser.id,
      receiverId: currentChatId,
      text: input,
      timestamp: new Date().toISOString()
    };

    if (currentChatId !== NEXUS_AI_ID) {
      mockApi.saveMessage(newMessage);
      setMessages(prev => [...prev, newMessage]);
    } else {
      setMessages(prev => [...prev, newMessage]);
    }

    const currentInput = input;
    setInput('');

    if (currentChatId === NEXUS_AI_ID) {
      setIsAiTyping(true);
      const aiResponseText = await geminiService.chatWithNexus(currentInput);
      const aiMessage: Message = {
        id: Math.random().toString(36).substr(2, 9),
        senderId: NEXUS_AI_ID,
        receiverId: currentUser.id,
        text: aiResponseText,
        timestamp: new Date().toISOString(),
        isAi: true
      };
      setMessages(prev => [...prev, aiMessage]);
      setIsAiTyping(false);
    }
  };

  return (
    <div className="h-[calc(100vh-14rem)] lg:h-[700px] flex bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden">
      {/* Sidebar */}
      <div className={`w-full md:w-80 border-r border-slate-100 dark:border-slate-800 flex flex-col ${selectedUser ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20">
          <h2 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Handshakes</h2>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {contacts.map(u => (
            <div 
              key={u.id} 
              onClick={() => setSelectedUser(u)}
              className={`p-4 flex items-center space-x-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-all border-l-4 ${selectedUser?.id === u.id ? 'bg-nexus-50 dark:bg-nexus-900/20 border-nexus-500' : 'border-transparent'}`}
            >
              <div className="relative">
                <img src={u.avatar} className="w-12 h-12 rounded-2xl object-cover bg-slate-100" alt="" />
                {u.id === NEXUS_AI_ID && <div className="absolute -top-1 -right-1 w-3 h-3 bg-nexus-500 rounded-full animate-pulse shadow-lg shadow-nexus-500/50"></div>}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-black truncate ${u.id === NEXUS_AI_ID ? 'text-nexus-500' : 'text-slate-900 dark:text-white'}`}>{u.username}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase truncate">{u.id === NEXUS_AI_ID ? 'Online AI Entity' : 'Node Active'}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className={`flex-1 flex flex-col ${!selectedUser ? 'hidden md:flex items-center justify-center bg-slate-50/50 dark:bg-slate-950/20' : 'flex'}`}>
        {selectedUser ? (
          <>
            <div className="p-4 glass border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <button onClick={() => setSelectedUser(null)} className="md:hidden p-2 text-slate-400">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                </button>
                <img src={selectedUser.avatar} className="w-10 h-10 rounded-xl object-cover" alt="" />
                <p className="font-black text-slate-900 dark:text-white">{selectedUser.username}</p>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-slate-50/30 dark:bg-slate-950/10">
              {messages.length === 0 && (
                <div className="text-center py-20 opacity-30">
                  <p className="text-sm font-black uppercase tracking-widest">Beginning of Frequency</p>
                </div>
              )}
              {messages.map(m => {
                const isMe = m.senderId === currentUser.id;
                return (
                  <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-4 rounded-[1.5rem] text-sm font-medium shadow-sm transition-all hover:shadow-md ${
                      isMe 
                        ? 'bg-nexus-600 text-white rounded-tr-none' 
                        : m.isAi 
                          ? 'bg-indigo-500 text-white rounded-tl-none border-2 border-white/20'
                          : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none'
                    }`}>
                      {m.text}
                    </div>
                  </div>
                );
              })}
              {isAiTyping && (
                <div className="flex justify-start">
                  <div className="bg-slate-200 dark:bg-slate-800 px-4 py-2 rounded-2xl flex space-x-1">
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200"></div>
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleSend} className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center space-x-3">
              <input 
                type="text" 
                className="flex-1 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl px-5 py-4 text-sm focus:ring-4 focus:ring-nexus-500/10 outline-none font-medium transition-all" 
                placeholder="Transmit message..." 
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button type="submit" className="p-4 bg-nexus-500 text-white rounded-2xl hover:bg-nexus-600 transition shadow-lg active:scale-90">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
              </button>
            </form>
          </>
        ) : (
          <div className="text-center p-10 animate-pulse">
            <div className="w-24 h-24 bg-nexus-500/10 rounded-[2.5rem] flex items-center justify-center text-4xl mb-6 mx-auto">📡</div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">Awaiting Connection</h3>
            <p className="text-slate-500 font-medium mt-2">Pick a node to begin secure transmission</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessagesPage;
