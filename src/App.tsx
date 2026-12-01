import { useState, useCallback, useRef, useEffect } from 'react';
import {
  INITIAL_MARKETS,
  INITIAL_EXECUTIONS,
  INITIAL_ORDERS,
  DepthLevel,
  MarketInfo,
  MarketSymbol,
  OrderSide,
  OrderType,
  PrivacyMode,
  SealedOrder,
  SealedExecution,
  WalletProviderId,
  WalletProviderOption,
  validateOrderInput,
  createSealedOrderRecord,
  formatUsdPrice,
  formatNowTime,
} from './utils/protocol';
import { fetchLiveMarkets, fetchLiveBookAndTrades } from './utils/marketApi';
import { Navbar, ConnectedWalletState } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TerminalWorkspace } from './components/TerminalWorkspace';
import { WalletModal } from './components/WalletModal';
import { ToastStack, ToastItem } from './components/ToastStack';

const WALLET_GATE_NOTICE = 'Connect an Elysium wallet to submit or execute actions';

export default function App() {
  const [markets, setMarkets] = useState<MarketInfo[]>(INITIAL_MARKETS);
  const [selectedSymbol, setSelectedSymbol] = useState<MarketSymbol>('HYPE');
  const [side, setSide] = useState<OrderSide>('BUY');
  const [orderType, setOrderType] = useState<OrderType>('STEALTH_LIMIT');
  const [privacyMode, setPrivacyMode] = useState<PrivacyMode>('ZK_COMMIT');
  const [sizeInput, setSizeInput] = useState<string>('100');
  const [priceInput, setPriceInput] = useState<string>(INITIAL_MARKETS[0].price.toFixed(INITIAL_MARKETS[0].decimals));
  const [priceDirty, setPriceDirty] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [orders, setOrders] = useState<SealedOrder[]>(INITIAL_ORDERS);
  const [userExecutions, setUserExecutions] = useState<SealedExecution[]>([]);
  const [liveTrades, setLiveTrades] = useState<SealedExecution[]>(INITIAL_EXECUTIONS);
  const [liveBook, setLiveBook] = useState<{ asks: DepthLevel[]; bids: DepthLevel[]; spreadBps: number } | null>(null);
  const [feedSource, setFeedSource] = useState<'HYPERLIQUID_L1' | 'COINGECKO' | 'CACHE'>('CACHE');
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(formatNowTime());

  const [claimableSeal, setClaimableSeal] = useState<number>(248.5);
  const [claimedSeal, setClaimedSeal] = useState<number>(1120.0);

  const [wallet, setWallet] = useState<ConnectedWalletState | null>(null);
  const [walletModalOpen, setWalletModalOpen] = useState<boolean>(false);
  const [walletModalReason, setWalletModalReason] = useState<string | null>(null);
  const [connectingId, setConnectingId] = useState<WalletProviderId | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const seqRef = useRef<number>(902);
  const marketsRef = useRef<MarketInfo[]>(markets);
  marketsRef.current = markets;

  const pushToast = useCallback((title: string, detail: string, tone: 'success' | 'info' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, title, detail, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Poll live market prices (Hyperliquid L1 + CoinGecko fallback)
  useEffect(() => {
    let active = true;

    const syncMarkets = async () => {
      const result = await fetchLiveMarkets(marketsRef.current);
      if (!active) return;
      setMarkets(result.markets);
      setFeedSource(result.source);
      setLastSyncedAt(result.syncedAt);
    };

    syncMarkets();
    const timer = setInterval(syncMarkets, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const activeMarket = markets.find((m) => m.symbol === selectedSymbol) ?? markets[0];
  const hypeMarket = markets[0];

  // Keep priceInput synced to live market mid price until user manually edits
  useEffect(() => {
    if (!priceDirty) {
      setPriceInput(activeMarket.price.toFixed(activeMarket.decimals));
    }
  }, [activeMarket.price, activeMarket.decimals, priceDirty]);

  // Poll live L2 orderbook and real recent trades for the selected market
  useEffect(() => {
    let active = true;

    const syncBookAndTrades = async () => {
      const res = await fetchLiveBookAndTrades(selectedSymbol, activeMarket.decimals);
      if (!active || !res) return;
      setLiveBook({ asks: res.asks, bids: res.bids, spreadBps: res.spreadBps });
      if (res.trades.length > 0) {
        setLiveTrades(res.trades);
      }
    };

    syncBookAndTrades();
    const timer = setInterval(syncBookAndTrades, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [selectedSymbol, activeMarket.decimals]);

  const handleSelectMarket = (symbol: MarketSymbol) => {
    setSelectedSymbol(symbol);
    setPriceDirty(false);
    setFormError(null);
    const next = markets.find((m) => m.symbol === symbol);
    if (next) {
      setPriceInput(next.price.toFixed(next.decimals));
      const defaultSizes: Record<MarketSymbol, string> = {
        HYPE: '100',
        BTC: '0.5',
        ETH: '5',
        SOL: '60',
      };
      setSizeInput(defaultSizes[symbol]);
    }
  };

  const openWalletGate = (reason?: string) => {
    setWalletModalReason(reason ?? WALLET_GATE_NOTICE);
    setWalletModalOpen(true);
  };

  const handleSelectWalletProvider = (provider: WalletProviderOption) => {
    setConnectingId(provider.id);
    setTimeout(() => {
      setWallet({
        providerName: provider.name,
        address: provider.address,
        hypeBalance: provider.initialHypeBalance,
      });
      setConnectingId(null);
      setWalletModalOpen(false);
      setWalletModalReason(null);
      pushToast(
        `${provider.name} Connected`,
        `${provider.address} • ${provider.initialHypeBalance.toFixed(2)} HYPE ready on Elysium`
      );
    }, 600);
  };

  const handleDisconnect = () => {
    setWallet(null);
    pushToast('Wallet Disconnected', 'Returned to read-only preview mode.', 'info');
  };

  const handleSubmitSealedOrder = () => {
    if (!wallet) {
      openWalletGate(WALLET_GATE_NOTICE);
      return;
    }

    const validation = validateOrderInput(sizeInput, priceInput);
    if (!validation.valid) {
      setFormError(validation.error ?? 'Invalid order inputs.');
      return;
    }
    setFormError(null);

    const nextSeq = seqRef.current++;
    const { order, route } = createSealedOrderRecord({
      market: activeMarket,
      side,
      type: orderType,
      size: validation.size,
      limitPrice: validation.price,
      privacyMode,
      status: 'SEALED_PENDING',
      seq: nextSeq,
    });

    setOrders((prev) => [order, ...prev]);
    setClaimableSeal((prev) => Number((prev + route.sealRebateEarned).toFixed(2)));
    pushToast(
      'Sealed Order Committed',
      `${side} ${validation.size} ${activeMarket.symbol} @ ${formatUsdPrice(validation.price, activeMarket.decimals)} • ZK ${order.zkHash}`
    );
  };

  const handleRouteViaElysium = () => {
    if (!wallet) {
      openWalletGate(WALLET_GATE_NOTICE);
      return;
    }

    const validation = validateOrderInput(sizeInput, priceInput);
    if (!validation.valid) {
      setFormError(validation.error ?? 'Invalid order inputs.');
      return;
    }
    setFormError(null);

    const nextSeq = seqRef.current++;
    const { order, execution, route } = createSealedOrderRecord({
      market: activeMarket,
      side,
      type: orderType,
      size: validation.size,
      limitPrice: validation.price,
      privacyMode,
      status: 'FILLED',
      seq: nextSeq,
    });

    setOrders((prev) => [order, ...prev]);
    if (execution) {
      setUserExecutions((prev) => [execution, ...prev]);
    }
    setClaimableSeal((prev) => Number((prev + route.sealRebateEarned).toFixed(2)));
    setWallet((prev) =>
      prev
        ? {
            ...prev,
            hypeBalance: Number(Math.max(0, prev.hypeBalance + (side === 'BUY' ? 0.25 : -0.1)).toFixed(2)),
          }
        : null
    );

    pushToast(
      'Stealth Route Executed via Elysium',
      `${route.hypeSharePct}% HYPE + ${route.montraSharePct}% Montra • Saved ${route.estimatedSavingsBps} bps (+${route.sealRebateEarned.toFixed(2)} $SEAL)`
    );
  };

  const handleSimulateFill = () => {
    if (!wallet) {
      openWalletGate(WALLET_GATE_NOTICE);
      return;
    }

    const pendingOrder = orders.find((o) => o.status === 'SEALED_PENDING');

    if (pendingOrder) {
      const targetMarket = markets.find((m) => m.symbol === pendingOrder.symbol) ?? activeMarket;
      const filledExec: SealedExecution = {
        id: `ex-${seqRef.current++}`,
        time: formatNowTime(),
        pair: pendingOrder.pair,
        side: pendingOrder.side,
        size: pendingOrder.size,
        price: pendingOrder.limitPrice,
        notionalUsd: pendingOrder.notionalUsd,
        venue: pendingOrder.venueSplit.replace('/', '+'),
        latencyMs: targetMarket.elysiumLatencyMs,
        savedBps: 7.4,
        zkProof: pendingOrder.zkHash,
        isUserExecution: true,
      };

      setOrders((prev) =>
        prev.map((o) => (o.id === pendingOrder.id ? { ...o, status: 'FILLED' } : o))
      );
      setUserExecutions((prev) => [filledExec, ...prev]);
      setClaimableSeal((prev) => Number((prev + 12.4).toFixed(2)));
      pushToast(
        'Sealed Order Filled',
        `${pendingOrder.side} ${pendingOrder.size} ${pendingOrder.symbol} matched in ${targetMarket.elysiumLatencyMs}ms (+12.40 $SEAL)`
      );
      return;
    }

    const validation = validateOrderInput(sizeInput, priceInput);
    const size = validation.valid ? validation.size : 25;
    const price = validation.valid ? validation.price : activeMarket.price;
    const nextSeq = seqRef.current++;

    const { order, execution, route } = createSealedOrderRecord({
      market: activeMarket,
      side,
      type: orderType,
      size,
      limitPrice: price,
      privacyMode,
      status: 'FILLED',
      seq: nextSeq,
    });

    setOrders((prev) => [order, ...prev]);
    if (execution) {
      setUserExecutions((prev) => [execution, ...prev]);
    }
    setClaimableSeal((prev) => Number((prev + route.sealRebateEarned).toFixed(2)));
    pushToast(
      'Simulated Dark Pool Fill',
      `${side} ${size} ${activeMarket.symbol} @ ${formatUsdPrice(route.effectivePrice, activeMarket.decimals)} (+${route.sealRebateEarned.toFixed(2)} $SEAL)`
    );
  };

  const handleClaimSealRebates = () => {
    if (!wallet) {
      openWalletGate(WALLET_GATE_NOTICE);
      return;
    }

    if (claimableSeal <= 0) {
      pushToast('No Pending Rebates', 'Submit or route a sealed order to accrue $SEAL rebates.', 'info');
      return;
    }

    const amount = claimableSeal;
    setClaimedSeal((prev) => Number((prev + amount).toFixed(2)));
    setClaimableSeal(0);
    setWallet((prev) =>
      prev ? { ...prev, hypeBalance: Number((prev.hypeBalance + amount * 0.015).toFixed(2)) } : null
    );
    pushToast(
      '$SEAL Rebates Claimed',
      `Claimed ${amount.toFixed(2)} $SEAL to ${wallet.address}`
    );
  };

  const mergedExecutions = [...userExecutions, ...liveTrades].slice(0, 10);

  return (
    <div className="min-h-screen bg-[#070a0d] text-white">
      <Navbar
        hypePrice={hypeMarket.price}
        hypeChange24h={hypeMarket.change24h}
        wallet={wallet}
        onOpenWalletModal={() => openWalletGate()}
        onDisconnect={handleDisconnect}
      />

      <HeroSection onRouteAction={handleRouteViaElysium} />

      <TerminalWorkspace
        markets={markets}
        selectedSymbol={selectedSymbol}
        onSelectMarket={handleSelectMarket}
        side={side}
        onChangeSide={setSide}
        orderType={orderType}
        onChangeOrderType={setOrderType}
        privacyMode={privacyMode}
        onChangePrivacyMode={setPrivacyMode}
        sizeInput={sizeInput}
        onChangeSizeInput={(v) => {
          setFormError(null);
          setSizeInput(v);
        }}
        priceInput={priceInput}
        onChangePriceInput={(v) => {
          setFormError(null);
          setPriceDirty(true);
          setPriceInput(v);
        }}
        formError={formError}
        orders={orders}
        executions={mergedExecutions}
        liveBook={liveBook}
        feedSource={feedSource}
        lastSyncedAt={lastSyncedAt}
        claimableSeal={claimableSeal}
        claimedSeal={claimedSeal}
        isConnected={wallet !== null}
        onSubmitSealedOrder={handleSubmitSealedOrder}
        onRouteViaElysium={handleRouteViaElysium}
        onClaimSealRebates={handleClaimSealRebates}
        onSimulateFill={handleSimulateFill}
      />

      <footer className="border-t border-[#1b2430] bg-[#070a0d] px-5 md:px-[35px] py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 font-mono-tabular text-[11px] text-slate-400">
        <span>SEALROUTE ($SEAL) // ELYSIUM PRIVATE DARK POOL &amp; STEALTH ROUTER</span>
        <span>LIVE PRICING &amp; L2 DEPTH: HYPERLIQUID L1 &amp; MONTRA ROUTING</span>
      </footer>

      <WalletModal
        isOpen={walletModalOpen}
        reasonMessage={walletModalReason}
        connectingId={connectingId}
        onSelectProvider={handleSelectWalletProvider}
        onClose={() => {
          if (!connectingId) {
            setWalletModalOpen(false);
          }
        }}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
