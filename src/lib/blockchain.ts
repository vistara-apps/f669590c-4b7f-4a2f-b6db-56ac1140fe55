import { ethers } from 'ethers';
import { Alchemy, Network } from '@alchemy-sdk/core';
import { BLOCKCHAIN_CONFIG, API_CONFIG } from './config';
import type { NFT, Trait, TransactionRequest, TransactionReceipt } from '@/types';

// Initialize Alchemy SDK
const alchemy = new Alchemy({
  apiKey: API_CONFIG.alchemy.apiKey,
  network: Network.BASE_MAINNET,
});

// Initialize provider
export const provider = new ethers.JsonRpcProvider(BLOCKCHAIN_CONFIG.baseRpcUrl);

// Smart contract ABIs (simplified for demo)
export const BATTLE_CONTRACT_ABI = [
  'function initiateBattle(uint256 nft1Id, uint256 nft2Id) external returns (bytes32 battleId)',
  'function executeTurn(bytes32 battleId, uint8 actionType) external',
  'function getBattleResult(bytes32 battleId) external view returns (uint256 winnerId, bool completed)',
  'function upgradeNFTTrait(uint256 tokenId, uint8 traitIndex, uint256 newValue) external',
  'function getNFTTraits(uint256 tokenId) external view returns (uint256[] memory)',
  'function claimRewards(bytes32 battleId) external',
  'event BattleInitiated(bytes32 indexed battleId, uint256 nft1Id, uint256 nft2Id)',
  'event BattleCompleted(bytes32 indexed battleId, uint256 winnerId)',
  'event TraitUpgraded(uint256 indexed tokenId, uint8 traitIndex, uint256 newValue)',
];

export const NFT_CONTRACT_ABI = [
  'function ownerOf(uint256 tokenId) external view returns (address)',
  'function tokenURI(uint256 tokenId) external view returns (string memory)',
  'function balanceOf(address owner) external view returns (uint256)',
  'function tokenOfOwnerByIndex(address owner, uint256 index) external view returns (uint256)',
  'function totalSupply() external view returns (uint256)',
  'function approve(address to, uint256 tokenId) external',
  'function getApproved(uint256 tokenId) external view returns (address)',
  'function isApprovedForAll(address owner, address operator) external view returns (bool)',
  'function setApprovalForAll(address operator, bool approved) external',
];

export const REWARD_TOKEN_ABI = [
  'function balanceOf(address account) external view returns (uint256)',
  'function transfer(address to, uint256 amount) external returns (bool)',
  'function approve(address spender, uint256 amount) external returns (bool)',
  'function allowance(address owner, address spender) external view returns (uint256)',
  'function decimals() external view returns (uint8)',
  'function symbol() external view returns (string memory)',
  'function name() external view returns (string memory)',
];

// Contract instances
export const getBattleContract = (signer?: ethers.Signer) => {
  return new ethers.Contract(
    BLOCKCHAIN_CONFIG.contracts.battle,
    BATTLE_CONTRACT_ABI,
    signer || provider
  );
};

export const getNFTContract = (signer?: ethers.Signer) => {
  return new ethers.Contract(
    BLOCKCHAIN_CONFIG.contracts.nft,
    NFT_CONTRACT_ABI,
    signer || provider
  );
};

export const getRewardTokenContract = (signer?: ethers.Signer) => {
  return new ethers.Contract(
    BLOCKCHAIN_CONFIG.contracts.rewardToken,
    REWARD_TOKEN_ABI,
    signer || provider
  );
};

