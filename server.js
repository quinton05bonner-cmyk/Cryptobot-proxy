// CryptoBot Proxy — forwards requests to Coinbase's public API
// and adds CORS headers so the PWA (running in a browser) can call it.
//
// Deploy this to Railway.app (free) and your PWA will use it instead
// of calling Coinbase directly.

const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors()); // allow requests from any origin (your PWA)

const COINBASE_BASE = 'https://api.exchange.coinbase.com';

// Simple in-memory cache to avoid hammering Coinbase and to survive
// brief rate-limit hiccups gracefully.
const cache = new Map();
const CACHE_MS = 2000; // 2 second cache — matches the bot's tick rate

async function cachedFetch(url) {
  const now = Date.now();
  const hit = cache.get(url);
  if (hit && now - hit.time < CACHE_MS) {
    return hit.data;
  }
  const res = await fetch(url, {
    headers: { 'User-Agent': 'cryptobot-proxy/1.0' },
  });
  if (!res.ok) {
    throw new Error(`Coinbase responded ${res.status}`);
  }
  const data = await res.json();
  cache.set(url, { time: now, data });
  return data;
}

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'CryptoBot proxy is running' });
});

// GET /products — full list of tradeable pairs
app.get('/products', async (req, res) => {
  try {
    const data = await cachedFetch(`${COINBASE_BASE}/products`);
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

// GET /products/:pair/ticker — live price for one pair
app.get('/products/:pair/ticker', async (req, res) => {
  try {
    const data = await cachedFetch(`${COINBASE_BASE}/products/${req.params.pair}/ticker`);
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

// GET /products/:pair/stats — 24h stats (used for volume ranking)
app.get('/products/:pair/stats', async (req, res) => {
  try {
    const data = await cachedFetch(`${COINBASE_BASE}/products/${req.params.pair}/stats`);
    res.json(data);
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`CryptoBot proxy listening on port ${PORT}`);
});
