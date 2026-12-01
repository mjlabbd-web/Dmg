import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const TOKEN_SECRET = process.env.SESSION_SECRET || 'bestbuy-bd-invest-secret-key-2026';
const CLAIM_INTERVAL_MS = 24 * 60 * 60 * 1000;

interface InvestmentPlan {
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

interface ActiveInvestment {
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
}

interface DepositOrder {
  orderId: string;
  userId: string;
  amount: number;
  method: 'bKash' | 'Nagad' | 'Rocket';
  merchantWallet: string;
  senderPhone: string;
  trxId: string;
  status: 'pending' | 'completed' | 'expired';
  createdAt: string;
  expiresAt: string;
  completedAt: string | null;
}

interface WithdrawalRecord {
  id: string;
  userId: string;
  amount: number;
  fee: number;
  netAmount: number;
  method: 'bKash' | 'Nagad' | 'Rocket';
  accountNumber: string;
  status: 'processing' | 'completed';
  createdAt: string;
}

interface LotteryRecord {
  id: string;
  prizeLabel: string;
  prizeAmount: number;
  createdAt: string;
}

interface UserRecord {
  id: string;
  phone: string;
  passwordHash: string;
  passwordSalt: string;
  inviteCode: string;
  referredBy: string | null;
  balance: number;
  totalRecharge: number;
  totalWithdraw: number;
  totalIncome: number;
  lotteryTickets: number;
  createdAt: string;
  investments: ActiveInvestment[];
  lotteryHistory: LotteryRecord[];
}

interface DbSchema {
  users: UserRecord[];
  deposits: DepositOrder[];
  withdrawals: WithdrawalRecord[];
}

const VIP_PLANS: InvestmentPlan[] = [
  {
    id: 'vip-1',
    title: 'ভিআইপি ইনভেস্টর নং ১',
    subtitle: 'দৈনিক আয় এবং উত্তোলন',
    price: 550,
    dailyIncome: 65,
    cycleDays: 30,
    totalReturn: 1950,
    maxLimit: 20,
    image: '/assets/aistudio/images__1___15__4a3ef6fc.jpeg',
    tierLabel: 'LASERTEC 3000 CNC মেশিন',
  },
  {
    id: 'vip-2',
    title: 'ভিআইপি ইনভেস্টর নং ২',
    subtitle: 'দৈনিক আয় এবং উত্তোলন',
    price: 1200,
    dailyIncome: 150,
    cycleDays: 35,
    totalReturn: 5250,
    maxLimit: 15,
    image: '/assets/aistudio/images__1___13__e79123f0.jpeg',
    tierLabel: 'DMG MORI র‍্যালি রেস কার',
  },
  {
    id: 'vip-3',
    title: 'ভিআইপি ইনভেস্টর নং ৩',
    subtitle: 'দৈনিক আয় এবং উত্তোলন',
    price: 3000,
    dailyIncome: 410,
    cycleDays: 40,
    totalReturn: 16400,
    maxLimit: 10,
    image: '/assets/aistudio/788082-89153c79d5f775fad1177676f86774d8_c11ca090.jpg',
    tierLabel: 'DMG MORI ফর্মুলা ১ কার',
  },
  {
    id: 'vip-4',
    title: 'ভিআইপি ইনভেস্টর নং ৪',
    subtitle: 'দৈনিক আয় এবং উত্তোলন',
    price: 6500,
    dailyIncome: 950,
    cycleDays: 45,
    totalReturn: 42750,
    maxLimit: 8,
    image: '/assets/aistudio/images__1___14__41698c9a.jpeg',
    tierLabel: 'অটোমেটেড ম্যানুফ্যাকচারিং সিস্টেম',
  },
];

const AGENT_WALLETS: Record<'bKash' | 'Nagad' | 'Rocket', string> = {
  bKash: '01923948150',
  Nagad: '01923948150',
  Rocket: '01915774219',
};

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function normalizeBdPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('880') && digits.length === 13) {
    return digits.slice(3);
  }
  if (digits.startsWith('0') && digits.length === 11) {
    return digits.slice(1);
  }
  return digits;
}

