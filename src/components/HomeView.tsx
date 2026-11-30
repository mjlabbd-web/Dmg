import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { api } from '../api';
import type { InvestmentPlan, UserProfile } from '../types';
import {
  DmgMoriLogoBanner,
  GroupActionIcon,
  OnlineActionIcon,
  RechargeActionIcon,
  WithdrawalActionIcon,
} from './ActionIcons';

interface HomeViewProps {
  user: UserProfile;
  plans: InvestmentPlan[];
  onUserUpdate: (user: UserProfile) => void;
  onOpenRecharge: (amount?: number) => void;
  onOpenWithdrawal: () => void;
  onOpenGroup: () => void;
  onOpenSupport: () => void;
}

const BANNER_SLIDES = [
  {
    src: '/assets/aistudio/Partner_Award_group_picture_DMG_MORI_Partner_Summit_2026_-_1_png_highpreview_800_7755662c.jpeg',
    alt: 'DMG MORI পার্টনার সামিট ২০২৬ ব্যানার',
  },
  {
    src: '/assets/aistudio/788082-89153c79d5f775fad1177676f86774d8_c11ca090.jpg',
    alt: 'DMG MORI ফর্মুলা ১ রেস কার',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  user,
  plans,
  onUserUpdate,
  onOpenRecharge,
  onOpenWithdrawal,
  onOpenGroup,
  onOpenSupport,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(null);
  const [investing, setInvesting] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % BANNER_SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4000);
  };

  const handleConfirmInvest = async () => {
    if (!selectedPlan) return;
    setInvesting(true);
    try {
      const res = await api.buyPlan(selectedPlan.id);
      onUserUpdate(res.user);
      setSelectedPlan(null);
      showToast(
        'success',
        `${selectedPlan.title} সক্রিয় হয়েছে! প্রতি ২৪ ঘণ্টা পর পর 'প্ল্যান' ট্যাব থেকে আয় ক্লেইম করুন।`
      );
    } catch (err) {
      const e = err as Error & { code?: string };
      if (e.code === 'INSUFFICIENT_BALANCE') {
        const needed = selectedPlan.price;
        setSelectedPlan(null);
        onOpenRecharge(needed);
      } else {
        showToast('error', e.message || 'বিনিয়োগ সফল হয়নি।');
      }
    } finally {
      setInvesting(false);
    }
  };

  return (
    <div className="pb-24 lg:pb-10">
      {toast && (
        <div
          role="status"
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full shadow-lg text-xs font-semibold flex items-center gap-2 max-w-[92vw] ${
            toast.type === 'success'
              ? 'bg-[#091736] text-white'
              : 'bg-red-600 text-white'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* DMG MORI Modern Brand Logo Banner */}
      <DmgMoriLogoBanner balance={user.balance} />

      {/* Polished Top Showcase Carousel Banner */}
      <div className="px-3.5 lg:px-0 mt-3">
        <div className="relative w-full h-[185px] sm:h-[220px] lg:h-[270px] rounded-[22px] bg-[#0b1938] overflow-hidden shadow-[0_8px_28px_rgba(9,23,54,0.14)] ring-1 ring-black/5">
          <img
            src={BANNER_SLIDES[slideIdx].src}
            alt={BANNER_SLIDES[slideIdx].alt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center transition-opacity duration-500"
          />
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/25 to-transparent pointer-events-none" />
          <div className="absolute left-4 bottom-3.5 right-16 pointer-events-none">
            <p className="text-[11px] font-bold text-[#FFE000] tracking-wide">DMG MORI GLOBAL</p>
            <p className="text-xs sm:text-sm font-bold text-white truncate">
              {BANNER_SLIDES[slideIdx].alt}
            </p>
          </div>
          <div className="absolute bottom-3.5 right-4 flex items-center gap-1.5">
            {BANNER_SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`ব্যানার স্লাইড ${idx + 1}`}
                onClick={() => setSlideIdx(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  slideIdx === idx
                    ? 'w-5 bg-[#FFE000] shadow-sm'
                    : 'w-2 bg-white/55 hover:bg-white/85'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* 4-Icon Quick Action Card: Deposit first, Group second (swapped per request) */}
      <div className="px-3.5 lg:px-0 mt-3.5">
        <div className="bg-white rounded-[20px] shadow-[0_4px_20px_rgba(15,23,42,0.05)] px-3 py-4 grid grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => onOpenRecharge()}
            className="flex flex-col items-center gap-2 group cursor-pointer"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#f3f5f8] flex items-center justify-center transition-transform group-hover:scale-105 group-active:scale-95">
              <RechargeActionIcon className="w-9 h-9" />
            </div>
            <span className="text-[12.5px] font-medium text-[#1e293b] leading-none">ডিপোজিট</span>
          </button>

          <button
            type="button"
            onClick={onOpenGroup}
            className="flex flex-col items-center gap-2 group cursor-pointer"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#f3f5f8] flex items-center justify-center transition-transform group-hover:scale-105 group-active:scale-95">
              <GroupActionIcon className="w-9 h-9" />
            </div>
            <span className="text-[12.5px] font-medium text-[#1e293b] leading-none">গ্রুপ</span>
          </button>

          <button
            type="button"
            onClick={onOpenSupport}
            className="flex flex-col items-center gap-2 group cursor-pointer"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#f3f5f8] flex items-center justify-center transition-transform group-hover:scale-105 group-active:scale-95">
              <OnlineActionIcon className="w-9 h-9" />
            </div>
            <span className="text-[12.5px] font-medium text-[#1e293b] leading-none">অনলাইন</span>
          </button>

          <button
            type="button"
            onClick={onOpenWithdrawal}
            className="flex flex-col items-center gap-2 group cursor-pointer"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#f3f5f8] flex items-center justify-center transition-transform group-hover:scale-105 group-active:scale-95">
              <WithdrawalActionIcon className="w-9 h-9" />
            </div>
            <span className="text-[12.5px] font-medium text-[#1e293b] leading-none">
              উত্তোলন
            </span>
          </button>
        </div>
      </div>

      {/* VIP Investment Product Cards matching Screenshot 2 */}
      <div className="px-3.5 lg:px-0 mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
        {plans.map((plan) => {
          const ownedCount = user.investments.filter((i) => i.planId === plan.id).length;
          return (
            <article
              key={plan.id}
              onClick={() => setSelectedPlan(plan)}
              className="bg-white rounded-[22px] shadow-[0_6px_24px_rgba(15,23,42,0.06)] overflow-hidden cursor-pointer transition-transform active:scale-[0.995] hover:shadow-[0_10px_28px_rgba(15,23,42,0.09)]"
            >
              <div className="relative h-[185px] sm:h-[200px] bg-white border-b border-slate-100">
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
                  className="absolute right-4 -bottom-4 px-5 py-1.5 rounded-full border-[3px] border-white text-white font-bold text-[17px] shadow-[0_4px_12px_rgba(11,25,56,0.3)] tabular-nums"
                >
                  ৳ {plan.price.toLocaleString()}
                </div>
              </div>

              <div className="px-4 pt-5 pb-4">
                <h3 className="text-[19px] font-bold text-[#14171f] tracking-tight leading-snug">
                  {plan.title} ({ownedCount}/{plan.maxLimit})
                </h3>

                <div className="mt-2">
                  <span className="inline-block bg-[#f1f3f6] text-[#555e6d] text-[12px] font-medium px-3 py-1 rounded-full">
                    {plan.subtitle}
                  </span>
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="grid grid-cols-3 gap-3 flex-1">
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
                      <p className="text-[11px] text-slate-500">মোট রিটার্ন</p>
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
                    className="px-4 h-10 rounded-full text-white text-xs font-bold shrink-0 shadow-sm hover:brightness-110 cursor-pointer"
                  >
                    বিনিয়োগ
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Investment Purchase Confirmation Modal */}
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

            <div className="flex items-center justify-between text-xs px-1">
              <span className="text-slate-500">বর্তমান ওয়ালেট ব্যালেন্স</span>
              <span
                className={`font-bold tabular-nums ${
                  user.balance >= selectedPlan.price ? 'text-emerald-700' : 'text-amber-600'
                }`}
              >
                ৳ {user.balance.toLocaleString()}
              </span>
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
