import React from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { NFT, NFTCardVariant } from '@/types';
import { cn, formatNumber, getRarityColor, getTraitIcon } from '@/utils';

interface NFTCardProps {
  nft: NFT;
  variant?: NFTCardVariant;
  selected?: boolean;
  onSelect?: (nft: NFT) => void;
  onBattle?: (nft: NFT) => void;
  onUpgrade?: (nft: NFT) => void;
  className?: string;
}

export const NFTCard: React.FC<NFTCardProps> = ({
  nft,
  variant = 'neutral',
  selected = false,
  onSelect,
  onBattle,
  onUpgrade,
  className,
}) => {
  const variantStyles = {
    battleReady: 'border-accent shadow-lg shadow-accent/20',
    upgraded: 'border-primary shadow-lg shadow-primary/20',
    neutral: 'border-border',
  };

  const rarityColor = getRarityColor(nft.rarity);

  return (
    <Card
      className={cn(
        'relative cursor-pointer transition-all duration-200 hover:scale-105',
        variantStyles[variant],
        selected && 'ring-2 ring-primary ring-offset-2 ring-offset-bg',
        className
      )}
      onClick={() => onSelect?.(nft)}
    >
      {/* NFT Image */}
      <div className="relative aspect-square overflow-hidden rounded-t-lg">
        {nft.imageUrl ? (
          <img
            src={nft.imageUrl}
            alt={nft.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-surface">
            <div className="text-4xl">🎮</div>
          </div>
        )}
        
        {/* Rarity Badge */}
        <div
          className={cn(
            'absolute top-2 right-2 rounded-full px-2 py-1 text-xs font-medium text-white',
            rarityColor
          )}
        >
          {nft.rarity}
        </div>

        {/* Status Badge */}
        {nft.status !== 'idle' && (
          <div className="absolute top-2 left-2 rounded-full bg-yellow-500 px-2 py-1 text-xs font-medium text-white">
            {nft.status}
          </div>
        )}
      </div>

      <CardContent className="p-4">
        {/* NFT Name and ID */}
        <div className="mb-3">
          <h3 className="font-semibold text-text">{nft.name}</h3>
          <p className="text-sm text-textSubtle">#{nft.tokenId}</p>
        </div>

        {/* Battle Stats */}
        <div className="mb-3 grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-lg font-bold text-accent">{nft.wins}</div>
            <div className="text-xs text-textSubtle">Wins</div>
          </div>
          <div>
            <div className="text-lg font-bold text-red-400">{nft.losses}</div>
            <div className="text-xs text-textSubtle">Losses</div>
          </div>
          <div>
            <div className="text-lg font-bold text-text">{nft.totalBattles}</div>
            <div className="text-xs text-textSubtle">Total</div>
          </div>
        </div>

        {/* Traits */}
        {nft.traits && nft.traits.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-text">Traits</h4>
            <div className="grid grid-cols-2 gap-2">
              {nft.traits.slice(0, 4).map((trait) => (
                <div
                  key={trait.traitType}
                  className="flex items-center space-x-2 rounded bg-bg p-2"
                >
                  <span className="text-sm">{getTraitIcon(trait.traitType)}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-textSubtle truncate">
                      {trait.traitType}
                    </div>
                    <div className="text-sm font-medium text-text">
                      {trait.value}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="p-4 pt-0 space-x-2">
        {variant === 'battleReady' && onBattle && (
          <Button
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onBattle(nft);
            }}
            className="flex-1"
          >
            Battle
          </Button>
        )}
        
        {variant === 'upgraded' && onUpgrade && (
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              onUpgrade(nft);
            }}
            className="flex-1"
          >
            Upgrade
          </Button>
        )}

        {variant === 'neutral' && (
          <>
            {onBattle && (
              <Button
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onBattle(nft);
                }}
                disabled={nft.status !== 'idle'}
                className="flex-1"
              >
                Battle
              </Button>
            )}
            {onUpgrade && (
              <Button
                size="sm"
                variant="outline"
                onClick={(e) => {
                  e.stopPropagation();
                  onUpgrade(nft);
                }}
                disabled={nft.status !== 'idle'}
                className="flex-1"
              >
                Upgrade
              </Button>
            )}
          </>
        )}
      </CardFooter>
    </Card>
  );
};
