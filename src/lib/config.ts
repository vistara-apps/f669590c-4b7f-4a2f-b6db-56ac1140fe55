import { GameConfig, TraitType } from '@/types';

// Environment variables with fallbacks
export const config = {
  // Network Configuration
  baseRpcUrl: process.env.NEXT_PUBLIC_BASE_RPC_URL || 'https://mainnet.base.org',
  baseChainId: parseInt(process.env.NEXT_PUBLIC_BASE_CHAIN_ID || '8453'),
  
  // API Keys
  alchemyApiKey: process.env.NEXT_PUBLIC_ALCHEMY_API_KEY || '',
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  turnkeyApiKey: process.env.NEXT_PUBLIC_TURNKEY_API_KEY || '',
  pinataApiKey: process.env.NEXT_PUBLIC_PINATA_API_KEY || '',
  reservoirApiKey: process.env.NEXT_PUBLIC_RESERVOIR_API_KEY || '',
  zoraApiKey: process.env.NEXT_PUBLIC_ZORA_API_KEY || '',
  walletConnectProjectId: process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID || '',
  
  // Smart Contract Addresses
  gameContractAddress: process.env.NEXT_PUBLIC_GAME_CONTRACT_ADDRESS || '',
  nftContractAddress: process.env.NEXT_PUBLIC_NFT_CONTRACT_ADDRESS || '',
  rewardTokenAddress: process.env.NEXT_PUBLIC_REWARD_TOKEN_ADDRESS || '',
  chainlinkVrfCoordinator: process.env.NEXT_PUBLIC_CHAINLINK_VRF_COORDINATOR || '',
  
  // App Configuration
  appName: process.env.NEXT_PUBLIC_APP_NAME || 'NFT Arena Masters',
  appDescription: process.env.NEXT_PUBLIC_APP_DESCRIPTION || 'Battle, Upgrade, Conquer: Your NFTs Ultimate Arena',
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'https://nft-arena-masters.vercel.app',
  environment: process.env.NEXT_PUBLIC_ENVIRONMENT || 'development',
} as const;

// Game Configuration
export const gameConfig: GameConfig = {
  maxTraitValue: 100,
  baseUpgradeCost: 10, // Base cost in reward tokens
  battleTimeout: 300000, // 5 minutes in milliseconds
  rewardMultipliers: {
    win: 1.0,
    loss: 0.3,
    streak: 0.1, // Additional 10% per streak win
  },
  traitEffects: {
    [TraitType.STRENGTH]: {
      attackMultiplier: 1.5,
      defenseMultiplier: 1.0,
      speedMultiplier: 0.8,
    },
    [TraitType.AGILITY]: {
      attackMultiplier: 1.2,
      defenseMultiplier: 1.1,
      speedMultiplier: 1.8,
    },
    [TraitType.STAMINA]: {
      attackMultiplier: 1.0,
      defenseMultiplier: 1.3,
      speedMultiplier: 1.0,
    },
    [TraitType.EQUIPMENT]: {
      attackMultiplier: 1.3,
      defenseMultiplier: 1.2,
      speedMultiplier: 1.0,
    },
    [TraitType.MAGIC]: {
      attackMultiplier: 1.7,
      defenseMultiplier: 0.9,
      speedMultiplier: 1.1,
    },
    [TraitType.DEFENSE]: {
      attackMultiplier: 0.8,
      defenseMultiplier: 1.6,
      speedMultiplier: 0.9,
    },
  },
};

// API Endpoints
export const apiEndpoints = {
  // Alchemy
  alchemy: {
    base: `https://base-mainnet.g.alchemy.com/v2/${config.alchemyApiKey}`,
    nft: `https://base-mainnet.g.alchemy.com/nft/v2/${config.alchemyApiKey}`,
    simulate: `https://base-mainnet.g.alchemy.com/v2/${config.alchemyApiKey}/simulateTransaction`,
  },
  
  // Reservoir
  reservoir: {
    base: 'https://api.reservoir.tools',
    tokens: 'https://api.reservoir.tools/tokens/v5',
    collections: 'https://api.reservoir.tools/collections/v5',
  },
  
  // Zora
  zora: {
    base: 'https://api.zora.co/v1',
    mint: 'https://api.zora.co/v1/mint',
    collections: 'https://api.zora.co/v1/collections',
  },
  
  // Pinata
  pinata: {
    base: 'https://api.pinata.cloud',
    pin: 'https://api.pinata.cloud/pinning/pinJSONToIPFS',
    gateway: 'https://gateway.pinata.cloud/ipfs',
  },
  
  // Turnkey
  turnkey: {
    base: 'https://api.turnkey.com',
    wallets: 'https://api.turnkey.com/wallets',
  },
} as const;

