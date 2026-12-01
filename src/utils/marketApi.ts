import {
  DepthLevel,
  INITIAL_MARKETS,
  MarketInfo,
  MarketSymbol,
  SealedExecution,
  formatCompactUsd,
} from './protocol';

const HYPERLIQUID_INFO_URL = 'https://api.hyperliquid.xyz/info';
const COINGECKO_SIMPLE_URL =
  'https://api.coingecko.com/api/v3/simple/price?ids=hyperliquid,bitcoin,ethereum,solana&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true';

export interface HyperliquidUniverseItem {
  name: string;
}

export interface HyperliquidAssetCtx {
  funding: string;
  openInterest: string;
  prevDayPx: string;
  dayNtlVlm: string;
  markPx: string;
  midPx: string | null;
}

export interface HyperliquidL2Level {
  px: string;
  sz: string;
  n: number;
}

export interface HyperliquidL2BookResponse {
  coin: string;
  time: number;
  levels: [HyperliquidL2Level[], HyperliquidL2Level[]];
}

export interface HyperliquidTradeItem {
  coin: string;
  side: 'A' | 'B';
  px: string;
  sz: string;
  time: number;
  hash: string;
  tid: number;
}

export interface CoinGeckoPriceResponse {
  hyperliquid?: { usd: number; usd_24h_vol?: number; usd_24h_change?: number };
  bitcoin?: { usd: number; usd_24h_vol?: number; usd_24h_change?: number };
  ethereum?: { usd: number; usd_24h_vol?: number; usd_24h_change?: number };
  solana?: { usd: number; usd_24h_vol?: number; usd_24h_change?: number };
}

const TARGET_SYMBOLS: MarketSymbol[] = ['HYPE', 'BTC', 'ETH', 'SOL'];

export function inferPriceDecimals(price: number): number {
  if (price >= 10_000) return 1;
  if (price >= 500) return 2;
  return 3;
}

export function parseHyperliquidMarkets(
  meta: { universe: HyperliquidUniverseItem[] },
  ctxs: HyperliquidAssetCtx[],
  latencyMs: number,
  previousMarkets: MarketInfo[] = INITIAL_MARKETS
): MarketInfo[] {
  return TARGET_SYMBOLS.map((symbol) => {
    const base = previousMarkets.find((m) => m.symbol === symbol) ?? INITIAL_MARKETS[0];
    const idx = meta.universe.findIndex((item) => item.name === symbol);
    const ctx = idx >= 0 ? ctxs[idx] : undefined;

    if (!ctx) return base;

    const midOrMark = Number(ctx.midPx ?? ctx.markPx);
    const prevDayPx = Number(ctx.prevDayPx);
    const dayNtlVlm = Number(ctx.dayNtlVlm);
    const openInterestUnits = Number(ctx.openInterest);
    const funding = Number(ctx.funding);

    if (!Number.isFinite(midOrMark) || midOrMark <= 0) return base;

    const change24h =
      Number.isFinite(prevDayPx) && prevDayPx > 0
        ? Number((((midOrMark - prevDayPx) / prevDayPx) * 100).toFixed(2))
        : base.change24h;

    const openInterestUsd =
      Number.isFinite(openInterestUnits) && openInterestUnits > 0
        ? Math.round(openInterestUnits * midOrMark)
        : base.openInterestUsd;

    const volumeFormatted =
      Number.isFinite(dayNtlVlm) && dayNtlVlm > 0
        ? formatCompactUsd(dayNtlVlm)
        : base.darkPoolVolume24h;

    const hypeLiquidityUsd = openInterestUsd > 0 ? openInterestUsd : base.hypeLiquidityUsd;
    const montraLiquidityUsd = Math.round(hypeLiquidityUsd * 0.34);

    return {
      ...base,
      price: midOrMark,
      change24h,
      darkPoolVolume24h: volumeFormatted,
      hypeLiquidityUsd,
      montraLiquidityUsd,
      openInterestUsd,
      fundingRatePct: Number.isFinite(funding) ? Number((funding * 100).toFixed(4)) : base.fundingRatePct,
      hypeL1LatencyMs: Math.max(4, Math.min(99, Math.round(latencyMs))),
      elysiumLatencyMs: Math.max(6, Math.min(120, Math.round(latencyMs + 2))),
      decimals: inferPriceDecimals(midOrMark),
      isLive: true,
    };
  });
}

export function parseCoinGeckoFallback(
  data: CoinGeckoPriceResponse,
  latencyMs: number,
  previousMarkets: MarketInfo[] = INITIAL_MARKETS
): MarketInfo[] {
  const idMap: Record<MarketSymbol, keyof CoinGeckoPriceResponse> = {
    HYPE: 'hyperliquid',
    BTC: 'bitcoin',
    ETH: 'ethereum',
    SOL: 'solana',
  };

  return previousMarkets.map((market) => {
    const entry = data[idMap[market.symbol]];
    if (!entry || !Number.isFinite(entry.usd) || entry.usd <= 0) {
      return market;
    }

    return {
      ...market,
      price: entry.usd,
      change24h:
        typeof entry.usd_24h_change === 'number'
          ? Number(entry.usd_24h_change.toFixed(2))
          : market.change24h,
      darkPoolVolume24h:
        typeof entry.usd_24h_vol === 'number' && entry.usd_24h_vol > 0
          ? formatCompactUsd(entry.usd_24h_vol)
          : market.darkPoolVolume24h,
      hypeL1LatencyMs: Math.max(8, Math.round(latencyMs)),
      decimals: inferPriceDecimals(entry.usd),
      isLive: true,
    };
  });
}

