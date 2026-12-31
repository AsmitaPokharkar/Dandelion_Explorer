import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.tsx';
import {
  Sparkles,
  Lock,
  Mail,
  User as UserIcon,
  Eye,
  EyeOff,
  ArrowRight,
  Compass,
  CheckCircle2,
  AlertCircle,
  Sun,
  Moon,
  Leaf,
  KeyRound,
  ShieldCheck,
  X,
} from 'lucide-react';

interface WelcomeAuthViewProps {
  initialTab?: 'login' | 'register';
  onSuccess?: () => void;
  isModal?: boolean;
  onClose?: () => void;
}

export const WelcomeAuthView: React.FC<WelcomeAuthViewProps> = ({
  initialTab = 'login',
  onSuccess,
  isModal = false,
  onClose,
}) => {
  const {
    login,
    register,
    exploreAsGuest,
    forgotPassword,
    resetPassword,
    theme,
    toggleTheme,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>(initialTab);

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('🦊');
  const [agreeTerms, setAgreeTerms] = useState(true);

  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Password reset modal states
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetStep, setResetStep] = useState<'request' | 'verify'>('request');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);

  const natureAvatars = [
    { emoji: '🦊', label: 'Curious Fox' },
    { emoji: '🦉', label: 'Wise Owl' },
    { emoji: '🐝', label: 'Worker Bee' },
    { emoji: '🌸', label: 'Wildflower' },
    { emoji: '🌿', label: 'Forest Fern' },
    { emoji: '🐰', label: 'Meadow Bunny' },
    { emoji: '🐻', label: 'Gentle Bear' },
    { emoji: '🦁', label: 'Brave Lion' },
  ];

  // Quick-fill for easy demonstration & testing
  const handleFillDemo = () => {
    setActiveTab('login');
    setEmail('leo@dandelion.nature');
    setPassword('Dandelion123!');
    setErrorMsg(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const outcome = await login(trimmedEmail, password);
      if (outcome.success) {
        setSuccessMsg('Signed in successfully! Opening Dandelion...');
        if (onSuccess) onSuccess();
        if (onClose) onClose();
      } else {
        setErrorMsg(outcome.error || 'Invalid email or password.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || trimmedName.length < 2) {
      setErrorMsg('Please enter your explorer name (at least 2 letters).');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter to confirm.');
      return;
    }
    if (!agreeTerms) {
      setErrorMsg('Please review and accept the child-safe nature exploration guidelines.');
      return;
    }

    setLoading(true);
    try {
      const outcome = await register({
        name: trimmedName,
        email: trimmedEmail,
        password,
        avatar,
        age: 9,
      });

      if (outcome.success) {
        setSuccessMsg('Account created successfully! Welcome to the Dandelion community.');
        if (onSuccess) onSuccess();
        if (onClose) onClose();
      } else {
        setErrorMsg(outcome.error || 'Failed to create account.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGuestSubmit = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await exploreAsGuest();
      if (onSuccess) onSuccess();
      if (onClose) onClose();
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetSuccess(null);

    const trimmed = resetEmail.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setResetError('Please enter a valid email address.');
      return;
    }

    setResetLoading(true);
    try {
      const res = await forgotPassword(trimmed);
      if (res.success) {
        setResetSuccess(
          res.resetCode
            ? `Verification code generated: ${res.resetCode}`
            : res.message
        );
        if (res.resetCode) {
          setResetCode(res.resetCode);
        }
        setResetStep('verify');
      } else {
        setResetError(res.error || res.message);
      }
    } finally {
      setResetLoading(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetSuccess(null);

    if (!resetCode.trim()) {
      setResetError('Please enter the 6-digit verification code.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setResetError('New password must be at least 6 characters long.');
      return;
    }

    setResetLoading(true);
    try {
      const res = await resetPassword({
        email: resetEmail.trim(),
        code: resetCode.trim(),
        newPassword,
      });

      if (res.success) {
        setResetSuccess(res.message);
        setTimeout(() => {
          setShowForgotModal(false);
          setActiveTab('login');
          setEmail(resetEmail.trim());
          setPassword(newPassword);
        }, 1500);
      } else {
        setResetError(res.error || res.message);
      }
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div
      className={`${
        isModal
          ? 'w-full'
          : 'min-h-screen relative flex items-center justify-center p-4 sm:p-6 lg:p-8 overflow-x-hidden'
      } bg-[#FFFDF8] dark:bg-[#081321] text-[#19342F] dark:text-[#E2F0EA] transition-colors`}
    >
      {/* Decorative botanical floating elements in background */}
      {!isModal && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          {/* Soft mint ambient glow */}
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#DDF7EC]/70 dark:bg-emerald-950/20 blur-3xl" />
          <div className="absolute top-1/2 -right-32 w-96 h-96 rounded-full bg-[#FFD6C2]/40 dark:bg-amber-950/15 blur-3xl" />
          <div className="absolute -bottom-32 left-1/3 w-80 h-80 rounded-full bg-[#F1FAFC]/80 dark:bg-teal-950/20 blur-3xl" />

          {/* Floating dandelion seed icons */}
          <div className="absolute top-12 left-10 text-emerald-300/40 dark:text-emerald-500/20 text-2xl animate-pulse">
            🌱
          </div>
          <div className="absolute bottom-20 right-14 text-amber-300/30 dark:text-amber-500/20 text-xl">
            🌼
          </div>
          <div className="absolute top-1/3 right-10 text-emerald-400/30 text-lg">
            🍃
          </div>
        </div>
      )}

      {/* Top action controls: Theme toggle & Close button if modal */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <button
          onClick={toggleTheme}
          type="button"
          className="p-2 rounded-xl bg-white/80 dark:bg-[#0c1a2e]/90 hover:bg-[#DDF7EC] dark:hover:bg-slate-800 text-[#19342F] dark:text-slate-200 border border-[#E2F0EA] dark:border-slate-800 shadow-xs transition cursor-pointer"
          title={`Switch to ${theme === 'day' ? 'Night' : 'Day'} theme`}
          aria-label="Toggle visual theme"
        >
          {theme === 'day' ? (
            <Sun className="w-4 h-4 text-amber-500" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-400" />
          )}
        </button>

        {isModal && onClose && (
          <button
            onClick={onClose}
            type="button"
            className="p-2 rounded-xl bg-white/80 dark:bg-[#0c1a2e]/90 hover:bg-[#DDF7EC] dark:hover:bg-slate-800 text-[#60736E] dark:text-slate-400 border border-[#E2F0EA] dark:border-slate-800 transition cursor-pointer"
            aria-label="Close authentication dialog"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Container: Balanced split layout on desktop, stacked on mobile */}
      <div className="relative z-10 w-full max-w-5xl mx-auto my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Side: Botanical Hero & Brand Narrative */}
        <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left space-y-5 pt-2 lg:pt-0">
          {/* Logo & App Name Header */}
          <div className="inline-flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#18B981] via-[#34D399] to-[#FFD866] p-0.5 shadow-md shadow-emerald-500/15 flex items-center justify-center">
              <div className="w-full h-full bg-[#FFFDF8] dark:bg-[#081321] rounded-[14px] flex items-center justify-center text-2xl">
                🌼
              </div>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#087F5B] dark:text-[#34D399]">
                Dandelion
              </span>
              <span className="block text-[11px] font-semibold text-[#60736E] dark:text-emerald-400/80 uppercase tracking-wider">
                Nature Discovery AI
              </span>
            </div>
          </div>

          {/* Tagline & Supporting description */}
          <div className="space-y-2 max-w-md">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#19342F] dark:text-white leading-tight">
              A little closer to nature, every day.
            </h1>
            <p className="text-sm sm:text-base text-[#60736E] dark:text-slate-300 leading-relaxed font-normal">
              Discover plants, flowers and wildlife with AI. Explore the world around you, one discovery at a time.
            </p>
          </div>

          {/* Lightweight Botanical Vector Artwork */}
          <div className="w-full max-w-xs sm:max-w-sm lg:max-w-md py-2 px-1">
            <svg
              viewBox="0 0 400 240"
              className="w-full h-auto drop-shadow-sm select-none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F1FAFC" />
                  <stop offset="100%" stopColor="#DDF7EC" />
                </linearGradient>
                <linearGradient id="stemGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#18B981" />
                  <stop offset="100%" stopColor="#087F5B" />
                </linearGradient>
                <linearGradient id="sunGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFD866" />
                  <stop offset="100%" stopColor="#FFB347" />
                </linearGradient>
              </defs>

              {/* Gentle landscape curve background */}
              <ellipse cx="200" cy="235" rx="180" ry="40" fill="url(#skyGrad)" opacity="0.65" />

              {/* Soft Warm Sun */}
              <circle cx="90" cy="65" r="28" fill="url(#sunGrad)" opacity="0.85" />
              <circle cx="90" cy="65" r="38" fill="#FFD866" opacity="0.25" />

              {/* Subtle clouds */}
              <path
                d="M260,60 a16,16 0 0,1 24,-6 a18,18 0 0,1 32,4 a12,12 0 0,1 18,10 a12,12 0 0,1 -12,12 l-56,0 a14,14 0 0,1 -6,-20 z"
                fill="#FFFFFF"
                opacity="0.85"
              />

              {/* Central Dandelion stem & flower */}
              <path
                d="M 200,225 C 200,175 190,140 195,100"
                stroke="url(#stemGrad)"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />

              {/* Botanical leaves */}
              <path
                d="M 200,205 C 170,195 150,170 145,150 C 165,160 185,185 200,195 Z"
                fill="#18B981"
                opacity="0.85"
              />
              <path
                d="M 198,185 C 225,175 245,155 250,135 C 235,145 215,165 198,175 Z"
                fill="#087F5B"
                opacity="0.85"
              />

              {/* Dandelion blossom center */}
              <circle cx="195" cy="98" r="14" fill="#FFD866" />
              <circle cx="195" cy="98" r="8" fill="#F59E0B" />

              {/* Flower petals and blowing seed tufts */}
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i * 30 * Math.PI) / 180;
                const x2 = 195 + Math.cos(angle) * 22;
                const y2 = 98 + Math.sin(angle) * 22;
                return (
                  <line
                    key={i}
                    x1={195 + Math.cos(angle) * 10}
                    y1={98 + Math.sin(angle) * 10}
                    x2={x2}
                    y2={y2}
                    stroke="#FFD866"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Floating seed parachutes drifting softly to the right */}
              <g className="animate-pulse" style={{ animationDuration: '4s' }}>
                <path d="M 235,70 L 245,62 M 245,62 L 250,56 M 245,62 L 252,64 M 245,62 L 246,70" stroke="#087F5B" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="235" cy="70" r="2" fill="#D97706" />
              </g>
              <g className="animate-pulse" style={{ animationDuration: '3.2s' }}>
                <path d="M 270,45 L 280,37 M 280,37 L 285,31 M 280,37 L 287,39 M 280,37 L 281,45" stroke="#087F5B" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="270" cy="45" r="2" fill="#D97706" />
              </g>
              <g className="animate-pulse" style={{ animationDuration: '5s' }}>
                <path d="M 310,30 L 320,22 M 320,22 L 325,16 M 320,22 L 327,24 M 320,22 L 321,30" stroke="#087F5B" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="310" cy="30" r="2" fill="#D97706" />
              </g>

              {/* Tiny butterfly fluttering */}
              <g transform="translate(130, 95) scale(0.85)">
                <path d="M 0,0 C -6,-10 -14,-6 -8,2 C -14,6 -6,12 0,4 Z" fill="#FFB3BA" opacity="0.9" />
                <path d="M 0,0 C 6,-10 14,-6 8,2 C 14,6 6,12 0,4 Z" fill="#BAE1FF" opacity="0.9" />
                <line x1="0" y1="-6" x2="0" y2="6" stroke="#19342F" strokeWidth="1" />
              </g>

              {/* Smaller side wildflower */}
              <path d="M 235,225 C 235,195 245,175 250,155" stroke="#18B981" strokeWidth="2.5" strokeLinecap="round" fill="none" />
              <circle cx="250" cy="155" r="6" fill="#FFD6C2" />
              <circle cx="250" cy="155" r="3" fill="#FF8B66" />
            </svg>
          </div>

          {/* Value highlights - clean unboxed editorial text */}
          <div className="hidden sm:flex items-center gap-4 text-xs font-semibold text-[#60736E] dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="text-[#18B981]">✓</span>
              <span>Pl@ntNet Botanical AI</span>
            </div>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[#18B981]">✓</span>
              <span>Child-Safe Field Notes</span>
            </div>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[#18B981]">✓</span>
              <span>Green Zones Protected</span>
            </div>
          </div>
        </div>

        {/* Right Side: Authentication Card */}
        <div className="lg:col-span-6 w-full max-w-md mx-auto">
          <div className="bg-white dark:bg-[#0c1a2e]/95 rounded-[26px] p-6 sm:p-8 border border-[#E2F0EA] dark:border-emerald-950 shadow-[0_12px_40px_rgba(24,185,129,0.08)] relative overflow-hidden transition-all">
            {/* Card Header & Title */}
            <div className="space-y-1 mb-6 text-left">
              <h2 className="text-xl sm:text-2xl font-bold text-[#19342F] dark:text-white">
                Your next discovery starts here.
              </h2>
              <p className="text-xs sm:text-sm text-[#60736E] dark:text-slate-300">
                {activeTab === 'login'
                  ? 'Sign in to continue your nature journey.'
                  : 'Join the community of curious young naturalists.'}
              </p>
            </div>

            {/* Tab Switcher: Log In | Create Account */}
            <div className="flex items-center p-1 bg-[#F1FAFC] dark:bg-slate-900 rounded-2xl mb-6 border border-[#E2F0EA] dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('login');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeTab === 'login'
                    ? 'bg-white dark:bg-[#087F5B] text-[#087F5B] dark:text-white shadow-xs'
                    : 'text-[#60736E] dark:text-slate-400 hover:text-[#19342F] dark:hover:text-white'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('register');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  activeTab === 'register'
                    ? 'bg-white dark:bg-[#087F5B] text-[#087F5B] dark:text-white shadow-xs'
                    : 'text-[#60736E] dark:text-slate-400 hover:text-[#19342F] dark:hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Feedback Messages */}
            {errorMsg && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2 animate-in fade-in"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                <span className="leading-snug">{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="mb-4 p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <span className="leading-snug font-medium">{successMsg}</span>
              </div>
            )}

            {/* ---------------- LOGIN FORM ---------------- */}
            {activeTab === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                {/* Email Address */}
                <div className="space-y-1.5 text-left">
                  <label
                    htmlFor="login-email"
                    className="block text-xs font-semibold text-[#19342F] dark:text-slate-200"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#60736E]">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="explorer@dandelion.nature"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FFFDF8] dark:bg-slate-900 border border-[#E2F0EA] dark:border-slate-800 text-sm text-[#19342F] dark:text-white placeholder-[#8A9A96] focus:outline-none focus:ring-2 focus:ring-[#18B981] focus:border-transparent transition"
                    />
                  </div>
                </div>

                {/* Password with Show/Hide toggle */}
                <div className="space-y-1.5 text-left">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-semibold text-[#19342F] dark:text-slate-200"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForgotModal(true);
                        setResetEmail(email);
                        setResetStep('request');
                        setResetError(null);
                        setResetSuccess(null);
                      }}
                      className="text-xs font-medium text-[#087F5B] dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#60736E]">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-11 py-2.5 rounded-2xl bg-[#FFFDF8] dark:bg-slate-900 border border-[#E2F0EA] dark:border-slate-800 text-sm text-[#19342F] dark:text-white placeholder-[#8A9A96] focus:outline-none focus:ring-2 focus:ring-[#18B981] focus:border-transparent transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#60736E] hover:text-[#19342F] dark:hover:text-white cursor-pointer"
                      title={showPassword ? 'Hide password' : 'Show password'}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Primary Log In Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 py-3 px-4 rounded-2xl bg-[#18B981] hover:bg-[#087F5B] active:scale-[0.99] text-white font-bold text-sm tracking-wide shadow-md shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <>
                      <span>Log In</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Quick-fill demo account helper */}
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={handleFillDemo}
                    className="inline-flex items-center gap-1.5 text-xs text-[#087F5B] dark:text-emerald-400 hover:text-[#18B981] font-semibold cursor-pointer py-1 px-2.5 rounded-xl hover:bg-[#DDF7EC]/50 dark:hover:bg-slate-800 transition"
                    title="Fill demo credentials (Leo Naturalist)"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    <span>Try demo explorer: Leo Naturalist</span>
                  </button>
                </div>
              </form>
            ) : (
              /* ---------------- SIGN-UP FORM ---------------- */
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                {/* Explorer Display Name */}
                <div className="space-y-1 text-left">
                  <label
                    htmlFor="reg-name"
                    className="block text-xs font-semibold text-[#19342F] dark:text-slate-200"
                  >
                    Explorer Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#60736E]">
                      <UserIcon className="w-4 h-4" />
                    </div>
                    <input
                      id="reg-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Maya Naturalist"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FFFDF8] dark:bg-slate-900 border border-[#E2F0EA] dark:border-slate-800 text-sm text-[#19342F] dark:text-white placeholder-[#8A9A96] focus:outline-none focus:ring-2 focus:ring-[#18B981] focus:border-transparent transition"
                    />
                  </div>
                </div>

                {/* Avatar Selection */}
                <div className="space-y-1 text-left">
                  <span className="block text-xs font-semibold text-[#19342F] dark:text-slate-200">
                    Nature Badge Avatar
                  </span>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {natureAvatars.map((item) => (
                      <button
                        key={item.emoji}
                        type="button"
                        onClick={() => setAvatar(item.emoji)}
                        className={`w-9 h-9 shrink-0 rounded-xl text-lg flex items-center justify-center transition cursor-pointer ${
                          avatar === item.emoji
                            ? 'bg-[#DDF7EC] border-2 border-[#18B981] scale-105 shadow-xs'
                            : 'bg-[#F1FAFC] dark:bg-slate-800 border border-[#E2F0EA] dark:border-slate-700 opacity-70 hover:opacity-100'
                        }`}
                        title={item.label}
                        aria-label={`Select ${item.label} avatar`}
                      >
                        {item.emoji}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Email Address */}
                <div className="space-y-1 text-left">
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-semibold text-[#19342F] dark:text-slate-200"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#60736E]">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="explorer@nature.org"
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#FFFDF8] dark:bg-slate-900 border border-[#E2F0EA] dark:border-slate-800 text-sm text-[#19342F] dark:text-white placeholder-[#8A9A96] focus:outline-none focus:ring-2 focus:ring-[#18B981] focus:border-transparent transition"
                    />
                  </div>
                </div>

                {/* Password & Confirm Password Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                  <div className="space-y-1">
                    <label
                      htmlFor="reg-password"
                      className="block text-xs font-semibold text-[#19342F] dark:text-slate-200"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 chars"
                        className="w-full pl-3.5 pr-8 py-2 rounded-2xl bg-[#FFFDF8] dark:bg-slate-900 border border-[#E2F0EA] dark:border-slate-800 text-xs text-[#19342F] dark:text-white placeholder-[#8A9A96] focus:outline-none focus:ring-2 focus:ring-[#18B981] transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-[#60736E] hover:text-[#19342F] dark:hover:text-white cursor-pointer"
                        title={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="reg-confirm"
                      className="block text-xs font-semibold text-[#19342F] dark:text-slate-200"
                    >
                      Confirm Password
                    </label>
                    <div className="relative">
                      <input
                        id="reg-confirm"
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat password"
                        className="w-full pl-3.5 pr-8 py-2 rounded-2xl bg-[#FFFDF8] dark:bg-slate-900 border border-[#E2F0EA] dark:border-slate-800 text-xs text-[#19342F] dark:text-white placeholder-[#8A9A96] focus:outline-none focus:ring-2 focus:ring-[#18B981] transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-[#60736E] hover:text-[#19342F] dark:hover:text-white cursor-pointer"
                        title={showConfirmPassword ? 'Hide password' : 'Show password'}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Terms acknowledgement checkbox */}
                <div className="flex items-start gap-2 pt-1 text-left">
                  <input
                    id="reg-terms"
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-[#18B981] accent-[#18B981] border-[#E2F0EA] focus:ring-[#18B981] cursor-pointer"
                  />
                  <label htmlFor="reg-terms" className="text-[11px] text-[#60736E] dark:text-slate-300 leading-snug cursor-pointer">
                    I pledge to explore responsibly, observe safety rules around wildlife, and agree to Dandelion’s Child-Safe Privacy Principles.
                  </label>
                </div>

                {/* Primary Create Account Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-2 py-3 px-4 rounded-2xl bg-[#18B981] hover:bg-[#087F5B] active:scale-[0.99] text-white font-bold text-sm tracking-wide shadow-md shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Creating Explorer Account...</span>
                    </>
                  ) : (
                    <>
                      <span>Create Account</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Divider: Or explore as guest */}
            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#E2F0EA] dark:border-slate-800" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white dark:bg-[#0c1a2e] px-3 text-[#8A9A96] font-semibold text-[10px] tracking-wider">
                  Or Discover First
                </span>
              </div>
            </div>

            {/* Secondary Action: Explore as Guest */}
            <button
              type="button"
              onClick={handleGuestSubmit}
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-2xl bg-[#DDF7EC] hover:bg-[#cbf3e2] dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 text-[#087F5B] dark:text-emerald-300 font-bold text-xs sm:text-sm border border-[#BEEBD6] dark:border-emerald-800/60 transition flex items-center justify-center gap-2 cursor-pointer shadow-xs"
            >
              <Compass className="w-4 h-4 text-[#18B981]" />
              <span>Explore as Guest</span>
            </button>
            <p className="text-[11px] text-[#8A9A96] mt-1 text-center">
              Try species identification and green zones without creating an account
            </p>
          </div>
        </div>
      </div>

      {/* ---------------- FORGOT PASSWORD MODAL ---------------- */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-[#0c1a2e] rounded-[24px] max-w-sm w-full p-6 border border-[#E2F0EA] dark:border-slate-800 shadow-2xl space-y-4 text-left relative">
            <button
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-[#8A9A96] hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Close"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#DDF7EC] text-[#087F5B] flex items-center justify-center">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-base text-[#19342F] dark:text-white">
                  Reset Password
                </h3>
                <p className="text-xs text-[#60736E] dark:text-slate-300">
                  {resetStep === 'request'
                    ? 'Enter your email address to receive a recovery code'
                    : 'Enter verification code & choose your new password'}
                </p>
              </div>
            </div>

            {resetError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{resetError}</span>
              </div>
            )}

            {resetSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-start gap-1.5 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-600" />
                <span>{resetSuccess}</span>
              </div>
            )}

            {resetStep === 'request' ? (
              <form onSubmit={handleRequestReset} className="space-y-3 pt-1">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#19342F] dark:text-slate-200 block">
                    Account Email
                  </label>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="explorer@dandelion.nature"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FFFDF8] dark:bg-slate-900 border border-[#E2F0EA] dark:border-slate-800 text-xs text-[#19342F] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#18B981]"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="flex-1 py-2.5 rounded-xl bg-[#18B981] hover:bg-[#087F5B] text-white font-bold text-xs shadow-xs disabled:opacity-50 transition cursor-pointer"
                  >
                    {resetLoading ? 'Requesting...' : 'Send Recovery Code'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#60736E] dark:text-slate-300 font-semibold text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleConfirmReset} className="space-y-3 pt-1">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#19342F] dark:text-slate-200 block">
                    Verification Code (6-digit)
                  </label>
                  <input
                    type="text"
                    required
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="e.g. 123456"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FFFDF8] dark:bg-slate-900 border border-[#E2F0EA] dark:border-slate-800 text-xs font-mono font-bold tracking-widest text-[#19342F] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#18B981]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#19342F] dark:text-slate-200 block">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FFFDF8] dark:bg-slate-900 border border-[#E2F0EA] dark:border-slate-800 text-xs text-[#19342F] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#18B981]"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="flex-1 py-2.5 rounded-xl bg-[#18B981] hover:bg-[#087F5B] text-white font-bold text-xs shadow-xs disabled:opacity-50 transition cursor-pointer"
                  >
                    {resetLoading ? 'Resetting...' : 'Save New Password'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetStep('request')}
                    className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#60736E] dark:text-slate-300 font-semibold text-xs cursor-pointer"
                  >
                    Back
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
