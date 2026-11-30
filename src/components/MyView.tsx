import React, { useState } from 'react';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  LogOut,
  CheckCircle2,
  Clock,
  Lock,
  ChevronRight,
  PackageCheck,
  ReceiptText,
  History,
  ArrowLeft,
} from 'lucide-react';
import { api } from '../api';
import type { UserProfile } from '../types';
import { DmgMoriLogoBanner, WalletMethodBadge, WALLET_BN_NAME } from './ActionIcons';
import { PWAInstallButton } from './PWAInstallButton';

interface MyViewProps {
  user: UserProfile;
  onOpenRecharge: () => void;
  onOpenWithdrawal: () => void;
  onOpenPlans: () => void;
  onOpenDownload: () => void;
  onLogout: () => void;
}

export const MyView: React.FC<MyViewProps> = ({
  user,
  onOpenRecharge,
  onOpenWithdrawal,
  onOpenPlans,
  onOpenDownload,
  onLogout,
}) => {
  const [historyPage, setHistoryPage] = useState<'none' | 'deposits' | 'withdrawals'>('none');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [pwModal, setPwModal] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await api.updatePassword({ currentPassword, newPassword });
      setPwModal(false);
      setCurrentPassword('');
      setNewPassword('');
      setFeedback({ type: 'ok', msg: 'লগইন পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।' });
    } catch (err) {
      setFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : 'পাসওয়ার্ড পরিবর্তন করা যায়নি।',
      });
    }
  };

  /* Dedicated Separate Deposit History Page */
  if (historyPage === 'deposits') {
    return (
      <div className="min-h-screen bg-[#f4f6f9] pb-24 lg:pb-10">
        <DmgMoriLogoBanner balance={user.balance} />
        <div className="px-3.5 lg:px-0 pt-2 space-y-4">
          <div className="bg-white rounded-[20px] px-4 h-14 flex items-center gap-3 shadow-xs">
            <button
              type="button"
              onClick={() => setHistoryPage('none')}
              aria-label="পেছনে যান"
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <ReceiptText className="w-5 h-5 text-[#00880E]" />
              <h1 className="text-base font-bold text-slate-900">
                ডিপোজিট হিস্ট্রি ({user.deposits.length})
              </h1>
            </div>
          </div>

          <div className="bg-white rounded-[22px] p-4 shadow-[0_4px_20px_rgba(15,23,42,0.05)]">
            {user.deposits.length === 0 ? (
              <p className="py-12 text-center text-xs text-slate-400">
                কোনো ডিপোজিট লেনদেন পাওয়া যায়নি।
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {user.deposits.map((dep) => (
                  <div key={dep.orderId} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <WalletMethodBadge method={dep.method} size="sm" />
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          GoPay {WALLET_BN_NAME[dep.method].split(' ')[0]} ·{' '}
                          <span className="tabular-nums text-slate-500">{dep.orderId}</span>
                        </p>
                        <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                          {dep.trxId ? `TrxID: ${dep.trxId}` : 'পেমেন্ট যাচাইয়ের অপেক্ষায়'} ·{' '}
                          {new Date(dep.createdAt).toLocaleDateString('bn-BD')}
                        </p>
                      </div>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="text-sm font-bold text-slate-900">
                        +৳ {dep.amount.toLocaleString()}
                      </p>
                      <p
                        className={`text-[11px] font-semibold inline-flex items-center gap-1 ${
                          dep.status === 'completed' ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      >
                        {dep.status === 'completed' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {dep.status === 'completed' ? 'সফল' : 'অপেক্ষমাণ'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* Dedicated Separate Withdraw History Page */
  if (historyPage === 'withdrawals') {
    return (
      <div className="min-h-screen bg-[#f4f6f9] pb-24 lg:pb-10">
        <DmgMoriLogoBanner balance={user.balance} />
        <div className="px-3.5 lg:px-0 pt-2 space-y-4">
          <div className="bg-white rounded-[20px] px-4 h-14 flex items-center gap-3 shadow-xs">
            <button
              type="button"
              onClick={() => setHistoryPage('none')}
              aria-label="পেছনে যান"
              className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-amber-600" />
              <h1 className="text-base font-bold text-slate-900">
                উত্তোলন হিস্ট্রি ({user.withdrawals.length})
              </h1>
            </div>
          </div>

          <div className="bg-white rounded-[22px] p-4 shadow-[0_4px_20px_rgba(15,23,42,0.05)]">
            {user.withdrawals.length === 0 ? (
              <p className="py-12 text-center text-xs text-slate-400">
                কোনো উত্তোলনের অনুরোধ পাওয়া যায়নি।
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {user.withdrawals.map((wd) => (
                  <div key={wd.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <WalletMethodBadge method={wd.method} size="sm" />
                      <div>
                        <p className="text-xs font-bold text-slate-900 tabular-nums">
                          {WALLET_BN_NAME[wd.method].split(' ')[0]} ({wd.accountNumber})
                        </p>
                        <p className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                          {new Date(wd.createdAt).toLocaleDateString('bn-BD')} · প্রাপ্ত ৳{' '}
                          {wd.netAmount.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="text-sm font-bold text-slate-900">
                        -৳ {wd.amount.toLocaleString()}
                      </p>
                      <p className="text-[11px] font-semibold text-amber-600">
                        {wd.status === 'completed' ? 'পরিশোধিত' : 'প্রক্রিয়াধীন'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-28 lg:pb-10 space-y-4">
      <DmgMoriLogoBanner balance={user.balance} />

      <div className="px-3.5 lg:px-0 space-y-4">
        {/* Account Balance Card */}
        <div
          style={{ background: 'linear-gradient(135deg, #091736 0%, #193778 100%)' }}
          className="rounded-[24px] p-5 text-white shadow-lg"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-blue-200">অ্যাকাউন্ট ফোন নম্বর</p>
              <p className="text-base font-bold tabular-nums">+880 {user.phone}</p>
            </div>
            <span className="text-xs font-semibold text-yellow-300 tabular-nums">
              ইনভাইট কোড: {user.inviteCode}
            </span>
          </div>

          <div className="mt-5 flex items-end justify-between gap-2">
            <div>
              <p className="text-xs text-blue-200">মোট ওয়ালেট ব্যালেন্স</p>
              <p className="text-3xl font-extrabold tabular-nums mt-0.5">
                ৳ {user.balance.toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenRecharge}
                className="px-3.5 h-9 rounded-full bg-[#00AA13] hover:bg-[#009210] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowDownCircle className="w-3.5 h-3.5" />
                <span>ডিপোজিট</span>
              </button>
              <button
                type="button"
                onClick={onOpenWithdrawal}
                className="px-3.5 h-9 rounded-full bg-white text-[#163375] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowUpCircle className="w-3.5 h-3.5" />
                <span>উত্তোলন</span>
              </button>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-white/15 grid grid-cols-3 gap-2 text-center tabular-nums">
            <div>
              <p className="text-[11px] text-blue-200">মোট ডিপোজিট</p>
              <p className="text-sm font-bold">৳ {user.totalRecharge.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-[11px] text-blue-200">মোট আয়</p>
              <p className="text-sm font-bold text-yellow-300">
                ৳ {user.totalIncome.toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-blue-200">মোট উত্তোলন</p>
              <p className="text-sm font-bold">৳ {user.totalWithdraw.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {feedback && (
          <div
            className={`rounded-2xl px-4 py-3 text-xs font-semibold ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}
          >
            {feedback.msg}
          </div>
        )}

        {/* Serial Option Icons ONLY (No inline history panel below!) */}
        <div className="bg-white rounded-[22px] shadow-[0_4px_20px_rgba(15,23,42,0.05)] divide-y divide-slate-100 overflow-hidden">
          <button
            type="button"
            onClick={onOpenPlans}
            className="w-full px-4 h-14 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#163375]/10 text-[#163375] flex items-center justify-center shrink-0">
                <PackageCheck className="w-5 h-5" />
              </span>
              <span className="text-sm font-bold text-slate-900">
                সক্রিয় প্যাকেজ ও ক্লেইম ({user.investments.length})
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => setHistoryPage('deposits')}
            className="w-full px-4 h-14 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#00AA13]/12 text-[#00880E] flex items-center justify-center shrink-0">
                <ReceiptText className="w-5 h-5" />
              </span>
              <span className="text-sm font-bold text-slate-900">
                ডিপোজিট হিস্ট্রি ({user.deposits.length})
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => setHistoryPage('withdrawals')}
            className="w-full px-4 h-14 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <History className="w-5 h-5" />
              </span>
              <span className="text-sm font-bold text-slate-900">
                উত্তোলন হিস্ট্রি ({user.withdrawals.length})
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={() => setPwModal(true)}
            className="w-full px-4 h-14 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-slate-100 text-[#163375] flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </span>
              <span className="text-sm font-bold text-slate-900">পাসওয়ার্ড পরিবর্তন</span>
            </span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full px-4 h-14 flex items-center justify-between hover:bg-red-50/60 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <LogOut className="w-4 h-4" />
              </span>
              <span className="text-sm font-bold text-red-600">লগআউট করুন</span>
            </span>
            <ChevronRight className="w-4 h-4 text-red-400" />
          </button>
        </div>

        {/* Centered Separate App Download Icon below Logout */}
        <PWAInstallButton onOpenDownloadPage={onOpenDownload} />
      </div>

      {pwModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPwModal(false)}
        >
          <form
            onSubmit={handlePasswordChange}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] bg-white rounded-3xl p-5 shadow-2xl space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900">পাসওয়ার্ড পরিবর্তন করুন</h3>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="বর্তমান পাসওয়ার্ড"
              className="w-full h-11 rounded-2xl bg-[#f2f4f7] px-4 text-sm focus:outline-none"
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="নতুন পাসওয়ার্ড"
              className="w-full h-11 rounded-2xl bg-[#f2f4f7] px-4 text-sm focus:outline-none"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPwModal(false)}
                className="flex-1 h-11 rounded-full border border-slate-200 text-sm font-semibold cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                className="flex-1 h-11 rounded-full bg-[#163375] text-white text-sm font-semibold cursor-pointer"
              >
                সংরক্ষণ
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
