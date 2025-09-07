'use client';

import { useState } from 'react';
import { calculatePowerLevel, getRarityColor, getTraitColor, cn } from '@/utils';
import type { NFT } from '@/types';

interface NFTCardProps {
  nft: NFT;
  isSelected?: boolean;
  canSelect?: boolean;
  onSelect?: () => void;
  showTraits?: boolean;
}

export function NFTCard({ 
  nft, 
  isSelected = false, 
  canSelect = true, 
  onSelect,
  showTraits = true 
}: NFTCardProps) {
  const [imageError, setImageError] = useState(false);
  const powerLevel = calculatePowerLevel(nft);
  const rarityColor = getRarityColor(nft.rarity);

  const handleImageError = () => {
    setImageError(true);
  };

  return (
    <div
      className={cn(
        'card cursor-pointer transition-all duration-200 hover:scale-105',
        isSelected && 'ring-2 ring-primary glow',
        !canSelect && 'opacity-50 cursor-not-allowed',
        canSelect && 'hover:shadow-lg'
      )}
      onClick={canSelect ? onSelect : undefined}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden rounded-t-lg bg-surface">
        {!imageError && nft.imageUrl ? (
          <img
            src={nft.imageUrl}
            alt={nft.name || `NFT #${nft.tokenId}`}
            className="w-full h-full object-cover"
            onError={handleImageError}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl">
            🎮
          </div>
        )}
        
        {/* Selection indicator */}
        {isSelected && (
          <div className="absolute top-2 right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
            <span className="text-white text-sm">✓</span>
          </div>
        )}
        
        {/* Rarity badge */}
        <div className={cn(
          'absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-semibold border',
          rarityColor
        )}>
          {nft.rarity}
        </div>
        
        {/* Power level */}
        <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/70 rounded-full text-xs font-semibold text-white">
          ⚡ {powerLevel}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold truncate">
            {nft.name || `NFT #${nft.tokenId}`}
          </h3>
          {nft.description && (
            <p className="text-sm text-text-subtle line-clamp-2">
              {nft.description}
            </p>
          )}
        </div>

        {/* Traits */}
        {showTraits && nft.traits.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-text-subtle">Traits</h4>
            <div className="grid grid-cols-2 gap-2">
              {nft.traits.slice(0, 4).map((trait, index) => (
                <div key={index} className="text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-text-subtle truncate">
                      {trait.traitType}
                    </span>
                    <span className={cn(
                      'font-semibold',
                      getTraitColor(trait.value)
                    )}>
                      {trait.value}
                    </span>
                  </div>
                  <div className="w-full bg-surface rounded-full h-1 mt-1">
                    <div
                      className={cn(
                        'h-1 rounded-full transition-all',
                        getTraitColor(trait.value).replace('text-', 'bg-')
                      )}
                      style={{ width: `${Math.min(trait.value, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            
            {nft.traits.length > 4 && (
              <p className="text-xs text-text-subtle text-center">
                +{nft.traits.length - 4} more traits
              </p>
            )}
          </div>
        )}

        {/* Action button */}
        {onSelect && (
          <button
            className={cn(
              'w-full btn btn-sm',
              isSelected ? 'btn-accent' : 'btn-primary',
              !canSelect && 'opacity-50 cursor-not-allowed'
            )}
            disabled={!canSelect}
          >
            {isSelected ? 'Selected ✓' : 'Select for Battle'}
          </button>
        )}
      </div>
    </div>
  );
}
