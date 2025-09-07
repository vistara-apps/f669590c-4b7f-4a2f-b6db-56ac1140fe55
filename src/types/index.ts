// Core Game Types based on the data model specification

export interface User {
  walletAddress: string;
  nftCollection: NFT[];
  stats: UserStats;
  achievements: Achievement[];
  createdAt: Date;
  updatedAt: Date;
}

export interface UserStats {
  totalBattles: number;
  wins: number;
  losses: number;
  winRate: number;
  totalRewardsEarned: number;
  currentStreak: number;
  bestStreak: number;
  rank: number;
  experience: number;
  level: number;
}

export interface NFT {
  tokenId: string;
  contractAddress: string;
  traits: Trait[];
  metadataURI: string;
  owner: string;
  status: NFTStatus;
  imageUrl?: string;
  name?: string;
  description?: string;
  rarity?: string;
  battleHistory: Battle[];
  totalBattles: number;
  wins: number;
  losses: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Trait {
  traitType: TraitType;
  value: number;
  maxValue: number;
  upgradeCost: number;
  upgradeHistory: TraitUpgrade[];
}

export interface TraitUpgrade {
  fromValue: number;
  toValue: number;
  cost: number;
  timestamp: Date;
  transactionHash: string;
}

export interface Battle {
  battleId: string;
  player1NFTId: string;
  player2NFTId: string;
  player1Address: string;
  player2Address: string;
  winnerNFTId: string | null;
  winnerAddress: string | null;
  turnLog: BattleTurn[];
  rewards: Reward[];
  createdAt: Date;
  completedAt: Date | null;
  status: BattleStatus;
  battleType: BattleType;
  transactionHash?: string;
}

export interface BattleTurn {
  turnNumber: number;
  actingNFTId: string;
  action: BattleAction;
  damage: number;
  criticalHit: boolean;
  remainingHP: {
    player1: number;
    player2: number;
  };
  timestamp: Date;
}

export interface Reward {
  rewardId: string;
  type: RewardType;
  amount: number;
  tokenAddress?: string;
  nftTokenId?: string;
  distributionDate: Date;
  recipientNFTId: string;
  recipientAddress: string;
  claimed: boolean;
  claimedAt?: Date;
  transactionHash?: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  iconUrl: string;
  unlockedAt: Date;
  rarity: AchievementRarity;
}

export interface Tournament {
  id: string;
  name: string;
  description: string;
  entryFee: number;
  prizePool: number;
  maxParticipants: number;
  currentParticipants: number;
  participants: TournamentParticipant[];
  startTime: Date;
  endTime: Date;
  status: TournamentStatus;
  rounds: TournamentRound[];
  winner?: string;
}

export interface TournamentParticipant {
  address: string;
  nftTokenId: string;
  entryTime: Date;
  eliminated: boolean;
  finalRank?: number;
}

export interface TournamentRound {
  roundNumber: number;
  battles: Battle[];
  completed: boolean;
}

// Enums
export enum NFTStatus {
  IDLE = 'idle',
  IN_BATTLE = 'in_battle',
  UPGRADING = 'upgrading',
  STAKED = 'staked'
}

export enum TraitType {
  STRENGTH = 'strength',
  AGILITY = 'agility',
  STAMINA = 'stamina',
  EQUIPMENT = 'equipment',
  MAGIC = 'magic',
  DEFENSE = 'defense'
}

export enum BattleStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum BattleType {
  CASUAL = 'casual',
  RANKED = 'ranked',
  TOURNAMENT = 'tournament',
  PRACTICE = 'practice'
}

export enum BattleAction {
  ATTACK = 'attack',
  DEFEND = 'defend',
  SPECIAL_ABILITY = 'special_ability',
  HEAL = 'heal'
}

export enum RewardType {
  ERC20_TOKEN = 'erc20_token',
  NFT = 'nft',
  EXPERIENCE = 'experience',
  ACHIEVEMENT = 'achievement'
}

export enum AchievementRarity {
  COMMON = 'common',
  RARE = 'rare',
  EPIC = 'epic',
  LEGENDARY = 'legendary'
}

export enum TournamentStatus {
  UPCOMING = 'upcoming',
  REGISTRATION_OPEN = 'registration_open',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

// UI Component Types
export interface NFTCardVariant {
  variant: 'battleReady' | 'upgraded' | 'neutral';
}

export interface TraitSliderVariant {
  variant: 'editable' | 'displayOnly';
}

export interface BattleLogEntryVariant {
  variant: 'playerAction' | 'opponentAction' | 'systemMessage';
}

export interface WalletConnectButtonVariant {
  variant: 'connected' | 'disconnected';
}

export interface FarcasterFrameVariant {
  variant: 'default' | 'loading' | 'result';
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// Blockchain Types
export interface ContractConfig {
  address: string;
  abi: any[];
  chainId: number;
}

export interface TransactionResult {
  hash: string;
  blockNumber?: number;
  gasUsed?: string;
  status: 'pending' | 'success' | 'failed';
}

// Game Configuration
export interface GameConfig {
  maxTraitValue: number;
  baseUpgradeCost: number;
  battleTimeout: number;
  rewardMultipliers: {
    win: number;
    loss: number;
    streak: number;
  };
  traitEffects: {
    [key in TraitType]: {
      attackMultiplier: number;
      defenseMultiplier: number;
      speedMultiplier: number;
    };
  };
}

// Farcaster Frame Types
export interface FrameMetadata {
  title: string;
  image: string;
  buttons: FrameButton[];
  postUrl?: string;
  inputText?: string;
}

export interface FrameButton {
  label: string;
  action: 'post' | 'post_redirect' | 'link';
  target?: string;
}

export interface FrameRequest {
  untrustedData: {
    fid: number;
    url: string;
    messageHash: string;
    timestamp: number;
    network: number;
    buttonIndex: number;
    inputText?: string;
    castId: {
      fid: number;
      hash: string;
    };
  };
  trustedData: {
    messageBytes: string;
  };
}

// Store Types
export interface GameState {
  user: User | null;
  selectedNFTs: NFT[];
  currentBattle: Battle | null;
  isLoading: boolean;
  error: string | null;
}

export interface WalletState {
  address: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  chainId: number | null;
  balance: string | null;
}

// Hook Types
export interface UseNFTsResult {
  nfts: NFT[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export interface UseBattleResult {
  battle: Battle | null;
  initiateBattle: (nft1: string, nft2: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

export interface UseTraitUpgradeResult {
  upgradeTraits: (nftId: string, traits: Partial<Record<TraitType, number>>) => Promise<void>;
  loading: boolean;
  error: string | null;
}

// Utility Types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;
