'use client';

import { useAppStore } from '@/store';
import { NFTCard } from './NFTCard';
import type { NFT } from '@/types';

interface NFTGridProps {
  nfts: NFT[];
}

export function NFTGrid({ nfts }: NFTGridProps) {
  const { selectedNFTs, addSelectedNFT, removeSelectedNFT } = useAppStore();

  const handleNFTSelect = (nft: NFT) => {
    const isSelected = selectedNFTs.some(selected => selected.tokenId === nft.tokenId);
    
    if (isSelected) {
      removeSelectedNFT(nft.tokenId);
    } else if (selectedNFTs.length < 2) {
      addSelectedNFT(nft);
    }
  };

  if (nfts.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🎮</div>
        <h3 className="text-xl font-semibold mb-2">No NFTs Available</h3>
        <p className="text-text-subtle">
          Connect your wallet to see your NFT collection
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {nfts.map((nft) => {
        const isSelected = selectedNFTs.some(selected => selected.tokenId === nft.tokenId);
        const canSelect = selectedNFTs.length < 2 || isSelected;
        
        return (
          <NFTCard
            key={`${nft.contractAddress}-${nft.tokenId}`}
            nft={nft}
            isSelected={isSelected}
            canSelect={canSelect}
            onSelect={() => handleNFTSelect(nft)}
          />
        );
      })}
    </div>
  );
}
