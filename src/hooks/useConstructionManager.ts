import { useState, useEffect, useRef } from 'react';
import { PlacedBuilding, BuildingType, BUILDINGS } from '@/types/game';

export function useConstructionManager(initialBuildings: PlacedBuilding[], onComplete: () => void, researches: string[] = []) {
  const [buildings, setBuildings] = useState<PlacedBuilding[]>(initialBuildings);
  
  const [now, setNow] = useState(() => Date.now());
  const callbackRef = useRef(onComplete);

  // Keep callback fresh in ref safely
  useEffect(() => {
    callbackRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 500); 
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setBuildings(prev => {
      let changed = false;
      const verified = prev.map(b => {
        if (b.status === 'constructing' && b.constructionCompleteAt && now >= b.constructionCompleteAt) {
          changed = true;
          if (callbackRef.current) callbackRef.current(); // Execute completion bounds! 
          return { ...b, status: 'active' as const, constructionCompleteAt: null, lastGemCollection: now };
        }
        return b;
      });
      return changed ? verified : prev;
    });
  }, [now]);

  const resetGemCollectionTime = (instanceId: string) => {
    setBuildings(prev => prev.map(b => b.instanceId === instanceId ? { ...b, lastGemCollection: Date.now() } : b));
  };

  const speedUpConstruction = (instanceId: string, timeReductionMs: number) => {
    setBuildings(prev => prev.map(b => {
      if (b.instanceId === instanceId && b.status === 'constructing' && b.constructionCompleteAt) {
         return { ...b, constructionCompleteAt: b.constructionCompleteAt - timeReductionMs };
      }
      return b;
    }));
  };

  const placeBuilding = (type: BuildingType, x: number, y: number) => {
    const config = BUILDINGS[type];
    
    let buildTime = config.baseConstructionTimeMs;
    if (researches.includes('masonry')) buildTime = Math.floor(buildTime * 0.9); // 10% reduction
    
    const newBuilding: PlacedBuilding = {
      instanceId: `${type}-${Date.now()}`,
      type,
      x,
      y,
      status: 'constructing', 
      constructionCompleteAt: Date.now() + buildTime
    };

    setBuildings(prev => [...prev, newBuilding]);
  };

  return { buildings, placeBuilding, speedUpConstruction, resetGemCollectionTime, now };
}
