# SEALROUTE ($SEAL) // ELYSIUM

Private Dark Pool & Stealth Router interface on Elysium connected to live **Hyperliquid L1** market data (`HYPE`, `BTC`, `ETH`, `SOL`) and Montra stealth liquidity routing.

## Features

- **Live Market Feeds**: Real-time prices, 24h change, 24h volume, open interest, funding rates, L2 orderbook depth, and recent trades streamed from Hyperliquid L1 (`api.hyperliquid.xyz/info`) with automatic CoinGecko fallback.
- **Architectural Hero & Grid Topology**: Full-viewport hero with crosshair grid, geometric routing nodes, and chamfered dark-pool summary card.
- **Stealth Order Builder**: Supports `BUY` / `SELL`, `STEALTH_LIMIT`, `TWAP_SEALED`, `ICEBERG`, and `ZK_COMMIT` / `HYPE + Montra` split-routing previews with MEV savings and `$SEAL` rebate calculations.
- **Wallet-Gated Execution Flow**: Full terminal visibility without a wallet; interactive actions (`Submit Sealed Order`, `Route via Elysium`, `Claim $SEAL Rebates`, `Simulate Fill`) prompt the Elysium wallet modal (`MetaMask`, `Rabby Wallet`, `WalletConnect`, `Phantom EVM`).

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Testing**: Node built-in test runner (`node:test`) via `tsx`

## Getting Started

```bash
# Install dependencies
npm install

# Run development server on http://localhost:3000
npm run dev

# Run unit tests
npm test

# Type-check
npm run lint

# Build for production
npm run build
```

## Deploy to Netlify

This repository includes `netlify.toml` and `public/_redirects` pre-configured for Vite SPA hosting (`command = "npm run build"`, `publish = "dist"`):

- **Via GitHub**: Connect your GitHub repository in Netlify — build settings and SPA redirects are detected automatically from `netlify.toml`. Ensure `Base directory` is empty and `Publish directory` is `dist` in Netlify Site Settings.
- **Via Manual Drop**: Run `npm run build` locally and upload ONLY the generated `dist/` folder (not the project root) to Netlify Drop.

## Deploy to GitHub Pages

This repository includes `.github/workflows/deploy.yml` and `base: './'` in `vite.config.ts`:

1. Push to the `main` branch on GitHub.
2. In your GitHub repository, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions** (do not select `Deploy from a branch`, or GitHub will serve uncompiled `/src/main.tsx` and show a blank page).


## Project Structure

```text
├── index.html
├── metadata.json
├── package.json
├── vite.config.ts
└── src/
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── components/
    │   ├── CentralNodes.tsx
    │   ├── GridLines.tsx
    │   ├── HeroSection.tsx
    │   ├── Navbar.tsx
    │   ├── TerminalWorkspace.tsx
    │   ├── ToastStack.tsx
    │   └── WalletModal.tsx
    └── utils/
        ├── marketApi.ts
        ├── protocol.ts
        └── protocol.test.ts
```
