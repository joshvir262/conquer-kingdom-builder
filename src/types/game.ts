export type ResourceCost = {
  wood: number;
  stone: number;
  food: number;
  gold: number;
  gems?: number;
};

export type BuildingType = 'woodcutter' | 'stoneQuarry' | 'farmhouse' | 'keep' | 'barracks' | 'dwelling' | 'gemMine' | 'tavern' | 'researchTower' | 'stables' | 'siegeWorkshop';

export type UnitType = 'spearman' | 'archer' | 'knight' | 'catapult';

export type TroopConfig = {
  id: UnitType;
  name: string;
  cost: ResourceCost;
  recruitTimeMs: number;
  foodUpkeep: number;
  attack: number;
  defense: number;
};

export const TROOPS: Record<UnitType, TroopConfig> = {
  spearman: {
    id: 'spearman',
    name: 'Spearman',
    cost: { wood: 50, stone: 0, food: 20, gold: 10 },
    recruitTimeMs: 60000, // 1 min per unit
    foodUpkeep: 2, // 2 Food/hr requirement
    attack: 10,
    defense: 20
  },
  archer: {
    id: 'archer',
    name: 'Archer',
    cost: { wood: 80, stone: 0, food: 30, gold: 20 },
    recruitTimeMs: 120000, // 2 mins
    foodUpkeep: 4, // 4 Food/hr requirement
    attack: 30,
    defense: 10
  },
  knight: {
    id: 'knight',
    name: 'Knight',
    cost: { wood: 0, stone: 0, food: 100, gold: 50 },
    recruitTimeMs: 300000, // 5 mins
    foodUpkeep: 10,
    attack: 80,
    defense: 50
  },
  catapult: {
    id: 'catapult',
    name: 'Catapult',
    cost: { wood: 500, stone: 500, food: 0, gold: 200 },
    recruitTimeMs: 600000, // 10 mins
    foodUpkeep: 20,
    attack: 200,
    defense: 5
  }
};

export type BuildingConfig = {
  id: BuildingType;
  name: string;
  width: number;
  height: number;
  cost: ResourceCost;
  baseConstructionTimeMs: number;
  yieldBonus: {
    wood?: number;
    stone?: number;
    food?: number;
    gold?: number;
  };
};

export const BUILDINGS: Record<BuildingType, BuildingConfig> = {
  keep: {
    id: 'keep',
    name: 'Keep',
    width: 2,
    height: 2,
    cost: { wood: 0, stone: 0, food: 0, gold: 0 },
    baseConstructionTimeMs: 0,
    yieldBonus: {}
  },
  woodcutter: {
    id: 'woodcutter',
    name: 'Woodcutter',
    width: 1,
    height: 1,
    cost: { wood: 50, stone: 10, food: 0, gold: 0 },
    baseConstructionTimeMs: 30000,
    yieldBonus: { wood: 50 } // 50/hr modifier
  },
  stoneQuarry: {
    id: 'stoneQuarry',
    name: 'Stone Quarry',
    width: 1,
    height: 1,
    cost: { wood: 80, stone: 0, food: 0, gold: 0 },
    baseConstructionTimeMs: 30000,
    yieldBonus: { stone: 50 } // 50/hr modifier
  },
  farmhouse: {
    id: 'farmhouse',
    name: 'Farmhouse',
    width: 1,
    height: 1,
    cost: { wood: 40, stone: 40, food: 0, gold: 0 },
    baseConstructionTimeMs: 30000,
    yieldBonus: { food: 30 } // 30/hr modifier
  },
  barracks: {
    id: 'barracks',
    name: 'Barracks',
    width: 1,
    height: 1,
    cost: { wood: 200, stone: 200, food: 0, gold: 50 },
    baseConstructionTimeMs: 60000,
    yieldBonus: {}
  },
  dwelling: {
    id: 'dwelling',
    name: 'Dwelling',
    width: 1,
    height: 1,
    cost: { wood: 100, stone: 50, food: 0, gold: 0 },
    baseConstructionTimeMs: 45000,
    yieldBonus: {}
  },
  gemMine: {
    id: 'gemMine',
    name: 'Gem Mine',
    width: 2,
    height: 2,
    cost: { wood: 2000, stone: 2000, food: 1000, gold: 500, gems: 500 },
    baseConstructionTimeMs: 3600000,
    yieldBonus: {}
  },
  tavern: {
    id: 'tavern',
    name: 'Tavern',
    width: 1,
    height: 1,
    cost: { wood: 1500, stone: 1500, food: 0, gold: 500 },
    baseConstructionTimeMs: 3600000, // 1 hour
    yieldBonus: {}
  },
  researchTower: {
    id: 'researchTower',
    name: 'Research Tower',
    width: 2,
    height: 2,
    cost: { wood: 2000, stone: 2000, food: 0, gold: 1000 },
    baseConstructionTimeMs: 3600000,
    yieldBonus: {}
  },
  stables: {
    id: 'stables',
    name: 'Stables',
    width: 2,
    height: 2,
    cost: { wood: 1000, stone: 1000, food: 500, gold: 200 },
    baseConstructionTimeMs: 1800000, // 30 mins
    yieldBonus: {}
  },
  siegeWorkshop: {
    id: 'siegeWorkshop',
    name: 'Siege Workshop',
    width: 2,
    height: 2,
    cost: { wood: 3000, stone: 3000, food: 0, gold: 1500 },
    baseConstructionTimeMs: 7200000, // 2 hours
    yieldBonus: {}
  }
};

