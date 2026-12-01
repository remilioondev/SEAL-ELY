export type MarketSymbol = 'HYPE' | 'BTC' | 'ETH' | 'SOL';

export type OrderSide = 'BUY' | 'SELL';

export type OrderType = 'STEALTH_LIMIT' | 'TWAP_SEALED' | 'ICEBERG';

export type PrivacyMode = 'ZK_COMMIT' | 'SPLIT_ROUTE';

export type WalletProviderId = 'metamask' | 'rabby' | 'walletconnect' | 'phantom';

export interface WalletProviderOption {
  id: WalletProviderId;
  name: string;
  tag: string;
  address: string;
  initialHypeBalance: number;
}

export interface MarketInfo {
  symbol: MarketSymbol;
  pair: string;
  name: string;
  price: number;
  change24h: number;
  darkPoolVolume24h: string;
  hypeLiquidityUsd: number;
  montraLiquidityUsd: number;
  openInterestUsd: number;
  fundingRatePct: number;
  elysiumLatencyMs: number;
  montraLatencyMs: number;
  hypeL1LatencyMs: number;
  spreadBps: number;
  decimals: number;
  isLive?: boolean;
}

export interface DepthLevel {
  price: number;
  hypeSize: number;
  montraSize: number;
  totalUsd: number;
  orderCount?: number;
}

export interface SealedOrder {
  id: string;
  timestamp: string;
  pair: string;
  symbol: MarketSymbol;
  side: OrderSide;
  type: OrderType;
  size: number;
  limitPrice: number;
  notionalUsd: number;
  venueSplit: string;
  status: 'SEALED_PENDING' | 'ROUTING' | 'FILLED';
  zkHash: string;
  sealRebate: number;
}

export interface SealedExecution {
  id: string;
  time: string;
  pair: string;
  side: OrderSide;
  size: number;
  price: number;
  notionalUsd: number;
  venue: string;
  latencyMs: number;
  savedBps: number;
  zkProof: string;
  isUserExecution?: boolean;
}

export interface RouteBreakdown {
  notionalUsd: number;
  hypeSharePct: number;
  montraSharePct: number;
  estimatedSavingsBps: number;
  estimatedSavingsUsd: number;
  sealRebateEarned: number;
  effectivePrice: number;
}

export const WALLET_PROVIDERS: WalletProviderOption[] = [
  {
    id: 'metamask',
    name: 'MetaMask',
    tag: 'Browser Extension',
    address: '0x71C9...84E2',
    initialHypeBalance: 142.8,
  },
  {
    id: 'rabby',
    name: 'Rabby Wallet',
    tag: 'EVM Security',
    address: '0x71C9...84E2',
    initialHypeBalance: 184.5,
  },
  {
    id: 'walletconnect',
    name: 'WalletConnect',
    tag: 'Mobile & Hardware',
    address: '0x94A2...11D8',
    initialHypeBalance: 96.4,
  },
  {
    id: 'phantom',
    name: 'Phantom EVM',
    tag: 'Multi-Chain EVM',
    address: '0x3F8B...C904',
    initialHypeBalance: 215.0,
  },
];

// Real baseline snapshot from Hyperliquid L1 (automatically refreshed live on mount)
export const INITIAL_MARKETS: MarketInfo[] = [
  {
    symbol: 'HYPE',
    pair: 'HYPE / USDC',
    name: 'Hyperliquid Native',
    price: 67.85,
    change24h: 2.93,
    darkPoolVolume24h: '$565.98M',
    hypeLiquidityUsd: 1_296_700_000,
    montraLiquidityUsd: 425_000_000,
    openInterestUsd: 1_296_700_000,
    fundingRatePct: 0.00125,
    elysiumLatencyMs: 11,
    montraLatencyMs: 14,
    hypeL1LatencyMs: 9,
    spreadBps: 0.4,
    decimals: 3,
    isLive: false,
  },
  {
    symbol: 'BTC',
    pair: 'BTC / USDC',
    name: 'Bitcoin',
    price: 59460.0,
    change24h: -0.9,
    darkPoolVolume24h: '$4.41B',
    hypeLiquidityUsd: 2_275_800_000,
    montraLiquidityUsd: 910_000_000,
    openInterestUsd: 2_275_800_000,
    fundingRatePct: 0.00026,
    elysiumLatencyMs: 12,
    montraLatencyMs: 15,
    hypeL1LatencyMs: 10,
    spreadBps: 0.2,
    decimals: 1,
    isLive: false,
  },
  {
    symbol: 'ETH',
    pair: 'ETH / USDC',
    name: 'Ethereum',
    price: 1661.75,
    change24h: 0.38,
    darkPoolVolume24h: '$715.54M',
    hypeLiquidityUsd: 1_121_200_000,
    montraLiquidityUsd: 460_000_000,
    openInterestUsd: 1_121_200_000,
    fundingRatePct: 0.00125,
    elysiumLatencyMs: 11,
    montraLatencyMs: 13,
    hypeL1LatencyMs: 9,
    spreadBps: 0.6,
    decimals: 2,
    isLive: false,
  },
  {
    symbol: 'SOL',
    pair: 'SOL / USDC',
    name: 'Solana',
    price: 72.46,
    change24h: 1.55,
    darkPoolVolume24h: '$129.12M',
    hypeLiquidityUsd: 280_900_000,
    montraLiquidityUsd: 118_000_000,
    openInterestUsd: 280_900_000,
    fundingRatePct: 0.00125,
    elysiumLatencyMs: 10,
    montraLatencyMs: 14,
    hypeL1LatencyMs: 8,
    spreadBps: 0.8,
    decimals: 3,
    isLive: false,
  },
];

