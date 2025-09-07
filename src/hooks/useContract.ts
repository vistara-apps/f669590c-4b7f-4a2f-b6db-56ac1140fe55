import { useCallback } from 'react';
import { useWalletStore } from '@/store';
import { 
  gameContractOperations, 
  nftContractOperations, 
  rewardTokenOperations,
  transactionUtils 
} from '@/lib/web3';

export const useContract = () => {
  const { address, walletClient } = useWalletStore();

  const executeContractCall = useCallback(async (
    contractFunction: () => Promise<any>,
    errorMessage: string
  ) => {
    if (!address) {
      throw new Error('Wallet not connected');
    }

    if (!walletClient) {
      throw new Error('Wallet client not available');
    }

    try {
      return await contractFunction();
    } catch (error) {
      console.error(errorMessage, error);
      throw new Error(errorMessage);
    }
  }, [address, walletClient]);

  const gameContract = {
    initiateBattle: useCallback(async (nft1TokenId: string, nft2TokenId: string) => {
      return executeContractCall(
        () => gameContractOperations.initiateBattle(walletClient, nft1TokenId, nft2TokenId),
        'Failed to initiate battle'
      );
    }, [executeContractCall, walletClient]),

    upgradeTraits: useCallback(async (tokenId: string, traitTypes: number[], newValues: number[]) => {
      return executeContractCall(
        () => gameContractOperations.upgradeTraits(walletClient, tokenId, traitTypes, newValues),
        'Failed to upgrade traits'
      );
    }, [executeContractCall, walletClient]),

    claimRewards: useCallback(async (battleId: string) => {
      return executeContractCall(
        () => gameContractOperations.claimRewards(walletClient, battleId),
        'Failed to claim rewards'
      );
    }, [executeContractCall, walletClient]),

    getBattleResult: useCallback(async (battleId: string) => {
      return gameContractOperations.getBattleResult(battleId);
    }, []),

    getTraits: useCallback(async (tokenId: string) => {
      return gameContractOperations.getTraits(tokenId);
    }, []),
  };

  const nftContract = {
    approveForBattle: useCallback(async (tokenId: string) => {
      return executeContractCall(
        () => nftContractOperations.approveForBattle(walletClient, tokenId),
        'Failed to approve NFT for battle'
      );
    }, [executeContractCall, walletClient]),

    setApprovalForAll: useCallback(async (approved: boolean) => {
      return executeContractCall(
        () => nftContractOperations.setApprovalForAll(walletClient, approved),
        'Failed to set approval for all'
      );
    }, [executeContractCall, walletClient]),

    getOwnerOf: useCallback(async (tokenId: string) => {
      return nftContractOperations.getOwnerOf(tokenId);
    }, []),

    getTokenURI: useCallback(async (tokenId: string) => {
      return nftContractOperations.getTokenURI(tokenId);
    }, []),

    getBalanceOf: useCallback(async (ownerAddress: string) => {
      return nftContractOperations.getBalanceOf(ownerAddress);
    }, []),

    isApprovedForAll: useCallback(async (owner: string) => {
      return nftContractOperations.isApprovedForAll(owner);
    }, []),
  };

  const rewardToken = {
    approve: useCallback(async (spender: string, amount: string) => {
      return executeContractCall(
        () => rewardTokenOperations.approve(walletClient, spender, amount),
        'Failed to approve reward token'
      );
    }, [executeContractCall, walletClient]),

    getBalance: useCallback(async (ownerAddress: string) => {
      return rewardTokenOperations.getBalance(ownerAddress);
    }, []),

    getAllowance: useCallback(async (owner: string, spender: string) => {
      return rewardTokenOperations.getAllowance(owner, spender);
    }, []),

    getSymbol: useCallback(async () => {
      return rewardTokenOperations.getSymbol();
    }, []),

    getName: useCallback(async () => {
      return rewardTokenOperations.getName();
    }, []),

    getDecimals: useCallback(async () => {
      return rewardTokenOperations.getDecimals();
    }, []),
  };

  const transaction = {
    waitForTransaction: useCallback(async (hash: string) => {
      return transactionUtils.waitForTransaction(hash);
    }, []),

    getTransactionReceipt: useCallback(async (hash: string) => {
      return transactionUtils.getTransactionReceipt(hash);
    }, []),

    estimateGas: useCallback(async (transaction: any) => {
      return transactionUtils.estimateGas(transaction);
    }, []),

    getGasPrice: useCallback(async () => {
      return transactionUtils.getGasPrice();
    }, []),
  };

  return {
    gameContract,
    nftContract,
    rewardToken,
    transaction,
  };
};
