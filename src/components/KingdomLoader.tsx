'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, getDocs, setDoc, serverTimestamp } from 'firebase/firestore';
import GameEngine from './GameEngine';
import { PlacedBuilding } from '@/types/game';

export default function KingdomLoader() {
  const { user } = useAuth();
  const [initialData, setInitialData] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    
    let isMounted = true;
    
    const loadKingdom = async () => {
      try {
         const userRef = doc(db, 'users', user.uid);
         const resRef = doc(db, 'users', user.uid, 'state', 'resources');
         const bldRef = collection(db, 'users', user.uid, 'buildings');

         const [userSnap, resSnap, bldSnap] = await Promise.all([
            getDoc(userRef),
            getDoc(resRef),
            getDocs(bldRef)
         ]);

         let level = 1;
         let xp = 0;
         let troops = { spearman: 0, archer: 0 };
         let marches: any[] = [];
         let completedQuests: string[] = [];
         let reports: any[] = [];
         let lastLoginTime = Date.now();

         if (userSnap.exists()) {
            const ud = userSnap.data();
            if (ud.troops) troops = ud.troops;
            if (ud.marches) marches = ud.marches;
            if (ud.completedQuests) completedQuests = ud.completedQuests;
            if (ud.reports) reports = ud.reports;
            level = ud.level || 1;
            xp = ud.xp || 0;
            if (ud.lastLoginTime?.toMillis) {
               lastLoginTime = ud.lastLoginTime.toMillis();
            }
         }

         let resources = { wood: 500, stone: 500, food: 500, gold: 500 };
         let lastSyncTime = lastLoginTime;

         if (resSnap.exists()) {
            resources = resSnap.data() as any;
            if (resSnap.data().lastSyncTime?.toMillis) {
               lastSyncTime = resSnap.data().lastSyncTime.toMillis();
            }
         }

         const buildings: PlacedBuilding[] = [];
         bldSnap.forEach(doc => {
            buildings.push(doc.data() as PlacedBuilding);
         });

         // Default Keep if no buildings exist
         if (buildings.length === 0) {
            buildings.push({
               instanceId: 'keep-0',
               type: 'keep',
               x: 10,
               y: 10,
               status: 'active',
               constructionCompleteAt: null
            });
         }

         // Update login time efficiently
         await setDoc(userRef, { lastLoginTime: serverTimestamp() }, { merge: true }).catch(() => {});

         if (isMounted) {
            setInitialData({ level, xp, resources, troops, marches, completedQuests, reports, buildings, lastSyncTime });
         }

      } catch (e) {
         console.warn("Failed to load kingdom from Firebase, using offline local defaults. Check rules or internet.", e);
         if (isMounted) {
             setInitialData({
                level: 1, xp: 0,
                troops: { spearman: 50, archer: 50 },
                marches: [],
                completedQuests: [],
                reports: [],
                resources: { wood: 500, stone: 500, food: 500, gold: 500, gems: 0 },
                buildings: [{ instanceId: 'keep-0', type: 'keep', x: 10, y: 10, status: 'active', constructionCompleteAt: null }],
                lastSyncTime: Date.now()
             });
         }
      }
    };
    loadKingdom();
    
    return () => { isMounted = false; };
  }, [user]);

  if (!initialData) {
     return <div className="w-full h-screen flex items-center justify-center bg-[#1b3b22] text-[#e3bd32] font-bold text-2xl animate-pulse" style={{ fontFamily: 'var(--font-cinzel), serif' }}>Loading Kingdom Archives...</div>;
  }

  return <GameEngine initialData={initialData} uid={user?.uid as string} />;
}
