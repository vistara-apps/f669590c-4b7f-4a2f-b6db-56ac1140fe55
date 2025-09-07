// Application configuration and constants

export const APP_CONFIG = {
  name: process.env.NEXT_PUBLIC_APP_NAME || 'NFT Arena Masters',
  description: process.env.NEXT_PUBLIC_APP_DESCRIPTION || 'Battle, Upgrade, Conquer: Your NFTs\' Ultimate Arena',
  version: '1.0.0',
  baseUrl: process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000',
} as const;

export const BLOCKCHAIN_CONFIG = {
  baseChainId: 8453, // Base Mainnet
  baseRpcUrl: process.env.NEXT_PUBLIC_BASE_RPC_URL || 'https://mainnet.base.org',
  contracts: {
    battle: process.env.NEXT_PUBLIC_BATTLE_CONTRACT_ADDRESS || '',
    nft: process.env.NEXT_PUBLIC_NFT_CONTRACT_ADDRESS || '',
    rewardToken: process.env.NEXT_PUBLIC_REWARD_TOKEN_ADDRESS || '',
    vrfCoordinator: process.env.NEXT_PUBLIC_VRF_COORDINATOR_ADDRESS || '',
  },
  vrfKeyHash: process.env.NEXT_PUBLIC_VRF_KEY_HASH || '',
} as const;

export const API_CONFIG = {
  alchemy: {
    apiKey: process.env.NEXT_PUBLIC_ALCHEMY_API_KEY || '',
    baseUrl: 'https://base-mainnet.g.alchemy.com/v2',
  },
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  },
  turnkey: {
    apiKey: process.env.NEXT_PUBLIC_TURNKEY_API_KEY || '',
    baseUrl: 'https://api.turnkey.com',
  },
  pinata: {
    apiKey: process.env.NEXT_PUBLIC_PINATA_API_KEY || '',
    secretKey: process.env.NEXT_PUBLIC_PINATA_SECRET_KEY || '',
    baseUrl: 'https://api.pinata.cloud',
  },
  reservoir: {
    apiKey: process.env.NEXT_PUBLIC_RESERVOIR_API_KEY || '',
    baseUrl: 'https://api.reservoir.tools',
  },
  zora: {
    apiKey: process.env.NEXT_PUBLIC_ZORA_API_KEY || '',
    baseUrl: 'https://api.zora.co',
  },
} as const;

export const GAME_CONFIG = {
  maxTraitValue: 100,
  baseUpgradeCost: 10,
  battleTimeout: 300000, // 5 minutes
  maxTurnsPerBattle: 50,
  energyRegenRate: 1, // per turn
  maxEnergy: 100,
  traitTypes: [
    'Strength',
    'Agility', 
    'Stamina',
    'Intelligence',
    'Luck',
    'Defense',
  ] as const,
  rarityMultipliers: {
    common: 1,
    rare: 1.2,
    epic: 1.5,
    legendary: 2,
  },
  battleActions: {
    attack: {
      energyCost: 20,
      baseDamage: 25,
      accuracy: 0.85,
    },
    defend: {
      energyCost: 10,
      damageReduction: 0.5,
      accuracy: 1,
    },
    special: {
      energyCost: 40,
      baseDamage: 45,
      accuracy: 0.7,
    },
    heal: {
      energyCost: 30,
      healAmount: 35,
      accuracy: 1,
    },
  },
} as const;

export const UI_CONFIG = {
  animations: {
    fast: 150,
    base: 250,
    slow: 500,
  },
  breakpoints: {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
  },
  maxContainerWidth: 1024,
  gridGutter: 20,
} as const;

export const FRAME_CONFIG = {
  imageWidth: 1200,
  imageHeight: 630,
  aspectRatio: '1.91:1' as const,
  maxButtons: 4,
  buttonLabels: {
    initiateBattle: 'Start Battle',
    selectNFT: 'Select NFT',
    upgradeTrait: 'Upgrade',
    claimReward: 'Claim Reward',
    viewCollection: 'My NFTs',
    tournament: 'Tournament',
  },
} as const;

export const STORAGE_KEYS = {
  user: 'nft-arena-user',
  wallet: 'nft-arena-wallet',
  settings: 'nft-arena-settings',
  battleHistory: 'nft-arena-battle-history',
} as const;

export const ERROR_MESSAGES = {
  walletNotConnected: 'Please connect your wallet to continue',
  insufficientFunds: 'Insufficient funds for this transaction',
  nftNotFound: 'NFT not found or not owned by you',
  battleInProgress: 'A battle is already in progress',
  invalidTraitUpgrade: 'Invalid trait upgrade parameters',
  transactionFailed: 'Transaction failed. Please try again',
  networkError: 'Network error. Please check your connection',
  contractError: 'Smart contract error. Please try again later',
} as const;

export const SUCCESS_MESSAGES = {
  battleWon: 'Congratulations! You won the battle!',
  traitUpgraded: 'Trait successfully upgraded!',
  rewardClaimed: 'Reward successfully claimed!',
  nftStaked: 'NFT successfully staked!',
  tournamentJoined: 'Successfully joined tournament!',
} as const;
