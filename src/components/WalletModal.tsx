import React from 'react';
import { X, ShieldAlert, Loader2, ArrowUpRight } from 'lucide-react';
import { WALLET_PROVIDERS, WalletProviderId, WalletProviderOption } from '../utils/protocol';

interface WalletModalProps {
  isOpen: boolean;
  reasonMessage: string | null;
  connectingId: WalletProviderId | null;
  onSelectProvider: (provider: WalletProviderOption) => void;
  onClose: () => void;
}

const PROVIDER_GLYPHS: Record<WalletProviderId, string> = {
  metamask: 'MM',
  rabby: 'RB',
  walletconnect: 'WC',
  phantom: 'PH',
};

export const WalletModal: React.FC<WalletModalProps> = ({
  isOpen,
  reasonMessage,
  connectingId,
  onSelectProvider,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallet-modal-title"
    >
      <div className="w-full max-w-[440px] bg-[#0e1319] border border-[#1b2430] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#1b2430]">
          <div>
            <p className="font-mono-tabular text-[11px] tracking-[0.14em] text-[#14f195] uppercase">
              ELYSIUM NETWORK // EVM
            </p>
            <h2 id="wallet-modal-title" className="font-graphik text-white text-[18px] mt-0.5">
              Connect Wallet
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wallet modal"
            className="w-[36px] h-[36px] flex items-center justify-center border border-[#1b2430] text-slate-400 hover:text-white hover:border-[#14f195]/60 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Notice Banner */}
        <div className="px-5 pt-4">
          <div className="flex items-start gap-3 p-3.5 bg-[#070a0d] border border-[#14f195]/35">
            <ShieldAlert className="w-4 h-4 text-[#14f195] shrink-0 mt-0.5" />
            <p className="font-manrope text-[13px] leading-[18px] text-slate-200">
              {reasonMessage || 'Connect an Elysium wallet to submit or execute actions'}
            </p>
          </div>
        </div>

        {/* Wallet Options */}
        <div className="p-5 flex flex-col gap-2.5">
          {WALLET_PROVIDERS.map((provider) => {
            const isConnecting = connectingId === provider.id;
            const isDisabled = connectingId !== null;
            return (
              <button
                key={provider.id}
                type="button"
                disabled={isDisabled}
                onClick={() => onSelectProvider(provider)}
                className="w-full flex items-center justify-between px-4 py-3.5 bg-[#070a0d] border border-[#1b2430] hover:border-[#14f195] hover:bg-[#111922] transition-colors text-left cursor-pointer disabled:opacity-60 disabled:cursor-wait group"
              >
                <div className="flex items-center gap-3.5">
                  <span className="w-9 h-9 flex items-center justify-center bg-[#0e1319] border border-[#1b2430] font-mono-tabular text-[12px] font-semibold text-[#14f195]">
                    {PROVIDER_GLYPHS[provider.id]}
                  </span>
                  <div>
                    <div className="font-manrope text-[14px] font-medium text-white group-hover:text-[#14f195] transition-colors">
                      {provider.name}
                    </div>
                    <div className="font-mono-tabular text-[11px] text-slate-400">
                      {provider.tag}
                    </div>
                  </div>
                </div>

                {isConnecting ? (
                  <span className="flex items-center gap-1.5 font-mono-tabular text-[11px] text-[#14f195]">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    CONNECTING...
                  </span>
                ) : (
                  <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-[#14f195] transition-colors" />
                )}
              </button>
            );
          })}
        </div>

        <div className="px-5 py-3.5 border-t border-[#1b2430] bg-[#070a0d]/60 flex items-center justify-between text-[11px] font-mono-tabular text-slate-400">
          <span>CHAIN: ELYSIUM (ID 9070)</span>
          <span>ZERO-KNOWLEDGE SIGNING</span>
        </div>
      </div>
    </div>
  );
};
