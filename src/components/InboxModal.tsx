import { useEffect } from 'react';
import { BattleReport, EspionageReport } from '@/types/game';

interface Props {
  reports: (BattleReport | EspionageReport)[];
  onClose: () => void;
  onRead: (id: string) => void;
}

export default function InboxModal({ reports, onClose, onRead }: Props) {

  useEffect(() => {
     try {
       // Battle Horn Audio Logic placeholder
       const audio = new Audio('/horn.mp3');
       audio.volume = 0.5;
       audio.play().catch(e => console.warn("Battle Horn audio source not found or blocked:", e));
     } catch (e) {
       console.warn("Audio Context unsupported.");
     }
  }, []);

  return (
    <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
       <div className="bg-[#dac69b] w-full max-w-3xl rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.8)] border-4 border-[#8B5A2B] p-6 relative max-h-[85vh] overflow-hidden flex flex-col" style={{ backgroundImage: 'url(/parchment-texture.jpg)', backgroundBlendMode: 'multiply' }}>
          <button onClick={onClose} className="absolute top-4 right-4 text-3xl hover:scale-110 font-bold text-[#8B5A2B] outline-none">&times;</button>
          
          <h2 className="text-3xl font-bold text-center border-b-2 border-[#8B5A2B] pb-4 mb-4 text-[#42210a] tracking-widest uppercase flex items-center justify-center gap-3" style={{ fontFamily: 'var(--font-cinzel), serif' }}>
             ✉️ Royal Messengers
          </h2>
          
          <div className="flex-1 overflow-y-auto space-y-4 pr-2">
             {reports.length === 0 && (
                 <div className="text-center font-bold text-gray-500 italic mt-12 text-lg">No pigeons have arrived with battle intelligence yet.</div>
             )}
             
             {reports.sort((a,b) => b.timestamp - a.timestamp).map(r => {
                const date = new Date(r.timestamp).toLocaleTimeString();
                
                return (
                   <div key={r.id} className={`p-4 border-2 rounded ${r.read ? 'bg-[#fff0c7]/40 border-[#b38b3a]/50 opacity-80' : 'bg-white border-[#8B5A2B] shadow-lg'} transition-all`} onMouseEnter={() => !r.read && onRead(r.id)}>
                      <div className="flex justify-between items-start mb-2 border-b border-black/10 pb-2">
                         <h3 className={`font-bold text-xl ${('success' in r) ? 'text-blue-700' : (r.victory ? 'text-green-700' : 'text-red-700')}`} style={{ fontFamily: 'var(--font-cinzel), serif' }}>
                            {('success' in r) ? '🕵️ Scout Report on' : (r.victory ? (r.isDefense ? '🛡️ Defense vs' : '⚔️ Victory over') : (r.isDefense ? '🔥 Siege Lost to' : '☠️ Defeat by'))} Robber Baron (Lv.{r.targetLevel})
                         </h3>
                         <span className="text-xs font-bold text-gray-500">{date}</span>
                      </div>
                      
                       {('success' in r) ? (
                          <div className="grid grid-cols-1 gap-4 text-sm font-bold text-[#42210a]">
                             <div className="bg-blue-900/10 p-3 rounded border border-blue-900/20">
                                <h4 className="text-blue-900 uppercase tracking-widest text-xs mb-2 border-b border-blue-900/20 pb-1">Scouted Defenses</h4>
                                <div className="flex justify-between mb-1"><span>🛡️ Left Flank (Wall):</span> <span className="text-blue-700">{r.flanks.left.defense}</span></div>
                                <div className="flex justify-between mb-1"><span>🛡️ Center (Gate):</span> <span className="text-blue-700">{r.flanks.center.defense}</span></div>
                                <div className="flex justify-between"><span>🛡️ Right Flank (Wall):</span> <span className="text-blue-700">{r.flanks.right.defense}</span></div>
                             </div>
                          </div>
                       ) : (
                          <div className="grid grid-cols-2 gap-4 text-sm font-bold text-[#42210a]">
                             <div className="bg-red-900/10 p-3 rounded border border-red-900/20">
                                <h4 className="text-red-900 uppercase tracking-widest text-xs mb-2 border-b border-red-900/20 pb-1">Casualties</h4>
                                <div className="flex justify-between mb-1"><span>🗡️ Spearmen:</span> <span className="text-red-700">{r.casualties.spearman}</span></div>
                                <div className="flex justify-between"><span>🏹 Archers:</span> <span className="text-red-700">{r.casualties.archer}</span></div>
                             </div>
                             
                             <div className="bg-green-900/10 p-3 rounded border border-green-900/20">
                                <h4 className="text-green-900 uppercase tracking-widest text-xs mb-2 border-b border-green-900/20 pb-1">Plunder Yield</h4>
                                <div className="flex justify-between"><span>🪵 Wood:</span> <span className="text-green-800">+{r.loot.wood}</span></div>
                                <div className="flex justify-between"><span>🪨 Stone:</span> <span className="text-green-800">+{r.loot.stone}</span></div>
                                <div className="flex justify-between"><span>🟡 Gold:</span> <span className="text-yellow-700">+{r.loot.gold}</span></div>
                                <div className="flex justify-between"><span>💎 Gems:</span> <span className="text-blue-600">+{r.loot.gems}</span></div>
                                <div className="flex justify-between mt-2 pt-1 border-t border-green-900/20 text-purple-700"><span>✨ XP:</span> <span>+{r.xpGain}</span></div>
                             </div>
                          </div>
                       )}
                   </div>
                )
             })}
          </div>
       </div>
    </div>
  )
}