function createToken(userId: string): string {
  const payload = Buffer.from(JSON.stringify({ uid: userId, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { uid: string };
    return decoded.uid || null;
  } catch {
    return null;
  }
}

function ensureDb(): DbSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const demoSalt = crypto.randomBytes(16).toString('hex');
    const demoUser: UserRecord = {
      id: 'usr_demo_001',
      phone: '1712345678',
      passwordHash: hashPassword('123456', demoSalt),
      passwordSalt: demoSalt,
      inviteCode: 'BB8801',
      referredBy: null,
      balance: 1550,
      totalRecharge: 1550,
      totalWithdraw: 0,
      totalIncome: 195,
      lotteryTickets: 2,
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      investments: [
        {
          id: 'inv_seed_1',
          planId: 'vip-1',
          planTitle: 'ভিআইপি ইনভেস্টর নং ১',
          price: 550,
          dailyIncome: 65,
          cycleDays: 30,
          daysClaimed: 3,
          totalEarned: 195,
          purchasedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
          lastClaimedAt: new Date(Date.now() - CLAIM_INTERVAL_MS - 3600000).toISOString(),
        },
      ],
      lotteryHistory: [],
    };
    const teamSeed1Salt = crypto.randomBytes(16).toString('hex');
    const teamSeed2Salt = crypto.randomBytes(16).toString('hex');
    const initialDb: DbSchema = {
      users: [
        demoUser,
        {
          id: 'usr_team_1',
          phone: '1855223344',
          passwordHash: hashPassword('123456', teamSeed1Salt),
          passwordSalt: teamSeed1Salt,
          inviteCode: 'BB4412',
          referredBy: 'BB8801',
          balance: 650,
          totalRecharge: 1200,
          totalWithdraw: 0,
          totalIncome: 150,
          lotteryTickets: 1,
          createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          investments: [],
          lotteryHistory: [],
        },
        {
          id: 'usr_team_2',
          phone: '1933445566',
          passwordHash: hashPassword('123456', teamSeed2Salt),
          passwordSalt: teamSeed2Salt,
          inviteCode: 'BB9021',
          referredBy: 'BB8801',
          balance: 550,
          totalRecharge: 550,
          totalWithdraw: 0,
          totalIncome: 65,
          lotteryTickets: 1,
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          investments: [],
          lotteryHistory: [],
        },
      ],
      deposits: [
        {
          orderId: 'GP202611280019',
          userId: 'usr_demo_001',
          amount: 1550,
          method: 'bKash',
          merchantWallet: AGENT_WALLETS.bKash,
          senderPhone: '01712345678',
          trxId: 'BKL9284MXP',
          status: 'completed',
          createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
          expiresAt: new Date(Date.now() - 86400000 * 3 + 900000).toISOString(),
          completedAt: new Date(Date.now() - 86400000 * 3 + 120000).toISOString(),
        },
      ],
      withdrawals: [],
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2));
    return initialDb;
  }
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  return JSON.parse(raw) as DbSchema;
}

