import { useState } from 'react';
import { Commander, Equipment, EquipmentSlot } from '@/types/game';

export function useCommanders(initialCommanders: Commander[] = [], initialInventory: Equipment[] = []) {
   const [commanders, setCommanders] = useState<Commander[]>(initialCommanders);
   const [inventory, setInventory] = useState<Equipment[]>(initialInventory);

   const recruitCommander = (name: string) => {
      const newCommander: Commander = {
         id: `cmd-${Date.now()}`,
         name,
         equipment: { weapon: null, armor: null, artifact: null },
         isMarching: false
      };
      setCommanders(prev => [...prev, newCommander]);
      return newCommander;
   };

   const craftEquipment = () => {
      const slots: EquipmentSlot[] = ['weapon', 'armor', 'artifact'];
      const slot = slots[Math.floor(Math.random() * slots.length)];
      
      const isRare = Math.random() > 0.8;
      const modValue = isRare ? 0.2 : 0.05;
      
      let bonuses: Equipment['bonuses'] = {};
      let name = "Basic Item";
      
      if (slot === 'weapon') {
         bonuses.attackMod = modValue;
         name = isRare ? "Legendary Sword" : "Iron Sword";
      } else if (slot === 'armor') {
         // Armor doesn't affect attack power as much, but maybe travel time?
         // In a future version we might add a defenseMod.
         bonuses.speedMod = isRare ? -0.2 : -0.05; // Negative is good for speed (less time)
         name = isRare ? "Mythril Plate" : "Chainmail";
      } else if (slot === 'artifact') {
         bonuses.lootMod = isRare ? 0.5 : 0.1;
         name = isRare ? "Golden Chalice" : "Wooden Idol";
      }

      const newItem: Equipment = {
         id: `eq-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
         name,
         slot,
         bonuses
      };

      setInventory(prev => [...prev, newItem]);
      return newItem;
   };

   const equipItem = (commanderId: string, equipmentId: string) => {
      const item = inventory.find(i => i.id === equipmentId);
      if (!item) return false;

      setCommanders(prev => prev.map(c => {
         if (c.id === commanderId) {
            const oldItem = c.equipment[item.slot];
            const newEquip = { ...c.equipment, [item.slot]: item };
            return { ...c, equipment: newEquip };
         }
         return c;
      }));

      // Remove from inventory
      setInventory(prev => prev.filter(i => i.id !== equipmentId));
      
      // We should technically put the old item back in inventory
      // For simplicity, we can do that in a follow-up useEffect or right here:
      const commander = commanders.find(c => c.id === commanderId);
      if (commander) {
         const oldItem = commander.equipment[item.slot];
         if (oldItem) {
            setInventory(prev => [...prev, oldItem]);
         }
      }
      return true;
   };

   const unequipItem = (commanderId: string, slot: EquipmentSlot) => {
      setCommanders(prev => prev.map(c => {
         if (c.id === commanderId) {
            const item = c.equipment[slot];
            if (item) {
               setInventory(inv => [...inv, item]);
            }
            return { ...c, equipment: { ...c.equipment, [slot]: null } };
         }
         return c;
      }));
   };

   const setCommanderMarching = (commanderId: string, isMarching: boolean) => {
      setCommanders(prev => prev.map(c => c.id === commanderId ? { ...c, isMarching } : c));
   };

   return {
      commanders,
      inventory,
      recruitCommander,
      craftEquipment,
      equipItem,
      unequipItem,
      setCommanderMarching
   };
}
