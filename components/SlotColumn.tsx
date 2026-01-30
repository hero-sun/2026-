
import React, { useState, useEffect, useRef } from 'react';
import { Participant } from '../types';

interface SlotColumnProps {
  participants: Participant[];
  isSpinning: boolean;
  result: Participant | null;
  delay: number;
}

const SlotColumn: React.FC<SlotColumnProps> = ({ participants, isSpinning, result, delay }) => {
  const [offset, setOffset] = useState(0);
  const animationRef = useRef<number>();
  const speed = useRef(45); // Faster speed for tech feel
  const ITEM_HEIGHT = 160;

  useEffect(() => {
    if (isSpinning) {
      const animate = () => {
        setOffset(prev => (prev + speed.current) % (participants.length * ITEM_HEIGHT));
        animationRef.current = requestAnimationFrame(animate);
      };
      const timeout = setTimeout(() => {
        animationRef.current = requestAnimationFrame(animate);
      }, delay);
      return () => {
        cancelAnimationFrame(animationRef.current!);
        clearTimeout(timeout);
      };
    } else if (result) {
      const resultIndex = participants.findIndex(p => p.id === result.id);
      if (resultIndex !== -1) {
        // Stop at a specific index in the middle of the triple list
        setOffset((participants.length + resultIndex) * ITEM_HEIGHT);
      }
    }
  }, [isSpinning, participants, result, delay]);

  const displayList = [...participants, ...participants, ...participants];

  return (
    <div className="relative w-full h-[160px] overflow-hidden rounded-lg bg-black/40 border border-cyan-500/20 shadow-inner">
      <div 
        className="absolute top-0 left-0 w-full"
        style={{ 
          transform: `translateY(-${offset}px)`,
          transition: isSpinning ? 'none' : 'transform 1.2s cubic-bezier(0.1, 0.9, 0.2, 1)'
        }}
      >
        {displayList.map((p, idx) => (
          <div 
            key={`${p.id}-${idx}`} 
            style={{ height: `${ITEM_HEIGHT}px` }}
            className="flex flex-col items-center justify-center p-4"
          >
            <div className="relative p-1 rounded-full border-2 border-cyan-500/50 glow-box-cyan bg-cyan-900/20">
              <div className="w-20 h-20 rounded-full overflow-hidden border border-cyan-400">
                <img 
                  src={p.avatar || `https://ui-avatars.com/api/?name=${p.name}&background=0047ab&color=fff`} 
                  alt={p.name} 
                  className="w-full h-full object-cover" 
                />
              </div>
            </div>
            <span className="mt-2 text-cyan-400 font-black text-lg tracking-widest glow-cyan truncate max-w-full uppercase">
              {p.name}
            </span>
          </div>
        ))}
      </div>
      {/* Scanning effect inside slot */}
      <div className="absolute inset-0 pointer-events-none border-y-4 border-cyan-500/10"></div>
    </div>
  );
};

export default SlotColumn;
