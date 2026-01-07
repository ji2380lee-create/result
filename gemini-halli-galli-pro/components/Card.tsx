
import React from 'react';
import { CardData, Fruit } from '../types';

interface CardProps {
  card: CardData | null;
  isBack?: boolean;
  className?: string;
  countInStack?: number;
}

const Card: React.FC<CardProps> = ({ card, isBack, className = "", countInStack = 0 }) => {
  // Visual deck stack effect
  const stackOffset = Math.min(countInStack / 5, 8);
  const stackStyle = isBack && countInStack > 0 ? {
    boxShadow: Array.from({ length: Math.floor(stackOffset) })
      .map((_, i) => `${i + 1}px ${i + 1}px 0px rgba(0,0,0,0.3)`)
      .join(', ')
  } : {};

  if (!card && !isBack) return (
    <div className={`w-28 h-40 md:w-32 md:h-44 rounded-xl border-2 border-dashed border-white/10 flex items-center justify-center ${className}`}>
      <span className="text-white/5 text-4xl"><i className="fas fa-seedling"></i></span>
    </div>
  );

  return (
    <div 
      style={stackStyle}
      className={`w-28 h-40 md:w-32 md:h-44 rounded-xl shadow-xl relative transition-all duration-300 flex items-center justify-center select-none
      ${isBack ? 'bg-gradient-to-br from-red-600 to-red-800 border-4 border-white/90' : 'bg-white border-2 border-gray-100'} ${className}`}
    >
      {isBack ? (
        <div className="text-white text-5xl font-bold flex flex-col items-center">
          <i className="fas fa-bell animate-pulse"></i>
          <span className="text-[10px] mt-2 uppercase tracking-[0.2em] opacity-80">HALLI GALLI</span>
        </div>
      ) : (
        <div className="w-full h-full p-3 flex flex-col items-center justify-center">
          {/* Mini symbols in corners */}
          <div className="absolute top-2 left-2 text-sm opacity-40 font-bold">{card?.fruit}</div>
          <div className="absolute bottom-2 right-2 text-sm opacity-40 font-bold rotate-180">{card?.fruit}</div>
          
          <div className={`grid gap-2 items-center justify-center ${
            card?.count === 1 ? 'grid-cols-1' : 
            card?.count === 2 ? 'grid-cols-1' : 
            card?.count === 3 ? 'grid-cols-1' : 'grid-cols-2'
          }`}>
            {Array.from({ length: card?.count || 0 }).map((_, i) => (
              <span key={i} className="text-4xl filter drop-shadow-sm">
                {card?.fruit}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Card;
