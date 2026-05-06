import { useState } from 'react';
import { UnitType, TROOPS, PlacedBuilding } from '@/types/game';

interface Props {
  onClose: () => void;
  onRecruit: (type: UnitType, amount: number) => void;
  resources: any;
  populationCap: number;
  currentTroopsCount: number;
  queueDepth: number;
  buildings: PlacedBuilding[];
}

export default function RecruitmentModal({ onClose, onRecruit, resources, populationCap, currentTroopsCount, queueDepth, buildings }: Props) {
  const [selectedTab, setSelectedTab] = useState<UnitType>('spearman');
  const [amount, setAmount] = useState(1);
  
  const hasStables = buildings.some(b => b.type === 'stables' && b.status === 'active');
  const hasWorkshop = buildings.some(b => b.type === 'siegeWorkshop' && b.status === 'active');
  
  const config = TROOPS[selectedTab];
  
  const availablePop = Math.max(0, populationCap - currentTroopsCount - queueDepth);
  const affordableWood = config.cost.wood > 0 ? Math.floor(resources.wood / config.cost.wood) : 999;
  const affordableStone = config.cost.stone > 0 ? Math.floor(resources.stone / config.cost.stone) : 999;
  const affordableFood = config.cost.food > 0 ? Math.floor(resources.food / config.cost.food) : 999;
  const affordableGold = config.cost.gold > 0 ? Math.floor(resources.gold / config.cost.gold) : 999;
  
  const maxAffordable = Math.min(affordableWood, affordableStone, affordableFood, affordableGold);
  const hardLimit = Math.min(availablePop, maxAffordable);

  const handleSlider = (e: any) => {
     setAmount(parseInt(e.target.value));
  };

  const executeRecruit = () => {
     if (amount > 0 && amount <= hardLimit) {
        onRecruit(selectedTab, amount);
        onClose();
     }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#2d1e11] border-4 border-[#8B5A2B] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.9)] overflow-hidden" style={{ backgroundImage: 'url(/parchment-texture.jpg)', backgroundBlendMode: 'multiply' }}>
        
        <div className="bg-[#1a120b] border-b-2 border-[#b38b3a] p-4 flex justify-between items-center shadow-md">
           <h2 className="text-2xl font-bold text-[#f0dfba] tracking-wider" style={{ fontFamily: 'var(--font-cinzel), serif' }}>Barracks</h2>
           <button onClick={onClose} className="text-[#8B5A2B] hover:text-[#f0dfba] font-bold text-2xl leading-none transition-colors">&times;</button>
        </div>

        <div className="flex bg-[#1f1500] border-b border-[#8B5A2B]/50 overflow-x-auto custom-scrollbar">
           <button onClick={() => { setSelectedTab('spearman'); setAmount(Math.min(1, hardLimit)); }} className={`flex-1 py-3 px-2 font-bold border-b-4 ${selectedTab === 'spearman' ? 'border-[#e3bd32] text-[#e3bd32]' : 'border-transparent text-[#8B5A2B] hover:text-[#b38b3a]'} uppercase tracking-widest transition-colors min-w-[100px] whitespace-nowrap`} style={{ fontFamily: 'var(--font-cinzel), serif' }}>Spearman</button>
           <button onClick={() => { setSelectedTab('archer'); setAmount(Math.min(1, hardLimit)); }} className={`flex-1 py-3 px-2 font-bold border-b-4 ${selectedTab === 'archer' ? 'border-[#e3bd32] text-[#e3bd32]' : 'border-transparent text-[#8B5A2B] hover:text-[#b38b3a]'} uppercase tracking-widest transition-colors min-w-[100px] whitespace-nowrap`} style={{ fontFamily: 'var(--font-cinzel), serif' }}>Archer</button>
           <button onClick={() => { setSelectedTab('knight'); setAmount(Math.min(1, hardLimit)); }} className={`flex-1 py-3 px-2 font-bold border-b-4 ${selectedTab === 'knight' ? 'border-[#e3bd32] text-[#e3bd32]' : 'border-transparent text-[#8B5A2B] hover:text-[#b38b3a]'} uppercase tracking-widest transition-colors min-w-[100px] whitespace-nowrap`} style={{ fontFamily: 'var(--font-cinzel), serif' }}>Knight {hasStables ? '' : '🔒'}</button>
           <button onClick={() => { setSelectedTab('catapult'); setAmount(Math.min(1, hardLimit)); }} className={`flex-1 py-3 px-2 font-bold border-b-4 ${selectedTab === 'catapult' ? 'border-[#e3bd32] text-[#e3bd32]' : 'border-transparent text-[#8B5A2B] hover:text-[#b38b3a]'} uppercase tracking-widest transition-colors min-w-[100px] whitespace-nowrap`} style={{ fontFamily: 'var(--font-cinzel), serif' }}>Catapult {hasWorkshop ? '' : '🔒'}</button>
        </div>

        <div className="p-6">
           {((selectedTab === 'knight' && !hasStables) || (selectedTab === 'catapult' && !hasWorkshop)) ? (
              <div className="text-center py-12">
                 <div className="text-5xl mb-4">🔒</div>
                 <h3 className="text-2xl font-bold text-red-500 mb-2" style={{ fontFamily: 'var(--font-cinzel), serif' }}>Requires {selectedTab === 'knight' ? 'Stables' : 'Siege Workshop'}</h3>
                 <p className="text-[#8B5A2B]">Build the required structure to unlock this unit.</p>
              </div>
           ) : (
           <>
              <div className="flex gap-6 mb-6">
                 <div className="w-24 h-24 bg-[#1a120b] border-2 border-[#b38b3a]/50 flex items-center justify-center text-5xl rounded drop-shadow">
                    {selectedTab === 'spearman' ? '🗡️' : selectedTab === 'archer' ? '🏹' : selectedTab === 'knight' ? '🐎' : '☄️'}
                 </div>
                 <div className="flex-1 text-[#f0dfba] space-y-1">
                 <p className="font-bold text-lg mb-2 truncate" style={{ fontFamily: 'var(--font-cinzel), serif' }}>{config.name}</p>
                 <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-sm bg-black/40 p-2 rounded border border-white/5 font-bold">
                    <p className={resources.wood < config.cost.wood ? 'text-red-500' : ''}>🪵 {config.cost.wood}</p>
                    <p className={resources.food < config.cost.food ? 'text-red-500' : ''}>🍞 {config.cost.food}</p>
                    <p className={resources.gold < config.cost.gold ? 'text-red-500' : ''}>🟡 {config.cost.gold}</p>
                    <p className="text-blue-400 font-bold">⚔️ {config.attack}</p>
                    <p className="text-gray-400 font-bold">🛡️ {config.defense}</p>
                 </div>
                 <p className="text-red-400 text-xs mt-1 bg-red-900/40 px-2 py-0.5 rounded border border-red-500/30">Upkeep: {config.foodUpkeep} Food/Hr</p>
              </div>
           </div>

           <div className="bg-[#1a120b]/80 border border-[#b38b3a]/30 rounded-lg p-4 shadow-inner mb-6">
              <div className="flex justify-between items-center mb-2">
                 <span className="text-[#8B5A2B] font-bold text-sm uppercase">Recruit Count</span>
                 <span className="text-3xl font-bold text-[#e3bd32]">{amount}</span>
              </div>
              <input 
                 type="range" 
                 min={hardLimit > 0 ? 1 : 0} 
                 max={Math.max(1, hardLimit)} 
                 value={hardLimit > 0 ? amount : 0}
                 disabled={hardLimit === 0}
                 onChange={handleSlider} 
                 className="w-full accent-[#e3bd32] cursor-pointer" 
              />
              <div className="flex justify-between text-xs text-[#8B5A2B] mt-1 font-bold">
                 <span>Pop Space: {availablePop} Limit</span>
                 {hardLimit === 0 && <span className="text-red-500">Not Enough Resources/Space</span>}
              </div>
           </div>

              <button 
                 onClick={executeRecruit} 
                 disabled={hardLimit === 0}
                 className={`w-full py-4 rounded text-xl font-bold tracking-widest border-2 shadow-lg transition-all ${
                    hardLimit === 0 ? 'bg-[#251a10] border-[#474c52] text-[#6c7278] cursor-not-allowed' : 'bg-gradient-to-r from-[#e3bd32] to-[#a37f05] border-[#ffecb3] text-[#1f1500] hover:scale-105'
                 }`} 
                 style={{ fontFamily: 'var(--font-cinzel), serif' }}
              >
                 RECRUIT ({amount * config.recruitTimeMs / 1000}s)
              </button>
           </>
           )}
        </div>
      </div>
    </div>
  );
}
