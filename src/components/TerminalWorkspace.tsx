import React, { useMemo } from 'react';
import {
  Shield,
  Zap,
  Layers,
  Lock,
  ArrowRightLeft,
  Award,
  Activity,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  DepthLevel,
  MarketInfo,
  MarketSymbol,
  OrderSide,
  OrderType,
  PrivacyMode,
  SealedOrder,
  SealedExecution,
  calculateStealthRoute,
  formatCompactUsd,
  formatUsdPrice,
  generateSimulatedDepth,
} from '../utils/protocol';

interface TerminalWorkspaceProps {
  markets: MarketInfo[];
  selectedSymbol: MarketSymbol;
  onSelectMarket: (symbol: MarketSymbol) => void;
  side: OrderSide;
  onChangeSide: (side: OrderSide) => void;
  orderType: OrderType;
  onChangeOrderType: (type: OrderType) => void;
  privacyMode: PrivacyMode;
  onChangePrivacyMode: (mode: PrivacyMode) => void;
  sizeInput: string;
  onChangeSizeInput: (val: string) => void;
  priceInput: string;
  onChangePriceInput: (val: string) => void;
  formError: string | null;
  orders: SealedOrder[];
  executions: SealedExecution[];
  liveBook: { asks: DepthLevel[]; bids: DepthLevel[]; spreadBps: number } | null;
  feedSource: 'HYPERLIQUID_L1' | 'COINGECKO' | 'CACHE';
  lastSyncedAt: string;
  claimableSeal: number;
  claimedSeal: number;
  isConnected: boolean;
  onSubmitSealedOrder: () => void;
  onRouteViaElysium: () => void;
  onClaimSealRebates: () => void;
  onSimulateFill: () => void;
}

