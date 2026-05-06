import { useState, useEffect } from 'react';
import { UnitType, TROOPS, DefenseAllocation } from '@/types/game';

export type QueueItem = {
   id: string;
   type: UnitType;
   totalAmount: number;
   completedCount: number;
   nextUnitCompleteAt: number; // timestamp evaluating ticks safely
};

export function useMilitaryManager(initialTroops: Record<UnitType, number> = { spearman: 0, archer: 0, knight: 0, catapult: 0 }, initialDefense: DefenseAllocation = { left: {spearman:0, archer:0, knight:0, catapult:0}, center: {spearman:0, archer:0, knight:0, catapult:0}, right: {spearman:0, archer:0, knight:0, catapult:0} }) {
   const [troops, setTroops] = useState<Record<UnitType, number>>(initialTroops);
   const [defenseAllocation, setDefenseAllocation] = useState<DefenseAllocation>(initialDefense);
   const [queue, setQueue] = useState<QueueItem[]>([]);
   const [now, setNow] = useState(() => Date.now());

   useEffect(() => {
     const interval = setInterval(() => setNow(Date.now()), 1000);
     return () => clearInterval(interval);
   }, []);

   useEffect(() => {
     if (queue.length > 0) {
        const head = queue[0];
        if (now >= head.nextUnitCompleteAt) {
           // Apply troops update
           // eslint-disable-next-line react-hooks/set-state-in-effect
           setTroops(t => ({
              ...t,
              [head.type]: (t[head.type] || 0) + 1
           }));
           
           // Apply queue update
           setQueue(prev => {
              const newQueue = prev.map(q => ({ ...q }));
              const h = newQueue[0];
              if (!h) return newQueue; // Safe guard
              
              h.completedCount += 1;
              if (h.completedCount >= h.totalAmount) {
                 newQueue.shift();
                 if (newQueue.length > 0) {
                    newQueue[0].nextUnitCompleteAt = now + TROOPS[newQueue[0].type].recruitTimeMs;
                 }
              } else {
                 h.nextUnitCompleteAt = now + TROOPS[h.type].recruitTimeMs;
              }
              return newQueue;
           });
        }
     }
   }, [now, queue]);

   const addTroopsToQueue = (type: UnitType, amount: number) => {
      setQueue(prev => {
         const config = TROOPS[type];
         const isFirst = prev.length === 0;
         const newItem: QueueItem = {
            id: `${type}-${Date.now()}`,
            type,
            totalAmount: amount,
            completedCount: 0,
            nextUnitCompleteAt: isFirst ? Date.now() + config.recruitTimeMs : Number.MAX_SAFE_INTEGER
         };
         
         return [...prev, newItem];
      });
   };

   // Handles passive desertion shedding operations natively 
   const removeTroops = (type: UnitType, amount: number) => {
      setTroops(t => ({
         ...t,
         [type]: Math.max(0, (t[type] || 0) - amount)
      }));
   };
   
   const addImmediateTroops = (type: UnitType, amount: number) => {
      setTroops(t => ({
         ...t,
         [type]: (t[type] || 0) + amount
      }));
   };

   return { troops, queue, addTroopsToQueue, removeTroops, addImmediateTroops, now, defenseAllocation, setDefenseAllocation };
}
