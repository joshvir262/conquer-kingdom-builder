import { useState } from 'react';
import { UnitType, TROOPS, FlankAssignment, DefenseAllocation } from '@/types/game';

interface Props {
  troops: Record<UnitType, number>;
  initialAllocation: DefenseAllocation;
  onClose: () => void;
  onSave: (allocation: DefenseAllocation) => void;
  onTriggerTrial: (level: number) => void;
}

export default function DefenseModal({ troops, initialAllocation, onClose, onSave, onTriggerTrial }: Props) {
  const [left, setLeft] = useState<FlankAssignment>(initialAllocation.left);
  const [center, setCenter] = useState<FlankAssignment>(initialAllocation.center);
  const [right, setRight] = useState<FlankAssignment>(initialAllocation.right);
  const [trialLevel, setTrialLevel] = useState(1);
  
  const totalS = left.spearman + center.spearman + right.spearman;
  const totalA = left.archer + center.archer + right.archer;
  const totalK = (left.knight || 0) + (center.knight || 0) + (right.knight || 0);
  const totalC = (left.catapult || 0) + (center.catapult || 0) + (right.catapult || 0);

  const handleSave = () => {
    onSave({ left, center, right });
    onClose();
  };

  const renderFlank = (title: string, state: FlankAssignment, setter: any) => (
    <div className="bg-[#1a120b]/80 border border-[#4a5568] rounded p-3 shadow text-sm">
       <div className="flex justify-between items-center mb-1 text-xs">
          <span className="text-[#a0aec0] font-bold tracking-widest uppercase">{title}</span>
       </div>
       <div className="flex items-center gap-2 mb-2">
          <span title="Spearmen" className="text-lg">🗡️</span>
          <input type="range" min="0" max={Math.max(0, (troops.spearman || 0) - totalS + state.spearman)} value={state.spearman} onChange={e => setter({...state, spearman: parseInt(e.target.value)})} className="w-full accent-blue-500" />
          <span className="w-8 text-right font-bold text-blue-400">{state.spearman}</span>
       </div>
       <div className="flex items-center gap-2 mb-2">
          <span title="Archers" className="text-lg">🏹</span>
          <input type="range" min="0" max={Math.max(0, (troops.archer || 0) - totalA + state.archer)} value={state.archer} onChange={e => setter({...state, archer: parseInt(e.target.value)})} className="w-full accent-blue-500" />
          <span className="w-8 text-right font-bold text-blue-400">{state.archer}</span>
       </div>
       <div className="flex items-center gap-2 mb-2">
          <span title="Knights" className="text-lg">🐎</span>
          <input type="range" min="0" max={Math.max(0, (troops.knight || 0) - totalK + (state.knight || 0))} value={state.knight || 0} onChange={e => setter({...state, knight: parseInt(e.target.value)})} className="w-full accent-blue-500" />
          <span className="w-8 text-right font-bold text-blue-400">{state.knight || 0}</span>
       </div>
       <div className="flex items-center gap-2">
          <span title="Catapults" className="text-lg">☄️</span>
          <input type="range" min="0" max={Math.max(0, (troops.catapult || 0) - totalC + (state.catapult || 0))} value={state.catapult || 0} onChange={e => setter({...state, catapult: parseInt(e.target.value)})} className="w-full accent-blue-500" />
          <span className="w-8 text-right font-bold text-blue-400">{state.catapult || 0}</span>
       </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 pointer-events-auto">
      <div className="w-full max-w-lg bg-[#2d1e11] border-4 border-blue-900 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.9)] overflow-hidden" style={{ backgroundImage: 'url(/parchment-texture.jpg)', backgroundBlendMode: 'multiply' }}>
        
        <div className="bg-[#1a120b] border-b-2 border-blue-900 p-4 flex justify-between items-center shadow-md">
           <h2 className="text-2xl font-bold text-blue-400 tracking-wider uppercase" style={{ fontFamily: 'var(--font-cinzel), serif' }}>🛡️ Castle Defense Strategy</h2>
           <button onClick={onClose} className="text-[#8B5A2B] hover:text-[#f0dfba] font-bold text-2xl leading-none transition-colors outline-none">&times;</button>
        </div>

        <div className="p-4">
           <div className="flex gap-2 justify-between bg-black/40 border border-white/10 p-2 rounded mb-4 shadow-inner text-xs">
               <div className="text-center"><p className="text-gray-400 font-bold uppercase tracking-widest mb-1">Spearmen</p><p className="font-bold text-white">{(troops.spearman || 0) - totalS}</p></div>
               <div className="text-center"><p className="text-gray-400 font-bold uppercase tracking-widest mb-1">Archers</p><p className="font-bold text-white">{(troops.archer || 0) - totalA}</p></div>
               <div className="text-center"><p className="text-gray-400 font-bold uppercase tracking-widest mb-1">Knights</p><p className="font-bold text-white">{(troops.knight || 0) - totalK}</p></div>
               <div className="text-center"><p className="text-gray-400 font-bold uppercase tracking-widest mb-1">Catapults</p><p className="font-bold text-white">{(troops.catapult || 0) - totalC}</p></div>
            </div>

           <div className="space-y-2 mb-4">
              {renderFlank("Left Flank (Wall)", left, setLeft)}
              {renderFlank("Front Center (Gate)", center, setCenter)}
              {renderFlank("Right Flank (Wall)", right, setRight)}
           </div>

           <button 
              onClick={handleSave} 
              className="w-full py-3 rounded text-xl font-bold tracking-widest border-2 shadow-lg transition-all outline-none bg-blue-900 border-blue-500 text-white hover:bg-blue-800 hover:scale-105 mb-4"
              style={{ fontFamily: 'var(--font-cinzel), serif' }}
           >
              SAVE DEFENSES
           </button>

           <div className="border-t border-blue-900/50 pt-4">
               <h3 className="text-center text-red-500 font-bold uppercase tracking-widest mb-2" style={{ fontFamily: 'var(--font-cinzel), serif' }}>Test Defenses</h3>
               <div className="flex gap-2 items-center justify-center">
                   <div className="bg-black/40 px-3 py-2 rounded text-gray-300 font-bold flex items-center gap-2">
                       <span>Trial Level:</span>
                       <input type="number" min="1" max="10" value={trialLevel} onChange={e => setTrialLevel(parseInt(e.target.value) || 1)} className="bg-transparent w-12 text-center text-white border-b border-gray-600 outline-none" />
                   </div>
                   <button 
                      onClick={() => {
                          onSave({ left, center, right });
                          onTriggerTrial(trialLevel);
                          onClose();
                      }}
                      className="bg-red-900 hover:bg-red-800 text-white px-4 py-2 rounded border border-red-500 font-bold uppercase tracking-widest shadow-lg transition-transform hover:scale-105"
                   >
                       Trigger Siege
                   </button>
               </div>
               <p className="text-center text-xs text-gray-400 mt-2 italic">Triggers an incoming NPC attack. Casualties will be permanently lost!</p>
           </div>
        </div>
      </div>
    </div>
  );
}
