'use client';

import { useState, useTransition, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Phone, ShieldCheck, KeyRound, ArrowRight, Loader2, AlertCircle, CheckCircle2, Mail, Lock } from 'lucide-react';

export const dynamic = 'force-dynamic';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get('from') || '/';

  const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>('password');

  // Password state
  const [email, setEmail] = useState('admin@swasthyatap.in');
  const [password, setPassword] = useState('admin@123');

  // OTP state
  const [step, setStep] = useState<1 | 2>(1);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();

        if (!data.success) {
          setError(data.message || 'Invalid credentials.');
          return;
        }

        router.push(from);
        router.refresh();
      } catch (err: unknown) {
        console.error('Password login error:', err);
        setError('Network error. Please try again.');
      }
    });
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!phone || phone.trim().length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch('/api/auth/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone }),
        });
        const data = await res.json();

        if (!data.success) {
          setError(data.message || 'Failed to send OTP.');
          return;
        }

        if (data.devOtp) {
          setDevOtpHint(data.devOtp);
        }

        setStep(2);
      } catch (err: unknown) {
        console.error('Send OTP error:', err);
        setError('Network error. Please try again.');
      }
    });
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!otp || otp.trim().length < 4) {
      setError('Please enter the 4-digit OTP code.');
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch('/api/auth/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone, otp }),
        });
        const data = await res.json();

        if (!data.success) {
          setError(data.message || 'Invalid OTP code.');
          return;
        }

        router.push(from);
        router.refresh();
      } catch (err: unknown) {
        console.error('Verify OTP error:', err);
        setError('Network error. Please try again.');
      }
    });
  };

  return (
    <div className="w-full max-w-md bg-white/90 border border-emerald-100 rounded-3xl p-8 shadow-xl backdrop-blur-xl relative z-10 text-slate-800">
      {/* Brand Header */}
      <div className="flex flex-col items-center text-center mb-6 space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 flex items-center justify-center text-white font-extrabold text-2xl shadow-lg shadow-emerald-600/25">
          ST
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Admin SwasthyaTAp</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">Platform Operations & Surveillance Panel</p>
        </div>
      </div>

      {/* Login Mode Toggle */}
      <div className="flex items-center p-1 bg-slate-100 rounded-2xl border border-slate-200 mb-6">
        <button
          type="button"
          onClick={() => {
            setLoginMethod('password');
            setError(null);
          }}
          className={`flex-1 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
            loginMethod === 'password'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Email & Password
        </button>
        <button
          type="button"
          onClick={() => {
            setLoginMethod('otp');
            setError(null);
          }}
          className={`flex-1 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
            loginMethod === 'otp'
              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Phone OTP
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {/* Dev OTP Banner */}
      {devOtpHint && loginMethod === 'otp' && step === 2 && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="font-medium">Development Mode OTP:</span>
          </div>
          <span className="font-mono font-bold text-sm tracking-widest text-emerald-900 bg-white px-2.5 py-1 rounded-lg border border-emerald-300">
            {devOtpHint}
          </span>
        </div>
      )}

      {/* Method A: Email & Password Form */}
      {loginMethod === 'password' && (
        <form onSubmit={handlePasswordLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              Admin Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@swasthyatap.in"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-sm font-mono"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-4 mt-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/30 transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" />
                <span>Sign In to Admin Panel</span>
              </>
            )}
          </button>
        </form>
      )}

      {/* Method B: Phone OTP Form */}
      {loginMethod === 'otp' && step === 1 && (
        <form onSubmit={handleSendOtp} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
              Admin Registered Mobile Phone
            </label>
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 9900112233"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-mono"
                required
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-2">
              Enter your authorized 10-digit phone number to receive an OTP code.
            </p>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/30 transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Sending OTP...</span>
              </>
            ) : (
              <>
                <span>Send Login Code</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}

      {loginMethod === 'otp' && step === 2 && (
        <form onSubmit={handleVerifyOtp} className="space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Verification Code (OTP)
              </label>
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setError(null);
                }}
                className="text-xs text-emerald-600 hover:underline font-medium"
              >
                Change Phone
              </button>
            </div>
            <div className="relative">
              <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 4-digit code"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-4 py-3.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-mono tracking-widest text-center text-lg font-bold"
                autoFocus
                required
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-2">
              Sent to <span className="text-slate-800 font-mono font-medium">{phone}</span>
            </p>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm shadow-lg shadow-emerald-600/20 hover:shadow-emerald-600/30 transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" />
                <span>Authenticate & Enter</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-slate-50 to-teal-50 flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
      {/* Dynamic Background Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-teal-400/20 rounded-full blur-3xl pointer-events-none" />

      <Suspense fallback={
        <div className="w-full max-w-md bg-white border border-emerald-100 rounded-3xl p-8 h-96 flex items-center justify-center shadow-lg">
          <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
        </div>
      }>
        <LoginForm />
      </Suspense>

      <p className="text-xs text-slate-500 mt-6 z-10 font-medium">
        Admin SwasthyaTAp Health Card Network © 2026 Admin Portal
      </p>
    </div>
  );
}
