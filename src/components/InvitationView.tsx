import React, { useState } from 'react';
import { Copy, Check, Share2, Gift, Users } from 'lucide-react';
import type { UserProfile } from '../types';
import { DmgMoriLogoBanner } from './ActionIcons';

interface InvitationViewProps {
  user: UserProfile;
}

export const InvitationView: React.FC<InvitationViewProps> = ({ user }) => {
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);

  const inviteUrl = `${window.location.origin}/?invite=${user.inviteCode}`;

  const copyText = (text: string, type: 'code' | 'link') => {
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopiedType(type);
    window.setTimeout(() => setCopiedType(null), 1800);
  };

  return (
    <div className="pb-24 lg:pb-10 space-y-4">
      <DmgMoriLogoBanner balance={user.balance} />
      <div className="px-3.5 lg:px-0 space-y-4">
      <div
        style={{ background: 'linear-gradient(135deg, #091736 0%, #193778 100%)' }}
        className="rounded-[24px] p-6 text-white shadow-[0_10px_30px_rgba(11,25,56,0.2)]"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-blue-200 tracking-wide">
              পার্টনার রেফারেল প্রোগ্রাম
            </p>
            <h1 className="text-2xl font-bold mt-1">বন্ধুদের আমন্ত্রণ ও আয়</h1>
            <p className="text-xs text-blue-100/85 mt-1.5 max-w-xs leading-relaxed">
              আপনার রেফার করা সদস্যরা ডিপোজিট করলে ৩টি লেভেল জুড়ে ১৯% পর্যন্ত কমিশন পান।
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            <Gift className="w-6 h-6 text-yellow-300" />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl bg-white/10 p-3 text-center">
            <p className="text-[11px] text-blue-200">লেভেল ১</p>
            <p className="text-lg font-extrabold text-yellow-300 tabular-nums">১২%</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3 text-center">
            <p className="text-[11px] text-blue-200">লেভেল ২</p>
            <p className="text-lg font-extrabold text-white tabular-nums">৫%</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3 text-center">
            <p className="text-[11px] text-blue-200">লেভেল ৩</p>
            <p className="text-lg font-extrabold text-white tabular-nums">২%</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[22px] p-5 shadow-[0_4px_20px_rgba(15,23,42,0.05)] space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 mb-2">
            আপনার ইনভাইটেশন কোড
          </label>
          <div className="flex items-center justify-between bg-[#f2f4f7] rounded-2xl px-4 h-12">
            <span className="font-mono text-lg font-bold text-[#163375] tracking-widest">
              {user.inviteCode}
            </span>
            <button
              type="button"
              onClick={() => copyText(user.inviteCode, 'code')}
              className="px-4 h-8 rounded-full bg-[#163375] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiedType === 'code' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedType === 'code' ? 'কপি হয়েছে' : 'কোড কপি'}</span>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 mb-2">
            আপনার রেফারেল লিংক
          </label>
          <div className="flex items-center justify-between gap-2 bg-[#f2f4f7] rounded-2xl px-4 h-12">
            <span className="text-xs font-mono text-slate-700 truncate">{inviteUrl}</span>
            <button
              type="button"
              onClick={() => copyText(inviteUrl, 'link')}
              className="px-4 h-8 rounded-full bg-[#00AA13] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              {copiedType === 'link' ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copiedType === 'link' ? 'কপি হয়েছে' : 'লিংক কপি'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[22px] p-5 shadow-[0_4px_20px_rgba(15,23,42,0.05)] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#f2f4f7] text-[#163375] flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">মোট রেফারেল কমিশন</p>
            <p className="text-lg font-extrabold text-slate-900 tabular-nums">
              ৳ {user.teamStats.teamCommission.toLocaleString()}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500">আমন্ত্রিত সদস্য</p>
          <p className="text-lg font-extrabold text-[#163375] tabular-nums">
            {user.teamStats.totalMembers} জন
          </p>
        </div>
      </div>
      </div>
    </div>
  );
};