// Blockchain service class
export class BlockchainService {
  // NFT operations
  static async getUserNFTs(walletAddress: string): Promise<NFT[]> {
    try {
      // Use Alchemy to get NFTs owned by the user
      const nfts = await alchemy.nft.getNftsForOwner(walletAddress, {
        contractAddresses: [BLOCKCHAIN_CONFIG.contracts.nft],
      });

      const processedNFTs: NFT[] = [];

      for (const nft of nfts.ownedNfts) {
        if (!nft.tokenId || !nft.contract.address) continue;

        // Get on-chain traits
        const traits = await this.getNFTTraits(nft.tokenId);
        
        const processedNFT: NFT = {
          tokenId: nft.tokenId,
          contractAddress: nft.contract.address,
          traits,
          metadataURI: nft.tokenUri || '',
          owner: walletAddress,
          status: 'idle',
          imageUrl: nft.media?.[0]?.gateway || nft.media?.[0]?.raw,
          name: nft.title || `NFT #${nft.tokenId}`,
          description: nft.description || '',
          rarity: this.calculateRarity(traits),
        };

        processedNFTs.push(processedNFT);
      }

      return processedNFTs;
    } catch (error) {
      console.error('Error fetching user NFTs:', error);
      throw new Error('Failed to fetch NFTs');
    }
  }

  static async getNFTTraits(tokenId: string): Promise<Trait[]> {
    try {
      const contract = getNFTContract();
      const traitValues = await contract.getNFTTraits(tokenId);
      
      // Convert to our trait format
      const traitTypes = ['Strength', 'Agility', 'Stamina', 'Intelligence', 'Luck', 'Defense'];
      
      return traitValues.map((value: bigint, index: number) => ({
        traitType: traitTypes[index] || `Trait ${index}`,
        value: Number(value),
        upgradeCost: this.calculateUpgradeCost(Number(value)),
        maxValue: 100,
        description: `${traitTypes[index]} affects battle performance`,
      }));
    } catch (error) {
      console.error('Error fetching NFT traits:', error);
      // Return default traits if contract call fails
      return this.getDefaultTraits();
    }
  }

  static getDefaultTraits(): Trait[] {
    const traitTypes = ['Strength', 'Agility', 'Stamina', 'Intelligence', 'Luck', 'Defense'];
    
    return traitTypes.map(traitType => ({
      traitType,
      value: Math.floor(Math.random() * 50) + 25, // Random value between 25-75
      upgradeCost: 10,
      maxValue: 100,
      description: `${traitType} affects battle performance`,
    }));
  }

  static calculateUpgradeCost(currentValue: number): number {
    // Exponential cost scaling
    return Math.floor(10 * Math.pow(1.1, currentValue / 10));
  }

  static calculateRarity(traits: Trait[]): string {
    const totalValue = traits.reduce((sum, trait) => sum + trait.value, 0);
    const averageValue = totalValue / traits.length;
    
    if (averageValue >= 80) return 'legendary';
    if (averageValue >= 65) return 'epic';
    if (averageValue >= 50) return 'rare';
    return 'common';
  }

  // Battle operations
  static async initiateBattle(
    nft1Id: string,
    nft2Id: string,
    signer: ethers.Signer
  ): Promise<string> {
    try {
      const contract = getBattleContract(signer);
      const tx = await contract.initiateBattle(nft1Id, nft2Id);
      const receipt = await tx.wait();
      
      // Extract battle ID from event logs
      const battleInitiatedEvent = receipt.logs.find(
        (log: any) => log.topics[0] === ethers.id('BattleInitiated(bytes32,uint256,uint256)')
      );
      
      if (battleInitiatedEvent) {
        return battleInitiatedEvent.topics[1]; // Battle ID
      }
      
      throw new Error('Battle ID not found in transaction receipt');
    } catch (error) {
      console.error('Error initiating battle:', error);
      throw new Error('Failed to initiate battle');
    }
  }

  static async executeBattleTurn(
    battleId: string,
    actionType: number,
    signer: ethers.Signer
  ): Promise<TransactionReceipt> {
    try {
      const contract = getBattleContract(signer);
      const tx = await contract.executeTurn(battleId, actionType);
      const receipt = await tx.wait();
      
      return {
        hash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
        status: receipt.status === 1 ? 'success' : 'failed',
        logs: receipt.logs,
      };
    } catch (error) {
      console.error('Error executing battle turn:', error);
      throw new Error('Failed to execute battle turn');
    }
  }

