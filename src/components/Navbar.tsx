import React, { useState, useRef, useEffect } from 'react';
import { Wallet, Menu, X, ChevronDown, LogOut, Copy, Check } from 'lucide-react';
import { formatUsdPrice } from '../utils/protocol';

interface NavItemProps {
  number: string;
  label: string;
  href: string;
  delay: number;
}

const NavItem: React.FC<NavItemProps> = ({ number, label, href, delay }) => (
  <a
    href={href}
    className="flex items-center gap-[3px] anim-fade-up group whitespace-nowrap shrink-0"
    style={{ animationDelay: `${delay}ms` }}
  >
    <span className="font-manrope text-[#14f195]/85 text-[13px] leading-[15.6px]">
      {number}.
    </span>
    <span className="font-manrope text-white text-[13px] leading-[15.6px] group-hover:text-[#14f195] transition-colors">
      {label}
    </span>
  </a>
);

export interface ConnectedWalletState {
  providerName: string;
  address: string;
  hypeBalance: number;
}

interface NavbarProps {
  hypePrice: number;
  hypeChange24h: number;
  wallet: ConnectedWalletState | null;
  onOpenWalletModal: () => void;
  onDisconnect: () => void;
}

const NAV_ITEMS = [
  { number: '01', label: 'ROUTING', href: '#routing' },
  { number: '02', label: 'DARK_POOL', href: '#dark-pool' },
  { number: '03', label: 'MARKETS', href: '#markets' },
  { number: '04', label: 'REBATES', href: '#rebates' },
];

