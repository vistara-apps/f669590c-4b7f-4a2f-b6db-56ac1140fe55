import { createPublicClient, createWalletClient, http, custom, parseEther, formatEther } from 'viem';
import { base } from 'viem/chains';
import { config, contractABIs } from './config';
import { TransactionResult, ContractConfig } from '@/types';

// Create public client for reading from the blockchain
export const publicClient = createPublicClient({
  chain: base,
  transport: http(config.baseRpcUrl),
});

// Create wallet client for writing to the blockchain
export const createWalletClientFromWindow = () => {
  if (typeof window !== 'undefined' && window.ethereum) {
    return createWalletClient({
      chain: base,
      transport: custom(window.ethereum),
    });
  }
  return null;
};

// Contract configurations
export const contracts: Record<string, ContractConfig> = {
  gameContract: {
    address: config.gameContractAddress as `0x${string}`,
    abi: contractABIs.gameContract,
    chainId: config.baseChainId,
  },
  nftContract: {
    address: config.nftContractAddress as `0x${string}`,
    abi: contractABIs.nftContract,
    chainId: config.baseChainId,
  },
  rewardToken: {
    address: config.rewardTokenAddress as `0x${string}`,
    abi: contractABIs.rewardToken,
    chainId: config.baseChainId,
  },
};

// Game contract operations
export const gameContractOperations = {
  async initiateBattle(
    walletClient: any,
    nft1TokenId: string,
    nft2TokenId: string
  ): Promise<TransactionResult> {
    try {
      const hash = await walletClient.writeContract({
        address: contracts.gameContract.address,
        abi: contracts.gameContract.abi,
        functionName: 'initiateBattle',
        args: [BigInt(nft1TokenId), BigInt(nft2TokenId)],
      });

      return {
        hash,
        status: 'pending',
      };
    } catch (error) {
      console.error('Error initiating battle:', error);
      throw error;
    }
  },

  async getBattleResult(battleId: string): Promise<{
    winnerTokenId: bigint;
    rewards: bigint[];
  } | null> {
    try {
      const result = await publicClient.readContract({
        address: contracts.gameContract.address,
        abi: contracts.gameContract.abi,
        functionName: 'getBattleResult',
        args: [battleId as `0x${string}`],
      });

      return result as any;
    } catch (error) {
      console.error('Error getting battle result:', error);
      return null;
    }
  },

  async upgradeTraits(
    walletClient: any,
    tokenId: string,
    traitTypes: number[],
    newValues: number[]
  ): Promise<TransactionResult> {
    try {
      const hash = await walletClient.writeContract({
        address: contracts.gameContract.address,
        abi: contracts.gameContract.abi,
        functionName: 'upgradeTraits',
        args: [BigInt(tokenId), traitTypes, newValues.map(v => BigInt(v))],
      });

      return {
        hash,
        status: 'pending',
      };
    } catch (error) {
      console.error('Error upgrading traits:', error);
      throw error;
    }
  },

  async getTraits(tokenId: string): Promise<bigint[] | null> {
    try {
      const result = await publicClient.readContract({
        address: contracts.gameContract.address,
        abi: contracts.gameContract.abi,
        functionName: 'getTraits',
        args: [BigInt(tokenId)],
      });

      return result as bigint[];
    } catch (error) {
      console.error('Error getting traits:', error);
      return null;
    }
  },

  async claimRewards(walletClient: any, battleId: string): Promise<TransactionResult> {
    try {
      const hash = await walletClient.writeContract({
        address: contracts.gameContract.address,
        abi: contracts.gameContract.abi,
        functionName: 'claimRewards',
        args: [battleId as `0x${string}`],
      });

      return {
        hash,
        status: 'pending',
      };
    } catch (error) {
      console.error('Error claiming rewards:', error);
      throw error;
    }
  },
};

