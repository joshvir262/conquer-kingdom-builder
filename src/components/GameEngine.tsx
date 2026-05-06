'use client';
import { useState, useEffect } from 'react';
import { useEconomicEngine } from '@/hooks/useEconomicEngine';
import { useConstructionManager } from '@/hooks/useConstructionManager';
import { useExperienceManager } from '@/hooks/useExperienceManager';
import { useFirebaseSync } from '@/hooks/useFirebaseSync';
import { useMilitaryManager } from '@/hooks/useMilitaryManager';
import { useCombatManager } from '@/hooks/useCombatManager';
import { useAllianceManager } from '@/hooks/useAllianceManager';
import { useCommanders } from '@/hooks/useCommanders';
import IsometricGrid from './IsometricGrid';
import WorldMap from './WorldMap';
import ChatOverlay from './ChatOverlay';

export default function GameEngine({ initialData, uid }: { initialData: any, uid: string }) {
  const [view, setView] = useState<'castle' | 'map'>('castle');

  const { level: playerLevel, xp: exp, addXp } = useExperienceManager(initialData.level, initialData.xp);
  const [researches, setResearches] = useState<string[]>(initialData.researches || []);
  const [allianceId, setAllianceId] = useState<string | null>(initialData.allianceId || null);
  const allianceManager = useAllianceManager(uid, initialData.allianceId || null, setAllianceId);
  const { buildings, placeBuilding, speedUpConstruction, resetGemCollectionTime, now: constructionNow } = useConstructionManager(initialData.buildings, () => addXp(50), researches);
  
  const { troops, queue, addTroopsToQueue, removeTroops, addImmediateTroops, defenseAllocation, setDefenseAllocation } = useMilitaryManager(initialData.troops || { spearman: 0, archer: 0, knight: 0, catapult: 0 }, initialData.defenseAllocation);
  const [completedQuests, setCompletedQuests] = useState<string[]>(initialData.completedQuests || []);
  const [reports, setReports] = useState<any[]>(initialData.reports || []);
  const { resources, deserting, canCollectTax, collectTaxes, deductCost, addReward } = useEconomicEngine(buildings, initialData, troops, removeTroops, allianceManager.currentAlliance);
  const commandersManager = useCommanders(initialData.commanders, initialData.inventory);

  const [showLevelUp, setShowLevelUp] = useState(false);
  const [lastLeveled, setLastLeveled] = useState(playerLevel);

  useEffect(() => {
     if (playerLevel > lastLeveled) {
        setShowLevelUp(true);
        addReward({ gems: 100 });
        setLastLeveled(playerLevel);
     }
  }, [playerLevel, lastLeveled, addReward]);

  const handleReport = (report: any) => {
     setReports(prev => [...prev, report]);
     if (report.victory) {
        addReward(report.loot);
        addXp(report.xpGain);
     }
     if (report.isDefense && report.casualties) {
        if (report.casualties.spearman > 0) removeTroops('spearman', report.casualties.spearman);
        if (report.casualties.archer > 0) removeTroops('archer', report.casualties.archer);
        if (report.casualties.knight && report.casualties.knight > 0) removeTroops('knight', report.casualties.knight);
        if (report.casualties.catapult && report.casualties.catapult > 0) removeTroops('catapult', report.casualties.catapult);
     }
  };

  const markReportRead = (id: string) => setReports(prev => prev.map(r => r.id === id ? { ...r, read: true } : r));

  const { marches, sendAttack, sendEspionage, sendGather, triggerSiegeTrial } = useCombatManager(initialData.marches || [], handleReport, (spearman: number, archer: number, knight: number, catapult: number) => {
      addImmediateTroops('spearman', spearman);
      addImmediateTroops('archer', archer);
      addImmediateTroops('knight', knight);
      addImmediateTroops('catapult', catapult);
  }, defenseAllocation, researches, allianceManager.currentAlliance, commandersManager.commanders);

  useFirebaseSync(uid, resources, buildings, playerLevel, exp, troops, marches, completedQuests, reports, defenseAllocation, researches, allianceId, commandersManager.commanders, commandersManager.inventory);

  const populationCap = 100 + buildings.filter(b => b.status === 'active' && b.type === 'dwelling').length * 10;
  const currentTroopsCount = (troops.spearman || 0) + (troops.archer || 0) + (troops.knight || 0) + (troops.catapult || 0);

  const claimQuest = (id: string, rewardXp: number, rewardGold: number, rewardGems?: number) => {
      setCompletedQuests(prev => [...prev, id]);
      addXp(rewardXp);
      addReward({ wood: 0, stone: 0, food: 0, gold: rewardGold, gems: rewardGems || 0 });
  };

  const unlockResearch = (id: string) => {
      setResearches(prev => [...prev, id]);
  };

  const gameState = {
     level: playerLevel,
     researches,
     resources,
     troops,
     allianceId
  };

  return (
    <>
       {view === 'castle' && (
           <IsometricGrid 
              uid={uid} 
              level={playerLevel} xp={exp} resources={resources} deserting={deserting}
              canCollectTax={canCollectTax} collectTaxes={collectTaxes}
              buildings={buildings} placeBuilding={placeBuilding} speedUpConstruction={speedUpConstruction} resetGemCollectionTime={resetGemCollectionTime} constructionNow={constructionNow}
              troops={troops} queue={queue} addTroopsToQueue={addTroopsToQueue} 
              currentTroopsCount={currentTroopsCount} populationCap={populationCap}
              deductCost={deductCost} addReward={addReward}
              setView={setView}
              marches={marches}
              completedQuests={completedQuests}
              claimQuest={claimQuest}
              gameState={gameState}
              reports={reports}
              markReportRead={markReportRead}
              showLevelUp={showLevelUp}
              onCloseLevelUp={() => setShowLevelUp(false)}
              defenseAllocation={defenseAllocation}
              setDefenseAllocation={setDefenseAllocation}
              triggerSiegeTrial={triggerSiegeTrial}
              researches={researches}
              unlockResearch={unlockResearch}
              allianceManager={allianceManager}
              commandersManager={commandersManager}
           />
       )}
       {view === 'map' && (
           <WorldMap 
              level={playerLevel} xp={exp} resources={resources}
              buildings={buildings}
              troops={troops} currentTroopsCount={currentTroopsCount} populationCap={populationCap}
              setView={setView} deductCost={deductCost}
              commandersManager={commandersManager}
              marches={marches} sendAttack={(targetX: number, targetY: number, targetLevel: number, split: any, commanderId?: string) => {
                 const totalS = split.left.spearman + split.center.spearman + split.right.spearman;
                 const totalA = split.left.archer + split.center.archer + split.right.archer;
                 const totalK = (split.left.knight || 0) + (split.center.knight || 0) + (split.right.knight || 0);
                 const totalC = (split.left.catapult || 0) + (split.center.catapult || 0) + (split.right.catapult || 0);
                 if (totalS > 0) removeTroops('spearman', totalS);
                 if (totalA > 0) removeTroops('archer', totalA);
                 if (totalK > 0) removeTroops('knight', totalK);
                 if (totalC > 0) removeTroops('catapult', totalC);
                 
                 if (commanderId) {
                    commandersManager.setCommanderMarching(commanderId, true);
                 }
                 
                 sendAttack(targetX, targetY, targetLevel, split, commanderId);
              }}
              sendEspionage={sendEspionage}
              sendGather={(targetX, targetY, targetType, targetLevel, split, commanderId?: string) => {
                 const totalS = split.left.spearman + split.center.spearman + split.right.spearman;
                 const totalA = split.left.archer + split.center.archer + split.right.archer;
                 const totalK = (split.left.knight || 0) + (split.center.knight || 0) + (split.right.knight || 0);
                 const totalC = (split.left.catapult || 0) + (split.center.catapult || 0) + (split.right.catapult || 0);
                 if (totalS > 0) removeTroops('spearman', totalS);
                 if (totalA > 0) removeTroops('archer', totalA);
                 if (totalK > 0) removeTroops('knight', totalK);
                 if (totalC > 0) removeTroops('catapult', totalC);
                 
                 if (commanderId) {
                    commandersManager.setCommanderMarching(commanderId, true);
                 }
                 
                 sendGather(targetX, targetY, targetType as 'wood' | 'stone' | 'food' | 'gold', targetLevel, split, commanderId);
              }}
           />
       )}

       <ChatOverlay uid={uid} allianceId={allianceId} />
    </>
  );
}
