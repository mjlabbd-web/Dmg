/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Home,
  UserPlus,
  Users,
  User,
  Briefcase,
  ArrowDownCircle,
  ArrowUpCircle,
} from 'lucide-react';
import { api, getStoredToken, setStoredToken } from './api';
import type { InvestmentPlan, UserProfile } from './types';
import { LoginView } from './components/LoginView';
import { HomeView } from './components/HomeView';
import { InvitationView } from './components/InvitationView';
import { PlanView } from './components/PlanView';
import { TeamView } from './components/TeamView';
import { MyView } from './components/MyView';
import { BottomNav, type MainTab } from './components/BottomNav';
import { DepositPage } from './components/DepositPage';
import { GoPayGatewayPage } from './components/GoPayGatewayPage';
import {
  GroupModal,
  SupportModal,
  TelegramJoinModal,
  WithdrawalModal,
} from './components/Modals';
import { OfflineIndicator } from './components/PWAInstallButton';
import { AppDownloadPage } from './components/AppDownloadPage';

function getRouteState(): {
  route: 'app' | 'deposit' | 'gateway' | 'download';
  orderId: string | null;
} {
  const path = window.location.pathname;
  if (path === '/cashier' || path === '/checkout' || path === '/gateway') {
    const params = new URLSearchParams(window.location.search);
    return { route: 'gateway', orderId: params.get('orderId') };
  }
  if (path === '/deposit') {
    return { route: 'deposit', orderId: null };
  }
  if (path === '/download') {
    return { route: 'download', orderId: null };
  }
  return { route: 'app', orderId: null };
}

