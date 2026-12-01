import React from 'react';

const verticalPositions = ['12.6%', '37.5%', '61.9%', '86.2%'];
const horizontalPositions = ['32.7%', '71.4%'];

export const GridLines: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {verticalPositions.map((left, i) => (
        <div
          key={`v-${left}`}
          className="absolute top-0 h-full w-px bg-white/[0.05] anim-grid-v"
          style={{ left, animationDelay: `${450 + i * 90}ms` }}
        />
      ))}

      {horizontalPositions.map((top, i) => (
        <div
          key={`h-${top}`}
          className="absolute left-0 w-full h-px bg-white/[0.05] anim-grid-h"
          style={{ top, animationDelay: `${650 + i * 140}ms` }}
        />
      ))}

      {horizontalPositions.map((top, hi) =>
        verticalPositions.map((left, vi) => (
          <div
            key={`plus-${hi}-${vi}`}
            className="absolute anim-scale-in"
            style={{
              top,
              left,
              animationDelay: `${850 + (hi * 4 + vi) * 70}ms`,
            }}
          >
            <span className="absolute w-[10px] h-px bg-[#14f195]/75 -translate-x-1/2 -translate-y-1/2" />
            <span className="absolute w-px h-[10px] bg-[#14f195]/75 -translate-x-1/2 -translate-y-1/2" />
          </div>
        ))
      )}
    </div>
  );
};
