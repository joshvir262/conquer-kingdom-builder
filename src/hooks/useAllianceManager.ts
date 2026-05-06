import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove, collection, getDocs, query, limit, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Alliance } from '@/types/game';

export function useAllianceManager(uid: string, initialAllianceId: string | null, setLocalAllianceId: (id: string | null) => void) {
   const [allianceId, setAllianceId] = useState<string | null>(initialAllianceId);
   const [currentAlliance, setCurrentAlliance] = useState<Alliance | null>(null);
   const [availableAlliances, setAvailableAlliances] = useState<Alliance[]>([]);
   const [loading, setLoading] = useState(false);

   useEffect(() => {
      if (initialAllianceId !== allianceId) {
         setAllianceId(initialAllianceId);
      }
   }, [initialAllianceId]);

   useEffect(() => {
      const fetchAlliance = async () => {
         if (!allianceId) {
            setCurrentAlliance(null);
            return;
         }
         try {
            setLoading(true);
            const docRef = doc(db, 'alliances', allianceId);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
               setCurrentAlliance(docSnap.data() as Alliance);
            } else {
               // Alliance might have been disbanded
               setAllianceId(null);
               setLocalAllianceId(null);
               setCurrentAlliance(null);
            }
         } catch (e) {
            console.error("Error fetching alliance", e);
         } finally {
            setLoading(false);
         }
      };
      fetchAlliance();
   }, [allianceId, setLocalAllianceId]);

   const loadAvailableAlliances = async () => {
      try {
         setLoading(true);
         const q = query(collection(db, 'alliances'), limit(50));
         const snap = await getDocs(q);
         const alliances: Alliance[] = [];
         snap.forEach(d => alliances.push(d.data() as Alliance));
         setAvailableAlliances(alliances);
      } catch (e) {
         console.error("Error loading alliances", e);
      } finally {
         setLoading(false);
      }
   };

   const createAlliance = async (name: string, tag: string, description: string) => {
      if (!uid || uid.startsWith('guest-')) return false; // Basic check
      try {
         setLoading(true);
         const newId = `alliance-${Date.now()}`;
         const newAlliance: Alliance = {
            id: newId,
            name,
            tag: tag.toUpperCase().substring(0, 4),
            description,
            leaderUid: uid,
            memberUids: [uid],
            bank: { wood: 0, stone: 0, food: 0, gold: 0 },
            technologies: []
         };
         
         await setDoc(doc(db, 'alliances', newId), newAlliance);
         setAllianceId(newId);
         setLocalAllianceId(newId);
         return true;
      } catch (e) {
         console.error("Error creating alliance", e);
         return false;
      } finally {
         setLoading(false);
      }
   };

   const joinAlliance = async (id: string) => {
      if (!uid || uid.startsWith('guest-')) return false;
      try {
         setLoading(true);
         const ref = doc(db, 'alliances', id);
         await updateDoc(ref, {
            memberUids: arrayUnion(uid)
         });
         setAllianceId(id);
         setLocalAllianceId(id);
         return true;
      } catch (e) {
         console.error("Error joining alliance", e);
         return false;
      } finally {
         setLoading(false);
      }
   };

   const leaveAlliance = async () => {
      if (!uid || !allianceId) return false;
      try {
         setLoading(true);
         const ref = doc(db, 'alliances', allianceId);
         await updateDoc(ref, {
            memberUids: arrayRemove(uid)
         });
         
         // In a real app we'd handle transferring leadership or disbanding if empty
         // For now, let's keep it simple
         setAllianceId(null);
         setLocalAllianceId(null);
         return true;
      } catch (e) {
         console.error("Error leaving alliance", e);
         return false;
      } finally {
         setLoading(false);
      }
   };

   const donateToAlliance = async (resources: { wood?: number; stone?: number; food?: number; gold?: number }) => {
      if (!allianceId || !currentAlliance) return false;
      try {
         setLoading(true);
         const ref = doc(db, 'alliances', allianceId);
         const newBank = {
            wood: currentAlliance.bank.wood + (resources.wood || 0),
            stone: currentAlliance.bank.stone + (resources.stone || 0),
            food: currentAlliance.bank.food + (resources.food || 0),
            gold: currentAlliance.bank.gold + (resources.gold || 0),
         };
         await updateDoc(ref, { bank: newBank });
         setCurrentAlliance(prev => prev ? { ...prev, bank: newBank } : null);
         return true;
      } catch (e) {
         console.error("Error donating", e);
         return false;
      } finally {
         setLoading(false);
      }
   };

   const researchAllianceTech = async (techId: string, cost: { wood: number; stone: number; food: number; gold: number }) => {
      if (!allianceId || !currentAlliance || currentAlliance.leaderUid !== uid) return false;
      
      const b = currentAlliance.bank;
      if (b.wood < cost.wood || b.stone < cost.stone || b.food < cost.food || b.gold < cost.gold) {
         return false; // Not enough resources
      }
      
      try {
         setLoading(true);
         const ref = doc(db, 'alliances', allianceId);
         const newBank = {
            wood: b.wood - cost.wood,
            stone: b.stone - cost.stone,
            food: b.food - cost.food,
            gold: b.gold - cost.gold
         };
         await updateDoc(ref, { 
            bank: newBank,
            technologies: arrayUnion(techId)
         });
         setCurrentAlliance(prev => prev ? { ...prev, bank: newBank, technologies: [...prev.technologies, techId] } : null);
         return true;
      } catch (e) {
         console.error("Error researching", e);
         return false;
      } finally {
         setLoading(false);
      }
   };

   return {
      allianceId,
      currentAlliance,
      availableAlliances,
      loading,
      loadAvailableAlliances,
      createAlliance,
      joinAlliance,
      leaveAlliance,
      donateToAlliance,
      researchAllianceTech
   };
}
