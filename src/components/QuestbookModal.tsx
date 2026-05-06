import { QUESTS, PlacedBuilding, GameState } from '@/types/game';

interface Props {
  completedQuests: string[];
  buildings: PlacedBuilding[];
  gameState: GameState;
  claimQuest: (questId: string, xp: number, gold: number, gems?: number) => void;
  onClose: () => void;
}

export default function QuestbookModal({ completedQuests, buildings, gameState, claimQuest, onClose }: Props) {
  return (
    <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
       <div className="bg-[#dac69b] w-full max-w-2xl rounded shadow-2xl border-4 border-[#8B5A2B] p-6 relative max-h-[80vh] overflow-y-auto" style={{ backgroundImage: 'url(/parchment-texture.jpg)', backgroundBlendMode: 'multiply' }}>
          <button onClick={onClose} className="absolute top-4 right-4 text-3xl hover:scale-110 font-bold text-[#8B5A2B] outline-none">✖</button>
          <h2 className="text-3xl font-bold text-[#42210a] mb-6 tracking-widest text-center border-b-2 border-[#8B5A2B] pb-2" style={{ fontFamily: 'var(--font-cinzel), serif' }}>📜 The Royal Questbook</h2>
          
          <div className="space-y-4">
             {QUESTS.map(q => {
                const isCompleted = completedQuests.includes(q.id);
                const canClaim = !isCompleted && q.condition(buildings, gameState);

                return (
                   <div key={q.id} className={`p-4 border-4 rounded ${isCompleted ? 'bg-[#1b3b22]/20 border-green-900/50 grayscale opacity-70' : canClaim ? 'bg-[#fff0c7] border-green-500 shadow-[0_0_15px_#4ade80]' : 'bg-[#fff0c7]/40 border-[#b38b3a] shadow-inner'} flex items-center justify-between transition-all duration-300`}>
                      <div className="flex-1">
                         <h3 className="font-bold text-xl text-[#42210a]" style={{ fontFamily: 'var(--font-cinzel), serif' }}>{q.title}</h3>
                         <p className="text-sm font-semibold text-[#664b22] mt-1">{q.description}</p>
                         <div className="flex gap-4 mt-2 text-sm font-bold text-[#8B5A2B]">
                            <span>Reward: <span className="text-blue-700">{q.reward.xp} XP</span>{q.reward.gold > 0 ? ` & ` : ''}<span className="text-yellow-700">{q.reward.gold > 0 ? `${q.reward.gold} Gold` : ''}</span>{q.reward.gems ? ` & ` : ''}<span className="text-green-700">{q.reward.gems ? `${q.reward.gems} Gems` : ''}</span></span>
                         </div>
                      </div>
                      <div className="ml-4 flex-shrink-0">
                         {isCompleted ? (
                            <span className="text-green-700 font-bold text-4xl mr-4 drop-shadow">✓</span>
                         ) : canClaim ? (
                            <button onClick={() => claimQuest(q.id, q.reward.xp, q.reward.gold, q.reward.gems)} className="px-6 py-3 bg-gradient-to-b from-green-500 to-green-700 border-2 border-green-900 text-white font-bold rounded shadow-lg hover:scale-105 active:scale-95 animate-pulse uppercase tracking-wider text-sm outline-none">Claim Reward</button>
                         ) : (
                            <span className="text-gray-500 font-bold italic px-4 py-2 bg-black/10 border border-gray-400/30 rounded text-xs shadow-inner">LOCKED</span>
                         )}
                      </div>
                   </div>
                )
             })}
          </div>
       </div>
    </div>
  )
}