// NFT contract operations
export const nftContractOperations = {
  async getOwnerOf(tokenId: string): Promise<string | null> {
    try {
      const owner = await publicClient.readContract({
        address: contracts.nftContract.address,
        abi: contracts.nftContract.abi,
        functionName: 'ownerOf',
        args: [BigInt(tokenId)],
      });

      return owner as string;
    } catch (error) {
      console.error('Error getting NFT owner:', error);
      return null;
    }
  },

  async getTokenURI(tokenId: string): Promise<string | null> {
    try {
      const uri = await publicClient.readContract({
        address: contracts.nftContract.address,
        abi: contracts.nftContract.abi,
        functionName: 'tokenURI',
        args: [BigInt(tokenId)],
      });

      return uri as string;
    } catch (error) {
      console.error('Error getting token URI:', error);
      return null;
    }
  },

  async getBalanceOf(address: string): Promise<number> {
    try {
      const balance = await publicClient.readContract({
        address: contracts.nftContract.address,
        abi: contracts.nftContract.abi,
        functionName: 'balanceOf',
        args: [address as `0x${string}`],
      });

      return Number(balance);
    } catch (error) {
      console.error('Error getting NFT balance:', error);
      return 0;
    }
  },

  async getTokenOfOwnerByIndex(address: string, index: number): Promise<string | null> {
    try {
      const tokenId = await publicClient.readContract({
        address: contracts.nftContract.address,
        abi: contracts.nftContract.abi,
        functionName: 'tokenOfOwnerByIndex',
        args: [address as `0x${string}`, BigInt(index)],
      });

      return tokenId.toString();
    } catch (error) {
      console.error('Error getting token by index:', error);
      return null;
    }
  },

  async approveForBattle(walletClient: any, tokenId: string): Promise<TransactionResult> {
    try {
      const hash = await walletClient.writeContract({
        address: contracts.nftContract.address,
        abi: contracts.nftContract.abi,
        functionName: 'approve',
        args: [contracts.gameContract.address, BigInt(tokenId)],
      });

      return {
        hash,
        status: 'pending',
      };
    } catch (error) {
      console.error('Error approving NFT for battle:', error);
      throw error;
    }
  },

  async setApprovalForAll(walletClient: any, approved: boolean): Promise<TransactionResult> {
    try {
      const hash = await walletClient.writeContract({
        address: contracts.nftContract.address,
        abi: contracts.nftContract.abi,
        functionName: 'setApprovalForAll',
        args: [contracts.gameContract.address, approved],
      });

      return {
        hash,
        status: 'pending',
      };
    } catch (error) {
      console.error('Error setting approval for all:', error);
      throw error;
    }
  },

  async isApprovedForAll(owner: string): Promise<boolean> {
    try {
      const approved = await publicClient.readContract({
        address: contracts.nftContract.address,
        abi: contracts.nftContract.abi,
        functionName: 'isApprovedForAll',
        args: [owner as `0x${string}`, contracts.gameContract.address],
      });

      return approved as boolean;
    } catch (error) {
      console.error('Error checking approval for all:', error);
      return false;
    }
  },
};

// Reward token operations
export const rewardTokenOperations = {
  async getBalance(address: string): Promise<string> {
    try {
      const balance = await publicClient.readContract({
        address: contracts.rewardToken.address,
        abi: contracts.rewardToken.abi,
        functionName: 'balanceOf',
        args: [address as `0x${string}`],
      });

      return formatEther(balance as bigint);
    } catch (error) {
      console.error('Error getting reward token balance:', error);
      return '0';
    }
  },

  async getDecimals(): Promise<number> {
    try {
      const decimals = await publicClient.readContract({
        address: contracts.rewardToken.address,
        abi: contracts.rewardToken.abi,
        functionName: 'decimals',
      });

      return Number(decimals);
    } catch (error) {
      console.error('Error getting token decimals:', error);
      return 18;
    }
  },

  async getSymbol(): Promise<string> {
    try {
      const symbol = await publicClient.readContract({
        address: contracts.rewardToken.address,
        abi: contracts.rewardToken.abi,
        functionName: 'symbol',
      });

      return symbol as string;
    } catch (error) {
      console.error('Error getting token symbol:', error);
      return 'REWARD';
    }
  },

  async getName(): Promise<string> {
    try {
      const name = await publicClient.readContract({
        address: contracts.rewardToken.address,
        abi: contracts.rewardToken.abi,
        functionName: 'name',
      });

      return name as string;
    } catch (error) {
      console.error('Error getting token name:', error);
      return 'Reward Token';
    }
  },

  async approve(walletClient: any, spender: string, amount: string): Promise<TransactionResult> {
    try {
      const hash = await walletClient.writeContract({
        address: contracts.rewardToken.address,
        abi: contracts.rewardToken.abi,
        functionName: 'approve',
        args: [spender as `0x${string}`, parseEther(amount)],
      });

      return {
        hash,
        status: 'pending',
      };
    } catch (error) {
      console.error('Error approving reward token:', error);
      throw error;
    }
  },

  async getAllowance(owner: string, spender: string): Promise<string> {
    try {
      const allowance = await publicClient.readContract({
        address: contracts.rewardToken.address,
        abi: contracts.rewardToken.abi,
        functionName: 'allowance',
        args: [owner as `0x${string}`, spender as `0x${string}`],
      });

      return formatEther(allowance as bigint);
    } catch (error) {
      console.error('Error getting allowance:', error);
      return '0';
    }
  },
};

