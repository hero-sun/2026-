
import React, { useState, useCallback, useRef } from 'react';
import { Participant, DrawStatus } from './types';
import { PRESET_NAMES } from './constants';
import { getRandomItems, generateAvatarUrl, parseExcelData } from './utils/helpers';
import SlotColumn from './components/SlotColumn';
import ConfettiEffect from './components/ConfettiEffect';
import { Upload, Users, Power, List, Minus, Plus, X, Trophy } from 'lucide-react';

const App: React.FC = () => {
  const [participants, setParticipants] = useState<Participant[]>(
    PRESET_NAMES.map((name, i) => ({
      id: `preset-${i}`,
      name,
      avatar: generateAvatarUrl(name)
    }))
  );
  const [winners, setWinners] = useState<Participant[]>([]);
  const [status, setStatus] = useState<DrawStatus>(DrawStatus.IDLE);
  const [winnerCount, setWinnerCount] = useState(5);
  const [showConfig, setShowConfig] = useState(false);
  const [showWinnerModal, setShowWinnerModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startDraw = useCallback(() => {
    if (participants.length < winnerCount) {
      alert(`参与人数不足${winnerCount}人！`);
      return;
    }
    setWinners([]);
    setShowWinnerModal(false);
    setStatus(DrawStatus.SPINNING);
  }, [participants, winnerCount]);

  const stopDraw = useCallback(() => {
    const luckyOnes = getRandomItems(participants, winnerCount);
    setWinners(luckyOnes);
    setStatus(DrawStatus.FINISHED);
    // Delay the pop-up slightly for the "stop" animation to feel natural
    setTimeout(() => {
      setShowWinnerModal(true);
    }, 1500);
  }, [participants, winnerCount]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const names = await parseExcelData(file);
      if (names.length > 0) {
        const newParticipants = names.map((name, i) => ({
          id: `upload-${Date.now()}-${i}`,
          name,
          avatar: generateAvatarUrl(name)
        }));
        setParticipants(newParticipants);
        setWinners([]);
        setStatus(DrawStatus.IDLE);
      }
    } catch (err) {
      alert("导入失败");
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col p-4 md:p-6 bg-[#000814] relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute inset-0 tech-grid opacity-20 pointer-events-none"></div>
      
      {/* Header Top Bar */}
      <header className="flex justify-center mb-6 relative z-10">
        <div className="bg-[#001d4a]/80 border-b-4 border-blue-600 px-24 py-4 clip-path-beveled flex items-center gap-6 tech-border">
          <h1 className="text-3xl md:text-4xl font-black text-cyan-400 tracking-[0.6em] glow-cyan">
            思迅互动幸运抽奖
          </h1>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 tech-border bg-black/40 p-8 flex flex-col relative overflow-hidden z-10 border-2 border-blue-900/50">
        
        {status === DrawStatus.IDLE ? (
          /* Idle State: Participant Wall */
          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-6 px-4">
              <div className="flex items-center gap-4">
                 <div className="px-4 py-2 bg-blue-900/40 border border-blue-500/30 rounded text-cyan-400 font-bold text-sm">
                   待抽奖池: {participants.length} 人
                 </div>
                 <div className="flex items-center gap-2 bg-black/60 px-4 py-2 rounded border border-blue-800">
                    <span className="text-blue-300 text-xs font-bold uppercase">本次抽取人数:</span>
                    <button onClick={() => setWinnerCount(Math.max(1, winnerCount - 1))} className="text-cyan-400 hover:text-white transition-colors"><Minus size={14}/></button>
                    <span className="text-xl font-black text-white w-8 text-center">{winnerCount}</span>
                    <button onClick={() => setWinnerCount(winnerCount + 1)} className="text-cyan-400 hover:text-white transition-colors"><Plus size={14}/></button>
                 </div>
              </div>
            </div>
            <div className="flex-1 grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-6 content-start overflow-y-auto pr-2 custom-scrollbar">
              {participants.map((p) => (
                <div key={p.id} className="flex flex-col items-center group">
                  <div className="w-14 h-14 md:w-20 md:h-20 rounded-full border-2 border-blue-900/50 overflow-hidden bg-blue-950 p-1 group-hover:border-cyan-400 transition-all group-hover:scale-110">
                    <img src={p.avatar} alt={p.name} className="w-full h-full object-cover rounded-full opacity-60 group-hover:opacity-100" />
                  </div>
                  <span className="mt-1 text-[10px] md:text-xs text-blue-400/60 font-medium group-hover:text-cyan-300 transition-colors">{p.name}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Drawing / Finished State: 5 Slots Row */
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="w-full max-w-6xl grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 gap-6">
              {Array.from({ length: winnerCount }).map((_, i) => (
                <div key={i} className="animate-in fade-in zoom-in duration-500">
                  <SlotColumn 
                    participants={participants}
                    isSpinning={status === DrawStatus.SPINNING}
                    result={winners[i] || null}
                    delay={i * 100}
                  />
                </div>
              ))}
            </div>
            <div className="mt-12 text-cyan-500/50 font-mono tracking-widest text-sm animate-pulse">
              SYSTEM STATUS: {status === DrawStatus.SPINNING ? 'SELECTING LUCKY ENTITIES...' : 'STABILIZED'}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Control Bar */}
      <footer className="mt-6 flex gap-6 h-20 z-10">
        <button
          onClick={status === DrawStatus.SPINNING ? stopDraw : startDraw}
          className={`flex-[3] flex items-center justify-center gap-4 font-black text-2xl tracking-[0.5em] uppercase transition-all tech-border clip-path-beveled ${
            status === DrawStatus.SPINNING 
              ? 'bg-red-900/40 border-red-500 text-red-400 hover:bg-red-800/60' 
              : 'bg-blue-900/40 border-blue-600 text-cyan-400 hover:bg-blue-800/60 glow-box-cyan'
          }`}
        >
          <Power size={32} className={status === DrawStatus.SPINNING ? 'animate-spin' : ''} />
          {status === DrawStatus.SPINNING ? '定格名单' : '开始抽奖'}
        </button>

        <button
          onClick={() => setShowConfig(true)}
          className="flex-1 flex items-center justify-center gap-3 font-bold text-lg bg-blue-900/20 border-2 border-blue-800 text-blue-200 hover:bg-blue-800/40 transition-all clip-path-beveled"
        >
          <Upload size={24} />
          导入名单
        </button>
      </main>

      {/* Winner Pop-up Modal */}
      {showWinnerModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl animate-in fade-in duration-300 p-4">
          <div className="relative w-full max-w-5xl bg-[#001d4a] tech-border p-12 rounded-lg flex flex-col items-center border-4 border-cyan-500 glow-box-cyan overflow-hidden">
            {/* Corner decors */}
            <div className="absolute top-0 left-0 w-20 h-20 border-t-8 border-l-8 border-cyan-400"></div>
            <div className="absolute bottom-0 right-0 w-20 h-20 border-b-8 border-r-8 border-cyan-400"></div>
            
            <ConfettiEffect />
            
            <div className="flex items-center gap-6 mb-12">
               <Trophy size={64} className="text-yellow-400 glow-cyan animate-bounce" />
               <h2 className="text-6xl font-black text-white tracking-[0.3em] glow-cyan">中奖名单揭晓</h2>
               <Trophy size={64} className="text-yellow-400 glow-cyan animate-bounce" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-8 w-full">
              {winners.map((winner, idx) => (
                <div key={winner.id} className="flex flex-col items-center animate-in zoom-in slide-in-from-bottom-12 duration-700" style={{ animationDelay: `${idx * 150}ms` }}>
                  <div className="relative p-2 rounded-full border-4 border-yellow-500 bg-black shadow-[0_0_30px_rgba(234,179,8,0.5)]">
                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-2 border-white/20">
                      <img src={winner.avatar} alt={winner.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-yellow-500 text-black px-4 py-1 rounded-full text-sm font-black whitespace-nowrap uppercase tracking-tighter">
                      Lucky No.{idx + 1}
                    </div>
                  </div>
                  <span className="mt-6 text-3xl font-black text-white glow-cyan tracking-widest">{winner.name}</span>
                </div>
              ))}
            </div>

            <button 
              onClick={() => { setShowWinnerModal(false); setStatus(DrawStatus.IDLE); }}
              className="mt-16 px-16 py-4 bg-cyan-600 hover:bg-cyan-500 text-white font-black text-xl rounded-full transition-all border-b-8 border-cyan-800 active:translate-y-2 active:border-b-0 uppercase tracking-widest shadow-2xl"
            >
              收下这份好运
            </button>
          </div>
        </div>
      )}

      {/* Admin Modal */}
      {showConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="bg-[#001d4a] tech-border p-10 max-w-md w-full rounded-lg">
            <div className="flex items-center justify-between mb-8 border-b border-blue-500/30 pb-4">
              <h2 className="text-2xl font-bold text-cyan-400 flex items-center gap-3 uppercase tracking-wider">后台管理</h2>
              <button onClick={() => setShowConfig(false)} className="text-blue-400 hover:text-white"><X /></button>
            </div>
            
            <div className="space-y-6">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-blue-500/30 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-blue-800/20 hover:border-cyan-500 transition-all group"
              >
                <Upload size={48} className="text-blue-400 mb-4 group-hover:text-cyan-400" />
                <span className="text-blue-100 font-bold">导入名单 (Excel/CSV)</span>
                <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".txt,.csv" />
              </div>
              <button 
                onClick={() => setShowConfig(false)}
                className="w-full py-4 bg-blue-600 text-white font-bold rounded hover:bg-blue-500 transition-colors uppercase tracking-[0.2em]"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