export const Navbar: React.FC<NavbarProps> = ({
  hypePrice,
  hypeChange24h,
  wallet,
  onOpenWalletModal,
  onDisconnect,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [walletMenuOpen, setWalletMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setWalletMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCopyAddress = () => {
    if (!wallet) return;
    navigator.clipboard?.writeText(wallet.address).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#070a0d]/85 backdrop-blur-md border-b border-[#1b2430]">
        <nav className="w-full flex items-center justify-between px-5 md:px-[35px] py-4 md:py-[20px]">
          {/* Left Group: Wordmark + Tag + Nav Links */}
          <div className="flex items-center gap-[16px] xl:gap-[26px] min-w-0">
            <div className="flex items-center gap-2.5 shrink-0 anim-fade-up" style={{ animationDelay: '150ms' }}>
              <a
                href="#top"
                className="font-graphik text-white text-[18px] md:text-[21px] leading-[21px] tracking-tight whitespace-nowrap"
              >
                SEALROUTE
              </a>
              <span className="hidden sm:inline-block font-mono-tabular text-[10px] md:text-[11px] tracking-[0.08em] text-[#14f195] bg-[#0e1319] border border-[#1b2430] px-[7px] py-[2px] whitespace-nowrap">
                ELYSIUM • HYPE LIQUIDITY
              </span>
            </div>

            <div className="hidden lg:flex items-center gap-[18px] xl:gap-[24px]">
              {NAV_ITEMS.map((item, idx) => (
                <NavItem
                  key={item.number}
                  number={item.number}
                  label={item.label}
                  href={item.href}
                  delay={280 + idx * 80}
                />
              ))}
            </div>
          </div>

          {/* Right Group: $HYPE Price + Wallet Action / Connected Menu */}
          <div className="flex items-center gap-3 md:gap-[16px] shrink-0">
            <div
              className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-[#0e1319] border border-[#1b2430] anim-slide-right whitespace-nowrap"
              style={{ animationDelay: '500ms' }}
            >
              <span className="font-mono-tabular text-[11px] text-slate-400">$HYPE</span>
              <span className="font-mono-tabular text-[13px] font-medium text-white">
                {formatUsdPrice(hypePrice, 2)}
              </span>
              <span
                className={`font-mono-tabular text-[11px] ${
                  hypeChange24h >= 0 ? 'text-[#14f195]' : 'text-rose-400'
                }`}
              >
                {hypeChange24h >= 0 ? '+' : ''}
                {hypeChange24h.toFixed(2)}%
              </span>
            </div>

            {!wallet ? (
              <button
                type="button"
                onClick={onOpenWalletModal}
                className="bg-[#14f195] text-[#070a0d] font-manrope font-medium text-[12px] md:text-[13px] leading-[15.6px] px-[14px] md:px-[18px] py-[9px] md:py-[10px] hover:bg-[#3ef5a8] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer anim-slide-right"
                style={{ animationDelay: '550ms' }}
              >
                <Wallet className="w-[14px] h-[14px]" strokeWidth={1.75} />
                <span>Connect Wallet</span>
              </button>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setWalletMenuOpen((prev) => !prev)}
                  aria-expanded={walletMenuOpen}
                  aria-label="Wallet menu"
                  className="bg-[#0e1319] border border-[#1b2430] hover:border-[#14f195]/70 px-3 py-2 flex items-center gap-2.5 text-left transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Wallet className="w-[14px] h-[14px] text-[#14f195]" strokeWidth={1.6} />
                  <span className="font-mono-tabular text-[12px] md:text-[13px] text-white">
                    {wallet.address}
                  </span>
                  <span className="hidden sm:inline font-mono-tabular text-[12px] text-slate-300 border-l border-[#1b2430] pl-2.5">
                    {wallet.hypeBalance.toFixed(2)} HYPE
                  </span>
                  <span className="hidden 2xl:inline-block bg-[#14f195] text-[#070a0d] rounded-[3px] px-[6px] py-[2px] font-mono-tabular text-[11px] font-semibold leading-[14px]">
                    [ CONNECTED ]
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {walletMenuOpen && (
                  <div className="absolute right-0 mt-2 w-[260px] bg-[#0e1319] border border-[#1b2430] shadow-2xl z-50">
                    <div className="px-4 py-3 border-b border-[#1b2430]">
                      <div className="font-mono-tabular text-[11px] text-[#14f195] uppercase">
                        {wallet.providerName} • ELYSIUM
                      </div>
                      <div className="font-mono-tabular text-[13px] text-white mt-1">
                        {wallet.address}
                      </div>
                      <div className="font-mono-tabular text-[12px] text-slate-400 mt-1">
                        Balance: <span className="text-white">{wallet.hypeBalance.toFixed(2)} HYPE</span>
                      </div>
                    </div>

                    <div className="p-2 flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={handleCopyAddress}
                        className="w-full flex items-center justify-between px-3 py-2 text-[12px] font-manrope text-slate-200 hover:bg-[#141c25] transition-colors cursor-pointer"
                      >
                        <span>{copied ? 'Address Copied' : 'Copy Address'}</span>
                        {copied ? (
                          <Check className="w-3.5 h-3.5 text-[#14f195]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-slate-400" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setWalletMenuOpen(false);
                          onDisconnect();
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 text-[12px] font-manrope text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <span>Disconnect</span>
                        <LogOut className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Mobile Hamburger */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className="lg:hidden relative w-[40px] h-[40px] flex items-center justify-center border border-[#1b2430] bg-[#0e1319] cursor-pointer"
            >
              <span
                className={`absolute transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] ${
                  menuOpen ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'
                }`}
              >
                <Menu className="w-[20px] h-[20px] text-white" strokeWidth={1.5} />
              </span>
              <span
                className={`absolute transition-all duration-300 ease-[cubic-bezier(0.76,0,0.24,1)] ${
                  menuOpen ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'
                }`}
              >
                <X className="w-[20px] h-[20px] text-white" strokeWidth={1.5} />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Drawer Overlay */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          menuOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
      >
        <div
          onClick={() => setMenuOpen(false)}
          className={`absolute inset-0 bg-black/90 backdrop-blur-md transition-opacity duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
            menuOpen ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div
          className={`relative h-full flex flex-col px-5 pt-24 pb-10 transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
            menuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
          }`}
        >
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="absolute top-4 right-5 w-[40px] h-[40px] flex items-center justify-center border border-[#1b2430] bg-[#0e1319]"
          >
            <X className="w-[20px] h-[20px] text-white" strokeWidth={1.5} />
          </button>

          <div className="mb-6 flex items-center justify-between border border-[#1b2430] bg-[#0e1319] px-4 py-3">
            <span className="font-mono-tabular text-[11px] text-[#14f195]">
              ELYSIUM • HYPE LIQUIDITY
            </span>
            <span className="font-mono-tabular text-[13px] text-white">
              $HYPE {formatUsdPrice(hypePrice)}
            </span>
          </div>

          <div className="flex flex-col gap-7">
            {NAV_ITEMS.map((item, i) => (
              <a
                key={item.number}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
                  menuOpen ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-6'
                }`}
                style={{ transitionDelay: menuOpen ? `${120 + i * 70}ms` : '0ms' }}
              >
                <span className="font-manrope text-[#14f195]/85 text-[14px] leading-[1]">
                  {item.number}.
                </span>
                <span className="font-manrope text-white text-[26px] leading-[1.2] tracking-tight">
                  {item.label}
                </span>
              </a>
            ))}
          </div>

          <div
            className={`mt-auto pt-8 border-t border-white/10 transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
              menuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
            style={{ transitionDelay: menuOpen ? '400ms' : '0ms' }}
          >
            {wallet ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Wallet className="w-[15px] h-[15px] text-[#14f195]" />
                    <span className="font-mono-tabular text-[13px] text-white">{wallet.address}</span>
                  </div>
                  <span className="bg-[#14f195] text-[#070a0d] rounded-[3px] px-[6px] py-[2px] font-mono-tabular text-[11px] font-semibold">
                    [ CONNECTED ]
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-tabular text-[12px] text-slate-400">
                    {wallet.hypeBalance.toFixed(2)} HYPE
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onDisconnect();
                      setMenuOpen(false);
                    }}
                    className="font-manrope text-[13px] text-rose-400 underline"
                  >
                    Disconnect
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenWalletModal();
                }}
                className="w-full bg-[#14f195] text-[#070a0d] font-manrope font-medium text-[14px] py-3.5 flex items-center justify-center gap-2"
              >
                <Wallet className="w-4 h-4" />
                <span>Connect Wallet</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
