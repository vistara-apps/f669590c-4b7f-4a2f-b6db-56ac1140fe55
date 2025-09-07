import { useCallback } from 'react';
import { useNFTStore, useWalletStore } from '@/store';
import { nftOperations } from '@/lib/supabase';
import { gameContractOperations, transactionUtils } from '@/lib/web3';
import { TraitType, UseTraitUpgradeResult } from '@/types';
import { calculateUpgradeCost, validateTraitValues } from '@/utils';
import { isDevelopment, gameConfig } from '@/lib/config';

export const useTraitUpgrade = (): UseTraitUpgradeResult => {
  const { address } = useWalletStore();
  const { updateNFT } = useNFTStore();

  const upgradeTraits = useCallback(async (
    nftId: string,
    traits: Partial<Record<TraitType, number>>
  ) => {
    if (!address) {
      throw new Error('Wallet not connected');
    }

    if (!validateTraitValues(traits)) {
      throw new Error('Invalid trait values');
    }

    try {
      if (isDevelopment()) {
        // Simulate trait upgrade
        setTimeout(() => {
          const updatedTraits = Object.entries(traits).map(([traitType, value]) => ({
            traitType: traitType as TraitType,
            value: value!,
            maxValue: gameConfig.maxTraitValue,
            upgradeCost: calculateUpgradeCost(0, value!, gameConfig.baseUpgradeCost),
            upgradeHistory: [],
          }));

          updateNFT(nftId, {
            traits: updatedTraits,
            updatedAt: new Date(),
          });
        }, 1500);
        return;
      }

      // Upgrade traits on blockchain
      const walletClient = (window as any).ethereum;
      if (!walletClient) {
        throw new Error('Wallet client not available');
      }

      const traitTypes = Object.keys(traits).map(t => Object.values(TraitType).indexOf(t as TraitType));
      const newValues = Object.values(traits);

      const txResult = await gameContractOperations.upgradeTraits(
        walletClient,
        nftId,
        traitTypes,
        newValues
      );

      // Wait for transaction confirmation
      const receipt = await transactionUtils.waitForTransaction(txResult.hash);
      
      if (receipt.status === 'failed') {
        throw new Error('Trait upgrade transaction failed');
      }

      // Update NFT in database
      const updatedTraits = Object.entries(traits).map(([traitType, value]) => ({
        traitType: traitType as TraitType,
        value: value!,
        maxValue: gameConfig.maxTraitValue,
        upgradeCost: calculateUpgradeCost(0, value!, gameConfig.baseUpgradeCost),
        upgradeHistory: [{
          fromValue: 0, // This would be fetched from current state
          toValue: value!,
          cost: calculateUpgradeCost(0, value!, gameConfig.baseUpgradeCost),
          timestamp: new Date(),
          transactionHash: txResult.hash,
        }],
      }));

      await nftOperations.updateNFTTraits(nftId, '', updatedTraits);

      // Update local state
      updateNFT(nftId, {
        traits: updatedTraits,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error upgrading traits:', error);
      throw error;
    }
  }, [address, updateNFT]);

  return {
    upgradeTraits,
    loading: false, // This would be managed by a local state
    error: null, // This would be managed by a local state
  };
};
