
import React, { useState, useRef } from 'react';
import { User } from '../types';
import { mockApi } from '../services/mockApi';

interface RegisterPageProps {
  onLogin: (user: User) => void;
  onSwitchToLogin: () => void;
}

const RegisterPage: React.FC<RegisterPageProps> = ({ onLogin, onSwitchToLogin }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      // If no avatar is uploaded, mockApi.register will handle the default
      const { user } = mockApi.register({ 
        username, 
        email, 
        password, 
        avatar: avatar || undefined 
      });
      onLogin(user);
    } catch (err: any) {
      setError(err.message || "Failed to register.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-fb-50 px-4 py-10">
      <h1 className="text-5xl font-black text-fb-500 mb-8">facebook</h1>
      
      <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-2xl border border-slate-200">
        <div className="mb-6">
          <h2 className="text-2xl font-black text-slate-900">Create a new account</h2>
          <p className="text-slate-500 font-medium">It's quick and easy.</p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium border border-red-100">
              {error}
            </div>
          )}

          <div className="flex flex-col items-center space-y-3 pb-2">
            <div 
              className="relative group cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="w-24 h-24 rounded-full bg-slate-100 border-2 border-slate-200 flex items-center justify-center overflow-hidden">
                {avatar ? (
                  <img src={avatar} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <svg className="w-12 h-12 text-slate-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
              <div className="absolute inset-0 bg-black/20 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
            </div>
            <p className="text-xs font-bold text-fb-500 hover:underline cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              Upload Profile Picture
            </p>
            <input 
              type="file" 
              ref={fileInputRef} 
              hidden 
              accept="image/*" 
              onChange={handleAvatarChange} 
            />
          </div>

          <div className="space-y-3">
            <input 
              type="text" 
              required 
              className="block w-full px-4 py-3 bg-fb-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-fb-500 focus:border-transparent outline-none text-base"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <input 
              type="email" 
              required 
              className="block w-full px-4 py-3 bg-fb-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-fb-500 focus:border-transparent outline-none text-base"
              placeholder="Mobile number or email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input 
              type="password" 
              required 
              className="block w-full px-4 py-3 bg-fb-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-fb-500 focus:border-transparent outline-none text-base"
              placeholder="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <p className="text-[11px] text-slate-500 leading-tight">
            By clicking Sign Up, you agree to our Terms, Data Policy and Cookie Policy. You may receive SMS notifications from us and can opt out at any time.
          </p>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full py-2.5 bg-[#00a400] hover:bg-[#008a00] text-white font-black rounded-lg text-lg transition-all active:scale-95 shadow-md disabled:opacity-50"
          >
            {isLoading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button 
            onClick={onSwitchToLogin}
            className="text-sm font-bold text-fb-500 hover:underline"
          >
            Already have an account?
          </button>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