export const TerminalWorkspace: React.FC<TerminalWorkspaceProps> = ({
  markets,
  selectedSymbol,
  onSelectMarket,
  side,
  onChangeSide,
  orderType,
  onChangeOrderType,
  privacyMode,
  onChangePrivacyMode,
  sizeInput,
  onChangeSizeInput,
  priceInput,
  onChangePriceInput,
  formError,
  orders,
  executions,
  liveBook,
  feedSource,
  lastSyncedAt,
  claimableSeal,
  claimedSeal,
  isConnected,
  onSubmitSealedOrder,
  onRouteViaElysium,
  onClaimSealRebates,
  onSimulateFill,
}) => {
  const activeMarket = useMemo(
    () => markets.find((m) => m.symbol === selectedSymbol) ?? markets[0],
    [markets, selectedSymbol]
  );

  const depth = useMemo(() => {
    if (liveBook && liveBook.asks.length > 0 && liveBook.bids.length > 0) {
      return liveBook;
    }
    const fallback = generateSimulatedDepth(activeMarket);
    return { ...fallback, spreadBps: activeMarket.spreadBps };
  }, [liveBook, activeMarket]);

  const parsedSize = Number(sizeInput) > 0 ? Number(sizeInput) : 0;
  const parsedPrice = Number(priceInput) > 0 ? Number(priceInput) : activeMarket.price;

  const routePreview = useMemo(
    () => calculateStealthRoute(activeMarket, parsedSize, parsedPrice, side, privacyMode),
    [activeMarket, parsedSize, parsedPrice, side, privacyMode]
  );

  const maxDepthUsd = useMemo(() => {
    const all = [...depth.asks, ...depth.bids];
    return Math.max(...all.map((d) => d.totalUsd), 1);
  }, [depth]);

  const applyPresetSize = (pct: number) => {
    const baseSizes: Record<MarketSymbol, number> = {
      HYPE: 250,
      BTC: 2.0,
      ETH: 24,
      SOL: 180,
    };
    const raw = baseSizes[activeMarket.symbol] * pct;
    const formatted = activeMarket.symbol === 'BTC' ? raw.toFixed(2) : raw.toFixed(1);
    onChangeSizeInput(formatted);
  };

  const totalCombinedLiquidity = activeMarket.hypeLiquidityUsd + activeMarket.montraLiquidityUsd;
  const hypePoolPct = Math.round((activeMarket.hypeLiquidityUsd / totalCombinedLiquidity) * 100);
  const montraPoolPct = 100 - hypePoolPct;

  const sourceLabel =
    feedSource === 'HYPERLIQUID_L1'
      ? 'LIVE FEED: HYPERLIQUID L1'
      : feedSource === 'COINGECKO'
      ? 'LIVE FEED: COINGECKO SPOT'
      : 'BASELINE SNAPSHOT';

  return (
    <main id="terminal" className="w-full bg-[#070a0d] px-5 md:px-[35px] py-10 md:py-14 space-y-10">
      {/* Section 01: Markets Strip */}
      <section id="markets" aria-label="Supported Markets" className="space-y-4 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1b2430] pb-4">
          <div>
            <p className="font-mono-tabular text-[11px] tracking-[0.14em] text-[#14f195] uppercase">
              01 // STEALTH LIQUIDITY MARKETS
            </p>
            <h2 className="font-graphik text-[22px] md:text-[26px] text-white mt-1">
              HYPE &amp; Montra Unified Orderbooks
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-mono-tabular text-[12px] text-slate-400">
            <span>{sourceLabel}</span>
            <span className="text-[#14f195]">SYNCED {lastSyncedAt}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {markets.map((market) => {
            const isSelected = market.symbol === selectedSymbol;
            const isPositive = market.change24h >= 0;
            return (
              <button
                key={market.symbol}
                type="button"
                onClick={() => onSelectMarket(market.symbol)}
                aria-pressed={isSelected}
                className={`text-left p-4 border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#0e1319] border-[#14f195]'
                    : 'bg-[#0e1319]/70 border-[#1b2430] hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tabular text-[13px] font-semibold text-white">
                    {market.pair}
                  </span>
                  <span
                    className={`font-mono-tabular text-[11px] px-1.5 py-0.5 ${
                      isPositive
                        ? 'text-[#14f195] bg-[#14f195]/10'
                        : 'text-rose-400 bg-rose-500/10'
                    }`}
                  >
                    {isPositive ? '+' : ''}
                    {market.change24h.toFixed(2)}%
                  </span>
                </div>

                <div className="mt-2.5 flex items-baseline justify-between">
                  <span className="font-mono-tabular text-[22px] font-medium text-white">
                    {formatUsdPrice(market.price, market.decimals)}
                  </span>
                  <span className="font-mono-tabular text-[11px] text-slate-400">
                    {market.hypeL1LatencyMs}ms
                  </span>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#1b2430] flex items-center justify-between font-mono-tabular text-[11px] text-slate-400">
                  <span>24H VOL: {market.darkPoolVolume24h}</span>
                  <span className="text-slate-300">
                    OI: {formatCompactUsd(market.openInterestUsd)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 02: Core 3-Column Terminal Workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Column 1: Private Dark Pool Order Ticket */}
        <div
          id="dark-pool"
          className="lg:col-span-4 bg-[#0e1319] border border-[#1b2430] flex flex-col scroll-mt-24"
        >
          <div className="px-5 py-4 border-b border-[#1b2430] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#14f195]" />
              <h3 className="font-mono-tabular text-[13px] font-semibold text-white uppercase tracking-wide">
                Submit Sealed Order
              </h3>
            </div>
            <span className="font-mono-tabular text-[11px] text-slate-400">
              {activeMarket.pair}
            </span>
          </div>

          <div className="p-5 flex-1 flex flex-col gap-4">
            {/* BUY / SELL Toggle */}
            <div className="grid grid-cols-2 border border-[#1b2430] bg-[#070a0d]">
              <button
                type="button"
                onClick={() => onChangeSide('BUY')}
                className={`py-2.5 font-mono-tabular text-[12px] font-semibold transition-colors cursor-pointer ${
                  side === 'BUY'
                    ? 'bg-[#14f195] text-[#070a0d]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                BUY / LONG
              </button>
              <button
                type="button"
                onClick={() => onChangeSide('SELL')}
                className={`py-2.5 font-mono-tabular text-[12px] font-semibold transition-colors cursor-pointer ${
                  side === 'SELL'
                    ? 'bg-rose-500 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                SELL / SHORT
              </button>
            </div>

            {/* Order Type */}
            <div>
              <span className="block font-mono-tabular text-[11px] text-slate-400 uppercase mb-1.5">
                Execution Mode
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['STEALTH_LIMIT', 'TWAP_SEALED', 'ICEBERG'] as OrderType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onChangeOrderType(type)}
                    className={`py-2 px-2 font-mono-tabular text-[10px] border transition-colors cursor-pointer ${
                      orderType === type
                        ? 'border-[#14f195] bg-[#14f195]/10 text-[#14f195]'
                        : 'border-[#1b2430] bg-[#070a0d] text-slate-400 hover:text-white'
                    }`}
                  >
                    {type.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="order-size-input"
                  className="font-mono-tabular text-[11px] text-slate-400 uppercase"
                >
                  Size ({activeMarket.symbol})
                </label>
                <div className="flex items-center gap-1">
                  {[0.25, 0.5, 0.75, 1].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => applyPresetSize(pct)}
                      className="font-mono-tabular text-[10px] px-1.5 py-0.5 bg-[#070a0d] border border-[#1b2430] text-slate-400 hover:text-[#14f195] hover:border-[#14f195]/50 cursor-pointer"
                    >
                      {pct === 1 ? 'MAX' : `${pct * 100}%`}
                    </button>
                  ))}
                </div>
              </div>
              <div className="relative">
                <input
                  id="order-size-input"
                  type="number"
                  min="0"
                  step="any"
                  value={sizeInput}
                  onChange={(e) => onChangeSizeInput(e.target.value)}
                  className="w-full bg-[#070a0d] border border-[#1b2430] focus:border-[#14f195] outline-none px-3.5 py-2.5 font-mono-tabular text-[14px] text-white pr-16"
                  placeholder="0.00"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-mono-tabular text-[11px] text-slate-400">
                  {activeMarket.symbol}
                </span>
              </div>
            </div>

            {/* Limit Price Input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="order-price-input"
                  className="font-mono-tabular text-[11px] text-slate-400 uppercase"
                >
                  Sealed Limit Price (USDC)
                </label>
                <button
                  type="button"
                  onClick={() => onChangePriceInput(activeMarket.price.toFixed(activeMarket.decimals))}
                  className="font-mono-tabular text-[10px] px-1.5 py-0.5 bg-[#070a0d] border border-[#1b2430] text-[#14f195] hover:border-[#14f195] cursor-pointer"
                >
                  MID ({formatUsdPrice(activeMarket.price, activeMarket.decimals)})
                </button>
              </div>
              <div className="relative">
                <input
                  id="order-price-input"
                  type="number"
                  min="0"
                  step="any"
                  value={priceInput}
                  onChange={(e) => onChangePriceInput(e.target.value)}
                  className="w-full bg-[#070a0d] border border-[#1b2430] focus:border-[#14f195] outline-none px-3.5 py-2.5 font-mono-tabular text-[14px] text-white pr-16"
                  placeholder="0.00"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 font-mono-tabular text-[11px] text-slate-400">
                  USDC
                </span>
              </div>
            </div>

            {/* Privacy Shield */}
            <div>
              <span className="block font-mono-tabular text-[11px] text-slate-400 uppercase mb-1.5">
                Stealth Routing Protocol
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangePrivacyMode('ZK_COMMIT')}
                  className={`py-2 px-3 border font-mono-tabular text-[11px] flex items-center justify-center gap-1.5 cursor-pointer ${
                    privacyMode === 'ZK_COMMIT'
                      ? 'border-[#14f195] bg-[#14f195]/10 text-[#14f195]'
                      : 'border-[#1b2430] bg-[#070a0d] text-slate-400 hover:text-white'
                  }`}
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>ZK-Commit</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangePrivacyMode('SPLIT_ROUTE')}
                  className={`py-2 px-3 border font-mono-tabular text-[11px] flex items-center justify-center gap-1.5 cursor-pointer ${
                    privacyMode === 'SPLIT_ROUTE'
                      ? 'border-[#14f195] bg-[#14f195]/10 text-[#14f195]'
                      : 'border-[#1b2430] bg-[#070a0d] text-slate-400 hover:text-white'
                  }`}
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span>HYPE + Montra</span>
                </button>
              </div>
            </div>

            {/* Route Preview Box */}
            <div className="p-3.5 bg-[#070a0d] border border-[#1b2430] space-y-2 font-mono-tabular text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Estimated Notional</span>
                <span className="text-white">{formatUsdPrice(routePreview.notionalUsd)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Venue Split</span>
                <span className="text-[#14f195]">
                  {routePreview.hypeSharePct}% HYPE / {routePreview.montraSharePct}% MONTRA
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">MEV / Slippage Saved</span>
                <span className="text-white">
                  {routePreview.estimatedSavingsBps} bps ({formatUsdPrice(routePreview.estimatedSavingsUsd)})
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#1b2430] pt-2">
                <span className="text-slate-400">Est. $SEAL Rebate</span>
                <span className="text-[#14f195]">+{routePreview.sealRebateEarned.toFixed(2)} $SEAL</span>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="px-3 py-2 bg-rose-500/10 border border-rose-500/40 font-mono-tabular text-[12px] text-rose-300"
              >
                {formError}
              </div>
            )}

            {/* Operational CTA Buttons */}
            <div className="mt-auto pt-1 grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={onSubmitSealedOrder}
                className="w-full bg-[#14f195] hover:bg-[#3ef5a8] text-[#070a0d] font-manrope font-semibold text-[13px] py-3 px-4 transition-colors cursor-pointer uppercase tracking-wide"
              >
                Submit Sealed Order
              </button>
              <button
                type="button"
                onClick={onRouteViaElysium}
                className="w-full bg-[#070a0d] border border-[#14f195]/60 hover:border-[#14f195] hover:bg-[#14f195]/10 text-[#14f195] font-mono-tabular text-[12px] py-2.5 px-4 transition-colors cursor-pointer uppercase tracking-wide flex items-center justify-center gap-2"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Route via Elysium</span>
              </button>
            </div>
          </div>
        </div>

        {/* Column 2: Live Liquidity Depth & Venue Latency Matrix */}
        <div
          id="routing"
          className="lg:col-span-4 bg-[#0e1319] border border-[#1b2430] flex flex-col scroll-mt-24"
        >
          <div className="px-5 py-4 border-b border-[#1b2430] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#14f195]" />
              <h3 className="font-mono-tabular text-[13px] font-semibold text-white uppercase tracking-wide">
                Live L2 Depth &amp; Latency
              </h3>
            </div>
            <span className="font-mono-tabular text-[11px] text-[#14f195]">
              SPREAD {depth.spreadBps} BPS
            </span>
          </div>

          <div className="p-5 flex-1 flex flex-col gap-5">
            {/* Venue Metrics Cards */}
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2.5 bg-[#070a0d] border border-[#1b2430]">
                <div className="font-mono-tabular text-[10px] text-slate-400">ELYSIUM API</div>
                <div className="font-mono-tabular text-[15px] text-[#14f195] font-semibold mt-0.5">
                  {activeMarket.elysiumLatencyMs}ms
                </div>
              </div>
              <div className="p-2.5 bg-[#070a0d] border border-[#1b2430]">
                <div className="font-mono-tabular text-[10px] text-slate-400">HYPE L1</div>
                <div className="font-mono-tabular text-[15px] text-white font-semibold mt-0.5">
                  {activeMarket.hypeL1LatencyMs}ms
                </div>
              </div>
              <div className="p-2.5 bg-[#070a0d] border border-[#1b2430]">
                <div className="font-mono-tabular text-[10px] text-slate-400">1H FUNDING</div>
                <div className="font-mono-tabular text-[15px] text-white font-semibold mt-0.5">
                  {activeMarket.fundingRatePct.toFixed(4)}%
                </div>
              </div>
            </div>

            {/* Combined Depth Split Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono-tabular text-[11px]">
                <span className="text-slate-300">
                  HYPE OI: {formatCompactUsd(activeMarket.hypeLiquidityUsd)} ({hypePoolPct}%)
                </span>
                <span className="text-slate-400">
                  MONTRA: {formatCompactUsd(activeMarket.montraLiquidityUsd)} ({montraPoolPct}%)
                </span>
              </div>
              <div className="w-full h-2 bg-[#070a0d] border border-[#1b2430] flex overflow-hidden">
                <div
                  className="h-full bg-[#14f195]"
                  style={{ width: `${hypePoolPct}%` }}
                />
                <div
                  className="h-full bg-slate-500"
                  style={{ width: `${montraPoolPct}%` }}
                />
              </div>
            </div>

            {/* Live Orderbook Depth */}
            <div className="flex-1 flex flex-col justify-between bg-[#070a0d] border border-[#1b2430] p-3">
              <div className="grid grid-cols-4 text-[10px] font-mono-tabular text-slate-500 pb-2 border-b border-[#1b2430]">
                <span>PRICE</span>
                <span className="text-right">HYPE L2</span>
                <span className="text-right">MONTRA</span>
                <span className="text-right">TOTAL</span>
              </div>

              {/* Asks */}
              <div className="py-1.5 space-y-1">
                {depth.asks.map((level) => {
                  const pct = Math.min(100, Math.round((level.totalUsd / maxDepthUsd) * 100));
                  return (
                    <button
                      key={`ask-${level.price}`}
                      type="button"
                      onClick={() => onChangePriceInput(level.price.toFixed(activeMarket.decimals))}
                      className="relative w-full grid grid-cols-4 items-center py-1 px-1 font-mono-tabular text-[11px] hover:bg-rose-500/10 cursor-pointer text-left"
                    >
                      <span
                        className="absolute right-0 top-0 bottom-0 bg-rose-500/10 pointer-events-none"
                        style={{ width: `${pct}%` }}
                      />
                      <span className="relative text-rose-400">
                        {formatUsdPrice(level.price, activeMarket.decimals)}
                      </span>
                      <span className="relative text-right text-slate-300">{level.hypeSize}</span>
                      <span className="relative text-right text-slate-400">{level.montraSize}</span>
                      <span className="relative text-right text-slate-300">
                        {formatCompactUsd(level.totalUsd)}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Mid Spread */}
              <div className="my-1.5 py-2 px-2 bg-[#0e1319] border-y border-[#1b2430] flex items-center justify-between font-mono-tabular text-[12px]">
                <span className="text-slate-400">LIVE MID</span>
                <span className="text-white font-semibold">
                  {formatUsdPrice(activeMarket.price, activeMarket.decimals)}
                </span>
                <span className="text-[#14f195] text-[11px]">HYPERLIQUID L1</span>
              </div>

              {/* Bids */}
              <div className="py-1.5 space-y-1">
                {depth.bids.map((level) => {
                  const pct = Math.min(100, Math.round((level.totalUsd / maxDepthUsd) * 100));
                  return (
                    <button
                      key={`bid-${level.price}`}
                      type="button"
                      onClick={() => onChangePriceInput(level.price.toFixed(activeMarket.decimals))}
                      className="relative w-full grid grid-cols-4 items-center py-1 px-1 font-mono-tabular text-[11px] hover:bg-[#14f195]/10 cursor-pointer text-left"
                    >
                      <span
                        className="absolute right-0 top-0 bottom-0 bg-[#14f195]/10 pointer-events-none"
                        style={{ width: `${pct}%` }}
                      />
                      <span className="relative text-[#14f195]">
                        {formatUsdPrice(level.price, activeMarket.decimals)}
                      </span>
                      <span className="relative text-right text-slate-300">{level.hypeSize}</span>
                      <span className="relative text-right text-slate-400">{level.montraSize}</span>
                      <span className="relative text-right text-slate-300">
                        {formatCompactUsd(level.totalUsd)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Column 3: $SEAL Rebates & Sealed Orders */}
        <div
          id="rebates"
          className="lg:col-span-4 bg-[#0e1319] border border-[#1b2430] flex flex-col scroll-mt-24"
        >
          <div className="px-5 py-4 border-b border-[#1b2430] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#14f195]" />
              <h3 className="font-mono-tabular text-[13px] font-semibold text-white uppercase tracking-wide">
                $SEAL Rebates &amp; Orders
              </h3>
            </div>
            <span className="font-mono-tabular text-[11px] text-slate-400">
              {isConnected ? 'WALLET ACTIVE' : 'PREVIEW MODE'}
            </span>
          </div>

          <div className="p-5 flex-1 flex flex-col gap-5">
            {/* Rebate Vault Box */}
            <div className="p-4 bg-[#070a0d] border border-[#1b2430] space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono-tabular text-[11px] text-slate-400 uppercase">
                    Claimable $SEAL Rebates
                  </span>
                  <div className="font-mono-tabular text-[26px] font-semibold text-[#14f195] mt-0.5">
                    {claimableSeal.toFixed(2)} <span className="text-[14px] text-white">$SEAL</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-mono-tabular text-[11px] text-slate-400 uppercase">
                    Claimed Total
                  </span>
                  <div className="font-mono-tabular text-[14px] text-slate-200 mt-1">
                    {claimedSeal.toFixed(2)} $SEAL
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onClaimSealRebates}
                className="w-full bg-[#14f195]/15 border border-[#14f195] hover:bg-[#14f195] hover:text-[#070a0d] text-[#14f195] font-mono-tabular text-[12px] font-semibold py-2.5 px-4 transition-colors cursor-pointer uppercase tracking-wide"
              >
                Claim $SEAL Rebates
              </button>
            </div>

            {/* Sealed Orders Queue */}
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-2.5">
                <span className="font-mono-tabular text-[11px] text-slate-400 uppercase">
                  Sealed Order Queue ({orders.length})
                </span>
                <button
                  type="button"
                  onClick={onSimulateFill}
                  className="font-mono-tabular text-[11px] px-2.5 py-1 bg-[#070a0d] border border-[#14f195]/60 text-[#14f195] hover:bg-[#14f195] hover:text-[#070a0d] transition-colors cursor-pointer"
                >
                  Simulate Fill
                </button>
              </div>

              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="p-3 bg-[#070a0d] border border-[#1b2430] space-y-1.5"
                  >
                    <div className="flex items-center justify-between font-mono-tabular text-[12px]">
                      <div className="flex items-center gap-2">
                        <span
                          className={
                            order.side === 'BUY' ? 'text-[#14f195] font-semibold' : 'text-rose-400 font-semibold'
                          }
                        >
                          {order.side}
                        </span>
                        <span className="text-white">{order.pair}</span>
                      </div>
                      <span
                        className={`flex items-center gap-1 text-[10px] px-1.5 py-0.5 ${
                          order.status === 'FILLED'
                            ? 'bg-[#14f195]/15 text-[#14f195]'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {order.status === 'FILLED' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {order.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between font-mono-tabular text-[11px] text-slate-300">
                      <span>
                        {order.size} {order.symbol} @ {formatUsdPrice(order.limitPrice)}
                      </span>
                      <span className="text-slate-400">{order.venueSplit}</span>
                    </div>

                    <div className="flex items-center justify-between font-mono-tabular text-[10px] text-slate-500 pt-1 border-t border-[#1b2430]">
                      <span>ZK: {order.zkHash}</span>
                      <span className="text-[#14f195]">+{order.sealRebate.toFixed(2)} $SEAL</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 03: Live Sealed Execution Feed */}
      <section
        id="execution-feed"
        className="bg-[#0e1319] border border-[#1b2430] scroll-mt-24"
        aria-label="Sealed Execution Feed"
      >
        <div className="px-5 py-4 border-b border-[#1b2430] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Activity className="w-4 h-4 text-[#14f195]" />
            <h3 className="font-mono-tabular text-[13px] font-semibold text-white uppercase tracking-wide">
              Live Market &amp; Sealed Executions
            </h3>
            <span className="font-mono-tabular text-[11px] text-slate-400">
              • HYPERLIQUID L1 TRADES &amp; ELYSIUM DARK POOL FILLS
            </span>
          </div>
          <span className="font-mono-tabular text-[11px] text-[#14f195]">
            {activeMarket.symbol} STREAM ACTIVE
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1b2430] bg-[#070a0d] font-mono-tabular text-[11px] text-slate-400 uppercase">
                <th className="py-3 px-4 font-medium">Time</th>
                <th className="py-3 px-4 font-medium">Market</th>
                <th className="py-3 px-4 font-medium">Side</th>
                <th className="py-3 px-4 font-medium text-right">Size</th>
                <th className="py-3 px-4 font-medium text-right">Exec Price</th>
                <th className="py-3 px-4 font-medium text-right">Notional</th>
                <th className="py-3 px-4 font-medium">Venue / Route</th>
                <th className="py-3 px-4 font-medium text-right">Latency</th>
                <th className="py-3 px-4 font-medium text-right">MEV Saved</th>
                <th className="py-3 px-4 font-medium text-right">Tx / Proof</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1b2430] font-mono-tabular text-[12px]">
              {executions.map((exec) => (
                <tr key={exec.id} className="hover:bg-[#131a22] transition-colors">
                  <td className="py-3 px-4 text-slate-400 whitespace-nowrap">{exec.time}</td>
                  <td className="py-3 px-4 text-white font-medium whitespace-nowrap">{exec.pair}</td>
                  <td
                    className={`py-3 px-4 font-semibold whitespace-nowrap ${
                      exec.side === 'BUY' ? 'text-[#14f195]' : 'text-rose-400'
                    }`}
                  >
                    {exec.side}
                  </td>
                  <td className="py-3 px-4 text-right text-slate-200 whitespace-nowrap">
                    {exec.size}
                  </td>
                  <td className="py-3 px-4 text-right text-white whitespace-nowrap">
                    {formatUsdPrice(exec.price, activeMarket.decimals)}
                  </td>
                  <td className="py-3 px-4 text-right text-slate-300 whitespace-nowrap">
                    {formatUsdPrice(exec.notionalUsd)}
                  </td>
                  <td className="py-3 px-4 text-slate-300 whitespace-nowrap">
                    {exec.venue}
                  </td>
                  <td className="py-3 px-4 text-right text-[#14f195] whitespace-nowrap">
                    {exec.latencyMs}ms
                  </td>
                  <td className="py-3 px-4 text-right text-[#14f195] whitespace-nowrap">
                    +{exec.savedBps} bps
                  </td>
                  <td className="py-3 px-4 text-right text-slate-400 whitespace-nowrap">
                    {exec.zkProof}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
};
