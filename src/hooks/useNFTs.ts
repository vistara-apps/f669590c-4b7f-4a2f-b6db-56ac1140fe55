import { useEffect, useCallback, useState } from 'react';
import { useNFTStore, useWalletStore } from '@/store';
import { nftOperations } from '@/lib/supabase';
import { nftContractOperations } from '@/lib/web3';
import { NFT, UseNFTsResult } from '@/types';
import { generateMockNFT } from '@/utils';
import { isDevelopment } from '@/lib/config';

export const useNFTs = (): UseNFTsResult => {
  const { address } = useWalletStore();
  const {
    nfts,
    loading,
    error,
    setNFTs,
    addNFT,
    updateNFT,
    setLoading,
    setError,
    clearError,
  } = useNFTStore();

  const [lastFetchAddress, setLastFetchAddress] = useState<string | null>(null);

  // Fetch NFTs when wallet address changes
  useEffect(() => {
    if (address && address !== lastFetchAddress) {
      fetchNFTs();
      setLastFetchAddress(address);
    } else if (!address) {
      setNFTs([]);
      setLastFetchAddress(null);
    }
  }, [address, lastFetchAddress]);

  const fetchNFTs = useCallback(async () => {
    if (!address) return;

    setLoading(true);
    clearError();

    try {
      // In development, use mock data
      if (isDevelopment()) {
        const mockNFTs = [
          generateMockNFT('1', { owner: address }),
          generateMockNFT('2', { owner: address }),
          generateMockNFT('3', { owner: address }),
        ];
        setNFTs(mockNFTs);
        return;
      }

      // First, try to get NFTs from our database
      const dbNFTs = await nftOperations.getUserNFTs(address);
      
      // Then, fetch from blockchain to ensure we have the latest data
      const balance = await nftContractOperations.getBalanceOf(address);
      const blockchainNFTs: NFT[] = [];

      for (let i = 0; i < balance; i++) {
        try {
          const tokenId = await nftContractOperations.getTokenOfOwnerByIndex(address, i);
          if (tokenId) {
            const tokenURI = await nftContractOperations.getTokenURI(tokenId);
            
            // Check if we already have this NFT in our database
            let nft = dbNFTs.find(n => n.tokenId === tokenId);
            
            if (!nft) {
              // Fetch metadata from tokenURI
              let metadata = {};
              if (tokenURI) {
                try {
                  const response = await fetch(tokenURI);
                  metadata = await response.json();
                } catch (error) {
                  console.error('Error fetching NFT metadata:', error);
                }
              }

              // Create new NFT object
              nft = {
                tokenId,
                contractAddress: '', // This would be set from config
                traits: [], // This would be fetched from the game contract
                metadataURI: tokenURI || '',
                owner: address,
                status: 'idle' as any,
                imageUrl: (metadata as any)?.image || '',
                name: (metadata as any)?.name || `NFT #${tokenId}`,
                description: (metadata as any)?.description || '',
                rarity: (metadata as any)?.rarity || 'common',
                battleHistory: [],
                totalBattles: 0,
                wins: 0,
                losses: 0,
                createdAt: new Date(),
                updatedAt: new Date(),
              };

              // Save to database
              await nftOperations.upsertNFT(nft);
            }

            blockchainNFTs.push(nft);
          }
        } catch (error) {
          console.error(`Error fetching NFT at index ${i}:`, error);
        }
      }

      setNFTs(blockchainNFTs);
    } catch (error) {
      console.error('Error fetching NFTs:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch NFTs');
    } finally {
      setLoading(false);
    }
  }, [address, setNFTs, setLoading, setError, clearError]);

  const refreshNFT = useCallback(async (tokenId: string) => {
    if (!address) return;

    try {
      // Fetch updated NFT data from blockchain
      const owner = await nftContractOperations.getOwnerOf(tokenId);
      if (owner !== address) {
        // NFT no longer owned by this address
        return;
      }

      const tokenURI = await nftContractOperations.getTokenURI(tokenId);
      
      // Fetch metadata
      let metadata = {};
      if (tokenURI) {
        try {
          const response = await fetch(tokenURI);
          metadata = await response.json();
        } catch (error) {
          console.error('Error fetching NFT metadata:', error);
        }
      }

      const updatedNFT: Partial<NFT> = {
        metadataURI: tokenURI || '',
        imageUrl: (metadata as any)?.image || '',
        name: (metadata as any)?.name || `NFT #${tokenId}`,
        description: (metadata as any)?.description || '',
        rarity: (metadata as any)?.rarity || 'common',
        updatedAt: new Date(),
      };

      // Update in database
      await nftOperations.upsertNFT({ tokenId, ...updatedNFT });
      
      // Update in store
      updateNFT(tokenId, updatedNFT);
    } catch (error) {
      console.error('Error refreshing NFT:', error);
    }
  }, [address, updateNFT]);

  const getNFTById = useCallback((tokenId: string): NFT | undefined => {
    return nfts.find(nft => nft.tokenId === tokenId);
  }, [nfts]);

  const getBattleReadyNFTs = useCallback((): NFT[] => {
    return nfts.filter(nft => nft.status === 'idle');
  }, [nfts]);

  const getUpgradableNFTs = useCallback((): NFT[] => {
    return nfts.filter(nft => nft.status === 'idle');
  }, [nfts]);

  const refetch = useCallback(() => {
    fetchNFTs();
  }, [fetchNFTs]);

  return {
    nfts,
    loading,
    error,
    refetch,
    refreshNFT,
    getNFTById,
    getBattleReadyNFTs,
    getUpgradableNFTs,
  };
};
