'use client';

import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { NFTCard } from '@/components/game/NFTCard';
import { WalletConnectButton } from '@/components/wallet/WalletConnectButton';
import { useWallet, useNFTs, useBattle } from '@/hooks';
import { useGameStore } from '@/store';
import { NFT } from '@/types';

export default function HomePage() {
  const { isConnected } = useWallet();
  const { nfts, loading: nftsLoading, error: nftsError } = useNFTs();
  const { initiateBattle, loading: battleLoading, canInitiateBattle } = useBattle();
  const { selectedNFTs, selectNFT, clearSelectedNFTs } = useGameStore();
  
  const [battleStep, setBattleStep] = useState<'select' | 'confirm' | 'battle'>('select');

  // Reset battle step when wallet disconnects
  useEffect(() => {
    if (!isConnected) {
      setBattleStep('select');
      clearSelectedNFTs();
    }
  }, [isConnected, clearSelectedNFTs]);

  const handleNFTSelect = (nft: NFT) => {
    if (selectedNFTs.length < 2) {
      selectNFT(nft);
      if (selectedNFTs.length === 1) {
        setBattleStep('confirm');
      }
    }
  };

  const handleBattleStart = async () => {
    if (selectedNFTs.length === 2) {
      setBattleStep('battle');
      try {
        await initiateBattle(selectedNFTs[0].tokenId, selectedNFTs[1].tokenId);
        // Battle completed, reset state
        setBattleStep('select');
        clearSelectedNFTs();
      } catch (error) {
        console.error('Battle failed:', error);
        setBattleStep('confirm');
      }
    }
  };

  const handleReset = () => {
    setBattleStep('select');
    clearSelectedNFTs();
  };

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-bg">
        {/* Header */}
        <header className="border-b border-border bg-surface/50 backdrop-blur-sm">
          <div className="container-game py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-display text-primary">NFT Arena Masters</h1>
                <p className="text-caption">Battle, Upgrade, Conquer: Your NFTs' Ultimate Arena</p>
              </div>
              <WalletConnectButton variant="disconnected" />
            </div>
          </div>
        </header>

        {/* Welcome Section */}
        <main className="container-game py-12">
          <div className="text-center space-lg">
            <div className="mx-auto max-w-2xl">
              <h2 className="text-headline mb-4">Welcome to the Arena</h2>
              <p className="text-body text-textSubtle mb-8">
                Connect your wallet to start battling with your NFTs. Upgrade their traits, 
                compete in tournaments, and earn rewards on the Base network.
              </p>
              <div className="flex justify-center">
                <WalletConnectButton />
              </div>
            </div>

            {/* Feature Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
              <Card>
                <CardHeader>
                  <div className="text-4xl mb-2">⚔️</div>
                  <CardTitle className="text-lg">Battle System</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-caption">
                    Engage in turn-based battles with provably fair outcomes on-chain.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="text-4xl mb-2">📈</div>
                  <CardTitle className="text-lg">Trait Upgrades</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-caption">
                    Enhance your NFTs with upgradeable traits that affect battle performance.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="text-4xl mb-2">🏆</div>
                  <CardTitle className="text-lg">Tournaments</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-caption">
                    Compete in structured tournaments for greater rewards and recognition.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      {/* Header */}
      <header className="border-b border-border bg-surface/50 backdrop-blur-sm">
        <div className="container-game py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-headline text-primary">NFT Arena Masters</h1>
              <p className="text-caption">Ready for battle</p>
            </div>
            <WalletConnectButton variant="connected" />
          </div>
        </div>
      </header>

      <main className="container-game py-8">
        {/* Battle Status */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Battle Arena</span>
              <div className="flex items-center space-x-2">
                <div className={`h-3 w-3 rounded-full ${
                  battleStep === 'select' ? 'bg-yellow-500' :
                  battleStep === 'confirm' ? 'bg-blue-500' :
                  'bg-green-500'
                }`} />
                <span className="text-sm text-textSubtle">
                  {battleStep === 'select' && 'Select 2 NFTs'}
                  {battleStep === 'confirm' && 'Ready to Battle'}
                  {battleStep === 'battle' && 'Battle in Progress'}
                </span>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {battleStep === 'select' && (
              <p className="text-textSubtle">
                Choose two NFTs from your collection to battle against each other.
                Selected: {selectedNFTs.length}/2
              </p>
            )}
            {battleStep === 'confirm' && (
              <div className="flex items-center justify-between">
                <p className="text-textSubtle">
                  Ready to initiate battle between your selected NFTs.
                </p>
                <div className="flex space-x-2">
                  <Button variant="outline" onClick={handleReset}>
                    Reset Selection
                  </Button>
                  <Button 
                    onClick={handleBattleStart}
                    loading={battleLoading}
                    disabled={!canInitiateBattle()}
                  >
                    Start Battle
                  </Button>
                </div>
              </div>
            )}
            {battleStep === 'battle' && (
              <div className="text-center py-8">
                <div className="battle-pulse text-6xl mb-4">⚔️</div>
                <p className="text-headline mb-2">Battle in Progress</p>
                <p className="text-textSubtle">
                  Your NFTs are fighting it out on the blockchain...
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* NFT Collection */}
        <Card>
          <CardHeader>
            <CardTitle>Your NFT Collection</CardTitle>
          </CardHeader>
          <CardContent>
            {nftsLoading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="aspect-square loading-shimmer rounded-lg" />
                ))}
              </div>
            )}

            {nftsError && (
              <div className="text-center py-8">
                <p className="text-red-400 mb-4">Error loading NFTs: {nftsError}</p>
                <Button variant="outline" onClick={() => window.location.reload()}>
                  Retry
                </Button>
              </div>
            )}

            {!nftsLoading && !nftsError && nfts.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🎮</div>
                <h3 className="text-headline mb-2">No NFTs Found</h3>
                <p className="text-textSubtle mb-6">
                  You need NFTs to participate in battles. Get some NFTs to start playing!
                </p>
                <Button variant="outline">
                  Get NFTs
                </Button>
              </div>
            )}

            {!nftsLoading && !nftsError && nfts.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {nfts.map((nft) => (
                  <NFTCard
                    key={nft.tokenId}
                    nft={nft}
                    variant={
                      selectedNFTs.find(n => n.tokenId === nft.tokenId) 
                        ? 'battleReady' 
                        : 'neutral'
                    }
                    selected={selectedNFTs.some(n => n.tokenId === nft.tokenId)}
                    onSelect={battleStep === 'select' ? handleNFTSelect : undefined}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
