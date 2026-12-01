import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_MARKETS,
  calculateStealthRoute,
  validateOrderInput,
  generateSimulatedDepth,
  createSealedOrderRecord,
} from './protocol';
import {
  parseHyperliquidMarkets,
  parseHyperliquidL2Book,
  parseHyperliquidTrades,
  parseCoinGeckoFallback,
} from './marketApi';

test('validateOrderInput rejects non-positive or invalid values', () => {
  assert.equal(validateOrderInput('0', '67.85').valid, false);
  assert.equal(validateOrderInput('-5', '67.85').valid, false);
  assert.equal(validateOrderInput('abc', '67.85').valid, false);
  assert.equal(validateOrderInput('10', '0').valid, false);
  const valid = validateOrderInput('25', '67.85');
  assert.equal(valid.valid, true);
  assert.equal(valid.size, 25);
  assert.equal(valid.price, 67.85);
});

test('calculateStealthRoute splits liquidity between HYPE and Montra totaling 100%', () => {
  const hype = INITIAL_MARKETS[0];
  const route = calculateStealthRoute(hype, 100, 67.85, 'BUY', 'SPLIT_ROUTE');
  assert.equal(route.hypeSharePct + route.montraSharePct, 100);
  assert.equal(route.notionalUsd, 6785);
  assert.ok(route.estimatedSavingsBps > 0);
  assert.ok(route.sealRebateEarned > 0);
  assert.ok(route.effectivePrice <= 67.85);
});

test('generateSimulatedDepth produces 4 asks above market price and 4 bids below', () => {
  const btc = INITIAL_MARKETS[1];
  const depth = generateSimulatedDepth(btc);
  assert.equal(depth.asks.length, 4);
  assert.equal(depth.bids.length, 4);
  assert.ok(depth.asks[0].price > btc.price);
  assert.ok(depth.bids[0].price < btc.price);
});

test('createSealedOrderRecord creates execution record only when status is FILLED', () => {
  const hype = INITIAL_MARKETS[0];
  const pending = createSealedOrderRecord({
    market: hype,
    side: 'BUY',
    type: 'STEALTH_LIMIT',
    size: 50,
    limitPrice: 67.85,
    privacyMode: 'ZK_COMMIT',
    status: 'SEALED_PENDING',
    seq: 902,
  });
  assert.equal(pending.order.status, 'SEALED_PENDING');
  assert.equal(pending.execution, undefined);

  const filled = createSealedOrderRecord({
    market: hype,
    side: 'SELL',
    type: 'TWAP_SEALED',
    size: 50,
    limitPrice: 67.85,
    privacyMode: 'SPLIT_ROUTE',
    status: 'FILLED',
    seq: 903,
  });
  assert.equal(filled.order.status, 'FILLED');
  assert.ok(filled.execution);
  assert.equal(filled.execution?.pair, 'HYPE / USDC');
});

test('parseHyperliquidMarkets maps live metaAndAssetCtxs prices and 24h change', () => {
  const parsed = parseHyperliquidMarkets(
    { universe: [{ name: 'BTC' }, { name: 'ETH' }, { name: 'SOL' }, { name: 'HYPE' }] },
    [
      { funding: '0.00001', openInterest: '38000', prevDayPx: '60000', dayNtlVlm: '4000000000', markPx: '59460', midPx: '59460' },
      { funding: '0.00001', openInterest: '670000', prevDayPx: '1650', dayNtlVlm: '700000000', markPx: '1662', midPx: '1662' },
      { funding: '0.00001', openInterest: '3800000', prevDayPx: '71', dayNtlVlm: '125000000', markPx: '72.45', midPx: '72.45' },
      { funding: '0.0000125', openInterest: '19000000', prevDayPx: '65.92', dayNtlVlm: '565000000', markPx: '67.84', midPx: '67.84' },
    ],
    28
  );

  assert.equal(parsed[0].symbol, 'HYPE');
  assert.equal(parsed[0].price, 67.84);
  assert.equal(parsed[0].isLive, true);
  assert.equal(parsed[1].price, 59460);
  assert.equal(parsed[2].price, 1662);
  assert.equal(parsed[3].price, 72.45);
});

test('parseHyperliquidL2Book extracts sorted asks/bids and spread bps', () => {
  const book = parseHyperliquidL2Book(
    {
      coin: 'HYPE',
      time: 1796083350000,
      levels: [
        [
          { px: '67.840', sz: '12.5', n: 3 },
          { px: '67.835', sz: '40.0', n: 5 },
        ],
        [
          { px: '67.850', sz: '10.0', n: 2 },
          { px: '67.855', sz: '25.0', n: 4 },
        ],
      ],
    },
    3
  );

  assert.equal(book.asks.length, 2);
  assert.equal(book.bids.length, 2);
  assert.equal(book.asks[0].price, 67.855);
  assert.equal(book.asks[1].price, 67.85);
  assert.equal(book.bids[0].price, 67.84);
  assert.ok(book.spreadBps > 0 && book.spreadBps < 5);
});

test('parseHyperliquidTrades formats live trades cleanly', () => {
  const trades = parseHyperliquidTrades(
    [
      {
        coin: 'HYPE',
        side: 'B',
        px: '67.843',
        sz: '15.5',
        time: 1796083350042,
        hash: '0x6dc72ddf7a84dd606f400449f6d725020347abcd',
        tid: 427079175432281,
      },
    ],
    'HYPE',
    25
  );
  assert.equal(trades.length, 1);
  assert.equal(trades[0].side, 'BUY');
  assert.equal(trades[0].price, 67.843);
  assert.equal(trades[0].zkProof, '0x6dc7...abcd');
});

test('parseCoinGeckoFallback updates prices when CoinGecko payload is provided', () => {
  const parsed = parseCoinGeckoFallback(
    {
      hyperliquid: { usd: 67.94, usd_24h_change: 3.29, usd_24h_vol: 1211673188 },
      bitcoin: { usd: 59551, usd_24h_change: -0.57, usd_24h_vol: 30877847121 },
    },
    45
  );
  assert.equal(parsed[0].price, 67.94);
  assert.equal(parsed[1].price, 59551);
  assert.equal(parsed[0].isLive, true);
});
