import React, { useState } from 'react';
import { Users } from 'lucide-react';
import type { UserProfile } from '../types';
import { DmgMoriLogoBanner } from './ActionIcons';

interface TeamViewProps {
  user: UserProfile;
}

export const TeamView: React.FC<TeamViewProps> = ({ user }) => {
  const [levelFilter, setLevelFilter] = useState<0 | 1 | 2 | 3>(0);

  const filtered =
    levelFilter === 0
      ? user.teamStats.members
      : user.teamStats.members.filter((m) => m.level === levelFilter);

  return (
    <div className="pb-24 lg:pb-10 space-y-4">
      <DmgMoriLogoBanner balance={user.balance} />
      <div className="px-3.5 lg:px-0 space-y-4">
      <div
        style={{ background: 'linear-gradient(135deg, #091736 0%, #193778 100%)' }}
        className="rounded-[24px] p-5 text-white shadow-lg"
      >
        <p className="text-xs text-blue-200">টিম নেটওয়ার্ক</p>
        <div className="mt-3 grid grid-cols-3 gap-3 tabular-nums">
          <div>
            <p className="text-[11px] text-blue-200">মোট সদস্য</p>
            <p className="text-xl font-extrabold">{user.teamStats.totalMembers}</p>
          </div>
          <div>
            <p className="text-[11px] text-blue-200">টিম ডিপোজিট</p>
            <p className="text-xl font-extrabold">
              ৳ {user.teamStats.totalTeamRecharge.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-blue-200">টিম কমিশন</p>
            <p className="text-xl font-extrabold text-yellow-300">
              ৳ {user.teamStats.teamCommission.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[22px] p-4 shadow-[0_4px_20px_rgba(15,23,42,0.05)]">
        <div className="grid grid-cols-4 gap-1.5 bg-[#f2f4f7] p-1 rounded-xl mb-4">
          {[
            { id: 0, label: `সব (${user.teamStats.totalMembers})` },
            { id: 1, label: `লে ১ (${user.teamStats.level1Count})` },
            { id: 2, label: `লে ২ (${user.teamStats.level2Count})` },
            { id: 3, label: `লে ৩ (${user.teamStats.level3Count})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLevelFilter(tab.id as 0 | 1 | 2 | 3)}
              className={`h-9 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                levelFilter === tab.id
                  ? 'bg-white text-[#163375] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="py-10 text-center text-slate-400">
            <Users className="w-9 h-9 mx-auto mb-2 opacity-50" />
            <p className="text-xs font-medium">এই লেভেলে এখনো কোনো টিম সদস্য নেই।</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((member, idx) => (
              <div key={idx} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-mono font-bold text-slate-900">{member.phone}</p>
                  <p className="text-slate-400 mt-0.5">
                    লেভেল {member.level} · যোগদান {new Date(member.joinedAt).toLocaleDateString('bn-BD')}
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="text-[11px] text-slate-400">মোট ডিপোজিট</p>
                  <p className="font-bold text-[#163375]">
                    ৳ {member.totalRecharge.toLocaleString()}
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
};
