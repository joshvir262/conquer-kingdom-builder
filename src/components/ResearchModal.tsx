import { RESEARCH_TREE } from '@/types/game';

interface Props {
  resources: any;
  deductCost: (cost: any) => void;
  researches: string[];
  unlockResearch: (id: string) => void;
  playerLevel: number;
  onClose: () => void;
}

export default function ResearchModal({ resources, deductCost, researches, unlockResearch, playerLevel, onClose }: Props) {
  
  const handleUnlock = (techId: string) => {
    const tech = RESEARCH_TREE[techId];
    if (playerLevel < tech.levelRequired) return;
    if (resources.wood < tech.cost.wood || resources.stone < tech.cost.stone || resources.food < tech.cost.food || resources.gold < tech.cost.gold) return;
    
    deductCost(tech.cost);
    unlockResearch(techId);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 pointer-events-auto">
      <div className="w-full max-w-3xl bg-[#2d1e11] border-4 border-[#5d4037] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.9)] overflow-hidden" style={{ backgroundImage: 'url(/parchment-texture.jpg)', backgroundBlendMode: 'multiply' }}>
        
        <div className="bg-[#1a120b] border-b-2 border-[#5d4037] p-4 flex justify-between items-center shadow-md">
           <h2 className="text-2xl font-bold text-[#bcaaa4] tracking-wider uppercase" style={{ fontFamily: 'var(--font-cinzel), serif' }}>🔭 Research Tower</h2>
           <button onClick={onClose} className="text-[#8B5A2B] hover:text-[#f0dfba] font-bold text-2xl leading-none transition-colors outline-none">&times;</button>
        </div>

        <div className="p-4 overflow-y-auto max-h-[70vh] space-y-4">
           <p className="text-center text-sm text-[#8B5A2B] italic mb-4 font-bold">"Knowledge is the true foundation of an empire."</p>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.values(RESEARCH_TREE).map(tech => {
                 const isUnlocked = researches.includes(tech.id);
                 const canAfford = resources.wood >= tech.cost.wood && resources.stone >= tech.cost.stone && resources.food >= tech.cost.food && resources.gold >= tech.cost.gold;
                 const meetsLevel = playerLevel >= tech.levelRequired;
                 
                 return (
                    <div key={tech.id} className={`p-4 rounded border-2 transition-all ${isUnlocked ? 'bg-[#3e2723]/60 border-[#ffb300]' : meetsLevel ? 'bg-[#1a120b]/80 border-[#5d4037]' : 'bg-[#1a120b]/40 border-gray-800 opacity-70 grayscale'}`}>
                       <div className="flex justify-between items-start mb-2 border-b border-black/20 pb-2">
                          <h3 className={`font-bold text-lg uppercase tracking-wide ${isUnlocked ? 'text-[#ffb300]' : meetsLevel ? 'text-[#e6c28f]' : 'text-gray-500'}`} style={{ fontFamily: 'var(--font-cinzel), serif' }}>
                             {tech.name} {isUnlocked && '✨'}
                          </h3>
                          <span className={`text-xs font-bold ${meetsLevel ? 'text-gray-400' : 'text-red-500'}`}>Req Lv. {tech.levelRequired}</span>
                       </div>
                       
                       <p className="text-sm text-[#d7ccc8] mb-4 h-10">{tech.description}</p>
                       
                       {isUnlocked ? (
                          <div className="text-center font-bold text-[#ffb300] uppercase tracking-widest bg-black/30 py-2 rounded">
                             Unlocked
                          </div>
                       ) : (
                          <div className="flex flex-col gap-2">
                             <div className="flex justify-between text-xs font-bold text-gray-300 bg-black/40 p-2 rounded">
                                <span className={resources.wood < tech.cost.wood ? 'text-red-400' : ''}>🪵 {tech.cost.wood}</span>
                                <span className={resources.stone < tech.cost.stone ? 'text-red-400' : ''}>🪨 {tech.cost.stone}</span>
                                <span className={resources.food < tech.cost.food ? 'text-red-400' : ''}>🍞 {tech.cost.food}</span>
                                <span className={resources.gold < tech.cost.gold ? 'text-red-400' : 'text-[#ffecb3]'}>🟡 {tech.cost.gold}</span>
                             </div>
                             <button 
                                onClick={() => handleUnlock(tech.id)}
                                disabled={!canAfford || !meetsLevel}
                                className={`w-full py-2 rounded font-bold uppercase tracking-widest border transition-all ${canAfford && meetsLevel ? 'bg-[#5d4037] hover:bg-[#4e342e] border-[#8d6e63] text-[#efebe9] shadow-lg hover:scale-105' : 'bg-gray-800 border-gray-600 text-gray-500 cursor-not-allowed'}`}
                             >
                                Research
                             </button>
                          </div>
                       )}
                    </div>
                 );
              })}
           </div>
        </div>
      </div>
    </div>
  );
}
