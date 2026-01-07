
import React, { useState, useEffect } from 'react';

interface BellProps {
  onRing: () => void;
  active: boolean;
  externalTrigger?: boolean;
}

const Bell: React.FC<BellProps> = ({ onRing, active, externalTrigger }) => {
  const [shaking, setShaking] = useState(false);

  const handleRing = () => {
    if (!active || shaking) return;
    setShaking(true);
    onRing();
    setTimeout(() => setShaking(false), 200);
  };

  useEffect(() => {
    if (externalTrigger) {
      handleRing();
    }
  }, [externalTrigger]);

  return (
    <div 
      onClick={handleRing}
      className={`relative cursor-pointer transition-transform duration-75 active:scale-95 group
        ${shaking ? 'scale-110' : ''}`}
    >
      {/* Wooden Base */}
      <div className="w-32 h-6 bg-amber-900 rounded-full shadow-2xl mx-auto border-b-4 border-black/40"></div>
      
      {/* Metallic Dome */}
      <div className={`w-24 h-16 bg-gradient-to-b from-yellow-200 via-yellow-400 to-yellow-600 rounded-t-full mx-auto -mt-14 border-b-2 border-yellow-800 shadow-inner flex items-center justify-center relative transition-transform
        ${shaking ? 'translate-y-1' : ''}`}>
        
        {/* Shine */}
        <div className="absolute top-2 left-4 w-6 h-4 bg-white/40 rounded-full blur-[2px]"></div>
        
        {/* Ring Button (The top part) */}
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-gradient-to-b from-gray-300 to-gray-500 rounded-full border-2 border-gray-600 shadow-md"></div>
      </div>

      {/* Control Hint */}
      <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap">
        <span className={`px-3 py-1 bg-black/50 text-white text-xs font-bold rounded-full border border-white/20 transition-all duration-300 ${active ? 'opacity-100' : 'opacity-0 scale-50'}`}>
          SPACE
        </span>
      </div>

      {/* Ring Aura */}
      {shaking && (
        <div className="absolute inset-0 bg-yellow-400/30 rounded-full animate-ping -z-10"></div>
      )}
    </div>
  );
};

export default Bell;
