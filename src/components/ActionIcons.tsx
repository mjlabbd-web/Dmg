import React from 'react';

export const GroupActionIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="grpGrad" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#65e83a" />
        <stop offset="100%" stopColor="#1fa826" />
      </linearGradient>
    </defs>
    <path
      d="M41.5 9.2L7.8 22.4c-1.4.5-1.3 2.5.1 3l9.2 3.1 3.7 10.6c.4 1.2 2 1.5 2.8.5l5.4-6.3 9.2 6.8c1.1.8 2.6.2 2.9-1.1l4.8-27.7c.3-1.5-1.1-2.7-2.4-2.1z"
      fill="url(#grpGrad)"
    />
    <path d="M17.1 28.5l18.8-13.3-13.5 16.5-.9 6.6-4.4-9.8z" fill="#136e19" opacity="0.55" />
    <path d="M22.4 31.7l6.7 4.9-5.4-1.8-1.3-3.1z" fill="#d9ffd0" opacity="0.8" />
  </svg>
);

export const RechargeActionIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="coinTop" x1="10" y1="10" x2="36" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6ee83e" />
        <stop offset="100%" stopColor="#1d9e24" />
      </linearGradient>
    </defs>
    <ellipse cx="21" cy="36" rx="11" ry="4.5" fill="#1c2720" />
    <ellipse cx="21" cy="33.5" rx="11" ry="4.5" fill="url(#coinTop)" />
    <ellipse cx="21" cy="30" rx="11" ry="4.5" fill="#1c2720" />
    <ellipse cx="21" cy="27.5" rx="11" ry="4.5" fill="url(#coinTop)" />
    <ellipse cx="21" cy="24" rx="11" ry="4.5" fill="#1c2720" />
    <ellipse cx="21" cy="21.5" rx="11" ry="4.5" fill="url(#coinTop)" />
    <ellipse cx="21" cy="18" rx="11" ry="4.5" fill="#1c2720" />
    <ellipse cx="21" cy="15.5" rx="11" ry="4.5" fill="#8df558" />
    <path
      d="M34 34V18m0 0l-5.5 5.5M34 18l5.5 5.5"
      stroke="#1e2923"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M34 33V18m0 0l-5.5 5.5M34 18l5.5 5.5"
      stroke="#5fe336"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const OnlineActionIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="headsetGrad" x1="12" y1="8" x2="36" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6be83e" />
        <stop offset="100%" stopColor="#1ca126" />
      </linearGradient>
    </defs>
    <path
      d="M12 25v-2a12 12 0 1124 0v2"
      stroke="#1b2620"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path
      d="M12 25v-2a12 12 0 1124 0v2"
      stroke="url(#headsetGrad)"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <rect x="8" y="22" width="7" height="12" rx="3.5" fill="#1b2620" />
    <rect x="9.5" y="23.5" width="4" height="9" rx="2" fill="url(#headsetGrad)" />
    <rect x="33" y="22" width="7" height="12" rx="3.5" fill="#1b2620" />
    <rect x="34.5" y="23.5" width="4" height="9" rx="2" fill="url(#headsetGrad)" />
    <path d="M36 33c0 4-3 6-8 6h-3" stroke="#1b2620" strokeWidth="3" strokeLinecap="round" />
    <circle cx="24" cy="39" r="2.5" fill="#5fe336" stroke="#1b2620" strokeWidth="1.5" />
  </svg>
);

