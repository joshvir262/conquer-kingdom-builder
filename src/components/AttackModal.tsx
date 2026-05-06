import { useState } from 'react';
import { UnitType, TROOPS, FlankAssignment } from '@/types/game';

interface Props {
  target: { x: number, y: number, level: number, type?: string };
  troops: Record<UnitType, number>;
  buildings?: any[];
  resources?: any;
  onClose: () => void;
  onAttack: (troopsAssigned: { left: FlankAssignment, center: FlankAssignment, right: FlankAssignment }, commanderId?: string) => void;
  onEspionage?: () => void;
  onGather?: (troopsAssigned: { left: FlankAssignment, center: FlankAssignment, right: FlankAssignment }, commanderId?: string) => void;
  commandersManager?: any;
}

export default function AttackModal({ target, troops, buildings, resources, onClose, onAttack, onEspionage, onGather, commandersManager }: Props) {
  const [activeTab, setActiveTab] = useState<'attack' | 'espionage'>('attack');
  const [left, setLeft] = useState<FlankAssignment>({ spearman: 0, archer: 0, knight: 0, catapult: 0 });
  const [center, setCenter] = useState<FlankAssignment>({ spearman: 0, archer: 0, knight: 0, catapult: 0 });
  const [right, setRight] = useState<FlankAssignment>({ spearman: 0, archer: 0, knight: 0, catapult: 0 });
  const [selectedCommanderId, setSelectedCommanderId] = useState<string | undefined>(undefined);
  
  const totalS = left.spearman + center.spearman + right.spearman;
  const totalA = left.archer + center.archer + right.archer;
  const totalK = (left.knight || 0) + (center.knight || 0) + (right.knight || 0);
  const totalC = (left.catapult || 0) + (center.catapult || 0) + (right.catapult || 0);

  const isResourceNode = target.type !== 'castle' && target.type !== undefined;

  const distance = Math.sqrt(Math.pow(target.x - 50, 2) + Math.pow(target.y - 50, 2));
  const travelMins = distance / 10;
  
  // Tactical power
  const getPower = (flank: FlankAssignment) => (flank.spearman * TROOPS.spearman.attack) + (flank.archer * TROOPS.archer.attack) + ((flank.knight || 0) * TROOPS.knight.attack) + ((flank.catapult || 0) * TROOPS.catapult.attack);
  let totalPower = getPower(left) + getPower(center) + getPower(right);
  
  const cmd = commandersManager?.commanders?.find((c: any) => c.id === selectedCommanderId);
  if (cmd?.equipment?.weapon?.bonuses?.attackMod) {
     totalPower = Math.floor(totalPower * (1 + cmd.equipment.weapon.bonuses.attackMod));
  }
  
  // Adjusted DEF: Walls 1.2x, Gate 1.5x
  const baseDef = target.level * 40;
  const defLeft = Math.floor(baseDef * 1.2);
  const defRight = Math.floor(baseDef * 1.2);
  const defCenter = Math.floor(baseDef * 1.5);

  const carryingCapacity = (totalS * 10) + (totalA * 5) + (totalK * 15) + (totalC * 0);

  const handleLaunch = () => {
    if (isResourceNode) {
       if (carryingCapacity > 0 && onGather) onGather({ left, center, right }, selectedCommanderId);
    } else {
       if (totalPower > 0) onAttack({ left, center, right }, selectedCommanderId);
    }
  };

  const renderFlank = (title: string, state: FlankAssignment, setter: any, def?: number) => (
    <div className="bg-[#1a120b]/80 border border-[#b38b3a]/30 rounded p-3 shadow text-sm">
       <div className="flex justify-between items-center mb-1 text-xs">
          <span className="text-[#f0dfba] font-bold tracking-widest uppercase">{title}</span>
          {def !== undefined && <span className="text-red-400 font-bold">Def: {def}</span>}
       </div>
       <div className="flex items-center gap-2 mb-2">
          <span title="Spearmen" className="text-lg">🗡️</span>
          <input type="range" min="0" max={Math.max(0, (troops.spearman || 0) - totalS + state.spearman)} value={state.spearman} onChange={e => setter({...state, spearman: parseInt(e.target.value)})} className="w-full accent-[#e3bd32]" />
          <span className="w-8 text-right font-bold text-[#e3bd32]">{state.spearman}</span>
       </div>
       <div className="flex items-center gap-2 mb-2">
          <span title="Archers" className="text-lg">🏹</span>
          <input type="range" min="0" max={Math.max(0, (troops.archer || 0) - totalA + state.archer)} value={state.archer} onChange={e => setter({...state, archer: parseInt(e.target.value)})} className="w-full accent-[#e3bd32]" />
          <span className="w-8 text-right font-bold text-[#e3bd32]">{state.archer}</span>
       </div>
       <div className="flex items-center gap-2 mb-2">
          <span title="Knights" className="text-lg">🐎</span>
          <input type="range" min="0" max={Math.max(0, (troops.knight || 0) - totalK + (state.knight || 0))} value={state.knight || 0} onChange={e => setter({...state, knight: parseInt(e.target.value)})} className="w-full accent-[#e3bd32]" />
          <span className="w-8 text-right font-bold text-[#e3bd32]">{state.knight || 0}</span>
       </div>
       <div className="flex items-center gap-2">
          <span title="Catapults" className="text-lg">☄️</span>
          <input type="range" min="0" max={Math.max(0, (troops.catapult || 0) - totalC + (state.catapult || 0))} value={state.catapult || 0} onChange={e => setter({...state, catapult: parseInt(e.target.value)})} className="w-full accent-[#e3bd32]" />
          <span className="w-8 text-right font-bold text-[#e3bd32]">{state.catapult || 0}</span>
       </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 pointer-events-auto">
      <div className="w-full max-w-lg bg-[#2d1e11] border-4 border-red-900 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.9)] overflow-hidden" style={{ backgroundImage: 'url(/parchment-texture.jpg)', backgroundBlendMode: 'multiply' }}>
        
        <div className="bg-[#1a120b] border-b-2 border-red-900 p-4 flex justify-between items-center shadow-md">
           <div className="flex gap-4">
              <h2 
                 onClick={() => setActiveTab('attack')}
                 className={`text-2xl font-bold tracking-wider uppercase cursor-pointer transition-colors ${activeTab === 'attack' ? (isResourceNode ? 'text-green-500 border-b-2 border-green-500' : 'text-red-500 border-b-2 border-red-500') : 'text-gray-500 hover:text-gray-300'}`} 
                 style={{ fontFamily: 'var(--font-cinzel), serif' }}
              >
                 {isResourceNode ? 'Gather' : 'Assault'}
              </h2>
              {!isResourceNode && (
                 <h2 
                    onClick={() => setActiveTab('espionage')}
                    className={`text-2xl font-bold tracking-wider uppercase cursor-pointer transition-colors ${activeTab === 'espionage' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-blue-900 hover:text-blue-700'}`} 
                    style={{ fontFamily: 'var(--font-cinzel), serif' }}
                 >
                    Espionage
                 </h2>
              )}
           </div>
           <button onClick={onClose} className="text-[#8B5A2B] hover:text-[#f0dfba] font-bold text-2xl leading-none transition-colors outline-none">&times;</button>
        </div>

        <div className="p-4">
           {activeTab === 'attack' ? (
              <>
                 <div className="flex gap-2 justify-between bg-black/40 border border-white/10 p-2 rounded mb-4 shadow-inner text-xs">
              <div className="text-center"><p className="text-gray-400 font-bold uppercase tracking-widest mb-1">Travel</p><p className="font-bold text-[#e3bd32]">{travelMins.toFixed(1)}m</p></div>
              <div className="text-center"><p className="text-gray-400 font-bold uppercase tracking-widest mb-1">Spearmen</p><p className="font-bold text-white">{(troops.spearman || 0) - totalS}</p></div>
              <div className="text-center"><p className="text-gray-400 font-bold uppercase tracking-widest mb-1">Archers</p><p className="font-bold text-white">{(troops.archer || 0) - totalA}</p></div>
              <div className="text-center"><p className="text-gray-400 font-bold uppercase tracking-widest mb-1">Knights</p><p className="font-bold text-white">{(troops.knight || 0) - totalK}</p></div>
              <div className="text-center"><p className="text-gray-400 font-bold uppercase tracking-widest mb-1">Catapults</p><p className="font-bold text-white">{(troops.catapult || 0) - totalC}</p></div>
           </div>

           <div className="space-y-2 mb-4">
              {renderFlank("Left Flank", left, setLeft, isResourceNode ? undefined : defLeft)}
              {renderFlank("Center", center, setCenter, isResourceNode ? undefined : defCenter)}
              {renderFlank("Right Flank", right, setRight, isResourceNode ? undefined : defRight)}
           </div>

           <div className="flex justify-between items-center bg-black/60 p-3 rounded border-2 border-dashed border-[#b38b3a]/50 mb-4 font-bold shadow-inner">
              <span className="text-gray-400 tracking-widest text-sm uppercase">{isResourceNode ? 'Carrying Capacity:' : 'Total Army Pwr:'}</span>
              <span className={`text-2xl ${isResourceNode ? 'text-green-500' : 'text-[#e3bd32]'}`}>{isResourceNode ? '🧺 ' + carryingCapacity : '⚔️ ' + totalPower}</span>
           </div>

           {commandersManager && commandersManager.commanders.length > 0 && (
              <div className="mb-4 bg-[#1a120b]/80 border border-[#b38b3a]/30 p-3 rounded">
                 <h3 className="text-[#f0dfba] font-bold text-xs uppercase tracking-widest mb-2">Assign Commander</h3>
                 <select 
                    value={selectedCommanderId || ''} 
                    onChange={e => setSelectedCommanderId(e.target.value || undefined)}
                    className="w-full bg-[#3e2723] border border-[#5d4037] text-white p-2 rounded text-sm outline-none"
                 >
                    <option value="">No Commander</option>
                    {commandersManager.commanders.filter((c: any) => !c.isMarching).map((c: any) => (
                       <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                 </select>
                 {cmd && (
                    <div className="mt-2 text-xs flex gap-2">
                       {cmd.equipment.weapon?.bonuses.attackMod && <span className="text-green-400">+{Math.round(cmd.equipment.weapon.bonuses.attackMod * 100)}% Atk</span>}
                       {cmd.equipment.armor?.bonuses.speedMod && <span className="text-blue-400">{Math.round(cmd.equipment.armor.bonuses.speedMod * 100)}% Speed</span>}
                       {cmd.equipment.artifact?.bonuses.lootMod && <span className="text-yellow-400">+{Math.round(cmd.equipment.artifact.bonuses.lootMod * 100)}% Loot</span>}
                    </div>
                 )}
              </div>
           )}

           <button 
              onClick={handleLaunch} 
              disabled={isResourceNode ? carryingCapacity === 0 : totalPower === 0}
              className={`w-full py-3 rounded text-xl font-bold tracking-widest border-2 shadow-lg transition-all outline-none ${(isResourceNode ? carryingCapacity === 0 : totalPower === 0) ? 'bg-[#251a10] border-[#474c52] text-[#6c7278] cursor-not-allowed' : isResourceNode ? 'bg-green-900 border-green-500 text-white hover:bg-green-800 hover:scale-105' : 'bg-red-900 border-red-500 text-white hover:bg-red-800 hover:scale-105'}`}
              style={{ fontFamily: 'var(--font-cinzel), serif' }}
           >
              {isResourceNode ? 'SEND GATHERERS' : 'MARCH TO WAR'}
           </button>
              </>
           ) : !isResourceNode ? (
              <div className="flex flex-col items-center py-6 text-center">
                 <span className="text-5xl mb-4">🕵️</span>
                 <p className="text-[#f0dfba] font-bold mb-4 tracking-widest uppercase">Send Spies to Scout Flanks</p>
                 <div className="bg-black/60 p-4 rounded border-2 border-[#b38b3a]/30 shadow-inner mb-6 text-left w-full max-w-sm">
                    <p className="text-sm text-gray-300 mb-2">Cost: <span className="text-[#e3bd32] font-bold">{(target.level * 20)} Gold</span></p>
                    <p className="text-sm text-gray-300">Time: <span className="text-[#e3bd32] font-bold">{travelMins.toFixed(1)} mins</span></p>
                 </div>
                 
                 {(!buildings?.some(b => b.type === 'tavern' && b.status === 'active')) ? (
                    <div className="bg-red-900/50 border border-red-500 text-red-200 p-3 rounded font-bold uppercase tracking-widest text-sm shadow-[0_0_15px_rgba(255,0,0,0.3)]">
                       Requires Tavern
                    </div>
                 ) : ((resources?.gold || 0) < target.level * 20) ? (
                    <div className="bg-red-900/50 border border-red-500 text-red-200 p-3 rounded font-bold uppercase tracking-widest text-sm shadow-[0_0_15px_rgba(255,0,0,0.3)]">
                       Not Enough Gold
                    </div>
                 ) : (
                    <button 
                       onClick={() => onEspionage && onEspionage()}
                       className="w-full py-3 rounded text-xl font-bold tracking-widest border-2 shadow-[0_0_20px_rgba(59,130,246,0.5)] transition-all outline-none bg-blue-900 border-blue-500 text-white hover:bg-blue-800 hover:scale-105"
                       style={{ fontFamily: 'var(--font-cinzel), serif' }}
                    >
                       DISPATCH SPY
                    </button>
                 )}
              </div>
           ) : null}
        </div>
      </div>
    </div>
  );
}
