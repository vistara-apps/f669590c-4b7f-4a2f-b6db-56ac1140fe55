import { clsx, type ClassValue } from 'clsx';
import { GAME_CONFIG } from '@/lib/config';
import type { NFT, Trait, BattleTurn } from '@/types';

// Utility function for combining class names
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

// Format wallet address
export function formatAddress(address: string, chars = 4): string {
  if (!address) return '';
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

// Format large numbers
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
}

// Format currency values
export function formatCurrency(amount: number, decimals = 2): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}

// Format percentage
export function formatPercentage(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

// Format time duration
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m ${secs}s`;
  }
  return `${secs}s`;
}

// Format relative time
export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'just now';
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours}h ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays}d ago`;
  }

  return date.toLocaleDateString();
}

// Generate random ID
export function generateId(prefix = ''): string {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 8);
  return `${prefix}${timestamp}${randomStr}`;
}

// Validate Ethereum address
export function isValidAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

// Calculate NFT power level
export function calculatePowerLevel(nft: NFT): number {
  const totalTraitValue = nft.traits.reduce((sum, trait) => sum + trait.value, 0);
  const averageTraitValue = totalTraitValue / nft.traits.length;
  
  // Apply rarity multiplier
  const rarityMultiplier = GAME_CONFIG.rarityMultipliers[nft.rarity as keyof typeof GAME_CONFIG.rarityMultipliers] || 1;
  
  return Math.floor(averageTraitValue * rarityMultiplier);
}

// Calculate trait upgrade cost
export function calculateTraitUpgradeCost(currentValue: number, targetValue: number): number {
  let totalCost = 0;
  for (let i = currentValue; i < targetValue; i++) {
    totalCost += Math.floor(GAME_CONFIG.baseUpgradeCost * Math.pow(1.1, i / 10));
  }
  return totalCost;
}

// Get trait color based on value
export function getTraitColor(value: number, maxValue = 100): string {
  const percentage = (value / maxValue) * 100;
  
  if (percentage >= 80) return 'text-green-400';
  if (percentage >= 60) return 'text-blue-400';
  if (percentage >= 40) return 'text-yellow-400';
  if (percentage >= 20) return 'text-orange-400';
  return 'text-red-400';
}

// Get rarity color
export function getRarityColor(rarity: string): string {
  switch (rarity.toLowerCase()) {
    case 'legendary':
      return 'text-yellow-400 border-yellow-400';
    case 'epic':
      return 'text-purple-400 border-purple-400';
    case 'rare':
      return 'text-blue-400 border-blue-400';
    case 'common':
    default:
      return 'text-gray-400 border-gray-400';
  }
}

// Get battle action color
export function getBattleActionColor(actionType: string): string {
  switch (actionType) {
    case 'attack':
      return 'text-red-400';
    case 'defend':
      return 'text-blue-400';
    case 'special':
      return 'text-purple-400';
    case 'heal':
      return 'text-green-400';
    default:
      return 'text-gray-400';
  }
}

// Calculate battle outcome probability
export function calculateBattleProbability(nft1: NFT, nft2: NFT): {
  nft1WinChance: number;
  nft2WinChance: number;
} {
  const nft1Power = calculatePowerLevel(nft1);
  const nft2Power = calculatePowerLevel(nft2);
  
  const totalPower = nft1Power + nft2Power;
  
  if (totalPower === 0) {
    return { nft1WinChance: 50, nft2WinChance: 50 };
  }
  
  const nft1WinChance = (nft1Power / totalPower) * 100;
  const nft2WinChance = (nft2Power / totalPower) * 100;
  
  return { nft1WinChance, nft2WinChance };
}

// Get strongest trait
export function getStrongestTrait(traits: Trait[]): Trait | null {
  if (traits.length === 0) return null;
  
  return traits.reduce((strongest, current) => 
    current.value > strongest.value ? current : strongest
  );
}

// Get weakest trait
export function getWeakestTrait(traits: Trait[]): Trait | null {
  if (traits.length === 0) return null;
  
  return traits.reduce((weakest, current) => 
    current.value < weakest.value ? current : weakest
  );
}

// Calculate win rate
export function calculateWinRate(wins: number, losses: number): number {
  const totalBattles = wins + losses;
  if (totalBattles === 0) return 0;
  return (wins / totalBattles) * 100;
}

// Generate battle summary text
export function generateBattleSummary(
  winnerNFT: NFT,
  loserNFT: NFT,
  turns: number,
  keyTurns: BattleTurn[]
): string {
  const winnerName = winnerNFT.name || `NFT #${winnerNFT.tokenId}`;
  const loserName = loserNFT.name || `NFT #${loserNFT.tokenId}`;
  
  let summary = `${winnerName} defeated ${loserName} in ${turns} turns! `;
  
  // Add details about key moments
  const criticalHits = keyTurns.filter(turn => 
    turn.damage && turn.damage > 30
  );
  
  if (criticalHits.length > 0) {
    summary += `The battle featured ${criticalHits.length} critical hit${criticalHits.length > 1 ? 's' : ''}. `;
  }
  
  const healingTurns = keyTurns.filter(turn => 
    turn.action.type === 'heal'
  );
  
  if (healingTurns.length > 0) {
    summary += `Both fighters showed resilience with healing abilities. `;
  }
  
  return summary;
}

// Debounce function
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

// Throttle function
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// Deep clone object
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime()) as unknown as T;
  if (obj instanceof Array) return obj.map(item => deepClone(item)) as unknown as T;
  if (typeof obj === 'object') {
    const clonedObj = {} as T;
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
  return obj;
}

// Sleep function for delays
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Retry function with exponential backoff
export async function retry<T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
  baseDelay = 1000
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt === maxAttempts) {
        throw lastError;
      }
      
      const delay = baseDelay * Math.pow(2, attempt - 1);
      await sleep(delay);
    }
  }
  
  throw lastError!;
}

// Local storage helpers
export const storage = {
  get: <T>(key: string, defaultValue?: T): T | null => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue || null;
    } catch {
      return defaultValue || null;
    }
  },
  
  set: <T>(key: string, value: T): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  },
  
  remove: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Failed to remove from localStorage:', error);
    }
  },
  
  clear: (): void => {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Failed to clear localStorage:', error);
    }
  },
};

// URL helpers
export const url = {
  addParams: (baseUrl: string, params: Record<string, string>): string => {
    const url = new URL(baseUrl);
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
    return url.toString();
  },
  
  getParam: (param: string): string | null => {
    if (typeof window === 'undefined') return null;
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
  },
  
  removeParam: (param: string): void => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.delete(param);
    window.history.replaceState({}, '', url.toString());
  },
};

// Array helpers
export const array = {
  shuffle: <T>(arr: T[]): T[] => {
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  },
  
  chunk: <T>(arr: T[], size: number): T[][] => {
    const chunks: T[][] = [];
    for (let i = 0; i < arr.length; i += size) {
      chunks.push(arr.slice(i, i + size));
    }
    return chunks;
  },
  
  unique: <T>(arr: T[], key?: keyof T): T[] => {
    if (!key) {
      return [...new Set(arr)];
    }
    
    const seen = new Set();
    return arr.filter(item => {
      const value = item[key];
      if (seen.has(value)) {
        return false;
      }
      seen.add(value);
      return true;
    });
  },
  
  groupBy: <T, K extends keyof T>(arr: T[], key: K): Record<string, T[]> => {
    return arr.reduce((groups, item) => {
      const groupKey = String(item[key]);
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(item);
      return groups;
    }, {} as Record<string, T[]>);
  },
};
