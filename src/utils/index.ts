import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { TraitType, BattleAction, NFT, Trait } from '@/types';
import { gameConfig } from '@/lib/config';

// Utility function for combining Tailwind classes
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format wallet address for display
export function formatAddress(address: string, chars = 4): string {
  if (!address) return '';
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

// Format large numbers with appropriate suffixes
export function formatNumber(num: number): string {
  if (num >= 1e9) return `${(num / 1e9).toFixed(1)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
  return num.toString();
}

// Format token amounts with decimals
export function formatTokenAmount(amount: string | number, decimals = 18, displayDecimals = 4): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  const divisor = Math.pow(10, decimals);
  const formatted = (num / divisor).toFixed(displayDecimals);
  return parseFloat(formatted).toString(); // Remove trailing zeros
}

// Calculate trait upgrade cost based on current value and target value
export function calculateUpgradeCost(currentValue: number, targetValue: number, baseCost: number): number {
  if (targetValue <= currentValue) return 0;
  
  const levels = targetValue - currentValue;
  // Exponential cost increase: baseCost * (1.2^levels)
  return Math.floor(baseCost * Math.pow(1.2, levels));
}

// Calculate battle power based on NFT traits
export function calculateBattlePower(nft: NFT): number {
  let totalPower = 0;
  
  nft.traits.forEach(trait => {
    const effects = gameConfig.traitEffects[trait.traitType];
    const traitPower = trait.value * (
      effects.attackMultiplier + 
      effects.defenseMultiplier + 
      effects.speedMultiplier
    ) / 3;
    totalPower += traitPower;
  });
  
  return Math.floor(totalPower);
}

// Simulate battle outcome (simplified version)
export function simulateBattle(nft1: NFT, nft2: NFT): {
  winner: NFT;
  loser: NFT;
  turns: Array<{
    attacker: NFT;
    defender: NFT;
    action: BattleAction;
    damage: number;
    criticalHit: boolean;
  }>;
} {
  const power1 = calculateBattlePower(nft1);
  const power2 = calculateBattlePower(nft2);
  
  // Add some randomness (in real implementation, this would use Chainlink VRF)
  const randomFactor1 = 0.8 + Math.random() * 0.4; // 0.8 to 1.2
  const randomFactor2 = 0.8 + Math.random() * 0.4;
  
  const finalPower1 = power1 * randomFactor1;
  const finalPower2 = power2 * randomFactor2;
  
  const winner = finalPower1 > finalPower2 ? nft1 : nft2;
  const loser = finalPower1 > finalPower2 ? nft2 : nft1;
  
  // Generate simplified turn log
  const turns = [
    {
      attacker: nft1,
      defender: nft2,
      action: BattleAction.ATTACK,
      damage: Math.floor(finalPower1 * 0.3),
      criticalHit: Math.random() > 0.8,
    },
    {
      attacker: nft2,
      defender: nft1,
      action: BattleAction.ATTACK,
      damage: Math.floor(finalPower2 * 0.3),
      criticalHit: Math.random() > 0.8,
    },
    {
      attacker: winner,
      defender: loser,
      action: BattleAction.SPECIAL_ABILITY,
      damage: Math.floor((winner === nft1 ? finalPower1 : finalPower2) * 0.5),
      criticalHit: true,
    },
  ];
  
  return { winner, loser, turns };
}

// Get trait display name
export function getTraitDisplayName(traitType: TraitType): string {
  const names: Record<TraitType, string> = {
    [TraitType.STRENGTH]: 'Strength',
    [TraitType.AGILITY]: 'Agility',
    [TraitType.STAMINA]: 'Stamina',
    [TraitType.EQUIPMENT]: 'Equipment',
    [TraitType.MAGIC]: 'Magic',
    [TraitType.DEFENSE]: 'Defense',
  };
  return names[traitType];
}

// Get trait color for UI
export function getTraitColor(traitType: TraitType): string {
  const colors: Record<TraitType, string> = {
    [TraitType.STRENGTH]: 'text-red-400',
    [TraitType.AGILITY]: 'text-green-400',
    [TraitType.STAMINA]: 'text-blue-400',
    [TraitType.EQUIPMENT]: 'text-purple-400',
    [TraitType.MAGIC]: 'text-indigo-400',
    [TraitType.DEFENSE]: 'text-yellow-400',
  };
  return colors[traitType];
}

// Get trait icon (using Lucide React icons)
export function getTraitIcon(traitType: TraitType): string {
  const icons: Record<TraitType, string> = {
    [TraitType.STRENGTH]: 'Sword',
    [TraitType.AGILITY]: 'Zap',
    [TraitType.STAMINA]: 'Heart',
    [TraitType.EQUIPMENT]: 'Shield',
    [TraitType.MAGIC]: 'Sparkles',
    [TraitType.DEFENSE]: 'ShieldCheck',
  };
  return icons[traitType];
}

// Validate Ethereum address
export function isValidAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

// Generate random battle ID (in production, this would come from the smart contract)
export function generateBattleId(): string {
  return `0x${Array.from({ length: 64 }, () => 
    Math.floor(Math.random() * 16).toString(16)
  ).join('')}`;
}

// Calculate win rate percentage
export function calculateWinRate(wins: number, totalBattles: number): number {
  if (totalBattles === 0) return 0;
  return Math.round((wins / totalBattles) * 100);
}

// Format time duration
export function formatDuration(milliseconds: number): string {
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  
  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
}

// Get rarity color
export function getRarityColor(rarity: string): string {
  const colors: Record<string, string> = {
    common: 'text-gray-400',
    uncommon: 'text-green-400',
    rare: 'text-blue-400',
    epic: 'text-purple-400',
    legendary: 'text-yellow-400',
  };
  return colors[rarity.toLowerCase()] || 'text-gray-400';
}

// Debounce function for search and other inputs
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// Sleep utility for async operations
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Generate mock NFT data for development
export function generateMockNFT(tokenId: string, overrides?: Partial<NFT>): NFT {
  const traitTypes = Object.values(TraitType);
  const randomTraits: Trait[] = traitTypes.slice(0, 4).map(traitType => ({
    traitType,
    value: Math.floor(Math.random() * 80) + 20, // 20-100
    maxValue: 100,
    upgradeCost: Math.floor(Math.random() * 20) + 5, // 5-25
    upgradeHistory: [],
  }));
  
  const mockNFT: NFT = {
    tokenId,
    contractAddress: '0x1234567890123456789012345678901234567890',
    traits: randomTraits,
    metadataURI: `https://api.example.com/metadata/${tokenId}`,
    owner: '0x0000000000000000000000000000000000000000',
    status: 'idle' as any,
    imageUrl: `https://via.placeholder.com/300x300?text=NFT+${tokenId}`,
    name: `Arena Fighter #${tokenId}`,
    description: `A powerful fighter ready for battle in the NFT Arena`,
    rarity: ['common', 'uncommon', 'rare', 'epic', 'legendary'][Math.floor(Math.random() * 5)],
    battleHistory: [],
    totalBattles: Math.floor(Math.random() * 50),
    wins: Math.floor(Math.random() * 30),
    losses: Math.floor(Math.random() * 20),
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
  
  return mockNFT;
}

// Validate trait values
export function validateTraitValues(traits: Partial<Record<TraitType, number>>): boolean {
  return Object.values(traits).every(value => 
    typeof value === 'number' && 
    value >= 0 && 
    value <= gameConfig.maxTraitValue
  );
}

// Calculate experience needed for next level
export function calculateExpForNextLevel(currentLevel: number): number {
  return currentLevel * 1000 + Math.pow(currentLevel, 2) * 100;
}

// Get level from experience
export function getLevelFromExp(experience: number): number {
  let level = 1;
  let totalExp = 0;
  
  while (totalExp < experience) {
    totalExp += calculateExpForNextLevel(level);
    level++;
  }
  
  return level - 1;
}

// Format percentage
export function formatPercentage(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

// Check if NFT can battle (not in battle, not upgrading, etc.)
export function canNFTBattle(nft: NFT): boolean {
  return nft.status === 'idle';
}

// Get battle action display name
export function getBattleActionName(action: BattleAction): string {
  const names: Record<BattleAction, string> = {
    [BattleAction.ATTACK]: 'Attack',
    [BattleAction.DEFEND]: 'Defend',
    [BattleAction.SPECIAL_ABILITY]: 'Special Ability',
    [BattleAction.HEAL]: 'Heal',
  };
  return names[action];
}

// Copy text to clipboard
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    return false;
  }
}