export const WithdrawalActionIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <rect x="7" y="13" width="32" height="25" rx="5" fill="#1e2923" />
    <rect x="9" y="15" width="28" height="21" rx="3.5" fill="#2d3b34" />
    <path d="M30 22h10a2 2 0 012 2v5a2 2 0 01-2 2H30a3 3 0 01-3-3v-3a3 3 0 013-3z" fill="#18221d" />
    <circle cx="33.5" cy="26.5" r="2" fill="#7cf04d" />
    <circle cx="20" cy="21" r="8.5" fill="#5ce234" stroke="#18221d" strokeWidth="2" />
    <path d="M20 16v9m0 0l-3.5-3.5M20 25l3.5-3.5" stroke="#18221d" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PlanCenterIcon: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="planBadge" x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#1d4494" />
        <stop offset="100%" stopColor="#091736" />
      </linearGradient>
    </defs>
    <rect x="7" y="11" width="34" height="28" rx="7" fill="url(#planBadge)" />
    <path d="M17 11V9a4 4 0 014-4h6a4 4 0 014 4v2" stroke="#163375" strokeWidth="3" strokeLinecap="round" />
    <path d="M7 22h34" stroke="#FFE000" strokeWidth="2.5" />
    <rect x="19" y="18" width="10" height="8" rx="2.5" fill="#FFE000" />
    <path d="M24 20.5v3m-1.5-1.5h3" stroke="#091736" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const GoPayLogo: React.FC<{ className?: string }> = ({ className = 'h-8' }) => (
  <div className={`inline-flex items-center gap-2.5 ${className}`}>
    <svg viewBox="0 0 44 44" className="w-9 h-9 shrink-0" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="gopayBgGrad" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0088FF" />
          <stop offset="100%" stopColor="#00B4D8" />
        </linearGradient>
      </defs>
      <rect width="44" height="44" rx="12" fill="url(#gopayBgGrad)" />
      <rect x="9" y="13" width="26" height="18" rx="5" fill="#FFFFFF" />
      <rect x="23" y="18" width="12" height="8" rx="3" fill="#00AA13" />
      <circle cx="27" cy="22" r="2" fill="#FFFFFF" />
    </svg>
    <div className="flex flex-col leading-none">
      <span className="font-display font-extrabold text-[20px] tracking-tight text-[#0077E6]">
        Go<span className="text-[#00AA13]">Pay</span>
      </span>
      <span className="text-[10px] font-semibold text-slate-500 tracking-wide mt-0.5">
        Checkout Gateway
      </span>
    </div>
  </div>
);

export const WalletMethodBadge: React.FC<{
  method: 'bKash' | 'Nagad' | 'Rocket';
  size?: 'sm' | 'md';
}> = ({ method, size = 'md' }) => {
  const dims = size === 'sm' ? 'w-8 h-8' : 'w-11 h-11';
  if (method === 'bKash') {
    return (
      <div className={`${dims} rounded-xl overflow-hidden shrink-0 shadow-sm bg-[#E2136E]`}>
        <img
          src="/assets/aistudio/8ce1d5fe9f0ec0eba7f121e646ca7720_5b38b9ee.png"
          alt="bKash"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }
  if (method === 'Nagad') {
    return (
      <div className={`${dims} rounded-xl overflow-hidden shrink-0 shadow-sm bg-[#F15A22]`}>
        <img
          src="/assets/aistudio/images__1___11__2dbd9c22.jpeg"
          alt="Nagad"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }
  return (
    <div
      className={`${dims} rounded-xl bg-[#8C3494] text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm`}
    >
      রকেট
    </div>
  );
};

export const WALLET_BN_NAME: Record<'bKash' | 'Nagad' | 'Rocket', string> = {
  bKash: 'বিকাশ (bKash)',
  Nagad: 'নগদ (Nagad)',
  Rocket: 'রকেট (Rocket)',
};

export const DmgMoriLogoBanner: React.FC<{ balance?: number }> = ({ balance }) => (
  <div
    style={{
      background: 'linear-gradient(105deg, #07132c 0%, #102a63 55%, #194196 100%)',
    }}
    className="relative overflow-hidden w-full px-4 py-3.5 flex items-center justify-between gap-3 shadow-[0_6px_22px_rgba(9,23,54,0.18)] lg:rounded-2xl lg:mb-3 border-b border-white/10 lg:border"
  >
    <div className="flex items-center gap-3 min-w-0 relative z-10">
      <div className="bg-white rounded-xl px-3 py-1.5 shadow-md shrink-0 flex items-center justify-center ring-1 ring-white/40">
        <img
          src="/assets/aistudio/dmg-mori_logo_31d3afa9.jpg"
          alt="DMG MORI Logo"
          referrerPolicy="no-referrer"
          className="h-6 w-auto object-contain"
        />
      </div>

      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="font-display font-extrabold text-white text-[15px] tracking-wide truncate">
            DMG MORI
          </span>
          <span className="text-[10px] font-extrabold text-[#FFE000] tracking-wider">CAPITAL</span>
        </div>
        <p className="text-[11px] text-blue-100/85 truncate">
          অফিসিয়াল ভিআইপি ইনভেস্টমেন্ট প্ল্যাটফর্ম
        </p>
      </div>
    </div>

    {typeof balance === 'number' && (
      <div className="relative z-10 bg-white/12 border border-white/20 backdrop-blur-xs rounded-2xl px-3.5 py-1.5 text-right shrink-0">
        <p className="text-[9.5px] text-blue-200 leading-none">ব্যালেন্স</p>
        <p className="text-[13px] font-extrabold text-[#FFE000] tabular-nums mt-0.5">
          ৳ {balance.toLocaleString()}
        </p>
      </div>
    )}
  </div>
);
