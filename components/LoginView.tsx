
import React, { useState, useEffect } from 'react';
import { TrendingUp, Mail, Lock, ChevronRight, Github, Chrome, X, Shield } from 'lucide-react';

interface LoginViewProps {
  onLogin: () => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('admin@demandpulse.ai');
  const [password, setPassword] = useState('password123');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showOneTap, setShowOneTap] = useState(false);

  useEffect(() => {
    // Show the "One Tap" floating login after a short delay for dramatic effect
    const timer = setTimeout(() => setShowOneTap(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoggingIn(true);
    // Simulate API delay
    setTimeout(() => {
      setIsLoggingIn(false);
      onLogin();
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#fcfdfe] flex items-center justify-center p-4 relative overflow-hidden">
      
      {/* Floating Google One Tap Experience at the Corner */}
      {showOneTap && (
        <div className="fixed top-6 right-6 z-50 w-full max-w-[320px] animate-in slide-in-from-right-8 fade-in duration-500">
          <div className="bg-white rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 overflow-hidden">
            <div className="p-4 flex items-center justify-between border-b border-gray-50 bg-gray-50/30">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <Chrome className="w-3.5 h-3.5 text-[#4285F4]" />
                </div>
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">Sign in with Google</span>
              </div>
              <button 
                onClick={() => setShowOneTap(false)}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>
            
            <div className="p-4">
              <button 
                onClick={() => handleSubmit()}
                className="w-full group flex items-center gap-3 p-2 rounded-lg hover:bg-blue-50/50 transition-all border border-transparent hover:border-blue-100"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-black shadow-md shadow-blue-100">
                  AD
                </div>
                <div className="text-left flex-1">
                  <p className="text-sm font-bold text-gray-800 leading-none mb-1 group-hover:text-blue-700 transition-colors">Admin User</p>
                  <p className="text-[11px] text-gray-500 truncate">admin@demandpulse.ai</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-blue-400 transition-colors" />
              </button>
              
              <div className="mt-4 pt-4 border-t border-gray-50 text-center">
                <p className="text-[10px] text-gray-400 leading-relaxed font-medium">
                  To continue, Google will share your name, email address, and profile picture with 
                  <span className="text-blue-600 font-bold ml-1">DemandPulse AI</span>.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-blue-50 rounded-full blur-[120px] opacity-60"></div>
      <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-indigo-50 rounded-full blur-[120px] opacity-60"></div>

      <div className="max-w-md w-full relative z-10">
        {/* Logo & Header */}
        <div className="text-center mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-[2rem] shadow-2xl shadow-blue-200/50 mb-6 rotate-3">
            <TrendingUp className="text-white w-10 h-10" />
          </div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-2">DemandPulse AI</h1>
          <p className="text-gray-500 font-medium px-4">The Command Center for Enterprise Sales Intelligence</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-gray-200/40 border border-gray-100 overflow-hidden animate-in zoom-in-95 duration-500">
          <div className="p-10">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Identity Provider</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-transparent outline-none transition-all font-semibold text-gray-700 placeholder:text-gray-300"
                    placeholder="name@company.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-end ml-1">
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em]">Secret Key</label>
                  <button type="button" className="text-xs font-bold text-blue-600 hover:underline">Reset</button>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300 group-focus-within:text-blue-500 transition-colors" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:bg-white focus:border-transparent outline-none transition-all font-semibold text-gray-700 placeholder:text-gray-300"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 ml-1">
                <div className="flex items-center h-5">
                  <input type="checkbox" id="remember" className="w-4 h-4 rounded border-gray-200 text-blue-600 focus:ring-blue-500 transition-all cursor-pointer" defaultChecked />
                </div>
                <label htmlFor="remember" className="text-xs font-bold text-gray-500 cursor-pointer select-none">Trust this device for 30 days</label>
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-5 rounded-2xl font-black transition-all shadow-xl shadow-blue-200/60 flex items-center justify-center gap-3 group disabled:opacity-70 disabled:cursor-not-allowed overflow-hidden relative"
              >
                {isLoggingIn ? (
                  <div className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span className="relative z-10 uppercase tracking-widest text-sm">Access Intelligence</span>
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform relative z-10" />
                  </>
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              </button>
            </form>

            <div className="relative my-10">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-100"></div>
              </div>
              <div className="relative flex justify-center text-[11px] uppercase font-black text-gray-300 tracking-[0.3em]">
                <span className="bg-white px-6">Collaborative Auth</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => handleSubmit()}
                className="flex items-center justify-center gap-3 py-4 border border-gray-100 rounded-2xl hover:bg-gray-50 hover:border-gray-200 transition-all text-sm font-bold text-gray-600 shadow-sm"
              >
                <Chrome className="w-5 h-5 text-[#4285F4]" />
                Google
              </button>
              <button 
                onClick={() => handleSubmit()}
                className="flex items-center justify-center gap-3 py-4 border border-gray-100 rounded-2xl hover:bg-gray-50 hover:border-gray-200 transition-all text-sm font-bold text-gray-600 shadow-sm"
              >
                <Github className="w-5 h-5 text-gray-900" />
                GitHub
              </button>
            </div>
          </div>
          
          <div className="bg-blue-600/5 p-8 flex items-center gap-4 border-t border-gray-50">
            <div className="p-2.5 bg-white rounded-xl shadow-sm text-blue-600">
              <Shield className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <p className="text-[11px] font-black text-blue-900 uppercase tracking-wider leading-none mb-1">Secure Core Enabled</p>
              <p className="text-xs text-blue-700/70 font-medium">Enterprise SSO & MFA protection active.</p>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center space-y-4">
          <p className="text-sm text-gray-400 font-medium">
            New to the platform? <button className="text-blue-600 font-bold hover:underline decoration-2 underline-offset-4">Provision Account</button>
          </p>
          <div className="pt-4 flex justify-center gap-6 opacity-30 grayscale hover:grayscale-0 transition-all duration-500">
            {/* Mock compliance logos placeholder */}
            <div className="h-6 w-12 bg-gray-400 rounded-sm"></div>
            <div className="h-6 w-12 bg-gray-400 rounded-sm"></div>
            <div className="h-6 w-12 bg-gray-400 rounded-sm"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginView;