function saveDb(db: DbSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function getAuthUser(req: express.Request, db: DbSchema): UserRecord | null {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const uid = verifyToken(token);
  if (!uid) return null;
  return db.users.find((u) => u.id === uid) || null;
}

function sanitizeUserResponse(user: UserRecord, db: DbSchema) {
  const deposits = db.deposits
    .filter((d) => d.userId === user.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const withdrawals = db.withdrawals
    .filter((w) => w.userId === user.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const level1 = db.users.filter((u) => u.referredBy === user.inviteCode);
  const level1Codes = new Set(level1.map((u) => u.inviteCode));
  const level2 = db.users.filter((u) => u.referredBy && level1Codes.has(u.referredBy));
  const level2Codes = new Set(level2.map((u) => u.inviteCode));
  const level3 = db.users.filter((u) => u.referredBy && level2Codes.has(u.referredBy));

  const mapMember = (m: UserRecord, level: number) => ({
    phone: `+880 ${m.phone.slice(0, 3)}****${m.phone.slice(-3)}`,
    level,
    totalRecharge: m.totalRecharge,
    joinedAt: m.createdAt,
  });

  const teamMembers = [
    ...level1.map((m) => mapMember(m, 1)),
    ...level2.map((m) => mapMember(m, 2)),
    ...level3.map((m) => mapMember(m, 3)),
  ];

  const teamCommission = Math.round(
    level1.reduce((s, u) => s + u.totalRecharge * 0.12, 0) +
      level2.reduce((s, u) => s + u.totalRecharge * 0.05, 0) +
      level3.reduce((s, u) => s + u.totalRecharge * 0.02, 0)
  );

  const investments = user.investments.map((inv) => {
    const plan = VIP_PLANS.find((p) => p.id === inv.planId);
    const referenceIso = inv.lastClaimedAt || inv.purchasedAt;
    const nextClaimAt = new Date(new Date(referenceIso).getTime() + CLAIM_INTERVAL_MS).toISOString();
    return {
      ...inv,
      planTitle: plan ? plan.title : inv.planTitle,
      nextClaimAt,
    };
  });

  return {
    id: user.id,
    phone: user.phone,
    inviteCode: user.inviteCode,
    balance: user.balance,
    totalRecharge: user.totalRecharge,
    totalWithdraw: user.totalWithdraw,
    totalIncome: user.totalIncome,
    lotteryTickets: user.lotteryTickets,
    createdAt: user.createdAt,
    investments,
    deposits,
    withdrawals,
    lotteryHistory: user.lotteryHistory,
    teamStats: {
      totalMembers: teamMembers.length,
      level1Count: level1.length,
      level2Count: level2.length,
      level3Count: level3.length,
      totalTeamRecharge:
        level1.reduce((s, u) => s + u.totalRecharge, 0) +
        level2.reduce((s, u) => s + u.totalRecharge, 0) +
        level3.reduce((s, u) => s + u.totalRecharge, 0),
      teamCommission,
      members: teamMembers,
    },
  };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/plans', (_req, res) => {
    res.json({ plans: VIP_PLANS });
  });

  app.post('/api/auth/register', (req, res) => {
    const { phone, password, inviteCode } = req.body as {
      phone?: string;
      password?: string;
      inviteCode?: string;
    };
    const normalized = normalizeBdPhone(phone || '');
    if (normalized.length < 9 || normalized.length > 11) {
      res.status(400).json({ error: 'সঠিক +880 ফোন নম্বর দিন (যেমন: 1712345678)।' });
      return;
    }
    if (!password || password.length < 4) {
      res.status(400).json({ error: 'পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।' });
      return;
    }

    const db = ensureDb();
    if (db.users.some((u) => u.phone === normalized)) {
      res.status(409).json({ error: 'এই নম্বর দিয়ে ইতিমধ্যেই অ্যাকাউন্ট খোলা আছে। অনুগ্রহ করে লগইন করুন।' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const code = `BB${Math.floor(1000 + Math.random() * 9000)}`;
    const validReferrer =
      inviteCode && db.users.some((u) => u.inviteCode.toUpperCase() === inviteCode.trim().toUpperCase())
        ? inviteCode.trim().toUpperCase()
        : null;

    const newUser: UserRecord = {
      id: `usr_${crypto.randomBytes(6).toString('hex')}`,
      phone: normalized,
      passwordHash: hashPassword(password, salt),
      passwordSalt: salt,
      inviteCode: code,
      referredBy: validReferrer,
      balance: 100,
      totalRecharge: 0,
      totalWithdraw: 0,
      totalIncome: 0,
      lotteryTickets: 1,
      createdAt: new Date().toISOString(),
      investments: [],
      lotteryHistory: [],
    };

    db.users.push(newUser);
    saveDb(db);

    const token = createToken(newUser.id);
    res.status(201).json({
      token,
      user: sanitizeUserResponse(newUser, db),
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { phone, password } = req.body as { phone?: string; password?: string };
    const normalized = normalizeBdPhone(phone || '');
    const db = ensureDb();
    const user = db.users.find((u) => u.phone === normalized);
    if (!user) {
      res.status(401).json({ error: 'এই ফোন নম্বরে কোনো অ্যাকাউন্ট পাওয়া যায়নি।' });
      return;
    }
    const checkHash = hashPassword(password || '', user.passwordSalt);
    if (checkHash !== user.passwordHash) {
      res.status(401).json({ error: 'ভুল পাসওয়ার্ড। অনুগ্রহ করে আবার চেষ্টা করুন।' });
      return;
    }

    const token = createToken(user.id);
    res.json({
      token,
      user: sanitizeUserResponse(user, db),
    });
  });

  app.get('/api/me', (req, res) => {
    const db = ensureDb();
    const user = getAuthUser(req, db);
    if (!user) {
      res.status(401).json({ error: 'অননুমোদিত প্রবেশ' });
      return;
    }
    res.json({ user: sanitizeUserResponse(user, db) });
  });

  app.post('/api/auth/password', (req, res) => {
    const db = ensureDb();
    const user = getAuthUser(req, db);
    if (!user) {
      res.status(401).json({ error: 'অননুমোদিত প্রবেশ' });
      return;
    }
    const { currentPassword, newPassword } = req.body as {
      currentPassword?: string;
      newPassword?: string;
    };
    if (!currentPassword || !newPassword || newPassword.length < 4) {
      res.status(400).json({ error: 'নতুন পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।' });
      return;
    }
    if (hashPassword(currentPassword, user.passwordSalt) !== user.passwordHash) {
      res.status(400).json({ error: 'বর্তমান পাসওয়ার্ড সঠিক নয়।' });
      return;
    }
    const newSalt = crypto.randomBytes(16).toString('hex');
    user.passwordSalt = newSalt;
    user.passwordHash = hashPassword(newPassword, newSalt);
    saveDb(db);
    res.json({ ok: true });
  });

  app.post('/api/deposits/create', (req, res) => {
    const db = ensureDb();
    const user = getAuthUser(req, db);
    if (!user) {
      res.status(401).json({ error: 'অননুমোদিত প্রবেশ' });
      return;
    }
    const { amount, method } = req.body as {
      amount?: number;
      method?: 'bKash' | 'Nagad' | 'Rocket';
    };
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount < 200 || numericAmount > 500000) {
      res.status(400).json({ error: 'ডিপোজিটের পরিমাণ ৳ ২০০ থেকে ৳ ৫০০,০০০-এর মধ্যে হতে হবে।' });
      return;
    }
    const selectedMethod: 'bKash' | 'Nagad' | 'Rocket' =
      method === 'Nagad' || method === 'Rocket' ? method : 'bKash';

    const orderId = `GP${Date.now().toString().slice(-8)}${Math.floor(100 + Math.random() * 900)}`;
    const now = Date.now();
    const order: DepositOrder = {
      orderId,
      userId: user.id,
      amount: Math.round(numericAmount),
      method: selectedMethod,
      merchantWallet: AGENT_WALLETS[selectedMethod],
      senderPhone: '',
      trxId: '',
      status: 'pending',
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + 15 * 60 * 1000).toISOString(),
      completedAt: null,
    };

    db.deposits.push(order);
    saveDb(db);

    res.status(201).json({
      order,
      agentWallets: AGENT_WALLETS,
      gatewayUrl: `/cashier?orderId=${orderId}`,
    });
  });

  app.get('/api/deposits/:orderId', (req, res) => {
    const db = ensureDb();
    const user = getAuthUser(req, db);
    if (!user) {
      res.status(401).json({ error: 'GoPay চেকআউট দেখতে অনুগ্রহ করে লগইন করুন।' });
      return;
    }
    const order = db.deposits.find(
      (d) => d.orderId === req.params.orderId && d.userId === user.id
    );
    if (!order) {
      res.status(404).json({ error: 'পেমেন্ট অর্ডারটি পাওয়া যায়নি।' });
      return;
    }
    res.json({
      order,
      agentWallets: AGENT_WALLETS,
      merchantName: 'DMG MORI ইনভেস্টমেন্ট',
      userPhone: `+880 ${user.phone}`,
    });
  });

  app.post('/api/deposits/:orderId/confirm', (req, res) => {
    const db = ensureDb();
    const user = getAuthUser(req, db);
    if (!user) {
      res.status(401).json({ error: 'অননুমোদিত প্রবেশ' });
      return;
    }
    const order = db.deposits.find(
      (d) => d.orderId === req.params.orderId && d.userId === user.id
    );
    if (!order) {
      res.status(404).json({ error: 'অর্ডার পাওয়া যায়নি।' });
      return;
    }
    if (order.status === 'completed') {
      res.json({ order, user: sanitizeUserResponse(user, db) });
      return;
    }

    const { method, senderPhone, trxId } = req.body as {
      method?: 'bKash' | 'Nagad' | 'Rocket';
      senderPhone?: string;
      trxId?: string;
    };

    const cleanSender = (senderPhone || `0${user.phone}`).replace(/\D/g, '');
    if (cleanSender.length < 10 || cleanSender.length > 13) {
      res.status(400).json({ error: 'সঠিক ১১ সংখ্যার প্রেরক ওয়ালেট নম্বর দিন (01XXXXXXXXX)।' });
      return;
    }

    const cleanTrx = (trxId || '').trim().toUpperCase();
    if (!/^[A-Z0-9]{6,16}$/.test(cleanTrx)) {
      res.status(400).json({ error: 'সঠিক ট্রানজেকশন আইডি (TrxID) দিন (যেমন: BKL84M92PX)।' });
      return;
    }

    if (db.deposits.some((d) => d.status === 'completed' && d.trxId === cleanTrx)) {
      res.status(409).json({ error: 'এই ট্রানজেকশন আইডি ইতিমধ্যেই ব্যবহৃত হয়েছে।' });
      return;
    }

    const chosenMethod: 'bKash' | 'Nagad' | 'Rocket' =
      method === 'Nagad' || method === 'Rocket' ? method : 'bKash';

    order.method = chosenMethod;
    order.merchantWallet = AGENT_WALLETS[chosenMethod];
    order.senderPhone = cleanSender;
    order.trxId = cleanTrx;
    order.status = 'completed';
    order.completedAt = new Date().toISOString();

    user.balance += order.amount;
    user.totalRecharge += order.amount;
    if (order.amount >= 550) {
      user.lotteryTickets += 1;
    }

    if (user.referredBy) {
      const refUser = db.users.find((u) => u.inviteCode === user.referredBy);
      if (refUser) {
        const bonus = Math.round(order.amount * 0.12);
        refUser.balance += bonus;
        refUser.totalIncome += bonus;
      }
    }

    saveDb(db);
    res.json({
      order,
      user: sanitizeUserResponse(user, db),
    });
  });

  app.post('/api/investments/buy', (req, res) => {
    const db = ensureDb();
    const user = getAuthUser(req, db);
    if (!user) {
      res.status(401).json({ error: 'অননুমোদিত প্রবেশ' });
      return;
    }
    const { planId } = req.body as { planId?: string };
    const plan = VIP_PLANS.find((p) => p.id === planId);
    if (!plan) {
      res.status(404).json({ error: 'বিনিয়োগ প্যাকেজটি পাওয়া যায়নি।' });
      return;
    }
    const ownedCount = user.investments.filter((i) => i.planId === plan.id).length;
    if (ownedCount >= plan.maxLimit) {
      res.status(400).json({ error: `এই প্যাকেজের সর্বোচ্চ সীমা (${plan.maxLimit}টি) পূর্ণ হয়েছে।` });
      return;
    }
    if (user.balance < plan.price) {
      res.status(400).json({
        error: `পর্যাপ্ত ব্যালেন্স নেই (বর্তমান ব্যালেন্স ৳ ${user.balance})। অনুগ্রহ করে GoPay দিয়ে ডিপোজিট করুন।`,
        code: 'INSUFFICIENT_BALANCE',
      });
      return;
    }

    user.balance -= plan.price;
    const newInv: ActiveInvestment = {
      id: `inv_${crypto.randomBytes(5).toString('hex')}`,
      planId: plan.id,
      planTitle: plan.title,
      price: plan.price,
      dailyIncome: plan.dailyIncome,
      cycleDays: plan.cycleDays,
      daysClaimed: 0,
      totalEarned: 0,
      purchasedAt: new Date().toISOString(),
      lastClaimedAt: null,
    };
    user.investments.unshift(newInv);
    saveDb(db);

    res.status(201).json({
      investment: newInv,
      user: sanitizeUserResponse(user, db),
    });
  });

  // Strict 24-hour cycle claim endpoint
  app.post('/api/investments/:id/claim', (req, res) => {
    const db = ensureDb();
    const user = getAuthUser(req, db);
    if (!user) {
      res.status(401).json({ error: 'অননুমোদিত প্রবেশ' });
      return;
    }
    const inv = user.investments.find((i) => i.id === req.params.id);
    if (!inv) {
      res.status(404).json({ error: 'সক্রিয় প্যাকেজ পাওয়া যায়নি।' });
      return;
    }
    if (inv.daysClaimed >= inv.cycleDays) {
      res.status(400).json({ error: 'এই প্যাকেজের মেয়াদ সম্পন্ন হয়েছে।' });
      return;
    }

    const referenceTime = new Date(inv.lastClaimedAt || inv.purchasedAt).getTime();
    const elapsed = Date.now() - referenceTime;
    if (elapsed < CLAIM_INTERVAL_MS) {
      const remainingMs = CLAIM_INTERVAL_MS - elapsed;
      const hrs = Math.floor(remainingMs / (1000 * 60 * 60));
      const mins = Math.ceil((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
      res.status(400).json({
        error: `প্রতি ২৪ ঘণ্টা পর পর ইনকাম ক্লেইম করা যাবে। পরবর্তী ক্লেইম: ${hrs} ঘণ্টা ${mins} মিনিট পর।`,
      });
      return;
    }

    inv.daysClaimed += 1;
    inv.totalEarned += inv.dailyIncome;
    inv.lastClaimedAt = new Date().toISOString();
    user.balance += inv.dailyIncome;
    user.totalIncome += inv.dailyIncome;

    saveDb(db);
    res.json({
      claimedAmount: inv.dailyIncome,
      user: sanitizeUserResponse(user, db),
    });
  });

  app.post('/api/withdrawals', (req, res) => {
    const db = ensureDb();
    const user = getAuthUser(req, db);
    if (!user) {
      res.status(401).json({ error: 'অননুমোদিত প্রবেশ' });
      return;
    }
    const { amount, method, accountNumber, password } = req.body as {
      amount?: number;
      method?: 'bKash' | 'Nagad' | 'Rocket';
      accountNumber?: string;
      password?: string;
    };

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount < 200) {
      res.status(400).json({ error: 'সর্বনিম্ন উত্তোলনের পরিমাণ ৳ ২০০।' });
      return;
    }
    if (numericAmount > user.balance) {
      res.status(400).json({ error: 'অ্যাকাউন্টে পর্যাপ্ত ব্যালেন্স নেই।' });
      return;
    }
    const cleanAcc = (accountNumber || '').replace(/\D/g, '');
    if (cleanAcc.length < 10 || cleanAcc.length > 13) {
      res.status(400).json({ error: 'সঠিক ১১ সংখ্যার বিকাশ/নগদ/রকেট নম্বর দিন।' });
      return;
    }
    if (!password || hashPassword(password, user.passwordSalt) !== user.passwordHash) {
      res.status(401).json({ error: 'লগইন পাসওয়ার্ড সঠিক নয়।' });
      return;
    }

    const chosenMethod: 'bKash' | 'Nagad' | 'Rocket' =
      method === 'Nagad' || method === 'Rocket' ? method : 'bKash';
    const fee = Math.round(numericAmount * 0.05);
    const netAmount = Math.round(numericAmount - fee);

    user.balance -= Math.round(numericAmount);
    user.totalWithdraw += Math.round(numericAmount);

    const record: WithdrawalRecord = {
      id: `WD${Date.now().toString().slice(-8)}`,
      userId: user.id,
      amount: Math.round(numericAmount),
      fee,
      netAmount,
      method: chosenMethod,
      accountNumber: cleanAcc,
      status: 'processing',
      createdAt: new Date().toISOString(),
    };
    db.withdrawals.push(record);
    saveDb(db);

    res.status(201).json({
      withdrawal: record,
      user: sanitizeUserResponse(user, db),
    });
  });

  app.post('/api/lottery/spin', (req, res) => {
    const db = ensureDb();
    const user = getAuthUser(req, db);
    if (!user) {
      res.status(401).json({ error: 'অননুমোদিত প্রবেশ' });
      return;
    }

    const useBalance = Boolean((req.body as { useBalance?: boolean })?.useBalance);
    if (user.lotteryTickets > 0) {
      user.lotteryTickets -= 1;
    } else if (useBalance && user.balance >= 20) {
      user.balance -= 20;
    } else {
      res.status(400).json({ error: 'কোনো ফ্রি টিকিট নেই। স্পিন করতে ৳ ২০ ব্যালেন্স প্রয়োজন।' });
      return;
    }

    const prizes = [
      { index: 0, label: '৳ ১০ বোনাস', amount: 10, weight: 35 },
      { index: 1, label: '৳ ২৫ বোনাস', amount: 25, weight: 25 },
      { index: 2, label: 'আবার চেষ্টা করুন', amount: 0, weight: 20 },
      { index: 3, label: '৳ ৫০ ক্যাশ', amount: 50, weight: 12 },
      { index: 4, label: '৳ ১০০ ক্যাশ', amount: 100, weight: 6 },
      { index: 5, label: '৳ ৫০০ জ্যাকপট', amount: 500, weight: 2 },
    ];
    const totalWeight = prizes.reduce((s, p) => s + p.weight, 0);
    let roll = Math.random() * totalWeight;
    let selected = prizes[0];
    for (const p of prizes) {
      roll -= p.weight;
      if (roll <= 0) {
        selected = p;
        break;
      }
    }

    if (selected.amount > 0) {
      user.balance += selected.amount;
      user.totalIncome += selected.amount;
    }

    const entry: LotteryRecord = {
      id: `lot_${crypto.randomBytes(4).toString('hex')}`,
      prizeLabel: selected.label,
      prizeAmount: selected.amount,
      createdAt: new Date().toISOString(),
    };
    user.lotteryHistory.unshift(entry);
    user.lotteryHistory = user.lotteryHistory.slice(0, 20);
    saveDb(db);

    res.json({
      prizeIndex: selected.index,
      prizeLabel: selected.label,
      prizeAmount: selected.amount,
      user: sanitizeUserResponse(user, db),
    });
  });

  app.get('/manifest.webmanifest', (_req, res) => {
    res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
    res.json({
      id: '/',
      name: 'DMG MORI',
      short_name: 'DMG MORI',
      description: 'DMG MORI অফিশিয়াল বিনিয়োগ অ্যাপ — দৈনিক আয়, ভিআইপি প্ল্যান ও GoPay ডিপোজিট।',
      theme_color: '#091736',
      background_color: '#091736',
      display: 'standalone',
      start_url: '/',
      scope: '/',
      icons: [
        {
          src: '/pwa-192x192.png',
          sizes: '192x192',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: '/pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any',
        },
        {
          src: '/pwa-maskable-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