export const INITIAL_EXECUTIONS: SealedExecution[] = [
  {
    id: 'ex-init-1',
    time: '16:01:42',
    pair: 'HYPE / USDC',
    side: 'BUY',
    size: 145.0,
    price: 67.844,
    notionalUsd: 9837.38,
    venue: 'HYPERLIQUID L1',
    latencyMs: 9,
    savedBps: 4.2,
    zkProof: '0x6dc7...2ddf',
  },
  {
    id: 'ex-init-2',
    time: '16:01:28',
    pair: 'BTC / USDC',
    side: 'SELL',
    size: 0.85,
    price: 59459.5,
    notionalUsd: 50540.58,
    venue: 'HYPERLIQUID L1',
    latencyMs: 10,
    savedBps: 5.1,
    zkProof: '0x3b7e...90a1',
  },
  {
    id: 'ex-init-3',
    time: '16:01:05',
    pair: 'ETH / USDC',
    side: 'BUY',
    size: 18.5,
    price: 1661.75,
    notionalUsd: 30742.38,
    venue: 'HYPERLIQUID L1',
    latencyMs: 9,
    savedBps: 3.9,
    zkProof: '0x71d4...2e09',
  },
  {
    id: 'ex-init-4',
    time: '16:00:41',
    pair: 'SOL / USDC',
    side: 'BUY',
    size: 210.0,
    price: 72.456,
    notionalUsd: 15215.76,
    venue: 'HYPERLIQUID L1',
    latencyMs: 8,
    savedBps: 4.7,
    zkProof: '0x5c19...8b7f',
  },
];

export const INITIAL_ORDERS: SealedOrder[] = [
  {
    id: 'ord-901',
    timestamp: '16:00:12',
    pair: 'HYPE / USDC',
    symbol: 'HYPE',
    side: 'BUY',
    type: 'STEALTH_LIMIT',
    size: 120.0,
    limitPrice: 67.84,
    notionalUsd: 8140.8,
    venueSplit: '75% HYPE / 25% MONTRA',
    status: 'SEALED_PENDING',
    zkHash: '0x44f1...b820',
    sealRebate: 14.65,
  },
  {
    id: 'ord-900',
    timestamp: '15:54:04',
    pair: 'ETH / USDC',
    symbol: 'ETH',
    side: 'SELL',
    type: 'TWAP_SEALED',
    size: 4.5,
    limitPrice: 1661.8,
    notionalUsd: 7478.1,
    venueSplit: '71% HYPE / 29% MONTRA',
    status: 'FILLED',
    zkHash: '0x82c0...39f4',
    sealRebate: 13.46,
  },
];

export function formatUsdPrice(price: number, decimals = 2): string {
  return `$${price.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatCompactUsd(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `$${(amount / 1_000_000_000).toFixed(2)}B`;
  }
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(2)}M`;
  }
  if (amount >= 1_000) {
    return `$${(amount / 1_000).toFixed(1)}K`;
  }
  return `$${amount.toFixed(2)}`;
}

export function generateSimulatedDepth(market: MarketInfo): {
  asks: DepthLevel[];
  bids: DepthLevel[];
} {
  const step = market.price * 0.0005;
  const baseUnit = market.symbol === 'BTC' ? 1.4 : market.symbol === 'ETH' ? 18 : market.symbol === 'SOL' ? 140 : 120;

  const asks: DepthLevel[] = [];
  const bids: DepthLevel[] = [];

  for (let i = 4; i >= 1; i--) {
    const price = Number((market.price + step * i).toFixed(market.decimals));
    const hypeSize = Number((baseUnit * (0.75 + i * 0.28)).toFixed(2));
    const montraSize = Number((baseUnit * (0.35 + i * 0.14)).toFixed(2));
    asks.push({
      price,
      hypeSize,
      montraSize,
      totalUsd: (hypeSize + montraSize) * price,
    });
  }

  for (let i = 1; i <= 4; i++) {
    const price = Number((market.price - step * i).toFixed(market.decimals));
    const hypeSize = Number((baseUnit * (0.8 + i * 0.26)).toFixed(2));
    const montraSize = Number((baseUnit * (0.38 + i * 0.16)).toFixed(2));
    bids.push({
      price,
      hypeSize,
      montraSize,
      totalUsd: (hypeSize + montraSize) * price,
    });
  }

  return { asks, bids };
}

