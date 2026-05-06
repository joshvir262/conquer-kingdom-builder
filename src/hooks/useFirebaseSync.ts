import { useEffect, useRef } from 'react';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { PlacedBuilding, UnitType, March, DefenseAllocation } from '@/types/game';

export function useFirebaseSync(uid: string, resources: any, buildings: PlacedBuilding[], level: number, xp: number, troops: Record<UnitType, number>, marches: March[], completedQuests: string[], reports: any[], defenseAllocation: DefenseAllocation, researches: string[], allianceId: string | null, commanders: any[], inventory: any[]) {
   const stateRef = useRef({ resources, buildings, level, xp, troops, marches, completedQuests, reports, defenseAllocation, researches, allianceId, commanders, inventory });

   useEffect(() => {
      stateRef.current = { resources, buildings, level, xp, troops, marches, completedQuests, reports, defenseAllocation, researches, allianceId, commanders, inventory };
   });

   useEffect(() => {
      if (!uid || uid === 'local-guest-1234' || uid.startsWith('guest-') || uid.startsWith('tester-')) return;
      
      const interval = setInterval(() => {
         const syncParams = async () => {
            const state = stateRef.current;
            const batch = writeBatch(db);
            const userRef = doc(db, 'users', uid);
            const resRef = doc(db, 'users', uid, 'state', 'resources');
            
            batch.set(userRef, { 
               level: state.level, 
               xp: state.xp, 
               troops: state.troops, 
               marches: state.marches, 
               completedQuests: state.completedQuests, 
               reports: state.reports, 
               defenseAllocation: state.defenseAllocation, 
               researches: state.researches, 
               allianceId: state.allianceId,
               commanders: state.commanders,
               inventory: state.inventory
            }, { merge: true });
            
            batch.set(resRef, { ...state.resources, lastSyncTime: serverTimestamp() }, { merge: true });
            
            state.buildings.forEach(b => {
               const bldRef = doc(db, 'users', uid, 'buildings', b.instanceId);
               batch.set(bldRef, b, { merge: true });
            });
            
            try {
               await batch.commit();
            } catch(e) {
               console.error("Batch sync failed", e);
            }
         };
         syncParams();
      }, 15000);
      return () => clearInterval(interval);
   }, [uid]);
}
