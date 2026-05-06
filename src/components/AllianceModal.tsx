import { useState, useEffect } from 'react';
import { ALLIANCE_TECH, ResourceCost } from '@/types/game';

interface Props {
  allianceManager: any;
  resources: any;
  deductCost: (cost: ResourceCost) => void;
  uid: string;
  onClose: () => void;
}

export default function AllianceModal({ allianceManager, resources, deductCost, uid, onClose }: Props) {
  const { allianceId, currentAlliance, availableAlliances, loading, loadAvailableAlliances, createAlliance, joinAlliance, leaveAlliance, donateToAlliance, researchAllianceTech } = allianceManager;
  
  const [view, setView] = useState<'list' | 'create'>('list');
  const [tab, setTab] = useState<'overview' | 'bank' | 'tech'>('overview');
  const [createForm, setCreateForm] = useState({ name: '', tag: '', description: '' });
  const [donateForm, setDonateForm] = useState({ wood: 0, stone: 0, food: 0, gold: 0 });

  useEffect(() => {
     if (!allianceId && availableAlliances.length === 0) {
        loadAvailableAlliances();
     }
  }, [allianceId, loadAvailableAlliances, availableAlliances.length]);

  const handleCreate = async (e: React.FormEvent) => {
     e.preventDefault();
     if (!createForm.name || !createForm.tag) return;
     await createAlliance(createForm.name, createForm.tag, createForm.description);
  };

  const handleDonate = async () => {
     const total = donateForm.wood + donateForm.stone + donateForm.food + donateForm.gold;
     if (total <= 0) return;
     
     if (resources.wood < donateForm.wood || resources.stone < donateForm.stone || resources.food < donateForm.food || resources.gold < donateForm.gold) return;
     
     const success = await donateToAlliance(donateForm);
     if (success) {
        deductCost(donateForm);
        setDonateForm({ wood: 0, stone: 0, food: 0, gold: 0 });
     }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 pointer-events-auto">
      <div className="w-full max-w-2xl bg-[#2d1e11] border-4 border-[#5d4037] rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.9)] overflow-hidden" style={{ backgroundImage: 'url(/parchment-texture.jpg)', backgroundBlendMode: 'multiply' }}>
        
        <div className="bg-[#1a120b] border-b-2 border-[#5d4037] p-4 flex justify-between items-center shadow-md">
           <h2 className="text-2xl font-bold text-[#bcaaa4] tracking-wider uppercase" style={{ fontFamily: 'var(--font-cinzel), serif' }}>
             {allianceId ? '🛡️ Your Alliance' : '🛡️ Alliances'}
           </h2>
           <button onClick={onClose} className="text-[#8B5A2B] hover:text-[#f0dfba] font-bold text-2xl leading-none transition-colors outline-none">&times;</button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[70vh]">
           {loading && <div className="text-center text-[#8B5A2B] font-bold py-4">Loading...</div>}
           
           {!loading && allianceId && currentAlliance && (
              <div className="space-y-6">
                 
                 <div className="flex gap-2 border-b border-[#5d4037] pb-2">
                    <button onClick={() => setTab('overview')} className={`px-4 py-2 font-bold uppercase text-sm rounded transition-colors ${tab === 'overview' ? 'bg-[#5d4037] text-white' : 'text-[#8B5A2B] hover:bg-[#1a120b]'}`}>Overview</button>
                    <button onClick={() => setTab('bank')} className={`px-4 py-2 font-bold uppercase text-sm rounded transition-colors ${tab === 'bank' ? 'bg-[#5d4037] text-white' : 'text-[#8B5A2B] hover:bg-[#1a120b]'}`}>Bank</button>
                    <button onClick={() => setTab('tech')} className={`px-4 py-2 font-bold uppercase text-sm rounded transition-colors ${tab === 'tech' ? 'bg-[#5d4037] text-white' : 'text-[#8B5A2B] hover:bg-[#1a120b]'}`}>Technologies</button>
                 </div>

                 {tab === 'overview' && (
                    <>
                       <div className="text-center">
                          <div className="text-4xl font-bold text-[#ffb300] mb-2">[{currentAlliance.tag}]</div>
                          <h3 className="text-2xl text-white font-serif">{currentAlliance.name}</h3>
                       </div>
                       
                       <div className="bg-[#1a120b]/50 p-4 rounded border border-[#5d4037]">
                          <h4 className="text-[#bcaaa4] font-bold uppercase text-sm mb-2">Description</h4>
                          <p className="text-gray-300 italic">{currentAlliance.description || 'No description provided.'}</p>
                       </div>
                       
                       <div className="bg-[#1a120b]/50 p-4 rounded border border-[#5d4037]">
                          <h4 className="text-[#bcaaa4] font-bold uppercase text-sm mb-2">Members ({currentAlliance.memberUids.length})</h4>
                          <ul className="space-y-2 max-h-40 overflow-y-auto">
                             {currentAlliance.memberUids.map((memberUid: string) => (
                                <li key={memberUid} className="text-white flex justify-between items-center border-b border-white/5 pb-1">
                                   <span>{memberUid === currentAlliance.leaderUid ? '👑 ' : ''}{memberUid.substring(0, 8)}...</span>
                                </li>
                             ))}
                          </ul>
                       </div>
                       
                       <div className="flex justify-end pt-4">
                          <button 
                             onClick={leaveAlliance}
                             className="bg-red-900/80 hover:bg-red-800 text-white px-6 py-2 rounded font-bold transition-colors border border-red-700"
                          >
                             Leave Alliance
                          </button>
                       </div>
                    </>
                 )}

                 {tab === 'bank' && (
                    <div className="space-y-4">
                       <div className="bg-[#1a120b]/50 p-4 rounded border border-[#5d4037]">
                          <h4 className="text-[#bcaaa4] font-bold uppercase mb-4 text-center">Alliance Treasury</h4>
                          <div className="grid grid-cols-4 gap-2 text-center text-xl font-bold">
                             <div className="text-green-400">🪵 {currentAlliance.bank.wood || 0}</div>
                             <div className="text-gray-400">🪨 {currentAlliance.bank.stone || 0}</div>
                             <div className="text-orange-400">🌾 {currentAlliance.bank.food || 0}</div>
                             <div className="text-yellow-400">💰 {currentAlliance.bank.gold || 0}</div>
                          </div>
                       </div>

                       <div className="bg-[#1a120b]/80 p-4 rounded border border-[#5d4037]">
                          <h4 className="text-[#bcaaa4] font-bold uppercase mb-4 text-center">Donate Resources</h4>
                          <div className="space-y-3">
                             {['wood', 'stone', 'food', 'gold'].map((res) => (
                                <div key={res} className="flex items-center gap-4">
                                   <div className="w-16 text-right font-bold capitalize text-gray-300">{res}</div>
                                   <input 
                                      type="range" 
                                      min="0" 
                                      max={resources[res]} 
                                      value={(donateForm as any)[res]} 
                                      onChange={(e) => setDonateForm({ ...donateForm, [res]: parseInt(e.target.value) })}
                                      className="flex-1 accent-[#ffb300]"
                                   />
                                   <div className="w-16 text-left font-bold text-[#ffb300]">{(donateForm as any)[res]}</div>
                                </div>
                             ))}
                             <button 
                                onClick={handleDonate}
                                className="w-full mt-4 bg-green-900 border border-green-500 text-white py-2 font-bold uppercase tracking-widest hover:bg-green-800 transition-colors"
                             >
                                Confirm Donation
                             </button>
                          </div>
                       </div>
                    </div>
                 )}

                 {tab === 'tech' && (
                    <div className="space-y-4">
                       <p className="text-center text-sm text-gray-400 mb-4">Technologies apply passive bonuses to all alliance members. Only the Leader can unlock them.</p>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {Object.values(ALLIANCE_TECH).map((tech) => {
                             const isUnlocked = currentAlliance.technologies?.includes(tech.id);
                             const isLeader = currentAlliance.leaderUid === uid;
                             const bank = currentAlliance.bank;
                             const canAfford = bank.wood >= tech.cost.wood && bank.stone >= tech.cost.stone && bank.food >= tech.cost.food && bank.gold >= tech.cost.gold;
                             
                             return (
                                <div key={tech.id} className={`p-4 rounded border ${isUnlocked ? 'bg-[#5d4037]/40 border-[#ffb300]' : 'bg-[#1a120b]/60 border-[#5d4037]'} transition-all`}>
                                   <div className="flex justify-between items-start mb-2">
                                      <h4 className={`font-bold ${isUnlocked ? 'text-[#ffb300]' : 'text-gray-300'}`}>{tech.name}</h4>
                                      {isUnlocked ? <span className="text-xl">🔓</span> : <span className="text-xl">🔒</span>}
                                   </div>
                                   <p className="text-xs text-gray-400 italic mb-3">{tech.description}</p>
                                   
                                   {!isUnlocked && (
                                      <div className="mb-3 text-xs bg-black/40 p-2 rounded">
                                         <span className="text-[#bcaaa4] font-bold block mb-1">Cost:</span>
                                         {tech.cost.wood > 0 && <div className={bank.wood >= tech.cost.wood ? 'text-green-400' : 'text-red-400'}>🪵 {tech.cost.wood}</div>}
                                         {tech.cost.stone > 0 && <div className={bank.stone >= tech.cost.stone ? 'text-green-400' : 'text-red-400'}>🪨 {tech.cost.stone}</div>}
                                         {tech.cost.food > 0 && <div className={bank.food >= tech.cost.food ? 'text-green-400' : 'text-red-400'}>🌾 {tech.cost.food}</div>}
                                         {tech.cost.gold > 0 && <div className={bank.gold >= tech.cost.gold ? 'text-green-400' : 'text-red-400'}>💰 {tech.cost.gold}</div>}
                                      </div>
                                   )}

                                   {!isUnlocked && isLeader && (
                                      <button 
                                         onClick={() => researchAllianceTech(tech.id, tech.cost)}
                                         disabled={!canAfford}
                                         className={`w-full py-1 text-xs font-bold uppercase rounded border ${canAfford ? 'bg-blue-900 border-blue-500 text-white hover:bg-blue-800' : 'bg-gray-800 border-gray-600 text-gray-500 cursor-not-allowed'}`}
                                      >
                                         Research
                                      </button>
                                   )}
                                   {isUnlocked && <div className="text-center text-[#ffb300] font-bold text-xs uppercase tracking-widest">Active</div>}
                                </div>
                             )
                          })}
                       </div>
                    </div>
                 )}
              </div>
           )}

           {!loading && !allianceId && (
              <>
                 <div className="flex gap-4 mb-6 border-b border-[#5d4037] pb-4">
                    <button 
                       onClick={() => setView('list')}
                       className={`flex-1 py-2 font-bold uppercase tracking-wider rounded transition-colors ${view === 'list' ? 'bg-[#5d4037] text-white' : 'bg-[#1a120b] text-[#8B5A2B] hover:text-white'}`}
                    >
                       Join Alliance
                    </button>
                    <button 
                       onClick={() => setView('create')}
                       className={`flex-1 py-2 font-bold uppercase tracking-wider rounded transition-colors ${view === 'create' ? 'bg-[#5d4037] text-white' : 'bg-[#1a120b] text-[#8B5A2B] hover:text-white'}`}
                    >
                       Create Alliance
                    </button>
                 </div>

                 {view === 'list' && (
                    <div className="space-y-3">
                       {availableAlliances.length === 0 ? (
                          <p className="text-center text-gray-400 py-8">No alliances available to join. Why not create one?</p>
                       ) : (
                          availableAlliances.map((a: any) => (
                             <div key={a.id} className="bg-[#1a120b]/80 border border-[#5d4037] p-4 rounded flex justify-between items-center hover:border-[#8B5A2B] transition-colors">
                                <div>
                                   <div className="font-bold text-[#ffb300]">[{a.tag}] <span className="text-white">{a.name}</span></div>
                                   <div className="text-xs text-gray-400 mt-1">{a.memberUids.length} Members</div>
                                </div>
                                <button 
                                   onClick={() => joinAlliance(a.id)}
                                   className="bg-[#3e2723] hover:bg-[#4e342e] text-white px-4 py-2 rounded font-bold border border-[#5d4037] transition-all"
                                >
                                   Join
                                </button>
                             </div>
                          ))
                       )}
                    </div>
                 )}

                 {view === 'create' && (
                    <form onSubmit={handleCreate} className="space-y-4 bg-[#1a120b]/50 p-6 rounded border border-[#5d4037]">
                       <div>
                          <label className="block text-[#bcaaa4] font-bold mb-1 text-sm">Alliance Name</label>
                          <input 
                             type="text" required maxLength={30}
                             value={createForm.name} onChange={e => setCreateForm({...createForm, name: e.target.value})}
                             className="w-full bg-[#2d1e11] border border-[#5d4037] rounded p-2 text-white outline-none focus:border-[#ffb300]"
                             placeholder="e.g. Knights of the Realm"
                          />
                       </div>
                       <div>
                          <label className="block text-[#bcaaa4] font-bold mb-1 text-sm">Alliance Tag</label>
                          <input 
                             type="text" required maxLength={4}
                             value={createForm.tag} onChange={e => setCreateForm({...createForm, tag: e.target.value.toUpperCase()})}
                             className="w-full bg-[#2d1e11] border border-[#5d4037] rounded p-2 text-white outline-none focus:border-[#ffb300] uppercase"
                             placeholder="e.g. KOTR"
                          />
                       </div>
                       <div>
                          <label className="block text-[#bcaaa4] font-bold mb-1 text-sm">Description</label>
                          <textarea 
                             maxLength={200} rows={3}
                             value={createForm.description} onChange={e => setCreateForm({...createForm, description: e.target.value})}
                             className="w-full bg-[#2d1e11] border border-[#5d4037] rounded p-2 text-white outline-none focus:border-[#ffb300] resize-none"
                             placeholder="We fight for honor..."
                          />
                       </div>
                       <button type="submit" className="w-full bg-[#5d4037] hover:bg-[#6d4c41] text-white font-bold py-3 rounded border border-[#8d6e63] transition-colors mt-4">
                          Found Alliance
                       </button>
                    </form>
                 )}
              </>
           )}
        </div>
      </div>
    </div>
  );
}
