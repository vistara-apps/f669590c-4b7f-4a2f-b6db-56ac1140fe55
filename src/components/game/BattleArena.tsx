'use client';

import { useState, useEffect } from 'react';
import { useBattle } from '@/hooks';
import { calculateBattleProbability, calculatePowerLevel, cn } from '@/utils';
import { NFTCard } from './NFTCard';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import type { NFT } from '@/types';

interface BattleArenaProps {
  nft1: NFT;
  nft2: NFT;
}

export function BattleArena({ nft1, nft2 }: BattleArenaProps) {
  const { activeBattle, loadingState, initiateBattle } = useBattle();
  const [battleStarted, setBattleStarted] = useState(false);
  
  const { nft1WinChance, nft2WinChance } = calculateBattleProbability(nft1, nft2);
  const nft1Power = calculatePowerLevel(nft1);
  const nft2Power = calculatePowerLevel(nft2);

  const handleStartBattle = async () => {
    setBattleStarted(true);
    await initiateBattle(nft1, nft2);
  };

  // Show battle result if battle is completed
  if (activeBattle && activeBattle.status === 'completed') {
    const winner = activeBattle.winnerNFTId === nft1.tokenId ? nft1 : nft2;
    const loser = activeBattle.winnerNFTId === nft1.tokenId ? nft2 : nft1;
    
    return (
      <div className="space-y-8">
        {/* Battle Result */}
        <div className="text-center space-y-4">
          <div className="text-6xl animate-bounce-in">🏆</div>
          <h2 className="text-4xl font-bold text-gradient">
            {winner.name || `NFT #${winner.tokenId}`} Wins!
          </h2>
          <p className="text-text-subtle">
            Victory achieved in {activeBattle.turnLog.length} turns
          </p>
        </div>

        {/* Battle Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className={cn(
            'card p-6 text-center',
            activeBattle.winnerNFTId === nft1.tokenId && 'ring-2 ring-green-400 glow'
          )}>
            <NFTCard nft={nft1} showTraits={false} />
            <div className="mt-4 space-y-2">
              <div className="text-sm text-text-subtle">Power Level</div>
              <div className="text-2xl font-bold">{nft1Power}</div>
              {activeBattle.winnerNFTId === nft1.tokenId && (
                <div className="text-green-400 font-semibold">WINNER! 🎉</div>
              )}
            </div>
          </div>

          <div className={cn(
            'card p-6 text-center',
            activeBattle.winnerNFTId === nft2.tokenId && 'ring-2 ring-green-400 glow'
          )}>
            <NFTCard nft={nft2} showTraits={false} />
            <div className="mt-4 space-y-2">
              <div className="text-sm text-text-subtle">Power Level</div>
              <div className="text-2xl font-bold">{nft2Power}</div>
              {activeBattle.winnerNFTId === nft2.tokenId && (
                <div className="text-green-400 font-semibold">WINNER! 🎉</div>
              )}
            </div>
          </div>
        </div>

        {/* Battle Log */}
        <div className="card p-6">
          <h3 className="text-xl font-semibold mb-4">Battle Log</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {activeBattle.turnLog.map((turn, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-surface rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-sm font-medium">Turn {turn.turnNumber}</span>
                  <span className="text-sm text-text-subtle">
                    {turn.actingNFTId === nft1.tokenId 
                      ? (nft1.name || `NFT #${nft1.tokenId}`)
                      : (nft2.name || `NFT #${nft2.tokenId}`)
                    }
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm">{turn.action.type}</span>
                  {turn.damage && (
                    <span className="text-sm text-red-400">-{turn.damage} HP</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-center space-x-4">
          <button
            onClick={() => window.location.reload()}
            className="btn btn-primary btn-md"
          >
            Battle Again
          </button>
          <button
            onClick={() => window.history.back()}
            className="btn btn-secondary btn-md"
          >
            Back to Collection
          </button>
        </div>
      </div>
    );
  }

  // Show loading state during battle
  if (loadingState === 'loading' || battleStarted) {
    return (
      <div className="text-center space-y-8 py-12">
        <div className="space-y-4">
          <LoadingSpinner size="lg" />
          <h2 className="text-2xl font-bold">Battle in Progress...</h2>
          <p className="text-text-subtle">
            Your NFTs are fighting! This may take a moment.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          <div className="card p-4 animate-pulse">
            <NFTCard nft={nft1} showTraits={false} />
          </div>
          <div className="card p-4 animate-pulse">
            <NFTCard nft={nft2} showTraits={false} />
          </div>
        </div>
      </div>
    );
  }

  // Show battle setup
  return (
    <div className="space-y-8">
      {/* Battle Preview */}
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold">Battle Arena</h2>
        <p className="text-text-subtle">
          Choose your fighters and prepare for battle!
        </p>
      </div>

      {/* NFT Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="card p-6 text-center">
          <NFTCard nft={nft1} showTraits={false} />
          <div className="mt-4 space-y-2">
            <div className="text-sm text-text-subtle">Power Level</div>
            <div className="text-2xl font-bold">{nft1Power}</div>
            <div className="text-sm text-accent">
              {nft1WinChance.toFixed(1)}% win chance
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center">
          <div className="text-4xl font-bold text-text-subtle">VS</div>
        </div>

        <div className="card p-6 text-center">
          <NFTCard nft={nft2} showTraits={false} />
          <div className="mt-4 space-y-2">
            <div className="text-sm text-text-subtle">Power Level</div>
            <div className="text-2xl font-bold">{nft2Power}</div>
            <div className="text-sm text-accent">
              {nft2WinChance.toFixed(1)}% win chance
            </div>
          </div>
        </div>
      </div>

      {/* Battle Stats */}
      <div className="card p-6">
        <h3 className="text-xl font-semibold mb-4">Battle Preview</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium mb-2">{nft1.name || `NFT #${nft1.tokenId}`}</h4>
            <div className="space-y-1 text-sm">
              {nft1.traits.slice(0, 3).map((trait, index) => (
                <div key={index} className="flex justify-between">
                  <span className="text-text-subtle">{trait.traitType}:</span>
                  <span className="font-medium">{trait.value}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="font-medium mb-2">{nft2.name || `NFT #${nft2.tokenId}`}</h4>
            <div className="space-y-1 text-sm">
              {nft2.traits.slice(0, 3).map((trait, index) => (
                <div key={index} className="flex justify-between">
                  <span className="text-text-subtle">{trait.traitType}:</span>
                  <span className="font-medium">{trait.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Start Battle Button */}
      <div className="text-center">
        <button
          onClick={handleStartBattle}
          disabled={loadingState === 'loading'}
          className="btn btn-primary btn-lg glow animate-pulse"
        >
          {loadingState === 'loading' ? (
            <>
              <LoadingSpinner size="sm" />
              Starting Battle...
            </>
          ) : (
            <>
              ⚔️ Start Battle
            </>
          )}
        </button>
      </div>
    </div>
  );
}
