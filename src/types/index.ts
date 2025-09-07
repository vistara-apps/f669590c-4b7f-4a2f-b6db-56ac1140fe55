// Core data model types based on the specification

export interface User {
  walletAddress: string;
  nftCollection: NFT[];
  stats: UserStats;
  achievements: Achievement[];
}

export interface UserStats {
  battlesWon: number;
  battlesLost: number;
  totalBattles: number;
  winRate: number;
  totalRewardsEarned: number;
  currentRank: number;
  experiencePoints: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: Date;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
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
  battleStats?: BattleStats;
}

export interface BattleStats {
  battlesWon: number;
  battlesLost: number;
  totalDamageDealt: number;
  totalDamageTaken: number;
  lastBattleAt?: Date;
}

export type NFTStatus = 'idle' | 'battling' | 'upgrading' | 'staked';

export interface Trait {
  traitType: string;
  value: number;
  upgradeCost: number;
  maxValue: number;
  description?: string;
}

export interface Battle {
  battleId: string;
  player1NFTId: string;
  player2NFTId: string;
  winnerNFTId?: string;
  turnLog: BattleTurn[];
  createdAt: Date;
  status: BattleStatus;
  battleType: 'casual' | 'ranked' | 'tournament';
  rewards?: Reward[];
}

export type BattleStatus = 'pending' | 'active' | 'completed' | 'cancelled';

export interface BattleTurn {
  turnNumber: number;
  actingNFTId: string;
  action: BattleAction;
  damage?: number;
  effect?: string;
  timestamp: Date;
}

export interface BattleAction {
  type: 'attack' | 'defend' | 'special' | 'heal';
  name: string;
  description: string;
  baseDamage?: number;
  accuracy: number;
  energyCost: number;
}

export interface Reward {
  rewardId: string;
  type: 'token' | 'nft' | 'trait_upgrade' | 'experience';
  amount: number;
  distributionDate: Date;
  recipientNFTId: string;
  claimed: boolean;
  tokenAddress?: string;
  metadata?: any;
}

export interface Tournament {
  tournamentId: string;
  name: string;
  description: string;
  entryFee: number;
  prizePool: number;
  maxParticipants: number;
  currentParticipants: number;
  startDate: Date;
  endDate: Date;
  status: 'upcoming' | 'active' | 'completed';
  participants: TournamentParticipant[];
  brackets?: TournamentBracket[];
}

export interface TournamentParticipant {
  walletAddress: string;
  nftId: string;
  registeredAt: Date;
  eliminated: boolean;
  currentRound: number;
}

export interface TournamentBracket {
  round: number;
  matches: Battle[];
}

// Farcaster Frame types
export interface FrameData {
  untrustedData: {
    fid: number;
    url: string;
    messageHash: string;
    timestamp: number;
    network: number;
    buttonIndex: number;
    castId: {
      fid: number;
      hash: string;
    };
  };
  trustedData: {
    messageBytes: string;
  };
}

export interface FrameResponse {
  image: string;
  buttons?: FrameButton[];
  input?: {
    text: string;
  };
  postUrl?: string;
  aspectRatio?: '1.91:1' | '1:1';
}

export interface FrameButton {
  label: string;
  action?: 'post' | 'post_redirect' | 'link' | 'mint';
  target?: string;
}

// UI Component types
export type NFTCardVariant = 'battleReady' | 'upgraded' | 'neutral';
export type TraitSliderVariant = 'editable' | 'displayOnly';
export type BattleLogVariant = 'playerAction' | 'opponentAction' | 'systemMessage';
export type WalletButtonVariant = 'connected' | 'disconnected';

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Blockchain types
export interface ContractConfig {
  address: string;
  abi: any[];
  chainId: number;
}

export interface TransactionRequest {
  to: string;
  data: string;
  value?: string;
  gasLimit?: string;
  gasPrice?: string;
}

export interface TransactionReceipt {
  hash: string;
  blockNumber: number;
  gasUsed: string;
  status: 'success' | 'failed';
  logs: any[];
}

// Store types
export interface AppState {
  user: User | null;
  selectedNFTs: NFT[];
  currentBattle: Battle | null;
  isLoading: boolean;
  error: string | null;
}

export interface WalletState {
  address: string | null;
  isConnected: boolean;
  chainId: number | null;
  balance: string | null;
}

// Utility types
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface LoadingAction<T> {
  state: LoadingState;
  data?: T;
  error?: string;
}