export type ResearchConfig = {
  id: string;
  name: string;
  description: string;
  cost: ResourceCost;
  levelRequired: number;
};

export const RESEARCH_TREE: Record<string, ResearchConfig> = {
  logistics: {
    id: 'logistics',
    name: 'Logistics',
    description: 'Increases march speed by 10%.',
    cost: { wood: 2500, stone: 2500, food: 5000, gold: 1000 },
    levelRequired: 10
  },
  masonry: {
    id: 'masonry',
    name: 'Masonry',
    description: 'Reduces all building construction times by 10%.',
    cost: { wood: 5000, stone: 5000, food: 0, gold: 1500 },
    levelRequired: 10
  },
  weaponsmithing: {
    id: 'weaponsmithing',
    name: 'Weaponsmithing',
    description: 'Increases outgoing attack power by 10%.',
    cost: { wood: 0, stone: 5000, food: 5000, gold: 2000 },
    levelRequired: 12
  },
  armorcrafting: {
    id: 'armorcrafting',
    name: 'Armorcrafting',
    description: 'Increases castle defense power by 10%.',
    cost: { wood: 5000, stone: 0, food: 5000, gold: 2000 },
    levelRequired: 12
  }
};

export const ALLIANCE_TECH = {
   woodcutting_guild: {
      id: 'woodcutting_guild',
      name: 'Woodcutting Guild',
      description: '+10% Wood Generation for all members.',
      cost: { wood: 100000, stone: 0, food: 0, gold: 50000 }
   },
   stonemason_guild: {
      id: 'stonemason_guild',
      name: 'Stonemason Guild',
      description: '+10% Stone Generation for all members.',
      cost: { wood: 0, stone: 100000, food: 0, gold: 50000 }
   },
   farmers_guild: {
      id: 'farmers_guild',
      name: 'Farmers Guild',
      description: '+10% Food Generation for all members.',
      cost: { wood: 50000, stone: 50000, food: 100000, gold: 50000 }
   },
   combat_drill: {
      id: 'combat_drill',
      name: 'Combat Drill',
      description: 'Increases all troops attack by 5%.',
      cost: { wood: 200000, stone: 200000, food: 200000, gold: 200000 }
   }
};

export type PlacedBuilding = {
  instanceId: string;
  type: BuildingType;
  x: number;
  y: number;
  status: 'constructing' | 'active';
  constructionCompleteAt?: number | null;
  lastGemCollection?: number;
};

export interface FlankAssignment {
   spearman: number;
   archer: number;
   knight?: number;
   catapult?: number;
}

export interface DefenseAllocation {
   left: FlankAssignment;
   center: FlankAssignment;
   right: FlankAssignment;
}

export type NodeType = 'castle' | 'wood' | 'stone' | 'food' | 'gold';

export type EquipmentSlot = 'weapon' | 'armor' | 'artifact';

export interface Equipment {
   id: string;
   name: string;
   slot: EquipmentSlot;
   bonuses: {
      attackMod?: number; // e.g. 0.1 for +10%
      speedMod?: number;  // e.g. -0.1 for -10% travel time
      lootMod?: number;   // e.g. 0.2 for +20% loot capacity
   };
}

export interface Commander {
   id: string;
   name: string;
   equipment: Record<EquipmentSlot, Equipment | null>;
   isMarching: boolean;
}

export type March = {
  id: string;
  type: 'attack' | 'return' | 'espionage' | 'incoming_attack' | 'gather';
  originX: number;
  originY: number;
  targetX: number;
  targetY: number;
  commanderId?: string;
  troops: {
    left: FlankAssignment;
    center: FlankAssignment;
    right: FlankAssignment;
  };
  arrivalTimeMs: number;
  targetLevel: number;
  targetType?: NodeType;
  lootPayload?: ResourceCost;
};

