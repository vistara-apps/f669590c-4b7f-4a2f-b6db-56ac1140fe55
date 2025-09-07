'use client';

import { useRewards } from '@/hooks';
import { useBattleStore } from '@/store';

export function GameStats() {
  const { unclaimedRewards } = useRewards();
  const { battles } = useBattleStore();

  const totalBattles = battles.length;
  const wins = battles.filter(battle => battle.status === 'completed').length;
  const winRate = totalBattles > 0 ? Math.round((wins / totalBattles) * 100) : 0;

  return (
    <div className="flex items-center space-x-4 text-sm">
      <div className="flex items-center space-x-2">
        <span className="text-text-subtle">Battles:</span>
        <span className="font-medium">{totalBattles}</span>
      </div>
      
      <div className="flex items-center space-x-2">
        <span className="text-text-subtle">Win Rate:</span>
        <span className="font-medium text-accent">{winRate}%</span>
      </div>
      
      {unclaimedRewards.length > 0 && (
        <div className="flex items-center space-x-2">
          <span className="text-text-subtle">Rewards:</span>
          <span className="font-medium text-yellow-400">
            {unclaimedRewards.length} 🏆
          </span>
        </div>
      )}
    </div>
  );
}
