import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Copy,
  Check,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { api } from '../api';
import type { DepositOrder, UserProfile, WalletMethod } from '../types';
import { WALLET_BN_NAME } from './ActionIcons';

interface GoPayGatewayPageProps {
  orderId: string;
  onPaymentComplete: (user: UserProfile) => void;
  onReturnToMerchant: () => void;
}

const CHANNEL_LOGOS: Record<'bKash' | 'Nagad', string> = {
  bKash: '/assets/aistudio/8ce1d5fe9f0ec0eba7f121e646ca7720_5b38b9ee.png',
  Nagad: '/assets/aistudio/images__1___11__2dbd9c22.jpeg',
};

const WalletServiceGrid: React.FC = () => (
  <div className="grid grid-cols-4 gap-y-3 gap-x-1.5 mt-3.5 text-center items-center">
    {/* 1. সেন্ড মানি (Highlighted Red Box) */}
    <div className="flex flex-col items-center gap-1 py-1.5 px-1 border-[2.5px] border-[#FF0000] rounded-sm bg-white">
      <svg viewBox="0 0 40 32" className="w-10 h-8" fill="none" aria-hidden="true">
        <path d="M5 11h8M3 16h9M7 21h6" stroke="#E88B97" strokeWidth="2" strokeLinecap="round" />
        <circle cx="24" cy="16" r="9.5" stroke="#E88B97" strokeWidth="2" fill="#FDF2F4" />
        <text x="24" y="20" textAnchor="middle" fill="#D96B7B" fontSize="11" fontWeight="700">
          ৳
        </text>
      </svg>
      <span className="text-[11px] font-semibold text-[#333333] leading-tight">সেন্ড মানি</span>
    </div>

    {/* 2. মোবাইল রিচার্জ */}
    <div className="flex flex-col items-center gap-1 py-1.5">
      <svg viewBox="0 0 36 32" className="w-9 h-8" fill="none" aria-hidden="true">
        <rect x="10" y="3" width="16" height="26" rx="3" stroke="#75A888" strokeWidth="2" fill="#EFF7F2" />
        <circle cx="18" cy="15" r="5" stroke="#75A888" strokeWidth="1.5" fill="#FFFFFF" />
        <text x="18" y="18" textAnchor="middle" fill="#5D9473" fontSize="8.5" fontWeight="700">
          ৳
        </text>
        <circle cx="18" cy="25.5" r="1.2" fill="#75A888" />
      </svg>
      <span className="text-[11px] text-[#555555] leading-tight">মোবাইল রিচার্জ</span>
    </div>

    {/* 3. ক্যাশ আউট */}
    <div className="flex flex-col items-center gap-1 py-1.5">
      <svg viewBox="0 0 40 32" className="w-10 h-8" fill="none" aria-hidden="true">
        <rect x="13" y="6" width="21" height="14" rx="2" fill="#BCE9EC" stroke="#2D9FA8" strokeWidth="1.8" />
        <circle cx="23.5" cy="13" r="3.5" stroke="#2D9FA8" strokeWidth="1.5" fill="#E6FAFC" />
        <text x="23.5" y="15.5" textAnchor="middle" fill="#1D838C" fontSize="7" fontWeight="700">
          ৳
        </text>
        <path
          d="M5 17c3-1 6-1 8 1l5 4c2 1 5 1 7-1l4-2c1.5-.8 2.5.8 1 2l-5 4c-2.5 1.8-6 2-9 1l-7-2.5H5V17z"
          fill="#8CD8DF"
          stroke="#2D9FA8"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-[11px] text-[#555555] leading-tight">ক্যাশ আউট</span>
    </div>

    {/* 4. পেমেন্ট */}
    <div className="flex flex-col items-center gap-1 py-1.5">
      <svg viewBox="0 0 36 32" className="w-9 h-8" fill="none" aria-hidden="true">
        <path d="M13 11V8.5a5 5 0 0110 0V11" stroke="#DDA37C" strokeWidth="2" strokeLinecap="round" />
        <path d="M8 11h20l-1.5 16.5a2 2 0 01-2 1.8H11.5a2 2 0 01-2-1.8L8 11z" fill="#FCEFE6" stroke="#DDA37C" strokeWidth="2" />
      </svg>
      <span className="text-[11px] text-[#555555] leading-tight">পেমেন্ট</span>
    </div>

    {/* 5. অ্যাড মানি */}
    <div className="flex flex-col items-center gap-1 py-1.5">
      <svg viewBox="0 0 40 32" className="w-10 h-8" fill="none" aria-hidden="true">
        <rect x="8" y="8" width="22" height="17" rx="3" fill="#EFE4F7" stroke="#A87BC7" strokeWidth="1.8" />
        <circle cx="11" cy="21" r="6" fill="#FFFFFF" stroke="#A87BC7" strokeWidth="1.8" />
        <path d="M11 18.2v5.6M8.2 21h5.6" stroke="#A87BC7" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="31" cy="8" r="3" fill="#B64B7A" />
      </svg>
      <span className="text-[11px] text-[#555555] leading-tight">অ্যাড মানি</span>
    </div>

    {/* 6. পে বিল */}
    <div className="flex flex-col items-center gap-1 py-1.5">
      <svg viewBox="0 0 36 32" className="w-9 h-8" fill="none" aria-hidden="true">
        <path
          d="M18 4a8.5 8.5 0 00-5.5 15c1 .9 1.5 2 1.5 3h8c0-1 .5-2.1 1.5-3A8.5 8.5 0 0018 4z"
          fill="#F0F2EC"
          stroke="#7B8C74"
          strokeWidth="1.8"
        />
        <path d="M18 9l-2.5 4.5h3.2L17 17.5" stroke="#7B8C74" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14.5 25h7M15.5 28h5" stroke="#7B8C74" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span className="text-[11px] text-[#555555] leading-tight">পে বিল</span>
    </div>

    {/* 7. সেভিংস */}
    <div className="flex flex-col items-center gap-1 py-1.5">
      <svg viewBox="0 0 36 32" className="w-9 h-8" fill="none" aria-hidden="true">
        <ellipse cx="19" cy="18" rx="9" ry="7.5" fill="#F8E7F2" stroke="#AD5B92" strokeWidth="1.8" />
        <path d="M15 24.5v3M23 24.5v3M28 17h2.5" stroke="#AD5B92" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="13" cy="10" r="4" fill="#AD5B92" />
        <text x="13" y="12.3" textAnchor="middle" fill="#FFFFFF" fontSize="6" fontWeight="700">
          ৳
        </text>
      </svg>
      <span className="text-[11px] text-[#555555] leading-tight">সেভিংস</span>
    </div>

    {/* 8. ডোনেশন */}
    <div className="flex flex-col items-center gap-1 py-1.5">
      <svg viewBox="0 0 40 32" className="w-10 h-8" fill="none" aria-hidden="true">
        <path
          d="M6 16c4-1 7-.5 10 2l4 3h8c1.5 0 2.5 1.5 1.5 2.8-.8 1-2.5 1.2-4 1.2H13l-7-2V16z"
          fill="#F9E8EC"
          stroke="#C77B8B"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M27.5 14.5c-1.8 0-3 1.3-3 2.8 0 2.4 3 4.5 3 4.5s3-2.1 3-4.5c0-1.5-1.2-2.8-3-2.8z"
          fill="#E5899B"
        />
      </svg>
      <span className="text-[11px] text-[#555555] leading-tight">ডোনেশন</span>
    </div>
  </div>
);

export const GoPayGatewayPage: React.FC<GoPayGatewayPageProps> = ({
  orderId,
  onPaymentComplete,
  onReturnToMerchant,
}) => {
  const [order, setOrder] = useState<DepositOrder | null>(null);
  const [agentWallets, setAgentWallets] = useState<Record<WalletMethod, string>>({
    bKash: '01923948150',
    Nagad: '01923948150',
    Rocket: '01915774219',
  });
  const [merchantName, setMerchantName] = useState('DMG MORI ইনভেস্টমেন্ট');
  const [selectedMethod, setSelectedMethod] = useState<WalletMethod>('bKash');
  const [userPhone, setUserPhone] = useState('');
  const [trxId, setTrxId] = useState('');
  const [copiedField, setCopiedField] = useState<'wallet' | 'amount' | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api
      .getDepositOrder(orderId)
      .then((res) => {
        if (!mounted) return;
        setOrder(res.order);
        setAgentWallets(res.agentWallets);
        setMerchantName(res.merchantName);
        setUserPhone(res.userPhone || '');
        setSelectedMethod(res.order.method === 'Nagad' ? 'Nagad' : 'bKash');
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'GoPay Cashier লোড করা যায়নি।');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [orderId]);

  const copyValue = (text: string, field: 'wallet' | 'amount') => {
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 1600);
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setError('');

    const cleanTrx = trxId.trim().toUpperCase();
    if (!cleanTrx || cleanTrx.length < 6) {
      setError('অনুগ্রহ করে সঠিক ১০-সংখ্যার লেনদেন আইডি লিখুন।');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.confirmDepositOrder(order.orderId, {
        method: selectedMethod,
        senderPhone: userPhone,
        trxId: cleanTrx,
      });
      setOrder(res.order);
      onPaymentComplete(res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'পেমেন্ট যাচাই ব্যর্থ হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  };

  const currentWalletNumber = agentWallets[selectedMethod] || '01923948150';
  const walletBnLabel = selectedMethod === 'Nagad' ? 'নগদ' : 'বিকাশ';

  return (
    <div className="min-h-screen bg-[#F3F5F8] text-[#111827] flex flex-col">
      {/* Authentic GoPay Cashier Top Header Bar */}
      <header className="bg-[#232C3B] text-white sticky top-0 z-30 shadow-sm">
        <div className="max-w-[500px] mx-auto px-3.5 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onReturnToMerchant}
              aria-label="বন্ধ করুন"
              className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-white cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
            <ShieldCheck className="w-5 h-5 text-white/85 shrink-0" />
            <div className="min-w-0 leading-tight">
              <p className="text-[15px] font-semibold text-white truncate">GoPay</p>
              <p className="text-[11.5px] text-white/75 truncate tabular-nums">
                cashier.go-go-pay.com
              </p>
            </div>
          </div>

          <span className="text-[11px] font-semibold bg-white/12 px-2.5 py-1 rounded-full text-white/90">
            Cashier
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-[500px] w-full mx-auto px-3.5 py-3.5 pb-10">
        {loading ? (
          <div className="bg-white rounded-xl p-8 text-center shadow-sm">
            <div className="w-9 h-9 border-[3px] border-[#1D5CE6]/20 border-t-[#1D5CE6] rounded-full animate-spin mx-auto" />
            <p className="text-sm font-medium text-slate-600 mt-3.5">
              GoPay Cashier লোড হচ্ছে...
            </p>
          </div>
        ) : !order ? (
          <div className="bg-white rounded-xl p-6 text-center shadow-sm">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
            <h2 className="text-base font-bold mt-3">পেমেন্ট সেশন পাওয়া যায়নি</h2>
            <p className="text-xs text-slate-500 mt-1">{error || 'অর্ডারটি লোড করা যায়নি।'}</p>
            <button
              type="button"
              onClick={onReturnToMerchant}
              className="mt-4 px-5 py-2.5 rounded-lg bg-[#1B5BE0] text-white text-sm font-semibold cursor-pointer"
            >
              ফিরে যান
            </button>
          </div>
        ) : order.status === 'completed' ? (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-slate-100">
            <div className="bg-[#1B5BE0] px-6 py-7 text-center text-white">
              <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-xl font-bold">পেমেন্ট সফল হয়েছে!</h1>
              <p className="text-xs text-blue-100 mt-1">
                GoPay Cashier থেকে আপনার ব্যালেন্স যোগ করা হয়েছে
              </p>
              <div className="mt-3 text-3xl font-extrabold tabular-nums">
                ৳ {order.amount.toLocaleString()}
              </div>
            </div>

            <div className="p-5 space-y-3 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">অর্ডার আইডি</span>
                <span className="tabular-nums font-semibold">{order.orderId}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">পেমেন্ট চ্যানেল</span>
                <span className="font-semibold">{WALLET_BN_NAME[order.method]}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">লেনদেন আইডি</span>
                <span className="tabular-nums font-bold text-[#00880E]">{order.trxId}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-slate-500">মার্চেন্ট</span>
                <span className="font-semibold">{merchantName}</span>
              </div>

              <button
                type="button"
                onClick={onReturnToMerchant}
                className="w-full h-11.5 mt-3 rounded-lg bg-[#1B5BE0] hover:bg-[#164EC4] text-white font-semibold text-[15px] cursor-pointer"
              >
                অ্যাকাউন্টে ফিরে যান
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3.5">
            {/* Payment Channel (Single Selected Channel Box) */}
            <div>
              <p className="text-[13px] font-medium text-[#374151] mb-2">পেমেন্ট চ্যানেল</p>
              <div className="inline-flex items-center gap-6 rounded-lg px-3.5 py-2.5 bg-white border-[1.5px] border-[#1D5CE6] min-w-[185px]">
                <span className="w-4.5 h-4.5 rounded-full flex items-center justify-center border-[1.5px] border-[#1D5CE6] shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1D5CE6]" />
                </span>

                <div className="flex items-center gap-2">
                  <img
                    src={CHANNEL_LOGOS[selectedMethod === 'Nagad' ? 'Nagad' : 'bKash']}
                    alt={selectedMethod}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded object-cover shrink-0"
                  />
                  <span className="text-[15px] font-semibold text-[#111827]">
                    {selectedMethod === 'Nagad' ? 'Nagad' : 'bKash'}
                  </span>
                </div>
              </div>
            </div>

            {/* Step 1 Card */}
            <section className="bg-white rounded-xl p-4 shadow-[0_1px_8px_rgba(15,23,42,0.05)]">
              <p className="text-[15px] font-bold text-[#1D5CE6]">ধাপ 1.</p>
              <h2 className="text-[15px] font-bold text-[#111827] mt-1.5 mb-2.5">
                সুবিধাভোগী অ্যাকাউন্ট নম্বরটি কপি করুন
              </h2>

              <div className="divide-y divide-slate-50">
                <div className="flex items-center justify-between py-2">
                  <span className="text-[13.5px] text-[#6B7280]">সংখ্যা</span>
                  <button
                    type="button"
                    onClick={() => copyValue(currentWalletNumber, 'wallet')}
                    className="inline-flex items-center gap-2 cursor-pointer group"
                  >
                    <span className="text-[16px] font-medium text-[#111827] tabular-nums">
                      {currentWalletNumber}
                    </span>
                    {copiedField === 'wallet' ? (
                      <Check className="w-4 h-4 text-[#00AA13]" />
                    ) : (
                      <Copy className="w-4 h-4 text-[#4B5563] group-hover:text-[#1D5CE6]" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between py-2">
                  <span className="text-[13.5px] text-[#6B7280]">পরিমাণ</span>
                  <button
                    type="button"
                    onClick={() => copyValue(String(order.amount), 'amount')}
                    className="inline-flex items-center gap-2 cursor-pointer group"
                  >
                    <span className="text-[16px] font-medium text-[#111827] tabular-nums">
                      {order.amount}
                    </span>
                    {copiedField === 'amount' ? (
                      <Check className="w-4 h-4 text-[#00AA13]" />
                    ) : (
                      <Copy className="w-4 h-4 text-[#4B5563] group-hover:text-[#1D5CE6]" />
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-2.5 bg-[#FDF0F1] rounded-md px-3 py-2 text-center text-[12px] text-[#4B5563]">
                এই {walletBnLabel} অ্যাকাউন্টে অর্থ প্রদান করতে{' '}
                <span className="text-[#E11D48] font-bold">সেন্ড মানি</span> ব্যবহার করুন
              </div>

              <WalletServiceGrid />
            </section>

            {/* Step 2 Card + Confirm Button */}
            <form onSubmit={handleConfirm} className="space-y-3.5">
              <section className="bg-white rounded-xl p-4 shadow-[0_1px_8px_rgba(15,23,42,0.05)]">
                <p className="text-[15px] font-bold text-[#1D5CE6]">ধাপ 2.</p>
                <h2 className="text-[15px] font-bold text-[#111827] mt-1.5 mb-3">
                  রিচার্জ সম্পূর্ণ করতে অনুগ্রহ করে লেনদেন আইডি লিখুন
                </h2>

                {error && (
                  <div
                    role="alert"
                    className="mb-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs font-medium text-red-700"
                  >
                    {error}
                  </div>
                )}

                <input
                  type="text"
                  value={trxId}
                  onChange={(e) => {
                    setTrxId(e.target.value.toUpperCase());
                    setError('');
                  }}
                  placeholder="10-সংখ্যার লেনদেন আইডি"
                  className="w-full h-11 rounded-lg border border-gray-300 px-3.5 text-sm tabular-nums text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#1D5CE6]"
                />
              </section>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 rounded-lg bg-[#1B5BE0] hover:bg-[#164EC4] active:scale-[0.995] text-white font-semibold text-[15px] shadow-sm transition-all disabled:opacity-70 cursor-pointer"
              >
                {submitting ? 'যাচাই করা হচ্ছে...' : 'পেমেন্ট নিশ্চিত করুন'}
              </button>
            </form>

            {/* Bottom Muted Instructions Card */}
            <section className="bg-white rounded-xl p-4 text-[12px] text-[#9CA3AF] leading-relaxed space-y-2 shadow-[0_1px_6px_rgba(15,23,42,0.03)]">
              <p>
                1. একটি ব্যাংক অ্যাকাউন্ট পেতে একটি ব্যাংকের নাম চয়ন করুন, এবং তথ্য অনুযায়ী
                সংশ্লিষ্ট ব্যাংকের নাম ও ব্যাংক অ্যাকাউন্টে টাকা ট্রান্সফার করতে হবে
              </p>
              <p>
                2. একই ফোন নম্বর একাধিক ব্যাংক অ্যাকাউন্টের সাথে লিঙ্ক করা যেতে পারে। আপনার
                পছন্দের অন্য কোনো ব্যাংক অ্যাকাউন্টে টাকা ট্রান্সফার করার আগে নিশ্চিত হয়ে নিন।
              </p>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};
