import React, { useState } from 'react';
import { ArrowLeft, X, CheckCircle2, Clock } from 'lucide-react';
import { api } from '../api';
import type { UserProfile, WalletMethod } from '../types';
import { WalletMethodBadge } from './ActionIcons';

interface DepositPageProps {
  user: UserProfile;
  initialAmount?: number;
  onBack: () => void;
  onLaunchGateway: (orderId: string) => void;
}

const PRESET_AMOUNTS = [600, 1500, 3000, 6000, 12000, 20000, 30000, 50000];

export const DepositPage: React.FC<DepositPageProps> = ({
  user,
  initialAmount,
  onBack,
  onLaunchGateway,
}) => {
  const [amount, setAmount] = useState<string>(initialAmount ? String(initialAmount) : '');
  const [method, setMethod] = useState<WalletMethod>('bKash');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);

  const minAllowed = initialAmount && initialAmount < 600 ? initialAmount : 600;
  const numericAmount = Number(amount);
  const isValidAmount = Number.isFinite(numericAmount) && numericAmount >= minAllowed;

  const handleProceed = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!Number.isFinite(numericAmount) || numericAmount < minAllowed) {
      setError(`সর্বনিম্ন ডিপোজিটের পরিমাণ ৳ ${minAllowed}।`);
      return;
    }

    setLoading(true);
    try {
      const [res] = await Promise.all([
        api.createDepositOrder({ amount: numericAmount, method }),
        new Promise((resolve) => window.setTimeout(resolve, 1250)),
      ]);
      onLaunchGateway(res.order.orderId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'GoPay Cashier চালু করা যায়নি।');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col text-[#111827]">
      {/* Top White Bar */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-30">
        <div className="max-w-[500px] mx-auto px-4 h-13 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            aria-label="পেছনে যান"
            className="w-9 h-9 -ml-2 rounded-full hover:bg-slate-100 flex items-center justify-center text-[#111827] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <h1 className="text-[16px] font-bold text-[#111827]">ডিপোজিট</h1>

          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className="text-[13.5px] font-medium text-[#374151] hover:text-[#0066CC] px-1 py-1 cursor-pointer"
          >
            ইতিহাস
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[500px] w-full mx-auto px-3.5 py-3.5 pb-10">
        <form onSubmit={handleProceed} className="space-y-3.5">
          {/* Blue Gradient Balance Card */}
          <div
            style={{
              background: 'linear-gradient(135deg, #0077CE 0%, #004A96 100%)',
            }}
            className="rounded-xl px-5 py-5 text-white shadow-[0_6px_18px_rgba(0,95,184,0.2)]"
          >
            <p className="text-xs font-medium text-white/85">ব্যালেন্স</p>
            <p className="text-[32px] font-extrabold tabular-nums leading-none mt-2">
              ৳{user.balance.toLocaleString()}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {error}
            </div>
          )}

          {/* Amount Selector Card */}
          <section className="bg-white rounded-xl p-4 shadow-[0_1px_6px_rgba(15,23,42,0.04)] border border-slate-100">
            <div className="flex items-baseline gap-1.5 mb-3">
              <h2 className="text-[14px] font-bold text-[#111827]">ডিপোজিটের পরিমাণ</h2>
              <span className="text-xs text-[#6B7280] tabular-nums">(সর্বনিম্ন 600)</span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {PRESET_AMOUNTS.map((preset) => {
                const active = Number(amount) === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setAmount(String(preset));
                      setError('');
                    }}
                    className={`h-10 rounded-lg font-bold text-[13.5px] tabular-nums border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#EEF5FF] border-[1.5px] border-[#0066CC] text-[#0066CC]'
                        : 'bg-white border-slate-200 text-[#111827] hover:border-slate-300'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center bg-white border border-slate-200 rounded-lg h-11 overflow-hidden focus-within:border-[#0066CC]">
              <span className="px-3.5 h-full flex items-center justify-center border-r border-slate-200 text-base font-bold text-[#111827]">
                ৳
              </span>
              <input
                type="number"
                min={minAllowed}
                max={500000}
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                placeholder="ডিপোজিটের পরিমাণ লিখুন"
                className="w-full h-full px-3 text-sm tabular-nums text-[#111827] placeholder:text-[#9CA3AF] focus:outline-none"
              />
            </div>
          </section>

          {/* Deposit Method Card */}
          <section className="bg-white rounded-xl p-4 shadow-[0_1px_6px_rgba(15,23,42,0.04)] border border-slate-100">
            <h2 className="text-[14px] font-bold text-[#111827] mb-2.5">ডিপোজিট পদ্ধতি</h2>

            <div className="space-y-1.5">
              {(['bKash', 'Nagad'] as WalletMethod[]).map((m) => {
                const selected = method === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMethod(m)}
                    className={`w-full rounded-lg px-3 py-3 flex items-center justify-between transition-colors cursor-pointer ${
                      selected ? 'bg-[#F3F7FC]' : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 text-left">
                      <WalletMethodBadge method={m} size="sm" />
                      <div>
                        <p className="text-[14px] font-bold text-[#111827] leading-tight">{m}</p>
                        <p className="text-[11px] text-[#6B7280] mt-0.5 tabular-nums">
                          সর্বনিম্ন 600
                        </p>
                      </div>
                    </div>

                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center border-[1.5px] ${
                        selected ? 'border-[#0066CC]' : 'border-slate-300'
                      }`}
                    >
                      {selected && <span className="w-2.5 h-2.5 rounded-full bg-[#0066CC]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Confirm Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full h-11.5 rounded-lg font-bold text-[15px] text-white flex items-center justify-center gap-2 transition-all cursor-pointer ${
              isValidAmount
                ? 'bg-[#1B5BE0] hover:bg-[#164EC4] shadow-sm'
                : 'bg-[#A8B0BB] hover:bg-[#97A0AC]'
            } disabled:opacity-75`}
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/35 border-t-white rounded-full animate-spin" />
                <span>GoPay Cashier লোড হচ্ছে...</span>
              </>
            ) : (
              <span>পেমেন্ট নিশ্চিত করুন</span>
            )}
          </button>

          {/* Instructions Card */}
          <section className="bg-white rounded-xl p-4 shadow-[0_1px_6px_rgba(15,23,42,0.04)] border border-slate-100 space-y-2">
            <h3 className="text-[13.5px] font-bold text-[#111827]">ডিপোজিট নির্দেশনা</h3>
            <p className="text-[12.5px] text-[#6B7280]">রিচার্জ নির্দেশাবলী</p>
            <div className="space-y-1.5 text-[12px] text-[#6B7280] leading-relaxed">
              <p>১. সর্বনিম্ন জমা ৬০০ টাকা, রিচার্জের সময়: (৭*২৪)</p>
              <p>
                ২. পেমেন্টের ত্রুটি এড়াতে, টাকা পাঠানোর আগে অনুগ্রহ করে আপনার অ্যাকাউন্টের তথ্য
                সাবধানে যাচাই করুন।
              </p>
              <p>
                ৪. আপনার তহবিলের নিরাপত্তার জন্য, অনুগ্রহ করে অপরিচিত কাউকে টাকা পাঠাবেন না।
              </p>
            </div>
          </section>
        </form>
      </main>

      {/* Brief Loading Overlay before GoPay Cashier Opens */}
      {loading && (
        <div className="fixed inset-0 z-50 bg-black/25 backdrop-blur-[1px] flex items-center justify-center px-6">
          <div className="bg-white rounded-2xl px-6 py-5 shadow-xl flex flex-col items-center gap-3 max-w-[260px] w-full">
            <div className="w-9 h-9 border-[3px] border-[#1B5BE0]/20 border-t-[#1B5BE0] rounded-full animate-spin" />
            <p className="text-sm font-bold text-[#111827]">GoPay Cashier চালু হচ্ছে...</p>
          </div>
        </div>
      )}

      {/* Deposit History Modal (from top right "ইতিহাস") */}
      {historyOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full max-w-[480px] rounded-t-2xl sm:rounded-2xl max-h-[80vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-4 h-13 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-[15px] font-bold text-[#111827]">ডিপোজিট ইতিহাস</h2>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-2.5">
              {user.deposits.length === 0 ? (
                <p className="text-center text-sm text-slate-500 py-8">কোনো ডিপোজিট রেকর্ড নেই।</p>
              ) : (
                user.deposits.map((dep) => (
                  <div
                    key={dep.orderId}
                    className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#111827] tabular-nums">
                        ৳ {dep.amount.toLocaleString()} · {dep.method}
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                        {dep.trxId ? `TrxID: ${dep.trxId}` : dep.orderId}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full ${
                        dep.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {dep.status === 'completed' ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" /> সফল
                        </>
                      ) : (
                        <>
                          <Clock className="w-3 h-3" /> অপেক্ষমাণ
                        </>
                      )}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
