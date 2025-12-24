
import React, { useState } from 'react';
import { User } from '../types';
import { mockApi } from '../services/mockApi';

interface LoginPageProps {
  onLogin: (user: User) => void;
  onSwitchToRegister: () => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onSwitchToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      const { user } = mockApi.login(email, password);
      onLogin(user);
    } catch (err: any) {
      setError(err.message || "Invalid credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row items-center justify-center bg-fb-50 px-4">
      <div className="max-w-md w-full mb-12 md:mb-0 md:mr-20 text-center md:text-left">
        <h1 className="text-5xl md:text-6xl font-black text-fb-500 mb-4">facebook</h1>
        <p className="text-2xl font-medium text-slate-800">Connect with friends and the world around you on Facebook.</p>
      </div>

      <div className="max-w-md w-full bg-white p-6 rounded-xl shadow-xl border border-slate-200">
        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium border border-red-100">
              {error}
            </div>
          )}
          <input 
            type="email" 
            required 
            className="block w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-fb-500 focus:border-transparent transition-all outline-none text-lg"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input 
            type="password" 
            required 
            className="block w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-fb-500 focus:border-transparent transition-all outline-none text-lg"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full py-3 border border-transparent text-xl font-black rounded-lg text-white bg-fb-500 hover:bg-fb-600 focus:outline-none focus:ring-2 focus:ring-fb-500 transition-all shadow-md active:scale-[0.98] disabled:opacity-50"
          >
            {isLoading ? 'Logging in...' : 'Log In'}
          </button>
          
          <div className="text-center">
            <a href="#" className="text-sm text-fb-500 hover:underline">Forgotten password?</a>
          </div>
          
          <div className="border-t border-slate-200 pt-6 mt-6 flex justify-center">
            <button 
              type="button"
              onClick={onSwitchToRegister}
              className="py-3 px-6 bg-[#42b72a] hover:bg-[#36a420] text-white font-black rounded-lg text-lg transition-all active:scale-95"
            >
              Create New Account
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