export function calculateStealthRoute(
  market: MarketInfo,
  size: number,
  limitPrice: number,
  side: OrderSide,
  privacyMode: PrivacyMode
): RouteBreakdown {
  const safeSize = Number.isFinite(size) && size > 0 ? size : 0;
  const safePrice = Number.isFinite(limitPrice) && limitPrice > 0 ? limitPrice : market.price;
  const notionalUsd = Number((safeSize * safePrice).toFixed(2));

  const totalPool = market.hypeLiquidityUsd + market.montraLiquidityUsd;
  const rawHypePct = Math.round((market.hypeLiquidityUsd / totalPool) * 100);
  const hypeSharePct = privacyMode === 'ZK_COMMIT' ? Math.min(78, Math.max(58, rawHypePct)) : rawHypePct;
  const montraSharePct = 100 - hypeSharePct;

  const sizeImpactFactor = Math.min(4.5, notionalUsd / 120_000);
  const estimatedSavingsBps = Number((4.8 + sizeImpactFactor + (privacyMode === 'ZK_COMMIT' ? 1.4 : 0.6)).toFixed(1));
  const estimatedSavingsUsd = Number(((notionalUsd * estimatedSavingsBps) / 10_000).toFixed(2));

  const sealRebateEarned = Number((notionalUsd * 0.0018).toFixed(2));

  const improvementRatio = estimatedSavingsBps / 10_000;
  const effectivePrice =
    side === 'BUY'
      ? Number((safePrice * (1 - improvementRatio * 0.4)).toFixed(market.decimals))
      : Number((safePrice * (1 + improvementRatio * 0.4)).toFixed(market.decimals));

  return {
    notionalUsd,
    hypeSharePct,
    montraSharePct,
    estimatedSavingsBps,
    estimatedSavingsUsd,
    sealRebateEarned,
    effectivePrice,
  };
}

export function validateOrderInput(sizeStr: string, priceStr: string): { valid: boolean; error?: string; size: number; price: number } {
  const size = Number(sizeStr);
  const price = Number(priceStr);

  if (!Number.isFinite(size) || size <= 0) {
    return { valid: false, error: 'Enter a valid order size greater than 0.', size: 0, price: 0 };
  }
  if (!Number.isFinite(price) || price <= 0) {
    return { valid: false, error: 'Enter a valid limit price greater than 0.', size: 0, price: 0 };
  }
  return { valid: true, size, price };
}

export function buildZkHash(seed: number): string {
  const hex = Math.abs(Math.floor(seed * 2654435761)).toString(16).padStart(8, '0');
  return `0x${hex.slice(0, 4)}...${hex.slice(-4)}`;
}

export function formatNowTime(): string {
  const now = new Date();
  return now.toTimeString().slice(0, 8);
}

export function createSealedOrderRecord(params: {
  market: MarketInfo;
  side: OrderSide;
  type: OrderType;
  size: number;
  limitPrice: number;
  privacyMode: PrivacyMode;
  status: 'SEALED_PENDING' | 'FILLED';
  seq: number;
}): { order: SealedOrder; execution?: SealedExecution; route: RouteBreakdown } {
  const route = calculateStealthRoute(params.market, params.size, params.limitPrice, params.side, params.privacyMode);
  const zkHash = buildZkHash(params.seq * 97 + params.size * 13 + params.limitPrice);
  const timestamp = formatNowTime();

  const order: SealedOrder = {
    id: `ord-${params.seq}`,
    timestamp,
    pair: params.market.pair,
    symbol: params.market.symbol,
    side: params.side,
    type: params.type,
    size: params.size,
    limitPrice: params.limitPrice,
    notionalUsd: Number(route.notionalUsd.toFixed(2)),
    venueSplit: `${route.hypeSharePct}% HYPE / ${route.montraSharePct}% MONTRA`,
    status: params.status,
    zkHash,
    sealRebate: route.sealRebateEarned,
  };

  let execution: SealedExecution | undefined;
  if (params.status === 'FILLED') {
    execution = {
      id: `ex-${params.seq}`,
      time: timestamp,
      pair: params.market.pair,
      side: params.side,
      size: params.size,
      price: route.effectivePrice,
      notionalUsd: Number((params.size * route.effectivePrice).toFixed(2)),
      venue: `HYPE ${route.hypeSharePct}% + MONTRA ${route.montraSharePct}%`,
      latencyMs: params.market.elysiumLatencyMs,
      savedBps: route.estimatedSavingsBps,
      zkProof: zkHash,
      isUserExecution: true,
    };
  }

  return { order, execution, route };
}
