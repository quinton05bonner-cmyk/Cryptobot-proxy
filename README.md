# CryptoBot Proxy

A tiny server that sits between your CryptoBot PWA and Coinbase's public API.
It exists purely to fix CORS — Coinbase blocks direct calls from browsers,
but allows calls from servers. This proxy is the server in between.

## Deploy to Railway (free, ~5 minutes)

1. Go to https://railway.app and sign up (free, no credit card needed for the free tier)
2. Click **New Project** → **Deploy from GitHub repo**
   - If you don't have a GitHub account, instead choose **Empty Project**,
     then drag-and-drop this whole `cryptobot-proxy` folder onto the canvas,
     or use Railway's CLI (see below)
3. Once deployed, Railway gives you a public URL like:
   `https://cryptobot-proxy-production-xxxx.up.railway.app`
4. Copy that URL — you'll paste it into the PWA's settings

## Deploy via Railway CLI (alternative, no GitHub needed)

```bash
npm install -g @railway/cli
cd cryptobot-proxy
railway login
railway init
railway up
```

Railway will print your live URL when it's done.

## Test it worked

Open your proxy URL in a browser and add `/products/BTC-USD/ticker` to the end:
```
https://your-proxy-url.up.railway.app/products/BTC-USD/ticker
```
You should see JSON with a live BTC price. If you see that, it's working.

## Connect it to your PWA

1. Open the CryptoBot app
2. Go to the **Bot** tab → tap the **Market Data** card
3. Paste your Railway URL into the proxy field and tap Save
4. Tap **Retry** — it should now show "✓ Live · watching 30 coins"

## Cost

Railway's free tier includes $5/month of usage credit, which is more than
enough for this lightweight proxy running 24/7. No credit card required
to start.
