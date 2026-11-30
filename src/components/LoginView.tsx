import React, { useState } from 'react';
import { Phone, Lock, Eye, EyeOff, Gift, ArrowLeft } from 'lucide-react';
import { api } from '../api';
import type { UserProfile } from '../types';

interface LoginViewProps {
  onSuccess: (token: string, user: UserProfile) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [inviteCode, setInviteCode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('invite') || '';
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!phone.trim()) {
      setError('অনুগ্রহ করে আপনার ফোন নম্বর লিখুন।');
      return;
    }
    if (!password) {
      setError('অনুগ্রহ করে আপনার লগইন পাসওয়ার্ড দিন।');
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      setError('দুইটি পাসওয়ার্ড মেলেনি।');
      return;
    }

    setLoading(true);
    try {
      const res =
        mode === 'login'
          ? await api.login({ phone, password })
          : await api.register({ phone, password, inviteCode });
      onSuccess(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'লগইন সফল হয়নি।');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-[#f4f6f9] flex flex-col lg:flex-row lg:items-center lg:justify-center">
      <div className="w-full max-w-[440px] lg:max-w-[940px] mx-auto lg:my-8 lg:bg-white lg:rounded-[32px] lg:shadow-[0_20px_60px_rgba(11,25,56,0.12)] lg:overflow-hidden lg:grid lg:grid-cols-12">
        {/* Top Storefront / DMG MORI Summit Photo */}
        <div className="relative h-[220px] sm:h-[245px] lg:h-full lg:min-h-[580px] lg:col-span-6 bg-[#0b1938] overflow-hidden">
          <img
            src="/assets/aistudio/Partner_Award_group_picture_DMG_MORI_Partner_Summit_2026_-_1_png_highpreview_800_7755662c.jpeg"
            alt="DMG MORI পার্টনার সামিট ২০২৬"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="hidden lg:flex absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-8 flex-col justify-end text-white">
            <p className="text-xs font-medium tracking-wider text-yellow-300">
              DMG MORI ইনভেস্টমেন্ট ক্যাপিটাল
            </p>
            <h2 className="text-2xl font-bold mt-1 leading-snug">
              প্রতিদিন নিশ্চিত রিটেইল ইনকাম ও তাৎক্ষণিক GoPay পেমেন্ট সুবিধা।
            </h2>
          </div>
        </div>

        {/* Overlapping White Login Card */}
        <div className="relative z-10 -mt-10 lg:mt-0 lg:col-span-6 px-3.5 pb-8 lg:px-10 lg:py-10 flex flex-col justify-center">
          <div className="bg-white rounded-[26px] lg:rounded-none shadow-[0_10px_32px_rgba(15,23,42,0.08)] lg:shadow-none px-6 py-8 sm:px-8">
            {mode === 'register' && (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#163375] mb-3 hover:underline min-h-[32px] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                লগইনে ফিরে যান
              </button>
            )}

            <div className="flex justify-center mb-3">
              <img
                src="/assets/aistudio/dmg-mori_logo_31d3afa9.jpg"
                alt="DMG MORI"
                referrerPolicy="no-referrer"
                className="h-8 w-auto object-contain"
              />
            </div>

            <h1 className="text-[25px] font-bold text-[#151821] text-center tracking-tight">
              {mode === 'login' ? 'স্বাগতম!' : 'নতুন অ্যাকাউন্ট খুলুন'}
            </h1>
            <p className="text-[13px] text-[#8891a0] text-center mt-1 mb-7">
              {mode === 'login'
                ? 'আপনার DMG MORI অ্যাকাউন্টে লগইন করুন।'
                : 'আপনার DMG MORI বিনিয়োগ অ্যাকাউন্ট তৈরি করুন।'}
            </p>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-2xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-medium text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-[13px] font-bold text-[#171b24] mb-2">
                  ফোন নম্বর
                </label>
                <div className="flex items-center gap-2.5 bg-[#f2f3f6] rounded-full h-12 px-4 focus-within:ring-2 focus-within:ring-[#163375]/30 transition-shadow">
                  <Phone className="w-4 h-4 text-[#163375] shrink-0 fill-[#163375]" />
                  <span className="text-[14px] font-semibold text-[#163375] shrink-0">+880</span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="আপনার ফোন নম্বর লিখুন"
                    className="w-full bg-transparent text-[14px] text-[#111827] placeholder:text-[#a2a9b5] focus:outline-none"
                    autoComplete="tel"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#171b24] mb-2">
                  পাসওয়ার্ড
                </label>
                <div className="flex items-center gap-2.5 bg-[#f2f3f6] rounded-full h-12 px-4 focus-within:ring-2 focus-within:ring-[#163375]/30 transition-shadow">
                  <Lock className="w-4 h-4 text-[#163375] shrink-0 fill-[#163375]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="লগইন পাসওয়ার্ড দিন"
                    className="w-full bg-transparent text-[14px] text-[#111827] placeholder:text-[#a2a9b5] focus:outline-none"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                    className="text-[#8891a0] hover:text-[#163375] p-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-[13px] font-bold text-[#171b24] mb-2">
                      পাসওয়ার্ড নিশ্চিত করুন
                    </label>
                    <div className="flex items-center gap-2.5 bg-[#f2f3f6] rounded-full h-12 px-4 focus-within:ring-2 focus-within:ring-[#163375]/30 transition-shadow">
                      <Lock className="w-4 h-4 text-[#163375] shrink-0 fill-[#163375]" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="পুনরায় পাসওয়ার্ড দিন"
                        className="w-full bg-transparent text-[14px] text-[#111827] placeholder:text-[#a2a9b5] focus:outline-none"
                        autoComplete="new-password"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[13px] font-bold text-[#171b24] mb-2">
                      ইনভাইটেশন কোড (ঐচ্ছিক)
                    </label>
                    <div className="flex items-center gap-2.5 bg-[#f2f3f6] rounded-full h-12 px-4 focus-within:ring-2 focus-within:ring-[#163375]/30 transition-shadow">
                      <Gift className="w-4 h-4 text-[#163375] shrink-0" />
                      <input
                        type="text"
                        value={inviteCode}
                        onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                        placeholder="যেমন: BB8801"
                        className="w-full bg-transparent text-[14px] text-[#111827] placeholder:text-[#a2a9b5] focus:outline-none uppercase"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="pt-2 space-y-3.5">
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    background: 'linear-gradient(90deg, #091736 0%, #163375 100%)',
                  }}
                  className="w-full h-12 rounded-full text-white font-semibold text-[15px] shadow-[0_6px_18px_rgba(15,35,85,0.28)] hover:brightness-110 active:scale-[0.99] transition-all disabled:opacity-60 cursor-pointer"
                >
                  {loading
                    ? 'অপেক্ষা করুন...'
                    : mode === 'login'
                      ? 'লগইন'
                      : 'অ্যাকাউন্ট তৈরি করুন'}
                </button>

                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError('');
                    }}
                    className="w-full h-12 rounded-full bg-white text-[#163375] font-semibold text-[15px] border-[1.5px] border-[#163375] hover:bg-slate-50 active:scale-[0.99] transition-all cursor-pointer"
                  >
                    নতুন অ্যাকাউন্ট খুলুন
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