  static async getBattleResult(battleId: string): Promise<{
    winnerId: string;
    completed: boolean;
  }> {
    try {
      const contract = getBattleContract();
      const [winnerId, completed] = await contract.getBattleResult(battleId);
      
      return {
        winnerId: winnerId.toString(),
        completed,
      };
    } catch (error) {
      console.error('Error getting battle result:', error);
      throw new Error('Failed to get battle result');
    }
  }

  // Trait upgrade operations
  static async upgradeNFTTrait(
    tokenId: string,
    traitIndex: number,
    newValue: number,
    signer: ethers.Signer
  ): Promise<TransactionReceipt> {
    try {
      const contract = getBattleContract(signer);
      const tx = await contract.upgradeNFTTrait(tokenId, traitIndex, newValue);
      const receipt = await tx.wait();
      
      return {
        hash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
        status: receipt.status === 1 ? 'success' : 'failed',
        logs: receipt.logs,
      };
    } catch (error) {
      console.error('Error upgrading NFT trait:', error);
      throw new Error('Failed to upgrade NFT trait');
    }
  }

  // Reward operations
  static async claimBattleRewards(
    battleId: string,
    signer: ethers.Signer
  ): Promise<TransactionReceipt> {
    try {
      const contract = getBattleContract(signer);
      const tx = await contract.claimRewards(battleId);
      const receipt = await tx.wait();
      
      return {
        hash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
        status: receipt.status === 1 ? 'success' : 'failed',
        logs: receipt.logs,
      };
    } catch (error) {
      console.error('Error claiming battle rewards:', error);
      throw new Error('Failed to claim battle rewards');
    }
  }

  static async getTokenBalance(
    walletAddress: string,
    tokenAddress?: string
  ): Promise<string> {
    try {
      if (!tokenAddress) {
        // Get ETH balance
        const balance = await provider.getBalance(walletAddress);
        return ethers.formatEther(balance);
      } else {
        // Get ERC-20 token balance
        const contract = new ethers.Contract(
          tokenAddress,
          REWARD_TOKEN_ABI,
          provider
        );
        const balance = await contract.balanceOf(walletAddress);
        const decimals = await contract.decimals();
        return ethers.formatUnits(balance, decimals);
      }
    } catch (error) {
      console.error('Error getting token balance:', error);
      return '0';
    }
  }

  // Transaction simulation using Alchemy
  static async simulateTransaction(
    transactionRequest: TransactionRequest
  ): Promise<any> {
    try {
      // Use Alchemy's simulation API
      const simulation = await alchemy.transact.simulateExecution({
        ...transactionRequest,
        blockNumber: 'latest',
      });
      
      return simulation;
    } catch (error) {
      console.error('Error simulating transaction:', error);
      throw new Error('Failed to simulate transaction');
    }
  }

  // Gas estimation
  static async estimateGas(
    transactionRequest: TransactionRequest
  ): Promise<string> {
    try {
      const gasEstimate = await provider.estimateGas(transactionRequest);
      return gasEstimate.toString();
    } catch (error) {
      console.error('Error estimating gas:', error);
      return '100000'; // Default gas limit
    }
  }

  // Utility functions
  static formatAddress(address: string): string {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }

  static isValidAddress(address: string): boolean {
    try {
      return ethers.isAddress(address);
    } catch {
      return false;
    }
  }

  static async waitForTransaction(
    txHash: string,
    confirmations = 1
  ): Promise<TransactionReceipt> {
    try {
      const receipt = await provider.waitForTransaction(txHash, confirmations);
      
      if (!receipt) {
        throw new Error('Transaction receipt not found');
      }
      
      return {
        hash: receipt.hash,
        blockNumber: receipt.blockNumber,
        gasUsed: receipt.gasUsed.toString(),
        status: receipt.status === 1 ? 'success' : 'failed',
        logs: receipt.logs,
      };
    } catch (error) {
      console.error('Error waiting for transaction:', error);
      throw new Error('Failed to wait for transaction');
    }
  }
}
