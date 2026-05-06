import { useState, useEffect, useRef, useCallback } from 'react';
import { PlacedBuilding, BUILDINGS, ResourceCost, UnitType, TROOPS } from '@/types/game';

export const RESOURCE_CAP = 1000;
const TAX_CYCLE_MS = 10 * 60 * 1000;

export function useEconomicEngine(
  buildings: PlacedBuilding[], 
  initialData: any,
  troops: Record<UnitType, number> = { spearman: 0, archer: 0, knight: 0, catapult: 0 },
  removeTroops?: (type: UnitType, amount: number) => void,
  alliance: any | null = null
) {
  const [deserting, setDeserting] = useState(false);

  const [resources, setResources] = useState(() => {
     const now = Date.now();
     const dtHours = Math.max(0, (now - initialData.lastSyncTime) / (1000 * 60 * 60));
     const orderMultiplier = Math.sqrt(100) * 2 / 100 + 1; 
     
     const activeStats = initialData.buildings.filter((b: any) => b.status === 'active');
     const bonuses = activeStats.reduce((acc: any, b: any) => {
         const yb = BUILDINGS[b.type as keyof typeof BUILDINGS].yieldBonus;
         if (yb) {
            if (yb.wood) acc.wood += yb.wood;
            if (yb.stone) acc.stone += yb.stone;
            if (yb.food) acc.food += yb.food;
         }
         return acc;
     }, { wood: 0, stone: 0, food: 0 });
     
     const initTroops = initialData.troops || { spearman: 0, archer: 0, knight: 0, catapult: 0 };
     const foodUpkeep = (initTroops.spearman * TROOPS.spearman.foodUpkeep) + (initTroops.archer * TROOPS.archer.foodUpkeep) + ((initTroops.knight || 0) * TROOPS.knight.foodUpkeep) + ((initTroops.catapult || 0) * TROOPS.catapult.foodUpkeep);
     
     const techTechs = alliance?.technologies || [];
     const woodMult = techTechs.includes('woodcutting_guild') ? 1.1 : 1;
     const stoneMult = techTechs.includes('stonemason_guild') ? 1.1 : 1;
     const foodMult = techTechs.includes('farmers_guild') ? 1.1 : 1;

     const offlineWood = (50 + bonuses.wood) * orderMultiplier * woodMult * dtHours;
     const offlineStone = (50 + bonuses.stone) * orderMultiplier * stoneMult * dtHours;
     const offlineFood = (((30 + bonuses.food) * orderMultiplier * foodMult) - foodUpkeep) * dtHours;

     const r = initialData.resources;
     const clamp = (val: number) => Math.max(0, Math.min(val, RESOURCE_CAP));
     return {
        wood: clamp(r.wood + offlineWood),
        stone: clamp(r.stone + offlineStone),
        food: clamp(r.food + offlineFood),
        gold: clamp(r.gold),
        gems: r.gems || 0
     };
  });

  const [publicOrder, setPublicOrder] = useState(100);
  const [population, setPopulation] = useState(100);
  
  const [lastTaxCollection, setLastTaxCollection] = useState(() => Date.now() - TAX_CYCLE_MS);
  const [now, setNow] = useState(() => Date.now());
  const lastTickRef = useRef(0);
  if (lastTickRef.current === 0) lastTickRef.current = Date.now();

  useEffect(() => {
    lastTickRef.current = Date.now(); 
    const interval = setInterval(() => {
      const currentTime = Date.now();
      const dtHours = (currentTime - lastTickRef.current) / (1000 * 60 * 60);
      lastTickRef.current = currentTime;

      const orderMultiplier = (Math.sqrt(publicOrder) * 2 + 100) / 100;
      
      const activeStats = buildings.filter(b => b.status === 'active');
      const bonuses = activeStats.reduce((acc, b) => {
         const yb = BUILDINGS[b.type as keyof typeof BUILDINGS].yieldBonus;
         if (yb) {
            if (yb.wood) acc.wood += yb.wood;
            if (yb.stone) acc.stone += yb.stone;
            if (yb.food) acc.food += yb.food;
         }
         return acc;
      }, { wood: 0, stone: 0, food: 0 });
      
      const techTechs = alliance?.technologies || [];
      const woodMult = techTechs.includes('woodcutting_guild') ? 1.1 : 1;
      const stoneMult = techTechs.includes('stonemason_guild') ? 1.1 : 1;
      const foodMult = techTechs.includes('farmers_guild') ? 1.1 : 1;

      const woodGain = (50 + bonuses.wood) * orderMultiplier * woodMult * dtHours;
      const stoneGain = (50 + bonuses.stone) * orderMultiplier * stoneMult * dtHours;
      
      const foodUpkeep = (troops.spearman * TROOPS.spearman.foodUpkeep) + (troops.archer * TROOPS.archer.foodUpkeep) + ((troops.knight || 0) * TROOPS.knight.foodUpkeep) + ((troops.catapult || 0) * TROOPS.catapult.foodUpkeep);
      const netFoodRate = ((30 + bonuses.food) * orderMultiplier * foodMult) - foodUpkeep;
      const foodGain = netFoodRate * dtHours;

      setResources(prev => {
         const clamp = (val: number) => Math.max(0, Math.min(val, RESOURCE_CAP));
         const newFood = prev.food + foodGain;
         
         if (newFood <= 0 && netFoodRate < 0) {
            setDeserting(true);
            if (removeTroops) {
               if (troops.catapult && troops.catapult > 0) removeTroops('catapult', 1);
               else if (troops.knight && troops.knight > 0) removeTroops('knight', 1);
               else if (troops.spearman > 0) removeTroops('spearman', 1);
               else if (troops.archer > 0) removeTroops('archer', 1);
            }
         } else {
            if (deserting) setDeserting(false);
         }

         return {
           ...prev,
           wood: clamp(prev.wood + woodGain),
           stone: clamp(prev.stone + stoneGain),
           food: clamp(newFood),
         };
      });
      setNow(currentTime);
    }, 1000);

    return () => clearInterval(interval);
  }, [publicOrder, buildings, troops, deserting, removeTroops, alliance]);

  const canCollectTax = now - lastTaxCollection >= TAX_CYCLE_MS;

  const collectTaxes = () => {
    if (canCollectTax) {
      setResources(prev => ({
        ...prev,
        gold: Math.min(prev.gold + population, RESOURCE_CAP)
      }));
      setLastTaxCollection(Date.now());
    }
  };

  const deductCost = (cost: ResourceCost) => {
     setResources(prev => ({
        ...prev,
        wood: prev.wood - (cost.wood || 0),
        stone: prev.stone - (cost.stone || 0),
        food: prev.food - (cost.food || 0),
        gold: prev.gold - (cost.gold || 0),
        gems: prev.gems - (cost.gems || 0)
     }));
  };

  const addReward = useCallback((bounty: any) => {
      setResources(prev => ({
         ...prev,
         wood: Math.min(RESOURCE_CAP, prev.wood + (bounty.wood || 0)),
         stone: Math.min(RESOURCE_CAP, prev.stone + (bounty.stone || 0)),
         food: Math.min(RESOURCE_CAP, prev.food + (bounty.food || 0)),
         gold: Math.min(RESOURCE_CAP * 10, prev.gold + (bounty.gold || 0)),
         gems: prev.gems + (bounty.gems || 0),
      }));
  }, []);

  return { resources, deserting, publicOrder, population, canCollectTax, collectTaxes, deductCost, addReward };
}
