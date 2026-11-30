import React from 'react';
import { Home, UserPlus, Users, User } from 'lucide-react';
import { PlanCenterIcon } from './ActionIcons';

export type MainTab = 'home' | 'invitation' | 'plan' | 'team' | 'my';

interface BottomNavProps {
  activeTab: MainTab;
  onSelect: (tab: MainTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelect }) => {
  const itemClass = (tab: MainTab) =>
    `flex flex-col items-center justify-center min-h-[48px] transition-colors cursor-pointer ${
      activeTab === tab ? 'text-[#163375]' : 'text-[#64748b] hover:text-[#163375]'
    }`;

  return (
    <nav
      aria-label="প্রধান নেভিগেশন"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-100 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] lg:hidden"
    >
      <div className="max-w-[460px] mx-auto grid grid-cols-5 items-end h-[64px] pb-1.5 px-1">
        <button type="button" onClick={() => onSelect('home')} className={itemClass('home')}>
          <Home
            className="w-[22px] h-[22px]"
            fill={activeTab === 'home' ? '#163375' : 'none'}
            strokeWidth={activeTab === 'home' ? 2 : 1.9}
          />
          <span
            className={`text-[11px] mt-0.5 leading-tight ${
              activeTab === 'home' ? 'font-bold text-[#163375]' : 'font-medium'
            }`}
          >
            হোম
          </span>
          {activeTab === 'home' && <span className="w-7 h-[2px] bg-[#163375] rounded-full mt-0.5" />}
        </button>

        <button
          type="button"
          onClick={() => onSelect('invitation')}
          className={itemClass('invitation')}
        >
          <UserPlus className="w-[22px] h-[22px]" strokeWidth={1.9} />
          <span
            className={`text-[11px] mt-0.5 leading-tight ${
              activeTab === 'invitation' ? 'font-bold text-[#163375]' : 'font-medium'
            }`}
          >
            আমন্ত্রণ
          </span>
          {activeTab === 'invitation' && (
            <span className="w-7 h-[2px] bg-[#163375] rounded-full mt-0.5" />
          )}
        </button>

        {/* Center elevated circular Plan button */}
        <button
          type="button"
          onClick={() => onSelect('plan')}
          className="flex flex-col items-center justify-end relative pb-0.5 cursor-pointer group"
        >
          <div
            className={`-mt-6 w-[56px] h-[56px] rounded-full bg-white flex items-center justify-center shadow-[0_-2px_14px_rgba(15,23,42,0.12)] border transition-transform group-active:scale-95 ${
              activeTab === 'plan' ? 'border-[#163375] ring-2 ring-[#163375]/15' : 'border-slate-100'
            }`}
          >
            <PlanCenterIcon className="w-9 h-9" />
          </div>
          <span
            className={`text-[11px] mt-0.5 leading-tight ${
              activeTab === 'plan' ? 'font-bold text-[#163375]' : 'font-medium text-[#64748b]'
            }`}
          >
            প্ল্যান
          </span>
        </button>

        <button type="button" onClick={() => onSelect('team')} className={itemClass('team')}>
          <Users className="w-[22px] h-[22px]" strokeWidth={1.9} />
          <span
            className={`text-[11px] mt-0.5 leading-tight ${
              activeTab === 'team' ? 'font-bold text-[#163375]' : 'font-medium'
            }`}
          >
            টিম
          </span>
          {activeTab === 'team' && <span className="w-7 h-[2px] bg-[#163375] rounded-full mt-0.5" />}
        </button>

        <button type="button" onClick={() => onSelect('my')} className={itemClass('my')}>
          <User
            className="w-[22px] h-[22px]"
            fill={activeTab === 'my' ? '#163375' : 'none'}
            strokeWidth={1.9}
          />
          <span
            className={`text-[11px] mt-0.5 leading-tight ${
              activeTab === 'my' ? 'font-bold text-[#163375]' : 'font-medium'
            }`}
          >
            আমার
          </span>
          {activeTab === 'my' && <span className="w-7 h-[2px] bg-[#163375] rounded-full mt-0.5" />}
        </button>
      </div>
    </nav>
  );
};
