import React from 'react';

interface ConnectorLineProps {
  x1: string;
  y1: string;
  x2: string;
  y2: string;
  delay: number;
}

const ConnectorLine: React.FC<ConnectorLineProps> = ({ x1, y1, x2, y2, delay }) => (
  <svg
    className="absolute inset-0 w-full h-full pointer-events-none anim-fade-in"
    style={{ animationDelay: `${delay}ms` }}
    aria-hidden="true"
  >
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke="rgba(20, 241, 149, 0.32)"
      strokeWidth="1"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
);

export const CentralNodes: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none hidden md:block" aria-hidden="true">
      {/* Connector elbows */}
      <ConnectorLine x1="42%" y1="16%" x2="54%" y2="16%" delay={1050} />
      <ConnectorLine x1="54%" y1="16%" x2="62%" y2="27%" delay={1200} />

      <ConnectorLine x1="35%" y1="56%" x2="23%" y2="69%" delay={1300} />
      <ConnectorLine x1="23%" y1="69%" x2="11%" y2="69%" delay={1450} />

      <ConnectorLine x1="77%" y1="50%" x2="64%" y2="50%" delay={1550} />
      <ConnectorLine x1="64%" y1="50%" x2="52%" y2="61%" delay={1700} />

      {/* Node 1: ELYSIUM_ROUTER */}
      <div
        className="absolute top-[13%] left-[29%] anim-slide-left"
        style={{ animationDelay: '950ms' }}
      >
        <span className="font-mono-tabular text-[#14f195] text-[12px] lg:text-[13px] leading-[15.6px] whitespace-nowrap">
          [ ELYSIUM_ROUTER ]
        </span>
        <p className="font-manrope text-white/60 text-[11px] leading-[14px] mt-[4px] max-w-[175px]">
          Stealth order-splitting across HYPE &amp; Montra liquidity pools.
        </p>
      </div>
      <div
        className="absolute top-[27%] left-[62%] w-[76px] h-[76px] lg:w-[96px] lg:h-[96px] border border-white/75 bg-[#070a0d]/35 anim-scale-in"
        style={{ animationDelay: '1300ms' }}
      >
        <div className="w-full h-full flex items-end justify-start p-2">
          <span className="font-mono-tabular text-[10px] text-[#14f195]/85">01 // ZK</span>
        </div>
      </div>

      {/* Node 2: ZERO_SLIPPAGE_POOL */}
      <div
        className="absolute top-[66%] left-[3%] lg:left-[4%] anim-slide-left"
        style={{ animationDelay: '1200ms' }}
      >
        <span className="font-mono-tabular text-white text-[12px] lg:text-[13px] leading-[15.6px] whitespace-nowrap">
          [ DARK_POOL_DEPTH ]
        </span>
        <p className="font-manrope text-white/60 text-[11px] leading-[14px] mt-[4px] max-w-[165px]">
          Encrypted matching engine shielding block size from MEV searchers.
        </p>
      </div>
      <div
        className="absolute top-[56%] left-[35%] w-[76px] h-[76px] lg:w-[96px] lg:h-[96px] border border-[#14f195]/80 bg-[#070a0d]/35 anim-scale-in"
        style={{ animationDelay: '1550ms' }}
      >
        <div className="w-full h-full flex items-end justify-start p-2">
          <span className="font-mono-tabular text-[10px] text-white/75">02 // HYPE</span>
        </div>
      </div>

      {/* Node 3: SEAL_SETTLEMENT */}
      <div
        className="absolute top-[47%] left-[78%] anim-slide-right"
        style={{ animationDelay: '1450ms' }}
      >
        <span className="font-mono-tabular text-white text-[12px] lg:text-[13px] leading-[15.6px] whitespace-nowrap">
          [ SEAL_SETTLEMENT ]
        </span>
        <p className="font-manrope text-white/60 text-[11px] leading-[14px] mt-[4px] max-w-[180px]">
          Sub-second atomic clearing with automated $SEAL fee rebates.
        </p>
      </div>
      <div
        className="absolute top-[61%] left-[52%] w-[76px] h-[76px] lg:w-[96px] lg:h-[96px] border border-white/75 bg-[#070a0d]/35 anim-scale-in"
        style={{ animationDelay: '1800ms' }}
      >
        <div className="w-full h-full flex items-end justify-start p-2">
          <span className="font-mono-tabular text-[10px] text-[#14f195]/85">03 // MNT</span>
        </div>
      </div>
    </div>
  );
};
