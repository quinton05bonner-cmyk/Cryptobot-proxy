const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
const cache = new Map();
const CACHE_MS = 3000;
async function cachedFetch(url) {
  const now = Date.now();
  const hit = cache.get(url);
  if (hit && now - hit.time < CACHE_MS) return hit.data;
  const res = await fetch(url, {
    headers: {'User-Agent':'cryptobot-proxy/2.0','Accept':'application/json'},
    signal: AbortSignal.timeout(8000)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  cache.set(url, {time:now, data});
  return data;
}
app.get('/', (req,res) => res.json({status:'ok',message:'CryptoBot proxy is running',version:'2.0'}));
app.get('/products', async (req,res) => {
  try { res.json(await cachedFetch('https://api.exchange.coinbase.com/products')); }
  catch(e) { res.status(502).json({error:e.message}); }
});
app.get('/products/:pair/ticker', async (req,res) => {
  const pair = req.params.pair;
  try {
    const data = await cachedFetch(`https://api.coinbase.com/api/v3/brokerage/market/products/${pair}/ticker?limit=1`);
    const price = data.trades?.[0]?.price || data.best_bid || null;
    if (price) return res.json({price, time: new Date().toISOString()});
    throw new Error('No price');
  } catch(e1) {
    try { res.json(await cachedFetch(`https://api.exchange.coinbase.com/products/${pair}/ticker`)); }
    catch(e2) { res.status(502).json({error:e2.message}); }
  }
});
app.get('/products/:pair/stats', async (req,res) => {
  try { res.json(await cachedFetch(`https://api.exchange.coinbase.com/products/${req.params.pair}/stats`)); }
  catch(e) { res.status(502).json({error:e.message}); }
});
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`CryptoBot proxy v2.0 on port ${PORT}`));
