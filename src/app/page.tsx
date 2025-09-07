'use client';

import { useEffect, useState } from 'react';
import { useWallet, useNFTs } from '@/hooks';
import { useAppStore, useCanStartBattle } from '@/store';
import { APP_CONFIG } from '@/lib/config';
import { WalletConnectButton } from '@/components/ui/WalletConnectButton';
import { NFTGrid } from '@/components/game/NFTGrid';
import { BattleArena } from '@/components/game/BattleArena';
import { GameStats } from '@/components/game/GameStats';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function HomePage() {
  const { isConnected, address } = useWallet();
  const { nfts, loadingState } = useNFTs();
  const { selectedNFTs } = useAppStore();
  const canStartBattle = useCanStartBattle();
  const [showBattle, setShowBattle] = useState(false);

  // Show battle arena when 2 NFTs are selected
  useEffect(() => {
    if (canStartBattle && !showBattle) {
      setShowBattle(true);
    }
  }, [canStartBattle, showBattle]);

  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-bg via-surface to-bg">
        <div className="text-center space-y-8 p-8">
          <div className="space-y-4">
            <h1 className="text-6xl font-bold text-gradient">
              {APP_CONFIG.name}
            </h1>
            <p className="text-xl text-text-subtle max-w-2xl mx-auto">
              {APP_CONFIG.description}
            </p>
          </div>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="card p-6 text-center">
                <div className="text-4xl mb-4">⚔️</div>
                <h3 className="text-lg font-semibold mb-2">Epic Battles</h3>
                <p className="text-text-subtle text-sm">
                  Engage in turn-based combat with your NFTs
                </p>
              </div>
              
              <div className="card p-6 text-center">
                <div className="text-4xl mb-4">📈</div>
                <h3 className="text-lg font-semibold mb-2">Upgrade Traits</h3>
                <p className="text-text-subtle text-sm">
                  Enhance your NFTs with powerful upgrades
                </p>
              </div>
              
              <div className="card p-6 text-center">
                <div className="text-4xl mb-4">🏆</div>
                <h3 className="text-lg font-semibold mb-2">Earn Rewards</h3>
                <p className="text-text-subtle text-sm">
                  Win battles and claim valuable rewards
                </p>
              </div>
            </div>
            
            <WalletConnectButton />
          </div>
        </div>
      </div>
    );
  }

  if (loadingState === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <LoadingSpinner size="lg" />
          <p className="text-text-subtle">Loading your NFTs...</p>
        </div>
      </div>
    );
  }

  if (nfts.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-6 p-8">
          <div className="text-6xl">😔</div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">No NFTs Found</h2>
            <p className="text-text-subtle max-w-md mx-auto">
              You need NFTs to play NFT Arena Masters. Make sure you have compatible NFTs in your wallet.
            </p>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="btn btn-primary btn-md"
          >
            Refresh
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg via-surface to-bg">
      {/* Header */}
      <header className="border-b border-border bg-surface/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gradient">
                {APP_CONFIG.name}
              </h1>
              {address && (
                <div className="text-sm text-text-subtle">
                  {address.slice(0, 6)}...{address.slice(-4)}
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              <GameStats />
              <WalletConnectButton />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {showBattle && selectedNFTs.length === 2 ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-3xl font-bold">Battle Arena</h2>
              <button
                onClick={() => setShowBattle(false)}
                className="btn btn-secondary btn-sm"
              >
                ← Back to Collection
              </button>
            </div>
            <BattleArena nft1={selectedNFTs[0]} nft2={selectedNFTs[1]} />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold">Your NFT Collection</h2>
              <p className="text-text-subtle">
                Select 2 NFTs to start a battle • {selectedNFTs.length}/2 selected
              </p>
            </div>
            
            <NFTGrid nfts={nfts} />
            
            {selectedNFTs.length > 0 && (
              <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
                <div className="card p-4 bg-surface/90 backdrop-blur-sm">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm font-medium">
                      {selectedNFTs.length}/2 NFTs selected
                    </span>
                    {canStartBattle && (
                      <button
                        onClick={() => setShowBattle(true)}
                        className="btn btn-primary btn-sm glow"
                      >
                        Start Battle ⚔️
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
