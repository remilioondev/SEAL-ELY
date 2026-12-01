import React from 'react';
import { GridLines } from './GridLines';
import { CentralNodes } from './CentralNodes';

interface HeroSectionProps {
  onRouteAction: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onRouteAction }) => {
  return (
    <section
      id="top"
      className="relative w-full min-h-[680px] h-screen max-h-[960px] overflow-hidden bg-[#070a0d] border-b border-[#1b2430]"
    >
      {/* Layer 0: Atmospheric dark video backdrop + measured obsidian scrim */}
      <video
        className="absolute inset-0 w-full h-full object-cover opacity-55 anim-fade-in"
        src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260813_115057_94c3699b-0fd1-4124-bcf3-3626bb8c1f77.mp4"
        autoPlay
        muted
        loop
        playsInline
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#070a0d]/75 via-[#070a0d]/45 to-[#070a0d]"
        aria-hidden="true"
      />

      {/* Layer 1: Architectural Content */}
      <div className="relative z-10 w-full h-full">
        <GridLines />
        <CentralNodes />

        {/* Main Architectural Headline */}
        <div
          className="absolute top-[118px] sm:top-[134px] md:top-[152px] left-5 md:left-[35px] max-w-[320px] sm:max-w-[460px] md:max-w-[590px] anim-fade-up"
          style={{ animationDelay: '320ms' }}
        >
          <p className="font-mono-tabular text-[11px] md:text-[12px] tracking-[0.14em] text-[#14f195] uppercase mb-3">
            $SEAL // PRIVATE DARK POOL &amp; STEALTH ROUTER
          </p>
          <h1 className="font-graphik text-white font-normal leading-[1em] text-[36px] sm:text-[50px] md:text-[66px]">
            Sealed Assets. Stealth Returns.
          </h1>
          <p className="font-manrope text-slate-300/85 text-[14px] md:text-[15px] leading-[22px] mt-5 max-w-[430px]">
            Institutional dark-pool execution on Elysium aggregated across HYPE and Montra liquidity with zero pre-trade leakage.
          </p>
        </div>

        {/* Bottom Row aligned to 20px / 35px gutter */}
        <div className="absolute bottom-5 md:bottom-[35px] left-5 md:left-[35px] right-5 md:right-[35px] flex flex-col md:flex-row items-start md:items-end justify-between gap-5 md:gap-0">
          {/* Left CTA Cluster */}
          <div
            className="flex flex-wrap items-center gap-3 anim-fade-up"
            style={{ animationDelay: '750ms' }}
          >
            <a
              href="#dark-pool"
              className="bg-[#14f195] px-[18px] md:px-[22px] py-[11px] md:py-[13px] flex items-center gap-[10px] hover:bg-[#3ef5a8] transition-colors whitespace-nowrap"
            >
              <span className="text-[#070a0d] text-[15px] leading-none">&#10022;</span>
              <span className="font-manrope font-medium text-[#070a0d] text-[12px] md:text-[13px] leading-[15.6px] uppercase tracking-wide">
                Open Stealth Terminal
              </span>
            </a>

            <button
              type="button"
              onClick={onRouteAction}
              className="bg-[#0e1319]/90 border border-[#1b2430] hover:border-[#14f195] px-[18px] md:px-[20px] py-[11px] md:py-[13px] font-mono-tabular text-[12px] md:text-[13px] leading-[15.6px] text-white hover:text-[#14f195] uppercase tracking-wide transition-colors cursor-pointer whitespace-nowrap"
            >
              Route via Elysium
            </button>
          </div>

          {/* Right Chamfered Info Card */}
          <div
            className="relative max-w-[296px] hidden sm:block anim-slide-right"
            style={{ animationDelay: '900ms' }}
          >
            <span className="font-mono-tabular text-[#070a0d] text-[11px] font-semibold leading-[15.6px] bg-[#14f195] px-[7px] py-[2px] inline-block mb-[10px]">
              NOT A PUBLIC MEMPOOL — A DARK POOL
            </span>

            <div
              className="relative p-[20px] bg-[#0e1319]/85 backdrop-blur-sm"
              style={{
                clipPath: 'polygon(0 0, 100% 0, 100% 100%, 30px 100%, 0 calc(100% - 30px))',
              }}
            >
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                viewBox="0 0 296 168"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <polygon
                  points="0.5,0.5 295.5,0.5 295.5,167.5 30,167.5 0.5,137.5"
                  fill="none"
                  stroke="#14f195"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              <p className="relative font-manrope text-white/90 text-[13px] leading-[18px] mb-[16px]">
                Splits institutional flow invisibly across HYPE native books and Montra dark pools while earning $SEAL rebates on every fill.
              </p>
              <a
                href="#execution-feed"
                className="relative font-mono-tabular text-[#14f195] text-[12px] leading-[15.6px] hover:underline"
              >
                VIEW_EXECUTION_FEED
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
