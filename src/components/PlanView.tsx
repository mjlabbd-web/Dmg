import React, { useEffect, useState } from 'react';
import { Clock, PackageCheck, CheckCircle2, AlertCircle, X, Wallet } from 'lucide-react';
import { api } from '../api';
import type { InvestmentPlan, UserProfile } from '../types';
import { DmgMoriLogoBanner } from './ActionIcons';

interface PlanViewProps {
  user: UserProfile;
  plans: InvestmentPlan[];
  onUserUpdate: (user: UserProfile) => void;
  onOpenRecharge: (amount?: number) => void;
}

function formatCountdown(msRemaining: number): string {
  const totalSec = Math.max(0, Math.floor(msRemaining / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const PlanView: React.FC<PlanViewProps> = ({
  user,
  plans,
  onUserUpdate,
  onOpenRecharge,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(null);
  const [investing, setInvesting] = useState(false);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleClaim = async (id: string) => {
    setFeedback(null);
    setClaimingId(id);
    try {
      const res = await api.claimInvestment(id);
      onUserUpdate(res.user);
      setFeedback({
        type: 'ok',
        msg: `৳ ${res.claimedAmount} দৈনিক ইনকাম সফলভাবে ক্লেইম হয়েছে! পরবর্তী ক্লেইম ২৪ ঘণ্টা পর।`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : 'এই মুহূর্তে ক্লেইম করা যাচ্ছে না।',
      });
    } finally {
      setClaimingId(null);
    }
  };

  const handleConfirmInvest = async () => {
    if (!selectedPlan) return;
    setInvesting(true);
    try {
      const res = await api.buyPlan(selectedPlan.id);
      onUserUpdate(res.user);
      setSelectedPlan(null);
      setFeedback({
        type: 'ok',
        msg: `${selectedPlan.title} সফলভাবে চালু হয়েছে! প্রতি ২৪ ঘণ্টা পর পর আয় ক্লেইম করুন।`,
      });
    } catch (err) {
      const e = err as Error & { code?: string };
      if (e.code === 'INSUFFICIENT_BALANCE') {
        const needed = selectedPlan.price;
        setSelectedPlan(null);
        onOpenRecharge(needed);
      } else {
        setFeedback({ type: 'err', msg: e.message || 'বিনিয়োগ সফল হয়নি।' });
      }
    } finally {
      setInvesting(false);
    }
  };

  return (
    <div className="pb-24 lg:pb-10 space-y-4">
      <DmgMoriLogoBanner balance={user.balance} />

      <div className="px-3.5 lg:px-0 space-y-4">
        {feedback && (
          <div
            className={`rounded-2xl px-4 py-3 text-xs font-semibold flex items-center gap-2 ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.msg}</span>
          </div>
        )}

        {/* Active Invested Plans & 24h Claim Section */}
        <section className="bg-white rounded-[22px] p-4 shadow-[0_4px_20px_rgba(15,23,42,0.05)] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#163375] flex items-center gap-2">
              <PackageCheck className="w-4 h-4" />
              <span>আমার সক্রিয় প্ল্যান ({user.investments.length})</span>
            </h2>
            <span className="text-[11px] text-slate-500">২৪ ঘণ্টা পর পর ক্লেইম</span>
          </div>

          {user.investments.length === 0 ? (
            <div className="py-6 text-center text-slate-400">
              <Wallet className="w-7 h-7 mx-auto mb-1.5 opacity-50" />
              <p className="text-xs">এখনো কোনো প্ল্যান কেনা হয়নি। নিচের যেকোনো ভিআইপি প্ল্যান বেছে নিন।</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {user.investments.map((inv) => {
                const nextMs = new Date(
                  inv.nextClaimAt ||
                    new Date(
                      new Date(inv.lastClaimedAt || inv.purchasedAt).getTime() + 86400000
                    ).toISOString()
                ).getTime();
                const msLeft = Math.max(0, nextMs - nowMs);
                const isFinished = inv.daysClaimed >= inv.cycleDays;
                const canClaim = !isFinished && msLeft === 0;

                return (
                  <div
                    key={inv.id}
                    className="rounded-2xl bg-[#f7f9fc] border border-slate-100 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{inv.planTitle}</p>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        দৈনিক ৳ {inv.dailyIncome} · অগ্রগতি {inv.daysClaimed}/{inv.cycleDays} দিন
                      </p>
                      <p className="text-xs font-semibold text-emerald-700 mt-0.5 tabular-nums">
                        মোট আয়: ৳ {inv.totalEarned.toLocaleString()}
                      </p>
                      {!isFinished && !canClaim && (
                        <p className="text-[11px] font-semibold text-amber-600 mt-1 flex items-center gap-1 tabular-nums">
                          <Clock className="w-3 h-3" />
                          পরবর্তী ক্লেইম: {formatCountdown(msLeft)}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={!canClaim || claimingId === inv.id}
                      onClick={() => handleClaim(inv.id)}
                      className={`px-4 h-9 rounded-full text-xs font-bold shrink-0 ${
                        canClaim
                          ? 'bg-[#00AA13] text-white hover:bg-[#009210] cursor-pointer shadow-sm'
                          : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {isFinished
                        ? 'সম্পন্ন'
                        : claimingId === inv.id
                          ? 'ক্লেইম হচ্ছে...'
                          : canClaim
                            ? 'আয় ক্লেইম করুন'
                            : '২৪ঘণ্টা অপেক্ষা'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* All VIP Plans List */}
        <h2 className="text-sm font-bold text-slate-800 px-1 pt-1">সকল ভিআইপি ইনভেস্টমেন্ট প্ল্যান</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {plans.map((plan) => {
            const ownedCount = user.investments.filter((i) => i.planId === plan.id).length;
            return (
              <article
                key={plan.id}
                onClick={() => setSelectedPlan(plan)}
                className="bg-white rounded-[22px] shadow-[0_6px_24px_rgba(15,23,42,0.06)] overflow-hidden cursor-pointer transition-transform active:scale-[0.995]"
              >
                <div className="relative h-[180px] bg-white border-b border-slate-100">
                  <img
                    src={plan.image}
                    alt={plan.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  <div
                    style={{
                      background: 'linear-gradient(90deg, #0b1938 0%, #1d3c7a 100%)',
                    }}
                    className="absolute right-4 -bottom-4 px-5 py-1.5 rounded-full border-[3px] border-white text-white font-bold text-[16px] shadow-md tabular-nums"
                  >
                    ৳ {plan.price.toLocaleString()}
                  </div>
                </div>

                <div className="px-4 pt-5 pb-4">
                  <h3 className="text-[18px] font-bold text-[#14171f]">
                    {plan.title} ({ownedCount}/{plan.maxLimit})
                  </h3>
                  <div className="mt-1.5">
                    <span className="inline-block bg-[#f1f3f6] text-[#555e6d] text-[12px] font-medium px-3 py-1 rounded-full">
                      {plan.subtitle}
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="grid grid-cols-3 gap-2 flex-1">
                      <div>
                        <p className="text-[11px] text-slate-500">দৈনিক আয়</p>
                        <p className="text-sm font-bold text-[#163375] tabular-nums">
                          ৳ {plan.dailyIncome.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-500">মেয়াদ</p>
                        <p className="text-sm font-bold text-slate-800 tabular-nums">
                          {plan.cycleDays} দিন
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-slate-500">মোট আয়</p>
                        <p className="text-sm font-bold text-emerald-700 tabular-nums">
                          ৳ {plan.totalReturn.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPlan(plan);
                      }}
                      style={{
                        background: 'linear-gradient(90deg, #0b1938 0%, #163375 100%)',
                      }}
                      className="px-4 h-10 rounded-full text-white text-xs font-bold shrink-0 cursor-pointer"
                    >
                      বিনিয়োগ
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {selectedPlan && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSelectedPlan(null)}
        >
          <div
            className="w-full max-w-[440px] bg-white rounded-t-3xl sm:rounded-3xl p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{selectedPlan.title}</h3>
                <p className="text-xs text-slate-500">{selectedPlan.tierLabel}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#f4f6f9] p-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">প্যাকেজ মূল্য</span>
                <span className="font-bold text-slate-900 tabular-nums">
                  ৳ {selectedPlan.price.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">প্রতি ২৪ ঘণ্টায় আয়</span>
                <span className="font-bold text-[#163375] tabular-nums">
                  ৳ {selectedPlan.dailyIncome.toLocaleString()} / দিন
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">মোট সময়কাল</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {selectedPlan.cycleDays} দিন
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200/80">
                <span className="text-slate-600 font-medium">মোট প্রত্যাশিত আয়</span>
                <span className="font-extrabold text-emerald-700 tabular-nums">
                  ৳ {selectedPlan.totalReturn.toLocaleString()}
                </span>
              </div>
            </div>

            {user.balance < selectedPlan.price ? (
              <button
                type="button"
                onClick={() => {
                  const needed = selectedPlan.price;
                  setSelectedPlan(null);
                  onOpenRecharge(needed);
                }}
                className="w-full h-12 rounded-full bg-[#00AA13] hover:bg-[#009210] text-white font-bold text-sm shadow-md cursor-pointer"
              >
                GoPay দিয়ে ৳ {selectedPlan.price.toLocaleString()} ডিপোজিট করুন
              </button>
            ) : (
              <button
                type="button"
                disabled={investing}
                onClick={handleConfirmInvest}
                style={{
                  background: 'linear-gradient(90deg, #0b1938 0%, #163375 100%)',
                }}
                className="w-full h-12 rounded-full text-white font-bold text-sm shadow-md disabled:opacity-60 cursor-pointer"
              >
                {investing
                  ? 'প্যাকেজ চালু হচ্ছে...'
                  : `নিশ্চিত করুন ৳ ${selectedPlan.price.toLocaleString()}`}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
