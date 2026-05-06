'use client';
import { useState, useRef, useEffect, MouseEvent as ReactMouseEvent } from 'react';
import Image from 'next/image';
import { RESOURCE_CAP } from '@/hooks/useEconomicEngine';
import BuildingMenu from '@/components/BuildingMenu';
import RecruitmentModal from '@/components/RecruitmentModal';
import QuestbookModal from '@/components/QuestbookModal';
import InboxModal from '@/components/InboxModal';
import DefenseModal from '@/components/DefenseModal';
import ResearchModal from '@/components/ResearchModal';
import AllianceModal from '@/components/AllianceModal';
import CommandersModal from '@/components/CommandersModal';
import { BUILDINGS, BuildingType, TROOPS, QUESTS } from '@/types/game';

const TILE_W = 128;
const TILE_H = 64;
const GRID_SIZE = 20;

export default function IsometricGrid({
  uid, level, xp, resources, deserting,
  canCollectTax, collectTaxes,
  buildings, placeBuilding, speedUpConstruction, resetGemCollectionTime, constructionNow,
  troops, queue, addTroopsToQueue,
  currentTroopsCount, populationCap,
  deductCost, addReward, setView, marches,
  completedQuests, claimQuest, gameState,
  reports, markReportRead, showLevelUp, onCloseLevelUp,
  defenseAllocation, setDefenseAllocation, triggerSiegeTrial,
  researches, unlockResearch,
  allianceManager,
  commandersManager
}: any) {
  
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  
  const [selectedBuildingType, setSelectedBuildingType] = useState<BuildingType | null>(null);
  const [hoveredGrid, setHoveredGrid] = useState<{ x: number, y: number } | null>(null);

  const [showRecruitmentModal, setShowRecruitmentModal] = useState(false);
  const [showConstructionMenu, setShowConstructionMenu] = useState(false);
  const [showQuestbook, setShowQuestbook] = useState(false);
  const [showInbox, setShowInbox] = useState(false);
  const [showDefenseModal, setShowDefenseModal] = useState(false);
  const [showResearchModal, setShowResearchModal] = useState(false);
  const [showAllianceModal, setShowAllianceModal] = useState(false);
  const [showCommandersModal, setShowCommandersModal] = useState(false);
  const unreadCount = (reports || []).filter((r: any) => !r.read).length;

  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setOffset({
      x: window.innerWidth / 2,
      y: window.innerHeight / 4
    });
  }, []);

  const queueDepth = queue.reduce((acc: number, q: any) => acc + (q.totalAmount - q.completedCount), 0);

  const totalUncollectedGems = buildings.reduce((acc: number, b: any) => {
     if (b.type === 'gemMine' && b.status === 'active') {
        const lastCol = b.lastGemCollection || constructionNow;
        const uncollected = Math.floor(Math.min(24, (constructionNow - lastCol) / 3600000));
        return acc + uncollected;
     }
     return acc;
  }, 0);

  const handleMouseDown = (e: ReactMouseEvent) => {
    if (e.button !== 0) return; 
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: ReactMouseEvent) => {
    if (isDragging) {
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      setOffset(prev => ({ x: prev.x + dx, y: prev.y + dy }));
      dragStart.current = { x: e.clientX, y: e.clientY };
    }

    if (selectedBuildingType && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left - offset.x) / scale;
      const y = (e.clientY - rect.top - offset.y) / scale;
      
      const w = TILE_W / 2;
      const h = TILE_H / 2;
      const gridX = Math.floor((x / w + y / h) / 2);
      const gridY = Math.floor((y / h - x / w) / 2);
      setHoveredGrid({ x: gridX, y: gridY });
    } else {
      if (hoveredGrid) setHoveredGrid(null);
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  const getIsoPosition = (gridX: number, gridY: number) => {
    const screenX = (gridX - gridY) * (TILE_W / 2);
    const screenY = (gridX + gridY) * (TILE_H / 2);
    return { screenX, screenY };
  };

  const tiles = [];
  for (let x = 0; x < GRID_SIZE; x++) {
    for (let y = 0; y < GRID_SIZE; y++) {
      tiles.push({ x, y });
    }
  }

  let ghostValid = false;
  if (selectedBuildingType && hoveredGrid) {
    const config = BUILDINGS[selectedBuildingType as keyof typeof BUILDINGS];
    ghostValid = true;
    
    if (hoveredGrid.x < 0 || hoveredGrid.y < 0 || hoveredGrid.x + config.width > GRID_SIZE || hoveredGrid.y + config.height > GRID_SIZE) {
      ghostValid = false;
    }
    
    if (ghostValid) {
      for (let bx = hoveredGrid.x; bx < hoveredGrid.x + config.width; bx++) {
        for (let by = hoveredGrid.y; by < hoveredGrid.y + config.height; by++) {
          const occupied = buildings.some((b: any) => {
             const bC = BUILDINGS[b.type as keyof typeof BUILDINGS];
             return bx >= b.x && bx < b.x + bC.width && by >= b.y && by < b.y + bC.height;
          });
          if (occupied) ghostValid = false;
        }
      }
    }

    if (
      resources.wood < config.cost.wood ||
      resources.stone < config.cost.stone ||
      resources.food < config.cost.food ||
      resources.gold < config.cost.gold
    ) {
      ghostValid = false;
    }
  }

  const handleGridClick = () => {
    if (selectedBuildingType && hoveredGrid && ghostValid) {
      const config = BUILDINGS[selectedBuildingType as keyof typeof BUILDINGS];
      deductCost(config.cost);
      placeBuilding(selectedBuildingType, hoveredGrid.x, hoveredGrid.y);
      setSelectedBuildingType(null);
    }
  };

  if (!mounted) return <div className="w-full h-screen bg-[#0a2e1d]" />;

  return (
    <div 
      className="w-full h-screen overflow-hidden select-none cursor-grab active:cursor-grabbing relative"
      style={{ background: 'radial-gradient(circle at center, #1b3b22 0%, #031206 100%)' }}
      ref={containerRef}
      onMouseDown={(e) => {
         if (selectedBuildingType) {
            handleGridClick();
         } else {
            handleMouseDown(e);
         }
      }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onContextMenu={(e) => {
         e.preventDefault();
         setSelectedBuildingType(null); 
      }}
      onWheel={(e) => {
        const zoomFactor = -e.deltaY * 0.001;
        setScale(prev => Math.min(Math.max(0.2, prev + zoomFactor), 3));
      }}
    >
      {deserting && (
         <div className="absolute top-24 left-1/2 -translate-x-1/2 z-[200] bg-red-900 border-4 border-red-500 text-white font-bold text-2xl px-6 py-2 rounded shadow-[0_0_30px_rgba(255,0,0,0.8)] animate-pulse uppercase tracking-widest pointer-events-none" style={{ fontFamily: 'var(--font-cinzel), serif' }}>
            Troops are deserting! Low Food!
         </div>
      )}

      {(marches || []).some((m: any) => m.type === 'incoming_attack') && (
         <div className="absolute top-40 left-1/2 -translate-x-1/2 z-[200] bg-red-950 border-4 border-red-600 text-red-200 font-bold text-3xl px-8 py-3 rounded shadow-[0_0_50px_rgba(255,0,0,1)] animate-bounce uppercase tracking-widest pointer-events-none flex flex-col items-center" style={{ fontFamily: 'var(--font-cinzel), serif' }}>
            <span>⚠️ CASTLE UNDER SIEGE ⚠️</span>
            <span className="text-sm tracking-normal font-sans text-gray-300 mt-1">Prepare your defenses! Enemy approaches!</span>
         </div>
      )}

      {showRecruitmentModal && (
         <RecruitmentModal 
            onClose={() => setShowRecruitmentModal(false)}
            onRecruit={(type, amount) => {
               const c = TROOPS[type].cost;
               deductCost({ wood: c.wood * amount, stone: c.stone * amount, food: c.food * amount, gold: c.gold * amount });
               addTroopsToQueue(type, amount);
            }}
            resources={resources}
            populationCap={populationCap}
            currentTroopsCount={currentTroopsCount}
            queueDepth={queueDepth}
            buildings={buildings}
         />
      )}

      <div 
        className="absolute top-0 left-0 w-full z-50 pointer-events-auto flex items-center justify-between px-8 py-3"
        style={{
          background: '#dccba2 url(/parchment-texture.jpg)',
          backgroundSize: 'cover',
          backgroundBlendMode: 'multiply',
          boxShadow: '0 4px 15px rgba(0,0,0,0.8), inset 0 2px 4px rgba(255,255,255,0.4), inset 0 -4px 12px rgba(100,50,0,0.3)',
          borderBottom: '4px solid #ad8733',
        }}
        onMouseDown={(e) => e.stopPropagation()} 
      >
        <div className="flex items-center gap-8">
           <h1 className="text-3xl font-bold text-[#42210a] tracking-wide flex items-baseline gap-4" style={{ fontFamily: 'var(--font-cinzel), serif', textShadow: '1px 1px 0px rgba(255,255,255,0.4)' }}>
             <span>Conquer: Kingdom Builder</span>
             <div className="bg-[#1c1d1c] border-2 border-[#b38b3a] px-3 py-1 rounded text-base text-[#e3bd32] tracking-widest shadow-inner shadow-black relative overflow-hidden" title={`${xp} XP Total`}>
               <div className="absolute top-0 left-0 h-full bg-[#8B5A2B]/40" style={{ width: `${(xp % 50) / 50 * 100}%` }}></div>
               <span className="relative z-10">Lv. {level}</span>
             </div>
           </h1>
           <div className="flex gap-3 font-bold text-[#f0dfba] text-base" style={{ fontFamily: 'var(--font-cinzel), serif' }}>
              <div className="bg-[#1c1d1c] border-2 border-[#6c7278] border-b-[#474c52] border-r-[#474c52] px-3 py-1.5 rounded shadow-inner drop-shadow-md flex items-center">
                 🪵 <span className={`ml-1 ${resources.wood >= RESOURCE_CAP ? 'text-red-500' : 'text-white'}`}>{Math.floor(resources.wood)}</span>
              </div>
              <div className="bg-[#1c1d1c] border-2 border-[#6c7278] border-b-[#474c52] border-r-[#474c52] px-3 py-1.5 rounded shadow-inner drop-shadow-md flex items-center">
                 🪨 <span className={`ml-1 ${resources.stone >= RESOURCE_CAP ? 'text-red-500' : 'text-white'}`}>{Math.floor(resources.stone)}</span>
              </div>
              <div className="bg-[#1c1d1c] border-2 border-[#6c7278] border-b-[#474c52] border-r-[#474c52] px-3 py-1.5 rounded shadow-inner drop-shadow-md flex items-center">
                 🍞 <span className={`ml-1 ${resources.food >= RESOURCE_CAP ? 'text-red-500' : 'text-white'}`}>{Math.floor(resources.food)}</span>
              </div>
              <div className="bg-[#1c1d1c] border-2 border-[#8B5A2B] border-b-[#b38b3a] border-r-[#b38b3a] px-3 py-1.5 rounded shadow-inner drop-shadow-md flex items-center" title="Troop Capacity">
                 ⚔️ <span className="ml-1 text-[#e3bd32]">{currentTroopsCount} / {populationCap}</span>
              </div>
           </div>
        </div>
        
        <div className="text-2xl flex items-center gap-6">
           <div className={`font-bold px-6 py-1 bg-gradient-to-b from-[#b5e8f7] via-[#5dc5e6] to-[#1d91b8] text-[#0a2733] border-2 border-[#fff] border-b-[#0b4d66] border-r-[#0b4d66] rounded drop-shadow-xl flex items-center gap-2 ${totalUncollectedGems > 0 ? 'animate-pulse shadow-[0_0_20px_#5dc5e6]' : ''}`} style={{ fontFamily: 'var(--font-cinzel), serif' }}>
              💎 Gems: <span className="text-[1.1em]">{resources.gems || 0}</span>
           </div>
           <div className="font-bold px-8 py-1 bg-gradient-to-b from-[#e3bd32] via-[#cca31b] to-[#a37f05] text-[#1f1500] border-2 border-[#ffecb3] border-b-[#7a5e00] border-r-[#7a5e00] rounded drop-shadow-xl flex items-center gap-2" style={{ fontFamily: 'var(--font-cinzel), serif', textShadow: '0px 1px 0px rgba(255,255,255,0.4)' }}>
              🟡 Gold: <span className={`text-[1.1em] ${resources.gold >= RESOURCE_CAP ? 'text-red-900 animate-pulse' : 'text-[#3b2a00]'}`}>{Math.floor(resources.gold)}</span>
           </div>
        </div>
      </div>

      <div onMouseDown={(e) => e.stopPropagation()}>
        <BuildingMenu onSelectBuilding={setSelectedBuildingType} selectedType={selectedBuildingType} playerLevel={level} isOpen={showConstructionMenu} onClose={() => { setShowConstructionMenu(false); setSelectedBuildingType(null); }} />
      </div>

      <div className="absolute bottom-0 left-0 w-full z-40 bg-gradient-to-t from-black/80 to-transparent flex items-end justify-center pb-4 pt-16 gap-8 pointer-events-none">
        <button 
           onMouseDown={(e) => e.stopPropagation()} 
           onClick={() => { setShowDefenseModal(!showDefenseModal); setShowInbox(false); setShowConstructionMenu(false); setShowQuestbook(false); setShowRecruitmentModal(false); setShowAllianceModal(false); setSelectedBuildingType(null); }}
           className={`pointer-events-auto w-16 h-16 rounded-full border-4 ${showDefenseModal ? 'border-[#4ade80] bg-[#1b3b22] scale-110 shadow-[0_0_20px_#4ade80]' : 'border-[#b38b3a] bg-[#1a120b] hover:bg-[#3a2c1e] hover:scale-105'} flex items-center justify-center text-3xl transition-all shadow-xl`}
           title="Castle Defense Strategy"
        >
          🛡️
        </button>

        <button 
           onMouseDown={(e) => e.stopPropagation()} 
           onClick={() => { setShowRecruitmentModal(!showRecruitmentModal); setShowDefenseModal(false); setShowInbox(false); setShowConstructionMenu(false); setShowQuestbook(false); setShowResearchModal(false); setShowAllianceModal(false); setSelectedBuildingType(null); }}
           className={`pointer-events-auto w-16 h-16 rounded-full border-4 ${showRecruitmentModal ? 'border-[#4ade80] bg-[#1b3b22] scale-110 shadow-[0_0_20px_#4ade80]' : 'border-[#b38b3a] bg-[#1a120b] hover:bg-[#3a2c1e] hover:scale-105'} flex items-center justify-center text-3xl transition-all shadow-xl`}
           title="Recruit Army"
        >
          ⚔️
        </button>

        <button 
           onMouseDown={(e) => e.stopPropagation()} 
           onClick={() => { setShowInbox(!showInbox); setShowConstructionMenu(false); setShowQuestbook(false); setShowRecruitmentModal(false); setShowAllianceModal(false); setSelectedBuildingType(null); }}
           className={`pointer-events-auto w-16 h-16 rounded-full border-4 ${showInbox ? 'border-[#4ade80] bg-[#1b3b22] scale-110 shadow-[0_0_20px_#4ade80]' : 'border-[#b38b3a] bg-[#1a120b] hover:bg-[#3a2c1e] hover:scale-105'} flex items-center justify-center text-3xl transition-all shadow-xl relative`}
           title="Royal Messengers (Reports)"
        >
          ✉️
          {unreadCount > 0 && <span className="absolute -top-2 -right-2 flex items-center justify-center bg-red-600 text-white rounded-full w-6 h-6 text-xs font-bold border-2 border-[#1a120b] shadow-[0_0_10px_red] animate-pulse">{unreadCount}</span>}
        </button>

        <button 
           onMouseDown={(e) => e.stopPropagation()} 
           onClick={() => { setShowQuestbook(!showQuestbook); setShowConstructionMenu(false); setShowInbox(false); setShowRecruitmentModal(false); setShowAllianceModal(false); setSelectedBuildingType(null); }}
           className={`pointer-events-auto w-16 h-16 rounded-full border-4 ${showQuestbook ? 'border-[#4ade80] bg-[#1b3b22] scale-110 shadow-[0_0_20px_#4ade80]' : 'border-[#b38b3a] bg-[#1a120b] hover:bg-[#3a2c1e] hover:scale-105'} flex items-center justify-center text-3xl transition-all shadow-xl relative`}
           title="The Royal Questbook"
        >
          📜
          {QUESTS.filter((q: any) => !completedQuests.includes(q.id) && q.condition(buildings)).length > 0 && <span className="absolute -top-2 -right-2 flex items-center justify-center bg-green-500 text-white rounded-full w-6 h-6 text-xs font-bold border-2 border-[#1a120b] shadow-[0_0_10px_#4ade80] animate-bounce">!</span>}
        </button>

        <button 
           onMouseDown={(e) => e.stopPropagation()} 
           onClick={() => { setShowAllianceModal(!showAllianceModal); setShowConstructionMenu(false); setShowQuestbook(false); setShowInbox(false); setShowRecruitmentModal(false); setShowCommandersModal(false); setSelectedBuildingType(null); }}
           className={`pointer-events-auto w-16 h-16 rounded-full border-4 ${showAllianceModal ? 'border-[#4ade80] bg-[#1b3b22] scale-110 shadow-[0_0_20px_#4ade80]' : 'border-[#b38b3a] bg-[#1a120b] hover:bg-[#3a2c1e] hover:scale-105'} flex items-center justify-center text-3xl transition-all shadow-xl`}
           title="Alliances"
        >
          🤝
        </button>

        <button 
           onMouseDown={(e) => e.stopPropagation()} 
           onClick={() => { setShowCommandersModal(!showCommandersModal); setShowAllianceModal(false); setShowConstructionMenu(false); setShowQuestbook(false); setShowInbox(false); setShowRecruitmentModal(false); setSelectedBuildingType(null); }}
           className={`pointer-events-auto w-16 h-16 rounded-full border-4 ${showCommandersModal ? 'border-[#4ade80] bg-[#1b3b22] scale-110 shadow-[0_0_20px_#4ade80]' : 'border-[#b38b3a] bg-[#1a120b] hover:bg-[#3a2c1e] hover:scale-105'} flex items-center justify-center text-3xl transition-all shadow-xl`}
           title="Commanders & Equipment"
        >
          ⚔️
        </button>

        <button 
           onMouseDown={(e) => e.stopPropagation()} 
           onClick={() => { setShowConstructionMenu(!showConstructionMenu); setSelectedBuildingType(null); setShowQuestbook(false); setShowInbox(false); setShowRecruitmentModal(false); setShowAllianceModal(false); }}
           className={`pointer-events-auto w-16 h-16 rounded-full border-4 ${showConstructionMenu ? 'border-[#4ade80] bg-[#1b3b22] scale-110 shadow-[0_0_20px_#4ade80]' : 'border-[#b38b3a] bg-[#1a120b] hover:bg-[#3a2c1e] hover:scale-105'} flex items-center justify-center text-3xl transition-all shadow-xl`}
           title="Construction Menu"
        >
          🔨
        </button>
        <button 
           onMouseDown={(e) => e.stopPropagation()} 
           onClick={() => setView('map')}
           className="pointer-events-auto w-16 h-16 rounded-full border-4 border-[#b38b3a] bg-[#1a120b] hover:bg-[#3a2c1e] flex items-center justify-center text-3xl hover:scale-105 transition-all shadow-xl relative"
           title="World Map Expedition"
        >
          🗺️
          {marches.length > 0 && <span className="absolute -top-2 -right-2 flex items-center justify-center bg-red-600 text-white rounded-full w-6 h-6 text-xs font-bold border-2 border-[#1a120b] animate-bounce">{marches.length}</span>}
        </button>
      </div>

      {showDefenseModal && (
         <DefenseModal 
           troops={troops}
           initialAllocation={defenseAllocation}
           onSave={setDefenseAllocation}
           onTriggerTrial={triggerSiegeTrial}
           onClose={() => setShowDefenseModal(false)}
         />
      )}

      {showResearchModal && (
         <ResearchModal
           resources={resources}
           deductCost={deductCost}
           researches={researches}
           unlockResearch={unlockResearch}
           playerLevel={level}
           onClose={() => setShowResearchModal(false)}
         />
      )}

      {showAllianceModal && (
         <AllianceModal 
           allianceManager={allianceManager}
           resources={resources}
           deductCost={deductCost}
           uid={uid}
           onClose={() => setShowAllianceModal(false)}
         />
      )}

      {showCommandersModal && (
         <CommandersModal 
           commandersManager={commandersManager}
           resources={resources}
           deductCost={deductCost}
           onClose={() => setShowCommandersModal(false)}
         />
      )}

      {showQuestbook && (
         <QuestbookModal 
           buildings={buildings}
           gameState={gameState}
           completedQuests={completedQuests} 
           claimQuest={claimQuest}
           onClose={() => setShowQuestbook(false)}
         />
      )}

      {showInbox && (
         <InboxModal 
           reports={reports || []}
           onClose={() => setShowInbox(false)}
           onRead={markReportRead}
         />
      )}

      {showLevelUp && (
         <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 pointer-events-auto">
            <div className="bg-[#dac69b] w-full max-w-md p-8 border-4 border-[#e3bd32] rounded-xl text-center shadow-[0_0_100px_#e3bd32]" style={{ backgroundImage: 'url(/parchment-texture.jpg)', backgroundBlendMode: 'multiply' }}>
               <h2 className="text-4xl font-bold tracking-widest text-[#42210a] mb-4" style={{ fontFamily: 'var(--font-cinzel), serif' }}>Realm Leveled Up!</h2>
               <div className="text-8xl mb-6 drop-shadow-xl animate-bounce">👑</div>
               <p className="text-lg font-bold text-[#8B5A2B] mb-2 uppercase tracking-wide">You have gained a new rank!</p>
               <div className="bg-[#1a120b] p-4 rounded border-2 border-[#b38b3a] inline-block shadow-inner mb-6">
                  <span className="text-white font-bold tracking-widest">REWARD:</span>
                  <div className="text-3xl text-blue-400 font-bold mt-2">💎 +100 Gems</div>
               </div>
               <button onClick={onCloseLevelUp} className="w-full bg-gradient-to-b from-[#e3bd32] to-[#a37f05] text-[#1f1500] font-bold text-xl py-3 rounded border-2 border-[#ffecb3] hover:scale-105- transition-all shadow-xl outline-none" style={{ fontFamily: 'var(--font-cinzel), serif' }}>Claim Rewards</button>
            </div>
         </div>
      )}

      <div 
        className="w-full h-full origin-top-left will-change-transform mt-8"
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
        }}
      >
        {tiles.map((t) => {
          const { screenX, screenY } = getIsoPosition(t.x, t.y);
          let isGhostHover = false;
          let hoverValid = false;
          if (selectedBuildingType && hoveredGrid) {
             const c = BUILDINGS[selectedBuildingType as keyof typeof BUILDINGS];
             if (c && t.x >= hoveredGrid.x && t.x < hoveredGrid.x + c.width && t.y >= hoveredGrid.y && t.y < hoveredGrid.y + c.height) {
                isGhostHover = true;
                hoverValid = ghostValid;
             }
          }

          return (
            <div
              key={`${t.x}-${t.y}`}
              className="absolute group transition-colors duration-200"
              style={{
                width: TILE_W,
                height: TILE_H + 10,
                left: screenX - TILE_W / 2,
                top: screenY,
              }}
            >
              <div 
                 className="absolute inset-0 bg-[#291e12]"
                 style={{ clipPath: `polygon(0% 50%, 50% 100%, 100% 50%, 100% calc(50% + 10px), 50% calc(100% + 10px), 0% calc(50% + 10px))` }}
              />
              <div 
                 className={`absolute inset-0 bg-[#365e23] border border-[#274519]/60 transition-all ${isGhostHover ? (hoverValid ? 'brightness-150 saturate-150 shadow-[inset_0_0_50px_#4ade80]' : 'brightness-50 saturate-200 shadow-[inset_0_0_50px_#ef4444]') : 'group-hover:brightness-110'}`}
                 style={{ 
                   clipPath: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)',
                   height: TILE_H,
                   backgroundImage: 'url(/grass-texture.png)',
                   backgroundSize: '100% 100%',
                   imageRendering: 'crisp-edges'
                 }}
              />
            </div>
          );
        })}

        {buildings.map((b: any) => {
          const config = BUILDINGS[b.type as keyof typeof BUILDINGS];
          const { screenX, screenY } = getIsoPosition(b.x, b.y);
          
          const isConstructing = b.status === 'constructing';
          const timeRemaining = b.constructionCompleteAt ? Math.max(0, b.constructionCompleteAt - constructionNow) : 0;
          const progressPercent = b.constructionCompleteAt ? 100 - (timeRemaining / config.baseConstructionTimeMs) * 100 : 100;

          return (
             <div
               key={b.instanceId}
               className={`absolute z-20 flex flex-col items-center justify-end ${!isConstructing && (b.type === 'barracks' || b.type === 'researchTower') ? 'hover:scale-105 cursor-pointer z-40' : ''}`}
               style={{
                 left: screenX,
                 top: screenY,
                 transform: 'translate(-50%, -50%)' 
               }}
               onMouseDown={(e) => {
                  e.stopPropagation();
                  if (!isConstructing && b.type === 'barracks') setShowRecruitmentModal(true);
                  if (!isConstructing && b.type === 'researchTower') setShowResearchModal(true);
               }} 
             >
               {b.type === 'keep' && canCollectTax && !isConstructing && (
                 <div 
                   className="absolute -top-16 z-50 text-5xl animate-bounce drop-shadow-[0_10px_10px_rgba(0,0,0,0.8)] hover:scale-110 transition-transform cursor-pointer filter brightness-125 saturate-150"
                   onClick={collectTaxes}
                 >💰</div>
               )}

               {isConstructing && (
                 <div className="absolute -top-16 z-50 flex flex-col items-center w-24 gap-1 drop-shadow-lg pointer-events-auto">
                    <span className="text-3xl animate-bounce">🔨</span>
                    <div className="w-full h-3 bg-black/80 rounded-full border-2 border-[#b38b3a]/50 overflow-hidden shadow-inner">
                       <div className="h-full bg-blue-500 shadow-[0_0_10px_#3b82f6] transition-all duration-500" style={{ width: `${progressPercent}%` }}></div>
                    </div>
                    <span className="text-xs text-white font-bold bg-[#1a120b] border border-[#b38b3a]/20 px-2 py-0.5 rounded shadow">{(timeRemaining/1000).toFixed(0)}s</span>
                    <button 
                       onMouseDown={(e) => {
                          e.stopPropagation();
                          const gemsNeeded = Math.max(1, Math.ceil(timeRemaining / (5 * 60 * 1000)));
                          if ((resources.gems || 0) >= gemsNeeded) {
                             deductCost({ wood: 0, stone: 0, food: 0, gold: 0, gems: gemsNeeded });
                             speedUpConstruction(b.instanceId, gemsNeeded * 5 * 60 * 1000);
                          }
                       }}
                       title="1 Gem skips 5 Minutes"
                       className={`mt-1 text-[10px] uppercase font-bold px-2 py-1 rounded shadow-lg transition-all whitespace-nowrap flex items-center gap-1 ${((resources.gems || 0) >= Math.max(1, Math.ceil(timeRemaining / (5 * 60 * 1000)))) ? 'bg-gradient-to-b from-[#1d91b8] to-[#0b4d66] text-[#b5e8f7] border border-[#5dc5e6] hover:scale-105 hover:brightness-125 cursor-pointer' : 'bg-gray-800 text-gray-500 border border-gray-600 grayscale cursor-not-allowed'}`}
                    >
                      💎 Skip ({Math.max(1, Math.ceil(timeRemaining / (5 * 60 * 1000)))})
                    </button>
                 </div>
               )}

               <div className={`relative z-10 flex flex-col items-center justify-center cursor-pointer group transition-all duration-150 ease-in-out hover:-translate-y-1 ${isConstructing ? 'opacity-80 sepia hover:sepia-0' : ''}`}>
                 {b.type === 'keep' ? (
                   <Image 
                     src="/keep_lv1.png" 
                     alt="Keep Lv.1" 
                     width={256}
                     height={256}
                     className="object-contain drop-shadow-[0_20px_20px_rgba(0,0,0,0.8)] filter transition-all group-hover:brightness-110"
                     priority
                   />
                 ) : (
                   <div className="w-32 h-32 bg-[#2d1e11] border-4 border-[#8B5A2B] rounded-lg shadow-[0_15px_30px_rgba(0,0,0,0.8)] flex flex-col items-center justify-center text-5xl relative overflow-hidden">
                     {b.type === 'woodcutter' ? '🪓' : b.type === 'stoneQuarry' ? '⛏️' : b.type === 'barracks' ? '⚔️' : b.type === 'dwelling' ? '🛖' : b.type === 'gemMine' ? '💎' : b.type === 'tavern' ? '🍺' : b.type === 'researchTower' ? '🔭' : '🌾'}
                   </div>
                 )}
                 
                 {b.type === 'gemMine' && !isConstructing && (
                  (() => {
                     const lastCol = b.lastGemCollection || constructionNow;
                     const hoursPassed = (constructionNow - lastCol) / 3600000;
                     const uncollectedGems = Math.floor(Math.min(24, hoursPassed * 1)); 
                     if (uncollectedGems > 0) {
                        return (
                           <div 
                             className="absolute -top-32 z-[100] bg-gradient-to-b from-[#1d91b8] to-[#0b4d66] border-2 border-[#5dc5e6] text-[#b5e8f7] font-bold px-3 py-1 text-sm rounded shadow-[0_0_15px_#5dc5e6] cursor-pointer hover:scale-110 flex items-center gap-1 animate-bounce pointer-events-auto"
                             onMouseDown={(e) => { e.stopPropagation(); addReward({ gems: uncollectedGems }); resetGemCollectionTime(b.instanceId); }}
                           >
                              ✨ Claim {uncollectedGems}
                           </div>
                        );
                     }
                     return null;
                  })()
                 )}

                 <span className={`absolute -bottom-4 whitespace-nowrap font-bold bg-[#1f1707]/95 text-[#f0d463] text-sm uppercase px-4 py-1.5 border-2 border-[#b38b3a] rounded shadow-[0_5px_10px_rgba(0,0,0,0.9)] ${isConstructing ? 'opacity-50' : ''}`} style={{ fontFamily: 'var(--font-cinzel), serif' }}>
                    {config.name}
                 </span>
               </div>
             </div>
          )
        })}

        {selectedBuildingType && hoveredGrid && (
           <div
             className="absolute z-30 flex flex-col items-center justify-end pointer-events-none transition-all duration-75"
             style={{
               left: getIsoPosition(hoveredGrid.x, hoveredGrid.y).screenX,
               top: getIsoPosition(hoveredGrid.x, hoveredGrid.y).screenY,
               transform: 'translate(-50%, -50%)',
               filter: ghostValid ? 'drop-shadow(0 0 20px #4ade80)' : 'drop-shadow(0 0 20px #ef4444) saturate(0) brightness(50%)'
             }}
           >
             <div className="w-32 h-32 bg-[#2d1e11]/80 backdrop-blur border-4 border-[#8B5A2B]/80 rounded-lg shadow-[0_15px_30px_rgba(0,0,0,0.8)] flex items-center justify-center text-5xl">
               {selectedBuildingType === 'woodcutter' ? '🪓' : selectedBuildingType === 'stoneQuarry' ? '⛏️' : selectedBuildingType === 'barracks' ? '⚔️' : selectedBuildingType === 'dwelling' ? '🛖' : selectedBuildingType === 'gemMine' ? '💎' : selectedBuildingType === 'tavern' ? '🍺' : '🌾'}
             </div>
           </div>
        )}
      </div>
    </div>
  );
}
