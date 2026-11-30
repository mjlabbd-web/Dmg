export type WalletMethod = 'bKash' | 'Nagad' | 'Rocket';

export interface InvestmentPlan {
  id: string;
  title: string;
  subtitle: string;
  price: number;
  dailyIncome: number;
  cycleDays: number;
  totalReturn: number;
  maxLimit: number;
  image: string;
  tierLabel: string;
}

export interface ActiveInvestment {
  id: string;
  planId: string;
  planTitle: string;
  price: number;
  dailyIncome: number;
  cycleDays: number;
  daysClaimed: number;
  totalEarned: number;
  purchasedAt: string;
  lastClaimedAt: string | null;
  nextClaimAt: string;
}

export interface DepositOrder {
  orderId: string;
  userId: string;
  amount: number;
  method: WalletMethod;
  merchantWallet: string;
  senderPhone: string;
  trxId: string;
  status: 'pending' | 'completed' | 'expired';
  createdAt: string;
  expiresAt: string;
  completedAt: string | null;
}

export interface WithdrawalRecord {
  id: string;
  userId: string;
  amount: number;
  fee: number;
  netAmount: number;
  method: WalletMethod;
  accountNumber: string;
  status: 'processing' | 'completed';
  createdAt: string;
}

export interface LotteryRecord {
  id: string;
  prizeLabel: string;
  prizeAmount: number;
  createdAt: string;
}

export interface TeamMember {
  phone: string;
  level: number;
  totalRecharge: number;
  joinedAt: string;
}

export interface TeamStats {
  totalMembers: number;
  level1Count: number;
  level2Count: number;
  level3Count: number;
  totalTeamRecharge: number;
  teamCommission: number;
  members: TeamMember[];
}

export interface UserProfile {
  id: string;
  phone: string;
  inviteCode: string;
  balance: number;
  totalRecharge: number;
  totalWithdraw: number;
  totalIncome: number;
  lotteryTickets: number;
  createdAt: string;
  investments: ActiveInvestment[];
  deposits: DepositOrder[];
  withdrawals: WithdrawalRecord[];
  lotteryHistory: LotteryRecord[];
  teamStats: TeamStats;
}