// Transaction utilities
export const transactionUtils = {
  async waitForTransaction(hash: string): Promise<TransactionResult> {
    try {
      const receipt = await publicClient.waitForTransactionReceipt({
        hash: hash as `0x${string}`,
      });

      return {
        hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
        status: receipt.status === 'success' ? 'success' : 'failed',
      };
    } catch (error) {
      console.error('Error waiting for transaction:', error);
      return {
        hash,
        status: 'failed',
      };
    }
  },

  async getTransactionReceipt(hash: string) {
    try {
      return await publicClient.getTransactionReceipt({
        hash: hash as `0x${string}`,
      });
    } catch (error) {
      console.error('Error getting transaction receipt:', error);
      return null;
    }
  },

  async estimateGas(transaction: any): Promise<bigint | null> {
    try {
      return await publicClient.estimateGas(transaction);
    } catch (error) {
      console.error('Error estimating gas:', error);
      return null;
    }
  },

  async getGasPrice(): Promise<bigint | null> {
    try {
      return await publicClient.getGasPrice();
    } catch (error) {
      console.error('Error getting gas price:', error);
      return null;
    }
  },
};

// Event listening utilities
export const eventUtils = {
  watchBattleInitiated(callback: (log: any) => void) {
    return publicClient.watchContractEvent({
      address: contracts.gameContract.address,
      abi: contracts.gameContract.abi,
      eventName: 'BattleInitiated',
      onLogs: callback,
    });
  },

  watchBattleCompleted(callback: (log: any) => void) {
    return publicClient.watchContractEvent({
      address: contracts.gameContract.address,
      abi: contracts.gameContract.abi,
      eventName: 'BattleCompleted',
      onLogs: callback,
    });
  },

  watchTraitsUpgraded(callback: (log: any) => void) {
    return publicClient.watchContractEvent({
      address: contracts.gameContract.address,
      abi: contracts.gameContract.abi,
      eventName: 'TraitsUpgraded',
      onLogs: callback,
    });
  },

  async getBattleInitiatedLogs(fromBlock?: bigint, toBlock?: bigint) {
    try {
      return await publicClient.getLogs({
        address: contracts.gameContract.address,
        event: {
          type: 'event',
          name: 'BattleInitiated',
          inputs: [
            { type: 'bytes32', name: 'battleId', indexed: true },
            { type: 'uint256', name: 'nft1', indexed: true },
            { type: 'uint256', name: 'nft2', indexed: true },
          ],
        },
        fromBlock,
        toBlock,
      });
    } catch (error) {
      console.error('Error getting battle initiated logs:', error);
      return [];
    }
  },
};

// Utility functions
export const web3Utils = {
  isValidAddress(address: string): boolean {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  },

  formatAddress(address: string, chars = 4): string {
    if (!address) return '';
    return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
  },

  async getBlockNumber(): Promise<bigint | null> {
    try {
      return await publicClient.getBlockNumber();
    } catch (error) {
      console.error('Error getting block number:', error);
      return null;
    }
  },

  async getBalance(address: string): Promise<string> {
    try {
      const balance = await publicClient.getBalance({
        address: address as `0x${string}`,
      });
      return formatEther(balance);
    } catch (error) {
      console.error('Error getting balance:', error);
      return '0';
    }
  },

  async getChainId(): Promise<number | null> {
    try {
      return await publicClient.getChainId();
    } catch (error) {
      console.error('Error getting chain ID:', error);
      return null;
    }
  },

  parseEther,
  formatEther,
};

// Export everything
export {
  publicClient,
  createWalletClientFromWindow,
  contracts,
  gameContractOperations,
  nftContractOperations,
  rewardTokenOperations,
  transactionUtils,
  eventUtils,
  web3Utils,
};
