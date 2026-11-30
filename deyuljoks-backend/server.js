import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_PASSWORD) {
  console.error('ERROR: ADMIN_PASSWORD belum diatur di file .env');
  process.exit(1);
}

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin tidak diizinkan oleh CORS'));
    },
  })
);
app.use(express.json());

const TOKEN_SECRET = process.env.SESSION_SECRET || ADMIN_PASSWORD;
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
let adminWaNumber = '085810542005';

let orders = [
  {
    id: 'DY-701',
    user: 'Rian***',
    category: 'WARRIOR_EPIC',
    matches: 5,
    service: 'Joki Akun',
    total: 13500,
    status: 'Completed',
    time: '10 min ago',
    phone: '0812****8891',
    loginVia: 'Moonton',
    heroDifficulty: 'NONE',
    requestedHero: '-',
    role: 'Fleksibel',
  },
  {
    id: 'DY-702',
    user: 'Bagas***',
    category: 'LEGEND',
    matches: 10,
    service: 'Mabar (Main Bareng)',
    total: 50000,
    status: 'On Process',
    time: '20 min ago',
    phone: '0857****1102',
    loginVia: 'VK',
    heroDifficulty: 'NONE',
    requestedHero: '-',
    role: 'Gold Lane',
  },
  {
    id: 'DY-703',
    user: 'Dicky***',
    category: 'MYTHIC_IMMORTAL',
    matches: 7,
    service: 'Joki Akun',
    total: 49000,
    status: 'Completed',
    time: '1 hour ago',
    phone: '0896****4432',
    loginVia: 'Moonton',
    heroDifficulty: 'NONE',
    requestedHero: '-',
    role: 'Jungle',
  },
];

function signAdminToken() {
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: Date.now() + TOKEN_TTL_MS })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function verifyAdminToken(token) {
  if (typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return false;

  const [payload, signature] = parts;
  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return data.role === 'admin' && typeof data.exp === 'number' && Date.now() < data.exp;
  } catch {
    return false;
  }
}

function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!verifyAdminToken(token)) {
    return res.status(401).json({ ok: false, message: 'Akses ditolak. Silakan login admin.' });
  }
  next();
}

app.get('/', (req, res) => {
  return res.json({ ok: true, service: 'DEYULJOKS MLBB Backend', status: 'online' });
});

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body || {};

  if (typeof password !== 'string' || password.length === 0) {
    return res.status(400).json({ ok: false, message: 'Password wajib diisi.' });
  }

  const inputBuf = Buffer.from(password);
  const secretBuf = Buffer.from(ADMIN_PASSWORD);
  const isMatch =
    inputBuf.length === secretBuf.length &&
    crypto.timingSafeEqual(inputBuf, secretBuf);

  if (!isMatch) {
    return res.status(401).json({ ok: false, message: 'Password salah.' });
  }

  const token = signAdminToken();

  return res.json({ ok: true, token });
});

app.post('/api/admin/logout', requireAdminAuth, (req, res) => {
  return res.json({ ok: true });
});

app.get('/api/admin/session', requireAdminAuth, (req, res) => {
  return res.json({ ok: true, authenticated: true });
});

app.get('/api/public-data', (req, res) => {
  return res.json({
    ok: true,
    orders,
    adminWaNumber,
  });
});

app.post('/api/orders', (req, res) => {
  const payload = req.body || {};
  const matches = Math.max(1, parseInt(payload.matches, 10) || 1);
  const total = Math.max(0, parseInt(payload.total, 10) || 0);

  const newOrder = {
    id: `DY-${Math.floor(700 + Math.random() * 300)}`,
    user: String(payload.user || 'User***').slice(0, 20),
    category: String(payload.category || 'WARRIOR_EPIC'),
    matches,
    service: String(payload.service || 'Joki Akun'),
    total,
    status: 'Pending',
    time: 'Baru saja',
    phone: String(payload.phone || '08****0000').slice(0, 20),
    loginVia: String(payload.loginVia || 'Moonton'),
    heroDifficulty: String(payload.heroDifficulty || 'NONE'),
    requestedHero: String(payload.requestedHero || '-').slice(0, 80),
    role: String(payload.role || 'Fleksibel'),
  };

  orders = [newOrder, ...orders];
  return res.status(201).json({ ok: true, order: newOrder });
});

app.post('/api/admin/orders', requireAdminAuth, (req, res) => {
  const payload = req.body || {};
  const matches = Math.max(1, parseInt(payload.matches, 10) || 1);
  const total = Math.max(0, parseInt(payload.total, 10) || 0);

  const newOrder = {
    id: `DY-${Math.floor(700 + Math.random() * 300)}`,
    user: String(payload.user || 'AdminOrder').slice(0, 20),
    category: String(payload.category || 'WARRIOR_EPIC'),
    matches,
    service: 'Joki Akun',
    total,
    status: 'Pending',
    time: 'Baru saja',
    phone: '0812****0000',
    loginVia: 'Moonton',
    heroDifficulty: 'NONE',
    requestedHero: '-',
    role: 'Fleksibel',
  };

  orders = [newOrder, ...orders];
  return res.status(201).json({ ok: true, order: newOrder });
});

app.patch('/api/admin/orders/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const allowedStatus = ['Pending', 'On Process', 'Completed'];

  if (!allowedStatus.includes(status)) {
    return res.status(400).json({ ok: false, message: 'Status tidak valid.' });
  }

  let updated = null;
  orders = orders.map((item) => {
    if (item.id === id) {
      updated = { ...item, status };
      return updated;
    }
    return item;
  });

  if (!updated) {
    return res.status(404).json({ ok: false, message: 'Order tidak ditemukan.' });
  }

  return res.json({ ok: true, order: updated });
});

app.delete('/api/admin/orders/:id', requireAdminAuth, (req, res) => {
  const { id } = req.params;
  const beforeLen = orders.length;
  orders = orders.filter((item) => item.id !== id);

  if (orders.length === beforeLen) {
    return res.status(404).json({ ok: false, message: 'Order tidak ditemukan.' });
  }

  return res.json({ ok: true });
});

app.put('/api/admin/wa', requireAdminAuth, (req, res) => {
  const { whatsappAdminNumber } = req.body || {};
  if (!whatsappAdminNumber || !String(whatsappAdminNumber).trim()) {
    return res.status(400).json({ ok: false, message: 'Nomor WA tidak boleh kosong.' });
  }
  adminWaNumber = String(whatsappAdminNumber).trim();
  return res.json({ ok: true, adminWaNumber });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`DEYULJOKS MLBB Backend berjalan di http://localhost:${PORT}`);
  });
}

export default app;