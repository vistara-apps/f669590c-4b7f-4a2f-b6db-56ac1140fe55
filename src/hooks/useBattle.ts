import { useCallback, useEffect } from 'react';
import { useBattleStore, useWalletStore, useGameStore } from '@/store';
import { battleOperations } from '@/lib/supabase';
import { gameContractOperations, eventUtils, transactionUtils } from '@/lib/web3';
import { Battle, BattleStatus, BattleType, UseBattleResult } from '@/types';
import { generateBattleId, simulateBattle } from '@/utils';
import { isDevelopment } from '@/lib/config';

export const useBattle = (): UseBattleResult => {
  const { address } = useWalletStore();
  const { selectedNFTs } = useGameStore();
  const {
    battles,
    currentBattle,
    loading,
    error,
    setBattles,
    addBattle,
    updateBattle,
    setCurrentBattle,
    setLoading,
    setError,
    clearError,
  } = useBattleStore();

  // Listen for battle events from the blockchain
  useEffect(() => {
    if (!address) return;

    const unsubscribeBattleInitiated = eventUtils.watchBattleInitiated((logs) => {
      logs.forEach((log) => {
        console.log('Battle initiated:', log);
        // Handle battle initiated event
        handleBattleInitiated(log);
      });
    });

    const unsubscribeBattleCompleted = eventUtils.watchBattleCompleted((logs) => {
      logs.forEach((log) => {
        console.log('Battle completed:', log);
        // Handle battle completed event
        handleBattleCompleted(log);
      });
    });

    return () => {
      unsubscribeBattleInitiated();
      unsubscribeBattleCompleted();
    };
  }, [address]);

  const handleBattleInitiated = useCallback(async (log: any) => {
    // Extract battle data from log
    const battleId = log.args?.battleId;
    const nft1 = log.args?.nft1?.toString();
    const nft2 = log.args?.nft2?.toString();

    if (battleId && nft1 && nft2) {
      // Update battle status in database
      await battleOperations.updateBattle(battleId, {
        status: BattleStatus.IN_PROGRESS,
      });

      // Update local state
      updateBattle(battleId, {
        status: BattleStatus.IN_PROGRESS,
      });
    }
  }, [updateBattle]);

  const handleBattleCompleted = useCallback(async (log: any) => {
    // Extract battle result from log
    const battleId = log.args?.battleId;
    const winnerTokenId = log.args?.winner?.toString();

    if (battleId && winnerTokenId) {
      // Update battle status in database
      await battleOperations.updateBattle(battleId, {
        status: BattleStatus.COMPLETED,
        winnerNFTId: winnerTokenId,
        completedAt: new Date(),
      });

      // Update local state
      updateBattle(battleId, {
        status: BattleStatus.COMPLETED,
        winnerNFTId: winnerTokenId,
        completedAt: new Date(),
      });
    }
  }, [updateBattle]);

  const initiateBattle = useCallback(async (nft1TokenId: string, nft2TokenId: string) => {
    if (!address) {
      throw new Error('Wallet not connected');
    }

    setLoading(true);
    clearError();

    try {
      const battleId = generateBattleId();

      // Create battle record in database
      const battle: Partial<Battle> = {
        battleId,
        player1NFTId: nft1TokenId,
        player2NFTId: nft2TokenId,
        player1Address: address,
        player2Address: address, // For now, both players are the same (self-battle)
        status: BattleStatus.PENDING,
        battleType: BattleType.CASUAL,
        turnLog: [],
        rewards: [],
        createdAt: new Date(),
      };

      const createdBattle = await battleOperations.createBattle(battle);
      if (!createdBattle) {
        throw new Error('Failed to create battle record');
      }

      // Add to local state
      addBattle(createdBattle);
      setCurrentBattle(createdBattle);

      // In development mode, simulate the battle locally
      if (isDevelopment()) {
        // Simulate battle after a short delay
        setTimeout(async () => {
          await simulateBattleLocally(createdBattle, nft1TokenId, nft2TokenId);
        }, 2000);
      } else {
        // Initiate battle on blockchain
        const walletClient = (window as any).ethereum;
        if (!walletClient) {
          throw new Error('Wallet client not available');
        }

        const txResult = await gameContractOperations.initiateBattle(
          walletClient,
          nft1TokenId,
          nft2TokenId
        );

        // Wait for transaction confirmation
        const receipt = await transactionUtils.waitForTransaction(txResult.hash);
        
        if (receipt.status === 'failed') {
          throw new Error('Battle transaction failed');
        }

        // Update battle with transaction hash
        await battleOperations.updateBattle(battleId, {
          transactionHash: txResult.hash,
        });

        updateBattle(battleId, {
          transactionHash: txResult.hash,
        });
      }
    } catch (error) {
      console.error('Error initiating battle:', error);
      setError(error instanceof Error ? error.message : 'Failed to initiate battle');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [address, addBattle, setCurrentBattle, updateBattle, setLoading, setError, clearError]);

  const simulateBattleLocally = useCallback(async (
    battle: Battle,
    nft1TokenId: string,
    nft2TokenId: string
  ) => {
    try {
      // Get NFT data (this would normally come from the store)
      const nft1 = selectedNFTs.find(nft => nft.tokenId === nft1TokenId);
      const nft2 = selectedNFTs.find(nft => nft.tokenId === nft2TokenId);

      if (!nft1 || !nft2) {
        throw new Error('NFTs not found for battle simulation');
      }

      // Simulate the battle
      const battleResult = simulateBattle(nft1, nft2);

      // Update battle with results
      const updatedBattle: Partial<Battle> = {
        status: BattleStatus.COMPLETED,
        winnerNFTId: battleResult.winner.tokenId,
        winnerAddress: battleResult.winner.owner,
        completedAt: new Date(),
        turnLog: battleResult.turns.map((turn, index) => ({
          turnNumber: index + 1,
          actingNFTId: turn.attacker.tokenId,
          action: turn.action,
          damage: turn.damage,
          criticalHit: turn.criticalHit,
          remainingHP: {
            player1: 100 - (index * 20), // Simplified HP calculation
            player2: 100 - (index * 15),
          },
          timestamp: new Date(),
        })),
      };

      // Update in database
      await battleOperations.updateBattle(battle.battleId, updatedBattle);

      // Update local state
      updateBattle(battle.battleId, updatedBattle);
    } catch (error) {
      console.error('Error simulating battle:', error);
      setError('Failed to simulate battle');
    }
  }, [selectedNFTs, updateBattle, setError]);

  const getBattle = useCallback(async (battleId: string): Promise<Battle | null> => {
    try {
      const battle = await battleOperations.getBattle(battleId);
      return battle;
    } catch (error) {
      console.error('Error getting battle:', error);
      return null;
    }
  }, []);

  const getUserBattles = useCallback(async (limit = 10): Promise<Battle[]> => {
    if (!address) return [];

    try {
      const userBattles = await battleOperations.getUserBattles(address, limit);
      setBattles(userBattles);
      return userBattles;
    } catch (error) {
      console.error('Error getting user battles:', error);
      return [];
    }
  }, [address, setBattles]);

  const claimBattleRewards = useCallback(async (battleId: string) => {
    if (!address) {
      throw new Error('Wallet not connected');
    }

    setLoading(true);
    clearError();

    try {
      if (isDevelopment()) {
        // Simulate reward claiming
        setTimeout(() => {
          updateBattle(battleId, {
            rewards: [
              {
                rewardId: `reward_${Date.now()}`,
                type: 'erc20_token' as any,
                amount: 100,
                distributionDate: new Date(),
                recipientNFTId: '',
                recipientAddress: address,
                claimed: true,
                claimedAt: new Date(),
              },
            ],
          });
          setLoading(false);
        }, 1000);
        return;
      }

      // Claim rewards on blockchain
      const walletClient = (window as any).ethereum;
      if (!walletClient) {
        throw new Error('Wallet client not available');
      }

      const txResult = await gameContractOperations.claimRewards(walletClient, battleId);

      // Wait for transaction confirmation
      const receipt = await transactionUtils.waitForTransaction(txResult.hash);
      
      if (receipt.status === 'failed') {
        throw new Error('Reward claim transaction failed');
      }

      // Update battle with claimed rewards
      updateBattle(battleId, {
        rewards: battles.find(b => b.battleId === battleId)?.rewards?.map(r => ({
          ...r,
          claimed: true,
          claimedAt: new Date(),
          transactionHash: txResult.hash,
        })) || [],
      });
    } catch (error) {
      console.error('Error claiming battle rewards:', error);
      setError(error instanceof Error ? error.message : 'Failed to claim rewards');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [address, battles, updateBattle, setLoading, setError, clearError]);

  const canInitiateBattle = useCallback((): boolean => {
    return selectedNFTs.length === 2 && selectedNFTs.every(nft => nft.status === 'idle');
  }, [selectedNFTs]);

  return {
    // State
    battle: currentBattle,
    battles,
    loading,
    error,

    // Actions
    initiateBattle,
    getBattle,
    getUserBattles,
    claimBattleRewards,
    setCurrentBattle,

    // Utilities
    canInitiateBattle,
    clearError,
  };
};
