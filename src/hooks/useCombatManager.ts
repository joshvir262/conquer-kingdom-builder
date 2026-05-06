import { useState, useEffect, useRef } from 'react';
import { March, TROOPS, BattleReport, EspionageReport, FlankAssignment, DefenseAllocation } from '@/types/game';

export function useCombatManager(
   initialMarches: March[] = [], 
   onReport: (report: BattleReport | EspionageReport) => void, 
   onTroopsReturn: (spearman: number, archer: number, knight: number, catapult: number) => void,
   defenseAllocation: DefenseAllocation,
   researches: string[] = [],
   alliance: any | null = null,
   commanders: any[] = []
) {
   const [marches, setMarches] = useState<March[]>(initialMarches);
   const [now, setNow] = useState(() => Date.now());

   const refReport = useRef(onReport);
   const refReturn = useRef(onTroopsReturn);
   useEffect(() => { refReport.current = onReport; }, [onReport]);
   useEffect(() => { refReturn.current = onTroopsReturn; }, [onTroopsReturn]);

   useEffect(() => {
     const i = setInterval(() => setNow(Date.now()), 1000);
     return () => clearInterval(i);
   }, []);

   useEffect(() => {
      setMarches(prev => {
         let changed = false;
         const updated = prev.map(m => {
            if (now >= m.arrivalTimeMs) {
               changed = true;
               if (m.type === 'attack') {
                  const atkMod = researches.includes('weaponsmithing') ? 1.1 : 1.0;
                  const allianceMod = alliance?.technologies?.includes('combat_drill') ? 1.05 : 1.0;
                  
                  const cmd = commanders.find(c => c.id === m.commanderId);
                  const cmdAtkMod = cmd?.equipment?.weapon?.bonuses?.attackMod || 0;
                  const totalMod = atkMod * allianceMod * (1 + cmdAtkMod);
                  
                  const getPwr = (f: FlankAssignment) => ((f.spearman * TROOPS.spearman.attack) + (f.archer * TROOPS.archer.attack) + ((f.knight || 0) * TROOPS.knight.attack) + ((f.catapult || 0) * TROOPS.catapult.attack)) * totalMod;
                  const pL = getPwr(m.troops.left);
                  const pC = getPwr(m.troops.center);
                  const pR = getPwr(m.troops.right);
                  
                  const baseDef = m.targetLevel * 40;
                  const defL = baseDef * 1.2;
                  const defR = baseDef * 1.2;
                  
                  let breakthroughMultiplier = 1;
                  
                  const leftWin = pL > defL;
                  if (leftWin) breakthroughMultiplier += 0.25;
                  
                  const rightWin = pR > defR;
                  if (rightWin) breakthroughMultiplier += 0.25;

                  const defC = baseDef * 1.5;
                  const centerPwr = pC * breakthroughMultiplier;
                  const centerWin = centerPwr > defC;
                  
                  const victory = centerWin;

                  const leftLossMod = leftWin ? 0.3 : 1.0;
                  const rightLossMod = rightWin ? 0.3 : 1.0;
                  const centerLossMod = centerWin ? 0.4 : 1.0;

                  const casualtiesL = { spearman: Math.ceil(m.troops.left.spearman * leftLossMod), archer: Math.ceil(m.troops.left.archer * leftLossMod), knight: Math.ceil((m.troops.left.knight || 0) * leftLossMod), catapult: Math.ceil((m.troops.left.catapult || 0) * leftLossMod) };
                  const casualtiesR = { spearman: Math.ceil(m.troops.right.spearman * rightLossMod), archer: Math.ceil(m.troops.right.archer * rightLossMod), knight: Math.ceil((m.troops.right.knight || 0) * rightLossMod), catapult: Math.ceil((m.troops.right.catapult || 0) * rightLossMod) };
                  const casualtiesC = { spearman: Math.ceil(m.troops.center.spearman * centerLossMod), archer: Math.ceil(m.troops.center.archer * centerLossMod), knight: Math.ceil((m.troops.center.knight || 0) * centerLossMod), catapult: Math.ceil((m.troops.center.catapult || 0) * centerLossMod) };

                  const totalLosses = {
                     spearman: casualtiesL.spearman + casualtiesR.spearman + casualtiesC.spearman,
                     archer: casualtiesL.archer + casualtiesR.archer + casualtiesC.archer,
                     knight: casualtiesL.knight + casualtiesR.knight + casualtiesC.knight,
                     catapult: casualtiesL.catapult + casualtiesR.catapult + casualtiesC.catapult
                  };

                  const totalSurviving = {
                     spearman: (m.troops.left.spearman + m.troops.center.spearman + m.troops.right.spearman) - totalLosses.spearman,
                     archer: (m.troops.left.archer + m.troops.center.archer + m.troops.right.archer) - totalLosses.archer,
                     knight: ((m.troops.left.knight || 0) + (m.troops.center.knight || 0) + (m.troops.right.knight || 0)) - totalLosses.knight,
                     catapult: ((m.troops.left.catapult || 0) + (m.troops.center.catapult || 0) + (m.troops.right.catapult || 0)) - totalLosses.catapult
                  };

                  const loot = victory ? { wood: m.targetLevel * 200, stone: m.targetLevel * 200, food: 0, gold: m.targetLevel * 50, gems: m.targetLevel * 5 } : { wood: 0, stone: 0, food: 0, gold: 0, gems: 0 };
                  const xp = victory ? m.targetLevel * 100 : m.targetLevel * 10;
                  
                  const rep: BattleReport = {
                     id: `br-${Date.now()}`,
                     timestamp: Date.now(),
                     targetX: m.targetX,
                     targetY: m.targetY,
                     targetLevel: m.targetLevel,
                     victory,
                     casualties: totalLosses,
                     loot,
                     xpGain: xp,
                     read: false
                  };

                  refReport.current(rep);
                  
                  const distance = Math.sqrt(Math.pow(m.originX - m.targetX, 2) + Math.pow(m.originY - m.targetY, 2));
                  const exactTravelMs = (distance / 10) * 60 * 1000;
                  
                  if (totalSurviving.spearman <= 0 && totalSurviving.archer <= 0 && totalSurviving.knight <= 0 && totalSurviving.catapult <= 0) {
                     return null; 
                  }
                  
                  return { 
                     ...m, type: 'return', arrivalTimeMs: Date.now() + exactTravelMs, 
                     targetX: m.originX, targetY: m.originY, originX: m.targetX, originY: m.targetY,
                     troops: { left: {spearman: 0, archer: 0, knight: 0, catapult: 0}, center: totalSurviving, right: {spearman: 0, archer: 0, knight: 0, catapult: 0} }
                  };
               } else if (m.type === 'gather') {
                   const totalS = m.troops.left.spearman + m.troops.center.spearman + m.troops.right.spearman;
                   const totalA = m.troops.left.archer + m.troops.center.archer + m.troops.right.archer;
                   const totalK = (m.troops.left.knight || 0) + (m.troops.center.knight || 0) + (m.troops.right.knight || 0);
                   const totalC = (m.troops.left.catapult || 0) + (m.troops.center.catapult || 0) + (m.troops.right.catapult || 0);
                   const capacity = (totalS * 10) + (totalA * 5) + (totalK * 15) + (totalC * 0);
                   
                   const cmd = commanders.find(c => c.id === m.commanderId);
                   const lootMod = cmd?.equipment?.artifact?.bonuses?.lootMod || 0;
                   const finalCapacity = capacity * (1 + lootMod);
                   
                   const maxYield = m.targetLevel * 1000;
                   const gatheredAmount = Math.min(finalCapacity, maxYield);
                   
                   const loot = { wood: 0, stone: 0, food: 0, gold: 0, gems: 0 };
                   if (m.targetType === 'wood') loot.wood = gatheredAmount;
                   else if (m.targetType === 'stone') loot.stone = gatheredAmount;
                   else if (m.targetType === 'food') loot.food = gatheredAmount;
                   else if (m.targetType === 'gold') loot.gold = gatheredAmount;

                   const rep: BattleReport = {
                      id: `gr-${Date.now()}`,
                      timestamp: Date.now(),
                      targetX: m.targetX,
                      targetY: m.targetY,
                      targetLevel: m.targetLevel,
                      victory: true, // Gathering always succeeds
                      casualties: { spearman: 0, archer: 0 },
                      loot,
                      xpGain: m.targetLevel * 20,
                      read: false
                   };

                   refReport.current(rep);
                   
                   const distance = Math.sqrt(Math.pow(m.originX - m.targetX, 2) + Math.pow(m.originY - m.targetY, 2));
                   const exactTravelMs = (distance / 10) * 60 * 1000;
                   
                   return { 
                      ...m, type: 'return', arrivalTimeMs: Date.now() + exactTravelMs, 
                      targetX: m.originX, targetY: m.originY, originX: m.targetX, originY: m.targetY,
                      troops: { left: {spearman: 0, archer: 0}, center: {spearman: totalS, archer: totalA}, right: {spearman: 0, archer: 0} }
                   };
                } else if (m.type === 'espionage') {
                  const baseDef = m.targetLevel * 40;
                  const defL = baseDef * 1.2;
                  const defR = baseDef * 1.2;
                  const defC = baseDef * 1.5;

                  const rep: EspionageReport = {
                     id: `er-${Date.now()}`,
                     timestamp: Date.now(),
                     targetX: m.targetX,
                     targetY: m.targetY,
                     targetLevel: m.targetLevel,
                     success: true,
                     flanks: {
                        left: { defense: defL },
                        center: { defense: defC },
                        right: { defense: defR }
                     },
                     read: false
                  };

                  refReport.current(rep);
                  
                  const distance = Math.sqrt(Math.pow(m.originX - m.targetX, 2) + Math.pow(m.originY - m.targetY, 2));
                  const exactTravelMs = (distance / 10) * 60 * 1000;
                  
                  return { 
                     ...m, type: 'return', arrivalTimeMs: Date.now() + exactTravelMs, 
                     targetX: m.originX, targetY: m.originY, originX: m.targetX, originY: m.targetY,
                     troops: { left: {spearman: 0, archer: 0, knight: 0, catapult: 0}, center: {spearman: 0, archer: 0, knight: 0, catapult: 0}, right: {spearman: 0, archer: 0, knight: 0, catapult: 0} }
                  };
               } else if (m.type === 'return') {
                  const s = m.troops.center.spearman;
                  const a = m.troops.center.archer;
                  const k = m.troops.center.knight || 0;
                  const c = m.troops.center.catapult || 0;
                  refReturn.current(s, a, k, c);
                  return null;
               } else if (m.type === 'incoming_attack') {
                  // Resolving an incoming attack against the player's defenseAllocation
                  const enemyBase = m.targetLevel * 20; // Abstract attacker power per flank
                  const enemyPowerL = enemyBase;
                  const enemyPowerC = enemyBase * 1.5;
                  const enemyPowerR = enemyBase;

                  const defMod = researches.includes('armorcrafting') ? 1.1 : 1.0;
                  const getDef = (f: FlankAssignment) => ((f.spearman * TROOPS.spearman.defense) + (f.archer * TROOPS.archer.defense) + ((f.knight || 0) * TROOPS.knight.defense) + ((f.catapult || 0) * TROOPS.catapult.defense)) * defMod;
                  
                  const allianceMod = alliance?.technologies?.includes('combat_drill') ? 1.05 : 1.0;
                  
                  const pL = getDef(defenseAllocation.left) * allianceMod;
                  const pC = getDef(defenseAllocation.center) * allianceMod;
                  const pR = getDef(defenseAllocation.right) * allianceMod;

                  // Wall/Gate modifiers for defenders
                  const defL = pL * 1.2;
                  const defR = pR * 1.2;
                  
                  let breakthroughMultiplier = 1;
                  
                  const leftWin = defL >= enemyPowerL;
                  if (!leftWin) breakthroughMultiplier += 0.25; // Enemy breaks through left
                  
                  const rightWin = defR >= enemyPowerR;
                  if (!rightWin) breakthroughMultiplier += 0.25; // Enemy breaks through right

                  const defC = pC * 1.5;
                  const totalEnemyCenterPower = enemyPowerC * breakthroughMultiplier;
                  const centerWin = defC >= totalEnemyCenterPower; // Defender wins if center holds
                  
                  const victory = centerWin; // Player Victory = Center Holds

                  const leftLossMod = leftWin ? 0.3 : 1.0;
                  const rightLossMod = rightWin ? 0.3 : 1.0;
                  const centerLossMod = centerWin ? 0.4 : 1.0;

                  const casualtiesL = { spearman: Math.ceil(defenseAllocation.left.spearman * leftLossMod), archer: Math.ceil(defenseAllocation.left.archer * leftLossMod), knight: Math.ceil((defenseAllocation.left.knight || 0) * leftLossMod), catapult: Math.ceil((defenseAllocation.left.catapult || 0) * leftLossMod) };
                  const casualtiesR = { spearman: Math.ceil(defenseAllocation.right.spearman * rightLossMod), archer: Math.ceil(defenseAllocation.right.archer * rightLossMod), knight: Math.ceil((defenseAllocation.right.knight || 0) * rightLossMod), catapult: Math.ceil((defenseAllocation.right.catapult || 0) * rightLossMod) };
                  const casualtiesC = { spearman: Math.ceil(defenseAllocation.center.spearman * centerLossMod), archer: Math.ceil(defenseAllocation.center.archer * centerLossMod), knight: Math.ceil((defenseAllocation.center.knight || 0) * centerLossMod), catapult: Math.ceil((defenseAllocation.center.catapult || 0) * centerLossMod) };

                  const totalLosses = {
                     spearman: casualtiesL.spearman + casualtiesR.spearman + casualtiesC.spearman,
                     archer: casualtiesL.archer + casualtiesR.archer + casualtiesC.archer,
                     knight: casualtiesL.knight + casualtiesR.knight + casualtiesC.knight,
                     catapult: casualtiesL.catapult + casualtiesR.catapult + casualtiesC.catapult
                  };

                  const loot = victory ? { wood: m.targetLevel * 300, stone: m.targetLevel * 300, food: 0, gold: m.targetLevel * 100, gems: m.targetLevel * 10 } : { wood: 0, stone: 0, food: 0, gold: 0, gems: 0 };
                  const xp = victory ? m.targetLevel * 200 : m.targetLevel * 20;

                  const rep: BattleReport = {
                     id: `br-def-${Date.now()}`,
                     timestamp: Date.now(),
                     targetX: m.originX, // Note: For defense, the target was the origin of the attack
                     targetY: m.originY,
                     targetLevel: m.targetLevel,
                     victory,
                     casualties: totalLosses,
                     loot,
                     xpGain: xp,
                     read: false,
                     isDefense: true
                  };

                  refReport.current(rep);
                  return null; // Incoming attack vanishes after resolving
               }
            }
            return m;
         });
         
          const filtered = updated.filter(Boolean) as March[];
          return changed ? filtered : prev;
       });
    }, [now, defenseAllocation, researches, alliance, commanders]);

    const sendAttack = (targetX: number, targetY: number, targetLevel: number, split: { left: FlankAssignment, center: FlankAssignment, right: FlankAssignment }, commanderId?: string) => {
       const distance = Math.sqrt(Math.pow(targetX - 50, 2) + Math.pow(targetY - 50, 2));
       let travelMs = (distance / 10) * 60 * 1000;
       if (researches.includes('logistics')) travelMs = Math.floor(travelMs * 0.9);
       
       const cmd = commanders.find(c => c.id === commanderId);
       const speedMod = cmd?.equipment?.armor?.bonuses?.speedMod || 0;
       travelMs = Math.floor(travelMs * (1 + speedMod));
       
       setMarches(prev => [...prev, {
          id: `march-${Date.now()}`,
          type: 'attack',
          originX: 50, originY: 50,
          targetX, targetY,
          commanderId,
          troops: split,
         arrivalTimeMs: Date.now() + travelMs,
         targetLevel
      }]);
   };

   const sendEspionage = (targetX: number, targetY: number, targetLevel: number) => {
      const distance = Math.sqrt(Math.pow(targetX - 50, 2) + Math.pow(targetY - 50, 2));
      let travelMs = (distance / 10) * 60 * 1000;
      if (researches.includes('logistics')) travelMs = Math.floor(travelMs * 0.9);
      
      setMarches(prev => [...prev, {
         id: `march-${Date.now()}`,
         type: 'espionage',
         originX: 50, originY: 50,
         targetX, targetY,
         troops: { left: {spearman: 0, archer: 0}, center: {spearman: 0, archer: 0}, right: {spearman: 0, archer: 0} },
         arrivalTimeMs: Date.now() + travelMs,
         targetLevel
      }]);
   };

   const sendGather = (targetX: number, targetY: number, targetType: 'wood' | 'stone' | 'food' | 'gold', targetLevel: number, split: { left: FlankAssignment, center: FlankAssignment, right: FlankAssignment }, commanderId?: string) => {
      const distance = Math.sqrt(Math.pow(targetX - 50, 2) + Math.pow(targetY - 50, 2));
      let travelMs = (distance / 10) * 60 * 1000;
      if (researches.includes('logistics')) travelMs = Math.floor(travelMs * 0.9);
      
      const cmd = commanders.find(c => c.id === commanderId);
      const speedMod = cmd?.equipment?.armor?.bonuses?.speedMod || 0;
      travelMs = Math.floor(travelMs * (1 + speedMod));
      
      setMarches(prev => [...prev, {
         id: `march-${Date.now()}`,
         type: 'gather',
         originX: 50, originY: 50,
         targetX, targetY,
         targetType,
         commanderId,
         troops: split,
         arrivalTimeMs: Date.now() + travelMs,
         targetLevel
      }]);
   };

   const triggerSiegeTrial = (level: number) => {
      // Creates an incoming attack from a random nearby location
      const originX = 50 + Math.floor(Math.random() * 20 - 10);
      const originY = 50 + Math.floor(Math.random() * 20 - 10);
      const distance = Math.sqrt(Math.pow(originX - 50, 2) + Math.pow(originY - 50, 2));
      const travelMs = Math.max((distance / 10) * 60 * 1000, 30000); // minimum 30 seconds
      setMarches(prev => [...prev, {
         id: `march-inc-${Date.now()}`,
         type: 'incoming_attack',
         originX, originY,
         targetX: 50, targetY: 50,
         troops: { left: {spearman: 0, archer: 0}, center: {spearman: 0, archer: 0}, right: {spearman: 0, archer: 0} }, // Enemy troops abstracted
         arrivalTimeMs: Date.now() + travelMs,
         targetLevel: level
      }]);
   };

   return { marches, sendAttack, sendEspionage, sendGather, triggerSiegeTrial };
}
