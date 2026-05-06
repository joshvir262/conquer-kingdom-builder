import { useState } from 'react';
import { Commander, Equipment, EquipmentSlot, ResourceCost } from '@/types/game';

interface Props {
  commandersManager: any;
  resources: any;
  deductCost: (cost: ResourceCost) => void;
  onClose: () => void;
}

export default function CommandersModal({ commandersManager, resources, deductCost, onClose }: Props) {
  const { commanders, inventory, recruitCommander, craftEquipment, equipItem, unequipItem } = commandersManager;
  const [tab, setTab] = useState<'roster' | 'recruit' | 'forge'>('roster');
  
  const [recruitName, setRecruitName] = useState('');
  
  const RECRUIT_COST = { wood: 0, stone: 0, food: 0, gold: 500 };
  const FORGE_COST = { wood: 200, stone: 200, food: 0, gold: 100 };

  const handleRecruit = (e: React.FormEvent) => {
     e.preventDefault();
     if (!recruitName) return;
     if (resources.gold < RECRUIT_COST.gold) return;
     
     deductCost(RECRUIT_COST);
     recruitCommander(recruitName);
     setRecruitName('');
     setTab('roster');
  };

  const handleForge = () => {
     if (resources.wood < FORGE_COST.wood || resources.stone < FORGE_COST.stone || resources.gold < FORGE_COST.gold) return;
     deductCost(FORGE_COST);
     craftEquipment();
  };

  const renderEquipmentSlot = (c: Commander, slot: EquipmentSlot) => {
     const item = c.equipment[slot];
     return (
        <div className="border border-[#5d4037] bg-[#1a120b] p-2 rounded flex flex-col items-center relative group min-h-[60px] justify-center cursor-pointer">
           <span className="text-xs text-gray-500 absolute top-1 left-1 uppercase tracking-tighter">{slot}</span>
           {item ? (
              <div className="text-center mt-3">
                 <div className="font-bold text-[#ffb300] text-sm">{item.name}</div>
                 {item.bonuses.attackMod && <div className="text-xs text-green-400">+{Math.round(item.bonuses.attackMod * 100)}% Atk</div>}
                 {item.bonuses.speedMod && <div className="text-xs text-blue-400">{Math.round(item.bonuses.speedMod * 100)}% Speed</div>}
                 {item.bonuses.lootMod && <div className="text-xs text-yellow-400">+{Math.round(item.bonuses.lootMod * 100)}% Loot</div>}
                 
                 <div className="absolute inset-0 bg-black/80 hidden group-hover:flex items-center justify-center rounded">
                    <button onClick={() => unequipItem(c.id, slot)} className="bg-red-900 text-white text-xs px-2 py-1 rounded">Unequip</button>
                 </div>
              </div>
           ) : (
              <div className="text-gray-600 italic text-xs mt-2">Empty</div>
           )}
        </div>
     );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 pointer-events-auto">
      <div className="w-full max-w-3xl bg-[#2d1e11] border-4 border-[#5d4037] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.9)] overflow-hidden" style={{ backgroundImage: 'url(/parchment-texture.jpg)', backgroundBlendMode: 'multiply' }}>
        
        <div className="bg-[#1a120b] border-b-2 border-[#5d4037] p-4 flex justify-between items-center shadow-md">
           <h2 className="text-2xl font-bold text-[#bcaaa4] tracking-wider uppercase" style={{ fontFamily: 'var(--font-cinzel), serif' }}>
             ⚔️ Commanders
           </h2>
           <button onClick={onClose} className="text-[#8B5A2B] hover:text-[#f0dfba] font-bold text-2xl leading-none transition-colors outline-none">&times;</button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[70vh]">
           <div className="flex gap-2 border-b border-[#5d4037] pb-2 mb-6">
              <button onClick={() => setTab('roster')} className={`px-4 py-2 font-bold uppercase text-sm rounded transition-colors ${tab === 'roster' ? 'bg-[#5d4037] text-white' : 'text-[#8B5A2B] hover:bg-[#1a120b]'}`}>Roster</button>
              <button onClick={() => setTab('recruit')} className={`px-4 py-2 font-bold uppercase text-sm rounded transition-colors ${tab === 'recruit' ? 'bg-[#5d4037] text-white' : 'text-[#8B5A2B] hover:bg-[#1a120b]'}`}>Recruit</button>
              <button onClick={() => setTab('forge')} className={`px-4 py-2 font-bold uppercase text-sm rounded transition-colors ${tab === 'forge' ? 'bg-[#5d4037] text-white' : 'text-[#8B5A2B] hover:bg-[#1a120b]'}`}>Forge Equipment</button>
           </div>

           {tab === 'roster' && (
              <div className="space-y-6">
                 {commanders.length === 0 ? (
                    <div className="text-center text-gray-400 py-10 italic">No Commanders recruited yet. Visit the Recruit tab to hire your first leader!</div>
                 ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                       {commanders.map((c: Commander) => {
                          const totalAtk = (c.equipment.weapon?.bonuses.attackMod || 0) + (c.equipment.armor?.bonuses.attackMod || 0) + (c.equipment.artifact?.bonuses.attackMod || 0);
                          const totalSpd = (c.equipment.weapon?.bonuses.speedMod || 0) + (c.equipment.armor?.bonuses.speedMod || 0) + (c.equipment.artifact?.bonuses.speedMod || 0);
                          const totalLoot = (c.equipment.weapon?.bonuses.lootMod || 0) + (c.equipment.armor?.bonuses.lootMod || 0) + (c.equipment.artifact?.bonuses.lootMod || 0);
                          
                          return (
                             <div key={c.id} className="bg-[#1a120b]/80 border border-[#5d4037] rounded p-4 relative">
                                {c.isMarching && <div className="absolute top-2 right-2 bg-red-900 text-white text-[10px] px-2 py-1 rounded font-bold uppercase">On March</div>}
                                <h3 className="text-xl font-bold text-white mb-2">{c.name}</h3>
                                <div className="flex gap-2 text-xs font-bold mb-4">
                                   <div className="bg-black/40 px-2 py-1 rounded text-green-400">Atk: +{Math.round(totalAtk * 100)}%</div>
                                   <div className="bg-black/40 px-2 py-1 rounded text-blue-400">Spd: {Math.round(totalSpd * 100)}%</div>
                                   <div className="bg-black/40 px-2 py-1 rounded text-yellow-400">Loot: +{Math.round(totalLoot * 100)}%</div>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                   {renderEquipmentSlot(c, 'weapon')}
                                   {renderEquipmentSlot(c, 'armor')}
                                   {renderEquipmentSlot(c, 'artifact')}
                                </div>
                             </div>
                          )
                       })}
                    </div>
                 )}

                 <div className="mt-8 border-t border-[#5d4037] pt-4">
                    <h3 className="text-xl font-bold text-[#bcaaa4] mb-4 uppercase">Inventory</h3>
                    {inventory.length === 0 ? (
                       <div className="text-gray-500 italic text-sm">Your inventory is empty. Forge items to gear up your Commanders!</div>
                    ) : (
                       <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                          {inventory.map((item: Equipment) => (
                             <div key={item.id} className="bg-[#1a120b]/50 border border-[#5d4037] p-3 rounded">
                                <div className="text-xs text-gray-500 uppercase tracking-tighter mb-1">{item.slot}</div>
                                <div className="font-bold text-[#ffb300] text-sm">{item.name}</div>
                                {item.bonuses.attackMod && <div className="text-xs text-green-400">+{Math.round(item.bonuses.attackMod * 100)}% Atk</div>}
                                {item.bonuses.speedMod && <div className="text-xs text-blue-400">{Math.round(item.bonuses.speedMod * 100)}% Speed</div>}
                                {item.bonuses.lootMod && <div className="text-xs text-yellow-400">+{Math.round(item.bonuses.lootMod * 100)}% Loot</div>}
                                
                                <div className="mt-3 relative">
                                   <select 
                                      className="w-full bg-[#3e2723] text-white text-xs p-1 rounded border border-[#5d4037] outline-none cursor-pointer"
                                      onChange={(e) => {
                                         if (e.target.value) {
                                            equipItem(e.target.value, item.id);
                                            e.target.value = '';
                                         }
                                      }}
                                      defaultValue=""
                                   >
                                      <option value="" disabled>Equip to...</option>
                                      {commanders.filter((c: Commander) => !c.isMarching).map((c: Commander) => (
                                         <option key={c.id} value={c.id}>{c.name}</option>
                                      ))}
                                   </select>
                                </div>
                             </div>
                          ))}
                       </div>
                    )}
                 </div>
              </div>
           )}

           {tab === 'recruit' && (
              <div className="max-w-md mx-auto bg-[#1a120b]/80 p-6 border border-[#5d4037] rounded mt-8">
                 <h3 className="text-xl font-bold text-center text-[#ffb300] mb-2">Hire Commander</h3>
                 <p className="text-sm text-gray-400 text-center mb-6">Commanders can lead your marches to apply massive bonuses to combat power and travel speed.</p>
                 
                 <div className="flex justify-center mb-6 text-xl font-bold">
                    <span className={resources.gold >= RECRUIT_COST.gold ? 'text-yellow-400' : 'text-red-400'}>💰 {RECRUIT_COST.gold} Gold</span>
                 </div>

                 <form onSubmit={handleRecruit} className="space-y-4">
                    <input 
                       type="text" required maxLength={20}
                       value={recruitName} onChange={e => setRecruitName(e.target.value)}
                       placeholder="Enter Commander Name"
                       className="w-full bg-[#2d1e11] border border-[#5d4037] rounded p-3 text-white outline-none focus:border-[#ffb300] text-center font-bold text-lg"
                    />
                    <button 
                       type="submit" 
                       disabled={resources.gold < RECRUIT_COST.gold || !recruitName}
                       className="w-full bg-blue-900 border border-blue-500 text-white font-bold py-3 uppercase tracking-widest hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                       Recruit
                    </button>
                 </form>
              </div>
           )}

           {tab === 'forge' && (
              <div className="max-w-md mx-auto bg-[#1a120b]/80 p-6 border border-[#5d4037] rounded mt-8 text-center">
                 <h3 className="text-xl font-bold text-[#ffb300] mb-2">The Blacksmith</h3>
                 <p className="text-sm text-gray-400 mb-6">Spend resources to forge a random piece of equipment. Legendary items grant massive bonuses!</p>
                 
                 <div className="grid grid-cols-2 gap-4 mb-6 font-bold">
                    <div className={resources.wood >= FORGE_COST.wood ? 'text-green-400' : 'text-red-400'}>🪵 {FORGE_COST.wood} Wood</div>
                    <div className={resources.stone >= FORGE_COST.stone ? 'text-gray-300' : 'text-red-400'}>🪨 {FORGE_COST.stone} Stone</div>
                    <div className={resources.gold >= FORGE_COST.gold ? 'text-yellow-400' : 'text-red-400'}>💰 {FORGE_COST.gold} Gold</div>
                 </div>

                 <button 
                    onClick={handleForge}
                    disabled={resources.wood < FORGE_COST.wood || resources.stone < FORGE_COST.stone || resources.gold < FORGE_COST.gold}
                    className="w-full bg-orange-900 border border-orange-500 text-white font-bold py-3 uppercase tracking-widest hover:bg-orange-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                 >
                    Forge Item
                 </button>
              </div>
           )}
        </div>
      </div>
    </div>
  );
}