// Contract ABIs (simplified for demo - in production, these would be imported from generated types)
export const contractABIs = {
  gameContract: [
    'function initiateBattle(uint256 nft1TokenId, uint256 nft2TokenId) external returns (bytes32 battleId)',
    'function getBattleResult(bytes32 battleId) external view returns (uint256 winnerTokenId, uint256[] memory rewards)',
    'function upgradeTraits(uint256 tokenId, uint8[] memory traitTypes, uint256[] memory newValues) external',
    'function getTraits(uint256 tokenId) external view returns (uint256[] memory values)',
    'function claimRewards(bytes32 battleId) external',
    'event BattleInitiated(bytes32 indexed battleId, uint256 indexed nft1, uint256 indexed nft2)',
    'event BattleCompleted(bytes32 indexed battleId, uint256 indexed winner)',
    'event TraitsUpgraded(uint256 indexed tokenId, uint8[] traitTypes, uint256[] newValues)',
  ],
  
  nftContract: [
    'function ownerOf(uint256 tokenId) external view returns (address)',
    'function tokenURI(uint256 tokenId) external view returns (string memory)',
    'function balanceOf(address owner) external view returns (uint256)',
    'function tokenOfOwnerByIndex(address owner, uint256 index) external view returns (uint256)',
    'function totalSupply() external view returns (uint256)',
    'function approve(address to, uint256 tokenId) external',
    'function getApproved(uint256 tokenId) external view returns (address)',
    'function isApprovedForAll(address owner, address operator) external view returns (bool)',
    'function setApprovalForAll(address operator, bool approved) external',
  ],
  
  rewardToken: [
    'function balanceOf(address account) external view returns (uint256)',
    'function transfer(address to, uint256 amount) external returns (bool)',
    'function approve(address spender, uint256 amount) external returns (bool)',
    'function allowance(address owner, address spender) external view returns (uint256)',
    'function decimals() external view returns (uint8)',
    'function symbol() external view returns (string memory)',
    'function name() external view returns (string memory)',
  ],
} as const;

// Validation functions
export const validateConfig = () => {
  const requiredFields = [
    'supabaseUrl',
    'supabaseAnonKey',
    'gameContractAddress',
    'nftContractAddress',
  ] as const;
  
  const missing = requiredFields.filter(field => !config[field]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required configuration: ${missing.join(', ')}`);
  }
};

// Helper functions
export const isProduction = () => config.environment === 'production';
export const isDevelopment = () => config.environment === 'development';

// Default values for development
export const devDefaults = {
  mockNFTs: [
    {
      tokenId: '1',
      contractAddress: '0x1234567890123456789012345678901234567890',
      name: 'Warrior #1',
      imageUrl: 'https://via.placeholder.com/300x300?text=Warrior+1',
      traits: [
        { traitType: TraitType.STRENGTH, value: 75, maxValue: 100, upgradeCost: 10 },
        { traitType: TraitType.AGILITY, value: 60, maxValue: 100, upgradeCost: 12 },
        { traitType: TraitType.STAMINA, value: 80, maxValue: 100, upgradeCost: 8 },
        { traitType: TraitType.DEFENSE, value: 70, maxValue: 100, upgradeCost: 15 },
      ],
    },
    {
      tokenId: '2',
      contractAddress: '0x1234567890123456789012345678901234567890',
      name: 'Mage #2',
      imageUrl: 'https://via.placeholder.com/300x300?text=Mage+2',
      traits: [
        { traitType: TraitType.MAGIC, value: 90, maxValue: 100, upgradeCost: 20 },
        { traitType: TraitType.AGILITY, value: 85, maxValue: 100, upgradeCost: 18 },
        { traitType: TraitType.STAMINA, value: 50, maxValue: 100, upgradeCost: 5 },
        { traitType: TraitType.DEFENSE, value: 40, maxValue: 100, upgradeCost: 8 },
      ],
    },
  ],
} as const;