export interface BattleReport {
   id: string;
   timestamp: number;
   targetX: number;
   targetY: number;
   targetLevel: number;
   victory: boolean;
   casualties: { spearman: number; archer: number; knight?: number; catapult?: number; };
   loot: ResourceCost;
   xpGain: number;
   read: boolean;
   isDefense?: boolean;
}

export interface EspionageReport {
   id: string;
   timestamp: number;
   targetX: number;
   targetY: number;
   targetLevel: number;
   success: boolean;
   flanks: {
      left: { defense: number };
      center: { defense: number };
      right: { defense: number };
   };
   read: boolean;
}

export interface GameState {
   level: number;
   researches: string[];
   resources: ResourceCost;
   troops: { spearman: number; archer: number; };
   allianceId: string | null;
}

export interface Quest {
   id: string;
   title: string;
   description: string;
   condition: (buildings: PlacedBuilding[], state?: GameState) => boolean;
   reward: { xp: number; gold: number; gems?: number; };
}

export const QUESTS: Quest[] = [
   {
      id: 'q1',
      title: 'A Humble Beginning',
      description: 'Build your first Woodcutter to start gathering lumber.',
      condition: (b) => b.some(x => x.type === 'woodcutter'),
      reward: { xp: 50, gold: 100 }
   },
   {
      id: 'q2',
      title: 'The Foundation',
      description: 'Construct a Stone Quarry to secure building materials.',
      condition: (b) => b.some(x => x.type === 'stoneQuarry'),
      reward: { xp: 50, gold: 100 }
   },
   {
      id: 'q3',
      title: 'Feed the People',
      description: 'Build a Farmhouse to generate Food for your citizens.',
      condition: (b) => b.some(x => x.type === 'farmhouse'),
      reward: { xp: 50, gold: 100 }
   },
   {
      id: 'q4',
      title: 'The First Garrison',
      description: 'Construct a Barracks to begin training troops.',
      condition: (b) => b.some(x => x.type === 'barracks'),
      reward: { xp: 150, gold: 300 }
   },
   {
      id: 'q5',
      title: 'To Arms!',
      description: 'Recruit at least 10 Spearmen to defend your borders.',
      condition: (_, state) => (state?.troops?.spearman || 0) >= 10,
      reward: { xp: 200, gold: 200, gems: 10 }
   },
   {
      id: 'q6',
      title: 'A Wise Ruler',
      description: 'Reach Player Level 2.',
      condition: (_, state) => (state?.level || 1) >= 2,
      reward: { xp: 200, gold: 500 }
   },
   {
      id: 'q7',
      title: 'Secure the Gates',
      description: 'Build a Wall to fortify your Castle.',
      condition: (b) => b.some(x => x.type === 'wall'),
      reward: { xp: 100, gold: 200 }
   },
   {
      id: 'q8',
      title: 'The Art of Trade',
      description: 'Accumulate at least 500 Gold in your treasury.',
      condition: (_, state) => (state?.resources?.gold || 0) >= 500,
      reward: { xp: 150, gold: 0, gems: 20 }
   },
   {
      id: 'q9',
      title: 'The Age of Discovery',
      description: 'Build a Research Tower to unlock new technologies.',
      condition: (b) => b.some(x => x.type === 'research'),
      reward: { xp: 300, gold: 500 }
   },
   {
      id: 'q10',
      title: 'Logistical Supremacy',
      description: 'Unlock the Logistics technology in the Research Tower.',
      condition: (_, state) => (state?.researches || []).includes('logistics'),
      reward: { xp: 400, gold: 800 }
   },
   {
      id: 'q11',
      title: 'Diplomatic Ties',
      description: 'Create or Join an Alliance.',
      condition: (_, state) => !!state?.allianceId,
      reward: { xp: 500, gold: 1000, gems: 50 }
   },
   {
      id: 'q12',
      title: 'A True Kingdom',
      description: 'Have at least 15 buildings of any type placed within your borders.',
      condition: (b) => b.length >= 15,
      reward: { xp: 1000, gold: 2000, gems: 100 }
   }
];

export interface Alliance {
   id: string;
   name: string;
   tag: string;
   description: string;
   leaderUid: string;
   memberUids: string[];
   bank: {
      wood: number;
      stone: number;
      food: number;
      gold: number;
   };
   technologies: string[];
}

export interface ChatMessage {
   id: string;
   text: string;
   senderUid: string;
   senderName: string;
   channel: string;
   timestamp: number;
}