export default function App() {
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [user, setUser] = useState<UserProfile | null>(null);
  const [plans, setPlans] = useState<InvestmentPlan[]>([]);
  const [booting, setBooting] = useState(true);
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [routeState, setRouteState] = useState(getRouteState);

  const [depositInitialAmount, setDepositInitialAmount] = useState<number | undefined>(undefined);

  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [groupOpen, setGroupOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [telegramPromptOpen, setTelegramPromptOpen] = useState(true);

  useEffect(() => {
    const handlePop = () => {
      setRouteState(getRouteState());
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const plansRes = await api.getPlans();
        if (active) setPlans(plansRes.plans);

        if (token) {
          const meRes = await api.getMe();
          if (active) setUser(meRes.user);
        }
      } catch {
        setStoredToken(null);
        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setBooting(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [token]);

  const handleAuthSuccess = (newToken: string, profile: UserProfile) => {
    setStoredToken(newToken);
    setToken(newToken);
    setUser(profile);
    setTelegramPromptOpen(true);
  };

  const handleLogout = () => {
    setStoredToken(null);
    setToken(null);
    setUser(null);
    setActiveTab('home');
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
      setRouteState({ route: 'app', orderId: null });
    }
  };

  const openFullScreenDeposit = (presetAmount?: number) => {
    setDepositInitialAmount(presetAmount);
    window.history.pushState({ page: 'deposit' }, '', '/deposit');
    setRouteState({ route: 'deposit', orderId: null });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const openGatewayPage = (orderId: string) => {
    const targetUrl = `/cashier?orderId=${encodeURIComponent(orderId)}`;
    window.history.pushState({ orderId }, '', targetUrl);
    setRouteState({ route: 'gateway', orderId });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const openDownloadPage = () => {
    window.history.pushState({ page: 'download' }, '', '/download');
    setRouteState({ route: 'download', orderId: null });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  useEffect(() => {
    if (routeState.route === 'gateway') {
      document.title = 'GoPay Cashier';
    } else if (routeState.route === 'deposit') {
      document.title = 'ডিপোজিট — DMG MORI';
    } else if (routeState.route === 'download') {
      document.title = 'DMG MORI অ্যাপ ডাউনলোড';
    } else {
      document.title = 'DMG MORI — দৈনিক আয় ও ভিআইপি প্ল্যান';
    }
  }, [routeState.route]);

  const returnToMainApp = () => {
    window.history.pushState({}, '', '/');
    setRouteState({ route: 'app', orderId: null });
    api
      .getMe()
      .then((res) => setUser(res.user))
      .catch(() => undefined);
  };

  if (routeState.route === 'download') {
    return <AppDownloadPage onBack={returnToMainApp} />;
  }

  if (booting) {
    return (
      <div className="min-h-screen bg-[#f4f6f9] flex items-center justify-center">
        <div className="w-9 h-9 border-4 border-[#163375]/20 border-t-[#163375] rounded-full animate-spin" />
      </div>
    );
  }

  if (routeState.route === 'gateway' && routeState.orderId && token) {
    return (
      <GoPayGatewayPage
        orderId={routeState.orderId}
        onPaymentComplete={(updatedUser) => setUser(updatedUser)}
        onReturnToMerchant={returnToMainApp}
      />
    );
  }

  if (!user || !token) {
    return <LoginView onSuccess={handleAuthSuccess} />;
  }

  if (routeState.route === 'deposit') {
    return (
      <DepositPage
        user={user}
        initialAmount={depositInitialAmount}
        onBack={returnToMainApp}
        onLaunchGateway={openGatewayPage}
      />
    );
  }

  const desktopNavItems: { id: MainTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'হোম', icon: <Home className="w-4 h-4" /> },
    { id: 'invitation', label: 'আমন্ত্রণ', icon: <UserPlus className="w-4 h-4" /> },
    { id: 'plan', label: 'প্ল্যান', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'team', label: 'টিম', icon: <Users className="w-4 h-4" /> },
    { id: 'my', label: 'আমার', icon: <User className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#f4f6f9]">
      <div className="max-w-[1200px] mx-auto lg:px-6 lg:py-6 lg:grid lg:grid-cols-12 lg:gap-6">
        <aside className="hidden lg:flex lg:col-span-3 flex-col gap-4 sticky top-6 self-start">
          <div className="bg-white rounded-3xl p-5 shadow-[0_6px_24px_rgba(15,23,42,0.05)] space-y-5">
            <div>
              <p className="text-xs font-extrabold text-[#163375] tracking-wider">
                DMG MORI
              </p>
              <p className="text-2xl font-extrabold text-[#163375] tabular-nums mt-1">
                ৳ {user.balance.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 tabular-nums mt-0.5">+880 {user.phone}</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => openFullScreenDeposit()}
                className="h-10 rounded-full bg-[#00AA13] hover:bg-[#009210] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowDownCircle className="w-3.5 h-3.5" />
                <span>ডিপোজিট</span>
              </button>
              <button
                type="button"
                onClick={() => setWithdrawOpen(true)}
                className="h-10 rounded-full bg-[#163375] hover:bg-[#102658] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowUpCircle className="w-3.5 h-3.5" />
                <span>উত্তোলন</span>
              </button>
            </div>

            <nav className="space-y-1 pt-2 border-t border-slate-100">
              {desktopNavItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full h-11 px-4 rounded-2xl flex items-center gap-3 text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-[#163375] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        <main className="lg:col-span-9 max-w-[460px] lg:max-w-none mx-auto w-full">
          {activeTab === 'home' && (
            <HomeView
              user={user}
              plans={plans}
              onUserUpdate={setUser}
              onOpenRecharge={openFullScreenDeposit}
              onOpenWithdrawal={() => setWithdrawOpen(true)}
              onOpenGroup={() => setGroupOpen(true)}
              onOpenSupport={() => setSupportOpen(true)}
            />
          )}
          {activeTab === 'invitation' && <InvitationView user={user} />}
          {activeTab === 'plan' && (
            <PlanView
              user={user}
              plans={plans}
              onUserUpdate={setUser}
              onOpenRecharge={openFullScreenDeposit}
            />
          )}
          {activeTab === 'team' && <TeamView user={user} />}
          {activeTab === 'my' && (
            <MyView
              user={user}
              onOpenRecharge={() => openFullScreenDeposit()}
              onOpenWithdrawal={() => setWithdrawOpen(true)}
              onOpenPlans={() => setActiveTab('plan')}
              onOpenDownload={openDownloadPage}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>

      <BottomNav activeTab={activeTab} onSelect={setActiveTab} />

      <TelegramJoinModal
        open={telegramPromptOpen}
        onClose={() => setTelegramPromptOpen(false)}
      />

      <WithdrawalModal
        open={withdrawOpen}
        user={user}
        onClose={() => setWithdrawOpen(false)}
        onSuccess={setUser}
      />
      <GroupModal open={groupOpen} onClose={() => setGroupOpen(false)} />
      <SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} />
      <OfflineIndicator />
    </div>
  );
}
