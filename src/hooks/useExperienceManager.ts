import { useState } from 'react';

export function useExperienceManager(initialLevel: number, initialXp: number) {
   const [xp, setXp] = useState(initialXp);
   
   const addXp = (amount: number) => {
      setXp(prev => prev + amount);
   };
   
   const level = Math.max(initialLevel, Math.floor(Math.sqrt(xp / 50)) + 1);
   
   return { level, xp, addXp };
}
