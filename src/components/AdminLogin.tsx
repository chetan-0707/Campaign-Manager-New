import React, { useState } from 'react';
import { Lock, Mail, Eye, EyeOff, Sun, Moon, Sparkles, ShieldCheck, ArrowRight, Sunset, Waves, User } from 'lucide-react';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=faces',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=faces',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=faces',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=faces'
];

interface AdminLoginProps {
  onLoginSuccess: (user: { name: string; email: string; avatar: string }) => void;
  themeMode: 'light' | 'dark' | 'sunset' | 'ocean';
  onSelectTheme: (theme: 'light' | 'dark' | 'sunset' | 'ocean') => void;
}

export default function AdminLogin({ onLoginSuccess, themeMode, onSelectTheme }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [signUpSuccess, setSignUpSuccess] = useState(false);

  // Default credentials
  const DEFAULT_EMAIL = 'admin@gmail.com';
  const DEFAULT_PASSWORD = 'admin123';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (!email.trim()) {
      setError('Please enter your administrator email address.');
      return;
    }
    if (!password) {
      setError('Please enter your secure access password.');
      return;
    }

    setIsLoading(true);

    // Simulate standard server/database network authentication delay
    setTimeout(() => {
      // Check registered users in localStorage
      const registeredUsersJSON = localStorage.getItem('registered_users');
      const registeredUsers = registeredUsersJSON ? JSON.parse(registeredUsersJSON) : [];
      
      const foundUser = registeredUsers.find(
        (u: any) => u.email.toLowerCase() === email.toLowerCase().trim() && u.password === password
      );

      const isDefault = email.toLowerCase().trim() === DEFAULT_EMAIL && password === DEFAULT_PASSWORD;

      if (isDefault || foundUser) {
        setLoginSuccess(true);
        setIsLoading(false);
        // Successful login
        setTimeout(() => {
          onLoginSuccess({
            name: isDefault ? 'John Doe' : foundUser.name,
            email: email.toLowerCase().trim(),
            avatar: isDefault 
              ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=faces' 
              : (foundUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=faces')
          });
        }, 800);
      } else {
        setIsLoading(false);
        setError('Invalid credentials. Double check the email & password, or use Demo Login.');
      }
    }, 1200);
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please choose a password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const registeredUsersJSON = localStorage.getItem('registered_users');
      const registeredUsers = registeredUsersJSON ? JSON.parse(registeredUsersJSON) : [];

      const userExists = registeredUsers.some(
        (u: any) => u.email.toLowerCase() === email.toLowerCase().trim()
      );
      const isDefault = email.toLowerCase().trim() === DEFAULT_EMAIL;

      if (userExists || isDefault) {
        setIsLoading(false);
        setError('This email address is already registered.');
        return;
      }

      const newUser = {
        name: fullName.trim(),
        email: email.toLowerCase().trim(),
        password: password,
        avatar: AVATAR_PRESETS[Math.floor(Math.random() * AVATAR_PRESETS.length)]
      };

      registeredUsers.push(newUser);
      localStorage.setItem('registered_users', JSON.stringify(registeredUsers));

      setIsLoading(false);
      setSignUpSuccess(true);
      
      setTimeout(() => {
        setSignUpSuccess(false);
        setIsSignUp(false);
        setPassword('');
        setConfirmPassword('');
      }, 2000);
    }, 1200);
  };

  const handleDemoLogin = () => {
    setEmail(DEFAULT_EMAIL);
    setPassword(DEFAULT_PASSWORD);
    setError(null);
    setIsLoading(true);

    setTimeout(() => {
      setLoginSuccess(true);
      setIsLoading(false);
      setTimeout(() => {
        onLoginSuccess({
          name: 'John Doe',
          email: DEFAULT_EMAIL,
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=faces'
        });
      }, 800);
    }, 1000);
  };

  return (
    <div className="relative min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 transition-colors duration-300 font-sans">
      
      {/* Floating Theme Switcher top-right */}
      <div className="absolute top-6 right-6">
        <button
          onClick={() => {
            const themes: ('light' | 'dark' | 'sunset' | 'ocean')[] = ['light', 'dark', 'sunset', 'ocean'];
            const currentIdx = themes.indexOf(themeMode);
            const nextTheme = themes[(currentIdx + 1) % themes.length];
            onSelectTheme(nextTheme);
          }}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white dark:bg-slate-900 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 shadow-sm border border-slate-100 dark:border-slate-800 hover:scale-105 transition-all"
          title={`Active theme: ${themeMode.toUpperCase()}. Click to cycle.`}
        >
          {themeMode === 'light' && <Sun className="h-5 w-5 text-amber-500" />}
          {themeMode === 'dark' && <Moon className="h-5 w-5 text-indigo-400" />}
          {themeMode === 'sunset' && <Sunset className="h-5 w-5 text-orange-400" />}
          {themeMode === 'ocean' && <Waves className="h-5 w-5 text-sky-400" />}
        </button>
      </div>

      <div className="w-full max-w-md">
        {/* Brand logo container */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-campaign-blue text-white shadow-xl shadow-brand-100 dark:shadow-none mb-3">
            <Sparkles className="h-6 w-6 animate-pulse text-white" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
            Campaign Admin Dashboard
          </h2>
          <p className="mt-1.5 text-xs text-slate-500 font-medium">
            Authorized administrator access portal
          </p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden transition-all duration-300">
          
          {loginSuccess ? (
            /* SUCCESS TRANSITION ANIMATION FOR LOGIN */
            <div className="py-12 flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-300">
              <div className="h-16 w-16 rounded-full bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-500 border border-emerald-100 dark:border-emerald-900/50 mb-4 animate-bounce">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">
                Authorized Securely
              </h3>
              <p className="text-xs text-slate-400 mt-1 font-medium">
                Establishing system workspace session...
              </p>
            </div>
          ) : signUpSuccess ? (
            /* SUCCESS TRANSITION ANIMATION FOR SIGNUP */
            <div className="py-12 flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-300">
              <div className="h-16 w-16 rounded-full bg-blue-50 dark:bg-blue-950/40 flex items-center justify-center text-campaign-blue border border-blue-100 dark:border-blue-900/50 mb-4 animate-bounce">
                <Sparkles className="h-8 w-8 text-campaign-blue" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">
                Registered Successfully!
              </h3>
              <p className="text-xs text-slate-400 mt-1 font-medium">
                Preparing your portal credentials...
              </p>
            </div>
          ) : (
            <>
              {/* Tab Switcher */}
              <div className="flex rounded-xl bg-slate-100 dark:bg-slate-950 p-1 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(false);
                    setError(null);
                  }}
                  className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
                    !isSignUp
                      ? 'bg-white text-slate-800 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(true);
                    setError(null);
                  }}
                  className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
                    isSignUp
                      ? 'bg-white text-slate-800 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                      : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {/* Title Section */}
              <div className="mb-6">
                <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-200">
                  {isSignUp ? 'Administrator Registration' : 'Account Sign In'}
                </h3>
                <p className="text-xs text-slate-400 font-medium mt-0.5">
                  {isSignUp 
                    ? 'Register a new authorized console profile to manage campaigns.'
                    : 'Input security credentials to start your management session.'}
                </p>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-100 text-red-600 text-xs font-semibold dark:bg-red-950/20 dark:border-red-900/50 dark:text-red-400 animate-in fade-in duration-200">
                  {error}
                </div>
              )}

              {/* Standard Credentials Hint (Only for Login) */}
              {!isSignUp && (
                <div className="mb-5 rounded-2xl bg-blue-50/40 border border-blue-50/70 p-3.5 text-[11px] font-semibold text-slate-500 dark:bg-slate-800/20 dark:border-slate-800/50 dark:text-slate-400 flex flex-col gap-1">
                  <div className="flex items-center gap-1.5 text-campaign-blue font-bold">
                    <span className="h-1.5 w-1.5 rounded-full bg-campaign-blue" />
                    <span>Demo Admin Access Credentials</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <div>Email: <strong className="text-slate-700 dark:text-slate-300">admin@gmail.com</strong></div>
                    <div>Password: <strong className="text-slate-700 dark:text-slate-300">admin123</strong></div>
                  </div>
                </div>
              )}

              {/* Form Render */}
              {isSignUp ? (
                /* SIGN UP FORM */
                <form onSubmit={handleSignUp} className="space-y-4">
                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Edgar Jones"
                        disabled={isLoading}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:border-campaign-blue focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-campaign-blue transition-all"
                      />
                    </div>
                  </div>

                  {/* Email Address */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="jones@campaign.com"
                        disabled={isLoading}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:border-campaign-blue focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-campaign-blue transition-all"
                      />
                    </div>
                  </div>

                  {/* Password Field */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        disabled={isLoading}
                        className="w-full pl-11 pr-11 py-2.5 rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:border-campaign-blue focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-campaign-blue transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={isLoading}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password Field */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        disabled={isLoading}
                        className="w-full pl-11 pr-11 py-2.5 rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:border-campaign-blue focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-campaign-blue transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        disabled={isLoading}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Action Buttons for Sign Up */}
                  <div className="pt-3.5 flex flex-col gap-3">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-campaign-blue text-white rounded-xl py-3 text-xs font-bold hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all shadow-md shadow-brand-100 dark:shadow-none flex items-center justify-center gap-1.5 active:scale-[0.98]"
                    >
                      {isLoading ? (
                        <span className="flex items-center gap-2">
                          <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Registering Administrator Account...
                        </span>
                      ) : (
                        <>
                          <span>Create Secure Account</span>
                          <Sparkles className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              ) : (
                /* SIGN IN FORM */
                <form onSubmit={handleLogin} className="space-y-4">
                  {/* Email Address */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@gmail.com"
                        disabled={isLoading}
                        className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:border-campaign-blue focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-campaign-blue transition-all"
                      />
                    </div>
                  </div>

                  {/* Password field */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        disabled={isLoading}
                        className="w-full pl-11 pr-11 py-2.5 rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:border-campaign-blue focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-campaign-blue transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={isLoading}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-3.5 flex flex-col gap-3">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-campaign-blue text-white rounded-xl py-3 text-xs font-bold hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all shadow-md shadow-brand-100 dark:shadow-none flex items-center justify-center gap-1.5 active:scale-[0.98]"
                    >
                      {isLoading ? (
                        <span className="flex items-center gap-2">
                          <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Authenticating Securely...
                        </span>
                      ) : (
                        <>
                          <span>Verify & Sign In</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>

                    <div className="relative flex items-center justify-center my-1.5">
                      <div className="absolute inset-x-0 border-t border-slate-100 dark:border-slate-800" />
                      <span className="relative bg-white dark:bg-slate-900 px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Or bypass
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleDemoLogin}
                      disabled={isLoading}
                      className="w-full flex items-center justify-center gap-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 rounded-xl py-3 text-xs font-extrabold border border-emerald-100 dark:border-emerald-900/30 transition-all active:scale-[0.98]"
                    >
                      <Sparkles className="h-4 w-4 text-emerald-500 fill-emerald-500/20" />
                      <span>Quick Demo Login ⚡</span>
                    </button>
                  </div>
                </form>
              )}
            </>
          )}

        </div>

        {/* Footer info line */}
        <p className="text-center text-[10px] text-slate-400 dark:text-slate-600 mt-6 font-semibold">
          Secure outreach console systems • Authorized access only
        </p>
      </div>

    </div>
  );
}
