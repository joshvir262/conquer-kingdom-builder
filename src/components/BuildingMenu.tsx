import { BUILDINGS, BuildingType } from '@/types/game';

interface Props {
  onSelectBuilding: (type: BuildingType | null) => void;
  selectedType: BuildingType | null;
  playerLevel: number;
  isOpen: boolean;
  onClose: () => void;
}

export default function BuildingMenu({ onSelectBuilding, selectedType, playerLevel, isOpen, onClose }: Props) {
  // Can only build standard resource buildings via the menu for now
  const buildable = Object.values(BUILDINGS).filter(b => b.id !== 'keep');

  return (
    <div className={`absolute bottom-20 left-1/2 -translate-x-1/2 w-full max-w-3xl bg-[#dac69b] border-t-8 border-x-8 border-[#8B5A2B] rounded-t-3xl shadow-[0_-15px_30px_rgba(0,0,0,0.7)] p-6 z-50 flex flex-col transition-all duration-300 transform ${isOpen ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-[120%] opacity-0 pointer-events-none'}`}
         style={{ backgroundImage: 'url(/parchment-texture.jpg)', backgroundBlendMode: 'multiply' }}>
      
      <div className="flex justify-between items-center mb-4 border-b-2 border-[#b38b3a] pb-2 px-4 shadow-[0_2px_0_rgba(255,255,255,0.2)]">
        <h2 className="text-[#42210a] font-bold tracking-widest uppercase drop-shadow-md text-xl" style={{ fontFamily: 'var(--font-cinzel), serif' }}>
          Construction Menu
        </h2>

        <button onClick={onClose} className="text-[#8B5A2B] hover:text-red-700 ml-auto mr-4 text-2xl hover:scale-110 transition-transform font-bold outline-none">
           ✖
        </button>

        {selectedType && (
          <button onClick={() => onSelectBuilding(null)} className="text-[#8B5A2B] hover:text-[#42210a] font-bold bg-[#dac69b] px-3 py-1 border-2 border-[#8B5A2B] rounded shadow-inner">
            Cancel Placement (Esc)
          </button>
        )}
      </div>

      <div className="flex justify-around gap-6">
        {buildable.map(b => (
          <button
            key={b.id}
            onClick={() => {
               if ((b.id === 'barracks' || b.id === 'gemMine') && playerLevel < 5) return;
               if (b.id === 'tavern' && playerLevel < 7) return;
               if (b.id === 'researchTower' && playerLevel < 10) return;
               onSelectBuilding(selectedType === b.id ? null : b.id);
            }}
            className={`flex flex-col items-center bg-gradient-to-b from-[#3a2c1e] to-[#251a10] border-4 ${selectedType === b.id ? 'border-[#ffecb3] scale-105 shadow-[0_0_20px_#ffecb3]' : 'border-[#474c52] hover:border-[#8B5A2B]'} rounded-xl p-4 transition-all flex-1 text-white group ${((b.id === 'barracks' || b.id === 'gemMine') && playerLevel < 5) || (b.id === 'tavern' && playerLevel < 7) || (b.id === 'researchTower' && playerLevel < 10) ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
          >
            <div className="w-16 h-16 bg-[#1a120b] rounded-lg mb-3 flex items-center justify-center border-2 border-[#dac69b]/30 group-hover:bg-[#251a10] shadow-inner text-2xl relative overflow-hidden">
               {((b.id === 'barracks' || b.id === 'gemMine') && playerLevel < 5) && <div className="absolute inset-0 bg-black/80 flex items-center justify-center text-4xl pb-2 z-10" title="Unlocks at Level 5">🔒</div>}
               {b.id === 'tavern' && playerLevel < 7 && <div className="absolute inset-0 bg-black/80 flex items-center justify-center text-4xl pb-2 z-10" title="Unlocks at Level 7">🔒</div>}
               {b.id === 'researchTower' && playerLevel < 10 && <div className="absolute inset-0 bg-black/80 flex items-center justify-center text-4xl pb-2 z-10" title="Unlocks at Level 10">🔒</div>}
               {b.id === 'woodcutter' ? '🪓' : b.id === 'stoneQuarry' ? '⛏️' : b.id === 'farmhouse' ? '🌾' : b.id === 'dwelling' ? '🛖' : b.id === 'barracks' ? '⚔️' : b.id === 'gemMine' ? '💎' : b.id === 'tavern' ? '🍺' : '🔭'}
            </div>
            
            <span className="font-bold text-sm uppercase text-[#f0dfba]" style={{ fontFamily: 'var(--font-cinzel), serif', textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
              {b.name}
            </span>
            
            <div className="text-xs font-bold text-[#b5a687] mt-2 space-y-1 bg-black/40 px-3 py-2 rounded-md w-full border border-white/5">
              {b.cost.wood > 0 && <div className="flex justify-between"><span>🪵</span> <span>{b.cost.wood}</span></div>}
              {b.cost.stone > 0 && <div className="flex justify-between"><span>🪨</span> <span>{b.cost.stone}</span></div>}
              {b.cost.food > 0 && <div className="flex justify-between"><span>🍞</span> <span>{b.cost.food}</span></div>}
              {b.cost.gold > 0 && <div className="flex justify-between"><span>🟡</span> <span>{b.cost.gold}</span></div>}
              {(b.cost.gems || 0) > 0 && <div className="flex justify-between text-blue-300"><span>💎</span> <span>{b.cost.gems}</span></div>}
              <div className="border-t border-white/10 mt-1 pt-1 flex justify-between text-[#8B5A2B]"><span>⏳</span> <span>{b.baseConstructionTimeMs / 1000}s</span></div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
