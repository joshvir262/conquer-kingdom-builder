import { useState, useRef, MouseEvent, useEffect } from 'react';
import { March, UnitType } from '@/types/game';
import AttackModal from './AttackModal';

interface Props {
   level: number;
   xp: number;
   resources: any;
   buildings?: any[];
   troops: Record<UnitType, number>;
   currentTroopsCount: number;
   populationCap: number;
   setView: (view: 'castle' | 'map') => void;
   deductCost?: (cost: any) => void;
   marches: March[];
   sendAttack: (x: number, y: number, targetLevel: number, split: any, commanderId?: string) => void;
   sendEspionage?: (x: number, y: number, targetLevel: number) => void;
   sendGather?: (x: number, y: number, type: string, targetLevel: number, split: any, commanderId?: string) => void;
   commandersManager?: any;
}

const MAP_SIZE = 100;
const TILE_SIZE = 64;

export default function WorldMap({ level, xp, resources, buildings, troops, currentTroopsCount, populationCap, setView, deductCost, marches, sendAttack, sendEspionage, sendGather, commandersManager }: Props) {
   const [offset, setOffset] = useState({ x: 0, y: 0 });
   const [isDragging, setIsDragging] = useState(false);
   const dragStart = useRef({ x: 0, y: 0 });
   const [mounted, setMounted] = useState(false);

   useEffect(() => {
      setMounted(true);
      setOffset({ x: - (50 * TILE_SIZE) + window.innerWidth/2, y: - (50 * TILE_SIZE) + window.innerHeight/2 });
   }, []);

   // Keep deterministic nodes generating consistently resolving bounds statically cleanly natively avoiding backend mutations actively.
   const [nodes] = useState(() => {
      const arr: any[] = [];
      const seededRandom = (seed: number) => {
         const x = Math.sin(seed++) * 10000;
         return x - Math.floor(x);
      };
      
      for(let i=0; i<40; i++) {
         const x = Math.floor(seededRandom(i*10) * MAP_SIZE);
         const y = Math.floor(seededRandom(i*20) * MAP_SIZE);
         if (x === 50 && y === 50) continue;
         if (arr.some(n => n.x === x && n.y === y)) continue;
         const lvl = Math.floor(seededRandom(i*30) * 5) + 1;
         
         let type = 'castle';
         const typeRand = seededRandom(i*40);
         if (typeRand > 0.8) type = 'wood';
         else if (typeRand > 0.6) type = 'stone';
         else if (typeRand > 0.4) type = 'food';
         else if (typeRand > 0.3) type = 'gold';

         arr.push({ id: `node-${i}`, x, y, level: lvl, type });
      }
      return arr;
   });

   const [selectedTarget, setSelectedTarget] = useState<{x:number, y:number, level:number, type?: string} | null>(null);

   const handleMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      setIsDragging(true);
      dragStart.current = { x: e.clientX, y: e.clientY };
   };
   
   const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
         const dx = e.clientX - dragStart.current.x;
         const dy = e.clientY - dragStart.current.y;
         setOffset(prev => ({ x: prev.x + dx, y: prev.y + dy }));
         dragStart.current = { x: e.clientX, y: e.clientY };
      }
   };
   
   const handleMouseUp = () => setIsDragging(false);

   if (!mounted) return <div className="w-full h-screen bg-[#1a2e1d]" />;

   return (
       <div 
         className="w-full h-screen bg-[#1a2e1d] overflow-hidden select-none relative"
         style={{ backgroundImage: 'radial-gradient(circle at center, #234d2b 0%, #031206 100%)' }}
         onMouseDown={handleMouseDown} onMouseMove={handleMouseMove} onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}
       >
          <div className="absolute top-0 left-0 w-full z-50 px-8 py-3 flex items-center justify-between pointer-events-auto shadow-md border-b-4 border-[#8B5A2B]" style={{ background: '#dccba2 url(/parchment-texture.jpg)', backgroundBlendMode: 'multiply' }}>
              <div className="flex items-center gap-6">
                 <button onClick={() => setView('castle')} className="bg-[#1a120b] border-2 border-[#b38b3a] text-[#f0dfba] font-bold px-6 py-2 rounded hover:scale-105 transition-all shadow-lg tracking-widest uppercase" style={{ fontFamily: 'var(--font-cinzel), serif' }}>
                    ♜ Return to Castle
                 </button>
                 <span className="text-xl font-bold tracking-widest text-[#42210a] drop-shadow-md" style={{ fontFamily: 'var(--font-cinzel), serif' }}>Expedition Map</span>
              </div>

              {/* Status Display Mirroring Architecture */}
              <div className="flex gap-3 font-bold text-[#f0dfba] text-base" style={{ fontFamily: 'var(--font-cinzel), serif' }}>
                 <div className="bg-[#1c1d1c] border-2 border-[#8B5A2B] border-b-[#b38b3a] border-r-[#b38b3a] px-3 py-1.5 rounded shadow-inner drop-shadow-md flex items-center">
                    ⚔️ <span className="ml-1 text-[#e3bd32]">{currentTroopsCount} / {populationCap}</span>
                 </div>
              </div>
          </div>

          <div className="absolute top-0 left-0 origin-top-left will-change-transform" style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}>
               <div 
                   className="absolute inset-0 opacity-[0.03] pointer-events-none" 
                   style={{ width: MAP_SIZE * TILE_SIZE, height: MAP_SIZE * TILE_SIZE, backgroundImage: `linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)`, backgroundSize: `${TILE_SIZE}px ${TILE_SIZE}px` }} 
               />

               {/* Your Kingdom Anchor Instance safely scaling dynamically globally resolving constraints. */}
               <div className="absolute flex flex-col items-center justify-end z-20 pointer-events-auto" style={{ left: 50 * TILE_SIZE, top: 50 * TILE_SIZE, width: TILE_SIZE, height: TILE_SIZE }}>
                  <div className="w-16 h-16 bg-[#e3bd32] rounded shadow-[0_0_30px_#e3bd32] border-4 border-[#42210a] flex items-center justify-center text-4xl hover:scale-110 transition-transform cursor-pointer" title="Your Primary Stronghold">👑</div>
                  <span className="absolute -bottom-6 whitespace-nowrap bg-black/80 px-2 rounded text-white font-bold text-xs border border-[#e3bd32] shadow-xl uppercase tracking-widest">Your Realm</span>
                  
                  {/* Origin March Trails */}
                  {marches.map(m => {
                     const dx = m.targetX - m.originX;
                     const dy = m.targetY - m.originY;
                     const length = Math.sqrt(dx*dx + dy*dy) * TILE_SIZE;
                     const angle = Math.atan2(dy, dx) * 180 / Math.PI;
                     
                     return (
                        <div key={m.id} className="absolute w-1 pointer-events-none origin-bottom z-10" style={{
                           height: length,
                           left: '50%',
                           bottom: '50%',
                           backgroundColor: m.type === 'attack' ? 'rgba(239,68,68,0.5)' : m.type === 'gather' ? 'rgba(34,197,94,0.5)' : 'rgba(59,130,246,0.5)',
                           transform: `rotate(${angle - 90}deg) translateY(${TILE_SIZE/2}px)`,
                           boxShadow: `0 0 10px ${m.type === 'attack' ? 'red' : m.type === 'gather' ? '#22c55e' : 'blue'}`
                        }}>
                           <div className={`absolute -bottom-4 -left-4 w-8 h-8 rounded-full flex items-center justify-center bg-black/80 font-bold border-2 ${m.type === 'attack' ? 'border-red-500 animate-pulse text-xl' : m.type === 'gather' ? 'border-green-500 text-lg' : 'border-blue-500 text-lg'} shadow-lg text-white drop-shadow`} style={{ transform: 'rotate(90deg)' }}>
                              {m.type === 'attack' ? '⚔️' : m.type === 'gather' ? '🧺' : '🚶'}
                           </div>
                        </div>
                     )
                  })}
               </div>

               {/* Random Procedural Robber Node Logic explicitly mapping cleanly natively decoupled visually. */}
                {nodes.map(n => {
                   const isResource = n.type !== 'castle';
                   const icon = n.type === 'wood' ? '🌲' : n.type === 'stone' ? '🪨' : n.type === 'food' ? '🌾' : n.type === 'gold' ? '🟡' : '👹';
                   const borderColor = isResource ? 'border-[#b38b3a]' : 'border-[#b53c3c]';
                   const hoverShadow = isResource ? 'group-hover:shadow-[0_5px_20px_#e3bd32]' : 'group-hover:shadow-[0_5px_20px_#ef4444]';
                   const badgeColor = isResource ? 'text-[#e3bd32] border-[#b38b3a]' : 'text-red-500 border-red-900';

                   return (
                      <div 
                         key={n.id} 
                         className="absolute flex flex-col items-center justify-end hover:-translate-y-2 transition-transform cursor-pointer group z-20 pointer-events-auto" 
                         style={{ left: n.x * TILE_SIZE, top: n.y * TILE_SIZE, width: TILE_SIZE, height: TILE_SIZE }}
                         onMouseDown={e => e.stopPropagation()}
                         onClick={() => setSelectedTarget({ x: n.x, y: n.y, level: n.level, type: n.type })}
                      >
                         <div className={`w-14 h-14 bg-[#23170e] border-2 ${borderColor} rounded shadow-[0_5px_15px_rgba(0,0,0,0.8)] flex items-center justify-center text-3xl ${hoverShadow}`}>{icon}</div>
                         <span className={`absolute -bottom-6 whitespace-nowrap bg-black/80 px-2 rounded font-bold text-xs border shadow uppercase tracking-wider ${badgeColor}`}>Level {n.level}</span>
                      </div>
                   );
                })}
          </div>

          {selectedTarget && (
             <AttackModal 
                target={selectedTarget as any} 
                troops={troops}
                buildings={buildings}
                resources={resources}
                commandersManager={commandersManager}
                onClose={() => setSelectedTarget(null)}
                onAttack={(split, commanderId) => {
                   sendAttack(selectedTarget.x, selectedTarget.y, selectedTarget.level, split, commanderId);
                   setSelectedTarget(null);
                }}
                onGather={(split, commanderId) => {
                   if (sendGather) {
                      sendGather(selectedTarget.x, selectedTarget.y, selectedTarget.type || 'wood', selectedTarget.level, split, commanderId);
                   }
                   setSelectedTarget(null);
                }}
                onEspionage={() => {
                   if (sendEspionage) {
                      const cost = { wood: 0, stone: 0, food: 0, gold: selectedTarget.level * 20 };
                      if (deductCost) deductCost(cost);
                      sendEspionage(selectedTarget.x, selectedTarget.y, selectedTarget.level);
                   }
                   setSelectedTarget(null);
                }}
             />
          )}
       </div>
   )
}