export function parseHyperliquidL2Book(
  book: HyperliquidL2BookResponse,
  decimals: number
): { asks: DepthLevel[]; bids: DepthLevel[]; spreadBps: number } {
  const rawBids = book.levels?.[0] ?? [];
  const rawAsks = book.levels?.[1] ?? [];

  const topBids = rawBids.slice(0, 4).map((lvl) => {
    const price = Number(Number(lvl.px).toFixed(decimals));
    const hypeSize = Number(Number(lvl.sz).toFixed(2));
    const montraSize = Number((hypeSize * 0.34).toFixed(2));
    return {
      price,
      hypeSize,
      montraSize,
      totalUsd: (hypeSize + montraSize) * price,
      orderCount: lvl.n,
    };
  });

  const topAsks = rawAsks
    .slice(0, 4)
    .map((lvl) => {
      const price = Number(Number(lvl.px).toFixed(decimals));
      const hypeSize = Number(Number(lvl.sz).toFixed(2));
      const montraSize = Number((hypeSize * 0.34).toFixed(2));
      return {
        price,
        hypeSize,
        montraSize,
        totalUsd: (hypeSize + montraSize) * price,
        orderCount: lvl.n,
      };
    })
    .reverse();

  let spreadBps = 0.4;
  if (rawAsks[0] && rawBids[0]) {
    const bestAsk = Number(rawAsks[0].px);
    const bestBid = Number(rawBids[0].px);
    const mid = (bestAsk + bestBid) / 2;
    if (mid > 0 && bestAsk >= bestBid) {
      spreadBps = Number((((bestAsk - bestBid) / mid) * 10_000).toFixed(2));
    }
  }

  return { asks: topAsks, bids: topBids, spreadBps };
}

export function parseHyperliquidTrades(
  trades: HyperliquidTradeItem[],
  symbol: MarketSymbol,
  latencyMs: number
): SealedExecution[] {
  return trades.slice(0, 6).map((t) => {
    const price = Number(t.px);
    const size = Number(t.sz);
    const date = new Date(t.time);
    const time = Number.isNaN(date.getTime()) ? '--:--:--' : date.toTimeString().slice(0, 8);
    const rawHash = t.hash && t.hash !== '0x0000000000000000000000000000000000000000000000000000000000000000'
      ? `${t.hash.slice(0, 6)}...${t.hash.slice(-4)}`
      : `tid:${String(t.tid).slice(-6)}`;

    return {
      id: `hl-${symbol}-${t.tid}`,
      time,
      pair: `${symbol} / USDC`,
      side: t.side === 'B' ? 'BUY' : 'SELL',
      size,
      price,
      notionalUsd: Number((price * size).toFixed(2)),
      venue: 'HYPERLIQUID L1',
      latencyMs: Math.max(4, Math.round(latencyMs)),
      savedBps: 4.5,
      zkProof: rawHash,
    };
  });
}

export async function fetchLiveMarkets(previousMarkets: MarketInfo[]): Promise<{
  markets: MarketInfo[];
  source: 'HYPERLIQUID_L1' | 'COINGECKO' | 'CACHE';
  latencyMs: number;
  syncedAt: string;
}> {
  const start = performance.now();
  try {
    const res = await fetch(HYPERLIQUID_INFO_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'metaAndAssetCtxs' }),
      signal: AbortSignal.timeout(5500),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = (await res.json()) as [{ universe: HyperliquidUniverseItem[] }, HyperliquidAssetCtx[]];
    const latencyMs = Math.round(performance.now() - start);

    const markets = parseHyperliquidMarkets(payload[0], payload[1], latencyMs, previousMarkets);
    return {
      markets,
      source: 'HYPERLIQUID_L1',
      latencyMs,
      syncedAt: new Date().toTimeString().slice(0, 8),
    };
  } catch {
    try {
      const cgStart = performance.now();
      const res = await fetch(COINGECKO_SIMPLE_URL, { signal: AbortSignal.timeout(5500) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = (await res.json()) as CoinGeckoPriceResponse;
      const latencyMs = Math.round(performance.now() - cgStart);
      return {
        markets: parseCoinGeckoFallback(payload, latencyMs, previousMarkets),
        source: 'COINGECKO',
        latencyMs,
        syncedAt: new Date().toTimeString().slice(0, 8),
      };
    } catch {
      return {
        markets: previousMarkets,
        source: 'CACHE',
        latencyMs: 0,
        syncedAt: new Date().toTimeString().slice(0, 8),
      };
    }
  }
}

export async function fetchLiveBookAndTrades(
  symbol: MarketSymbol,
  decimals: number
): Promise<{
  asks: DepthLevel[];
  bids: DepthLevel[];
  spreadBps: number;
  trades: SealedExecution[];
  latencyMs: number;
} | null> {
  const start = performance.now();
  try {
    const [bookRes, tradesRes] = await Promise.all([
      fetch(HYPERLIQUID_INFO_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'l2Book', coin: symbol }),
        signal: AbortSignal.timeout(5500),
      }),
      fetch(HYPERLIQUID_INFO_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'recentTrades', coin: symbol }),
        signal: AbortSignal.timeout(5500),
      }),
    ]);

    if (!bookRes.ok || !tradesRes.ok) return null;

    const [bookJson, tradesJson] = (await Promise.all([
      bookRes.json(),
      tradesRes.json(),
    ])) as [HyperliquidL2BookResponse, HyperliquidTradeItem[]];

    const latencyMs = Math.round(performance.now() - start);
    const parsedBook = parseHyperliquidL2Book(bookJson, decimals);
    const trades = parseHyperliquidTrades(tradesJson, symbol, latencyMs);

    return {
      asks: parsedBook.asks,
      bids: parsedBook.bids,
      spreadBps: parsedBook.spreadBps,
      trades,
      latencyMs,
    };
  } catch {
    return null;
  }
}
