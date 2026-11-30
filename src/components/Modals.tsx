import React, { useState } from 'react';
import {
  X,
  Send,
  Headphones,
  CheckCircle2,
  ExternalLink,
  Copy,
  Check,
  Shield,
  BellRing,
} from 'lucide-react';
import { api } from '../api';
import type { UserProfile, WalletMethod } from '../types';
import { WalletMethodBadge, WALLET_BN_NAME } from './ActionIcons';

/* ---------------- TELEGRAM JOIN NOTIFICATION ON REFRESH ---------------- */
interface TelegramJoinModalProps {
  open: boolean;
  onClose: () => void;
}

export const TelegramJoinModal: React.FC<TelegramJoinModalProps> = ({ open, onClose }) => {
  const [copied, setCopied] = useState(false);
  if (!open) return null;

  const telegramUrl = 'https://t.me/BestBuyBD_Official';

  const handleJoin = () => {
    navigator.clipboard?.writeText(telegramUrl).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => {
      setCopied(false);
      onClose();
    }, 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[390px] bg-white rounded-[28px] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{ background: 'linear-gradient(135deg, #0b1938 0%, #1d4ed8 100%)' }}
          className="px-5 py-6 text-white text-center relative"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center mx-auto mb-3">
            <Send className="w-7 h-7 text-emerald-300" />
          </div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-yellow-300 mb-1">
            <BellRing className="w-3.5 h-3.5" />
            <span>জরুরি নোটিফিকেশন</span>
          </div>
          <h2 className="text-xl font-bold leading-snug">অফিসিয়াল টেলিগ্রাম গ্রুপে যোগ দিন</h2>
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded-2xl bg-[#f4f6f9] p-4 space-y-2 text-xs text-slate-600 leading-relaxed">
            <p className="font-bold text-slate-900">DMG MORI গ্রুপে যোগ দিলে যা পাবেন:</p>
            <p>• প্রতিদিন উত্তোলন (Withdrawal) প্রুফ ও নতুন অফার আপডেট।</p>
            <p>• ভিআইপি প্যাকেজ বোনাস ও বিশেষ নোটিফিকেশন।</p>
            <p>• সরাসরি কাস্টমার সাপোর্ট ও GoPay পেমেন্ট সহায়তা।</p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleJoin}
              className="w-full h-12 rounded-full bg-[#0088cc] hover:bg-[#0077b3] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Send className="w-4 h-4" />}
              <span>
                {copied ? 'টেলিগ্রাম লিংক কপি হয়েছে!' : 'এখনই টেলিগ্রাম গ্রুপে যোগ দিন'}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full h-10 rounded-full text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              পরে যোগ দেব
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- WITHDRAWAL SHEET (BENGALI) ---------------- */
interface WithdrawalModalProps {
  open: boolean;
  user: UserProfile;
  onClose: () => void;
  onSuccess: (user: UserProfile) => void;
}

export const WithdrawalModal: React.FC<WithdrawalModalProps> = ({
  open,
  user,
  onClose,
  onSuccess,
}) => {
  const [method, setMethod] = useState<WalletMethod>('bKash');
  const [accountNumber, setAccountNumber] = useState(`0${user.phone}`);
  const [amount, setAmount] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!open) return null;

  const numAmount = Number(amount) || 0;
  const fee = Math.round(numAmount * 0.05);
  const net = Math.max(0, Math.round(numAmount - fee));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const res = await api.withdraw({
        amount: Number(amount),
        method,
        accountNumber,
        password,
      });
      onSuccess(res.user);
      setSuccessMsg(`৳ ${Number(amount).toLocaleString()} উত্তোলনের অনুরোধ সফলভাবে জমা হয়েছে!`);
      setAmount('');
      setPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'উত্তোলন ব্যর্থ হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto mt-3 sm:hidden" />

        <div className="px-5 pt-4 pb-3 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#111827]">টাকা উত্তোলন (Withdrawal)</h2>
            <p className="text-xs text-slate-500 tabular-nums">
              উত্তোলনযোগ্য ব্যালেন্স: ৳ {user.balance.toLocaleString()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="উত্তোলন উইন্ডো বন্ধ করুন"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          {error && (
            <div className="rounded-2xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-2">
              টাকা গ্রহণের মাধ্যম
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {(['bKash', 'Nagad', 'Rocket'] as WalletMethod[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  className={`p-2.5 rounded-2xl border-2 flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    method === m
                      ? 'border-[#163375] bg-[#163375]/[0.05]'
                      : 'border-slate-100 bg-slate-50 hover:border-slate-200'
                  }`}
                >
                  <WalletMethodBadge method={m} size="sm" />
                  <span className="text-xs font-bold text-slate-800">
                    {WALLET_BN_NAME[m].split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              {WALLET_BN_NAME[method]} অ্যাকাউন্ট নম্বর
            </label>
            <input
              type="tel"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="01XXXXXXXXX"
              className="w-full h-11 rounded-2xl bg-[#f2f4f7] px-4 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#163375]/25"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              উত্তোলনের পরিমাণ (সর্বনিম্ন ৳ ২০০)
            </label>
            <div className="flex items-center gap-2 bg-[#f2f4f7] rounded-2xl h-11 px-4 focus-within:ring-2 focus-within:ring-[#163375]/25">
              <span className="font-bold text-[#163375]">৳</span>
              <input
                type="number"
                min={200}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="টাকার পরিমাণ লিখুন"
                className="w-full bg-transparent text-sm font-bold tabular-nums text-slate-900 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setAmount(String(user.balance))}
                className="text-xs font-bold text-[#163375] shrink-0 cursor-pointer"
              >
                সব
              </button>
            </div>
            {numAmount > 0 && (
              <p className="text-[11px] text-slate-500 mt-1.5 tabular-nums">
                সার্ভিস চার্জ (৫%): ৳ {fee.toLocaleString()} · প্রাপ্ত টাকা: ৳{' '}
                {net.toLocaleString()}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              লগইন পাসওয়ার্ড নিশ্চিত করুন
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="আপনার লগইন পাসওয়ার্ড দিন"
              className="w-full h-11 rounded-2xl bg-[#f2f4f7] px-4 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#163375]/25"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ background: 'linear-gradient(90deg, #091736 0%, #163375 100%)' }}
            className="w-full h-12 rounded-full text-white font-bold text-[15px] shadow-md transition-all disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'প্রক্রিয়াধীন...' : 'উত্তোলন নিশ্চিত করুন'}
          </button>
        </form>
      </div>
    </div>
  );
};

/* ---------------- GROUP & ONLINE SUPPORT SHEETS (BENGALI) ---------------- */
export const GroupModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const [copied, setCopied] = useState(false);
  if (!open) return null;

  const copyLink = () => {
    navigator.clipboard?.writeText('https://t.me/BestBuyBD_Official').catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Send className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">অফিসিয়াল টেলিগ্রাম গ্রুপ</h2>
              <p className="text-xs text-slate-500">দৈনিক পেমেন্ট প্রুফ ও ঘোষণা</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-2xl bg-[#f4f6f9] p-4 space-y-2.5 text-xs text-slate-600">
          <p className="font-semibold text-slate-800">কমিউনিটি তথ্য</p>
          <p>• প্রতিদিন সকাল ৯:০০ থেকে রাত ১১:০০ পর্যন্ত উত্তোলন চালু থাকে।</p>
          <p>• GoPay-এর মাধ্যমে বিকাশ, নগদ ও রকেটে তাৎক্ষণিক ডিপোজিট।</p>
          <p>• রেফার লিংক শেয়ার করে লেভেল ১ থেকে ১২% পর্যন্ত কমিশন আয় করুন।</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={copyLink}
            className="flex-1 h-11 rounded-full bg-[#163375] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'গ্রুপ লিংক কপি হয়েছে' : 'টেলিগ্রাম গ্রুপ লিংক কপি'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 h-11 rounded-full border border-slate-200 text-sm font-semibold text-slate-700 cursor-pointer"
          >
            বন্ধ
          </button>
        </div>
      </div>
    </div>
  );
};

export const SupportModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const [ticketSent, setTicketSent] = useState(false);
  const [message, setMessage] = useState('');

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">২৪/৭ অনলাইন সাপোর্ট</h2>
              <p className="text-xs text-slate-500">ডিপোজিট ও উত্তোলন সহায়তা</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-2xl bg-[#f4f6f9] p-3.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <Shield className="w-4 h-4 text-[#163375]" />
            <span>GoPay ডিপোজিট হেল্পডেস্ক</span>
          </div>
          <span className="font-semibold text-emerald-700 inline-flex items-center gap-1">
            সক্রিয় <ExternalLink className="w-3 h-3" />
          </span>
        </div>

        {ticketSent ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-center space-y-1.5">
            <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto" />
            <p className="text-sm font-bold text-emerald-900">সাপোর্ট বার্তা পাঠানো হয়েছে</p>
            <p className="text-xs text-emerald-700">
              আমাদের প্রতিনিধি দ্রুত আপনার বার্তা যাচাই করে উত্তর দেবেন।
            </p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (message.trim()) setTicketSent(true);
            }}
            className="space-y-3"
          >
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="আপনার ডিপোজিট অর্ডার আইডি, TrxID বা উত্তোলন সংক্রান্ত প্রশ্ন লিখুন..."
              className="w-full rounded-2xl bg-[#f2f4f7] p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#163375]/20"
            />
            <button
              type="submit"
              className="w-full h-11 rounded-full bg-[#163375] text-white text-sm font-semibold cursor-pointer"
            >
              অনলাইন ডেস্কে বার্তা পাঠান
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
