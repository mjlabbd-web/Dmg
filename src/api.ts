import type { DepositOrder, InvestmentPlan, UserProfile, WalletMethod } from './types';

const TOKEN_KEY = 'bb_invest_session_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error((data as { error?: string }).error || 'Request failed') as Error & {
      code?: string;
    };
    err.code = (data as { code?: string }).code;
    throw err;
  }
  return data as T;
}

export const api = {
  getPlans: () => request<{ plans: InvestmentPlan[] }>('/api/plans'),

  register: (payload: { phone: string; password: string; inviteCode?: string }) =>
    request<{ token: string; user: UserProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { phone: string; password: string }) =>
    request<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMe: () => request<{ user: UserProfile }>('/api/me'),

  updatePassword: (payload: { currentPassword: string; newPassword: string }) =>
    request<{ ok: boolean }>('/api/auth/password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  createDepositOrder: (payload: { amount: number; method: WalletMethod }) =>
    request<{
      order: DepositOrder;
      agentWallets: Record<WalletMethod, string>;
      gatewayUrl: string;
    }>('/api/deposits/create', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getDepositOrder: (orderId: string) =>
    request<{
      order: DepositOrder;
      agentWallets: Record<WalletMethod, string>;
      merchantName: string;
      userPhone: string;
    }>(`/api/deposits/${encodeURIComponent(orderId)}`),

  confirmDepositOrder: (
    orderId: string,
    payload: { method: WalletMethod; senderPhone: string; trxId: string }
  ) =>
    request<{ order: DepositOrder; user: UserProfile }>(
      `/api/deposits/${encodeURIComponent(orderId)}/confirm`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),

  buyPlan: (planId: string) =>
    request<{ user: UserProfile }>('/api/investments/buy', {
      method: 'POST',
      body: JSON.stringify({ planId }),
    }),

  claimInvestment: (id: string) =>
    request<{ claimedAmount: number; user: UserProfile }>(
      `/api/investments/${encodeURIComponent(id)}/claim`,
      { method: 'POST' }
    ),

  withdraw: (payload: {
    amount: number;
    method: WalletMethod;
    accountNumber: string;
    password: string;
  }) =>
    request<{ user: UserProfile }>('/api/withdrawals', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  spinLottery: (useBalance = false) =>
    request<{
      prizeIndex: number;
      prizeLabel: string;
      prizeAmount: number;
      user: UserProfile;
    }>('/api/lottery/spin', {
      method: 'POST',
      body: JSON.stringify({ useBalance }),
    }),
};
