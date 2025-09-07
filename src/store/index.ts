import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { 
  User, 
  NFT, 
  Battle, 
  Tournament, 
  Reward, 
  AppState, 
  WalletState,
  LoadingState 
} from '@/types';
import { STORAGE_KEYS } from '@/lib/config';

// Main app store
interface AppStore extends AppState {
  // Actions
  setUser: (user: User | null) => void;
  setSelectedNFTs: (nfts: NFT[]) => void;
  addSelectedNFT: (nft: NFT) => void;
  removeSelectedNFT: (tokenId: string) => void;
  setCurrentBattle: (battle: Battle | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      selectedNFTs: [],
      currentBattle: null,
      isLoading: false,
      error: null,

      // Actions
      setUser: (user) => set({ user }),
      
      setSelectedNFTs: (nfts) => set({ selectedNFTs: nfts }),
      
      addSelectedNFT: (nft) => {
        const { selectedNFTs } = get();
        if (selectedNFTs.length < 2 && !selectedNFTs.find(n => n.tokenId === nft.tokenId)) {
          set({ selectedNFTs: [...selectedNFTs, nft] });
        }
      },
      
      removeSelectedNFT: (tokenId) => {
        const { selectedNFTs } = get();
        set({ selectedNFTs: selectedNFTs.filter(nft => nft.tokenId !== tokenId) });
      },
      
      setCurrentBattle: (battle) => set({ currentBattle: battle }),
      
      setLoading: (loading) => set({ isLoading: loading }),
      
      setError: (error) => set({ error }),
      
      reset: () => set({
        user: null,
        selectedNFTs: [],
        currentBattle: null,
        isLoading: false,
        error: null,
      }),
    }),
    {
      name: STORAGE_KEYS.user,
      partialize: (state) => ({
        user: state.user,
        selectedNFTs: state.selectedNFTs,
      }),
    }
  )
);

// Wallet store
interface WalletStore extends WalletState {
  // Actions
  setAddress: (address: string | null) => void;
  setConnected: (connected: boolean) => void;
  setChainId: (chainId: number | null) => void;
  setBalance: (balance: string | null) => void;
  reset: () => void;
}

export const useWalletStore = create<WalletStore>()(
  persist(
    (set) => ({
      // Initial state
      address: null,
      isConnected: false,
      chainId: null,
      balance: null,

      // Actions
      setAddress: (address) => set({ address }),
      setConnected: (connected) => set({ isConnected: connected }),
      setChainId: (chainId) => set({ chainId }),
      setBalance: (balance) => set({ balance }),
      
      reset: () => set({
        address: null,
        isConnected: false,
        chainId: null,
        balance: null,
      }),
    }),
    {
      name: STORAGE_KEYS.wallet,
    }
  )
);

// NFT store
interface NFTStore {
  nfts: NFT[];
  loadingState: LoadingState;
  error: string | null;
  
  // Actions
  setNFTs: (nfts: NFT[]) => void;
  addNFT: (nft: NFT) => void;
  updateNFT: (tokenId: string, updates: Partial<NFT>) => void;
  removeNFT: (tokenId: string) => void;
  setLoadingState: (state: LoadingState) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useNFTStore = create<NFTStore>((set, get) => ({
  // Initial state
  nfts: [],
  loadingState: 'idle',
  error: null,

  // Actions
  setNFTs: (nfts) => set({ nfts }),
  
  addNFT: (nft) => {
    const { nfts } = get();
    const existingIndex = nfts.findIndex(n => n.tokenId === nft.tokenId);
    
    if (existingIndex >= 0) {
      // Update existing NFT
      const updatedNFTs = [...nfts];
      updatedNFTs[existingIndex] = nft;
      set({ nfts: updatedNFTs });
    } else {
      // Add new NFT
      set({ nfts: [...nfts, nft] });
    }
  },
  
  updateNFT: (tokenId, updates) => {
    const { nfts } = get();
    const updatedNFTs = nfts.map(nft => 
      nft.tokenId === tokenId ? { ...nft, ...updates } : nft
    );
    set({ nfts: updatedNFTs });
  },
  
  removeNFT: (tokenId) => {
    const { nfts } = get();
    set({ nfts: nfts.filter(nft => nft.tokenId !== tokenId) });
  },
  
  setLoadingState: (state) => set({ loadingState: state }),
  
  setError: (error) => set({ error }),
  
  reset: () => set({
    nfts: [],
    loadingState: 'idle',
    error: null,
  }),
}));

// Battle store
interface BattleStore {
  battles: Battle[];
  activeBattle: Battle | null;
  loadingState: LoadingState;
  error: string | null;
  
  // Actions
  setBattles: (battles: Battle[]) => void;
  addBattle: (battle: Battle) => void;
  updateBattle: (battleId: string, updates: Partial<Battle>) => void;
  setActiveBattle: (battle: Battle | null) => void;
  setLoadingState: (state: LoadingState) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useBattleStore = create<BattleStore>()(
  persist(
    (set, get) => ({
      // Initial state
      battles: [],
      activeBattle: null,
      loadingState: 'idle',
      error: null,

      // Actions
      setBattles: (battles) => set({ battles }),
      
      addBattle: (battle) => {
        const { battles } = get();
        set({ battles: [battle, ...battles] });
      },
      
      updateBattle: (battleId, updates) => {
        const { battles } = get();
        const updatedBattles = battles.map(battle => 
          battle.battleId === battleId ? { ...battle, ...updates } : battle
        );
        set({ battles: updatedBattles });
      },
      
      setActiveBattle: (battle) => set({ activeBattle: battle }),
      
      setLoadingState: (state) => set({ loadingState: state }),
      
      setError: (error) => set({ error }),
      
      reset: () => set({
        battles: [],
        activeBattle: null,
        loadingState: 'idle',
        error: null,
      }),
    }),
    {
      name: STORAGE_KEYS.battleHistory,
      partialize: (state) => ({
        battles: state.battles.slice(0, 50), // Keep only last 50 battles
      }),
    }
  )
);

// Tournament store
interface TournamentStore {
  tournaments: Tournament[];
  activeTournament: Tournament | null;
  loadingState: LoadingState;
  error: string | null;
  
  // Actions
  setTournaments: (tournaments: Tournament[]) => void;
  addTournament: (tournament: Tournament) => void;
  updateTournament: (tournamentId: string, updates: Partial<Tournament>) => void;
  setActiveTournament: (tournament: Tournament | null) => void;
  setLoadingState: (state: LoadingState) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useTournamentStore = create<TournamentStore>((set, get) => ({
  // Initial state
  tournaments: [],
  activeTournament: null,
  loadingState: 'idle',
  error: null,

  // Actions
  setTournaments: (tournaments) => set({ tournaments }),
  
  addTournament: (tournament) => {
    const { tournaments } = get();
    set({ tournaments: [tournament, ...tournaments] });
  },
  
  updateTournament: (tournamentId, updates) => {
    const { tournaments } = get();
    const updatedTournaments = tournaments.map(tournament => 
      tournament.tournamentId === tournamentId ? { ...tournament, ...updates } : tournament
    );
    set({ tournaments: updatedTournaments });
  },
  
  setActiveTournament: (tournament) => set({ activeTournament: tournament }),
  
  setLoadingState: (state) => set({ loadingState: state }),
  
  setError: (error) => set({ error }),
  
  reset: () => set({
    tournaments: [],
    activeTournament: null,
    loadingState: 'idle',
    error: null,
  }),
}));

// Rewards store
interface RewardStore {
  rewards: Reward[];
  unclaimedRewards: Reward[];
  loadingState: LoadingState;
  error: string | null;
  
  // Actions
  setRewards: (rewards: Reward[]) => void;
  addReward: (reward: Reward) => void;
  claimReward: (rewardId: string) => void;
  setLoadingState: (state: LoadingState) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

export const useRewardStore = create<RewardStore>((set, get) => ({
  // Initial state
  rewards: [],
  unclaimedRewards: [],
  loadingState: 'idle',
  error: null,

  // Actions
  setRewards: (rewards) => {
    const unclaimedRewards = rewards.filter(r => !r.claimed);
    set({ rewards, unclaimedRewards });
  },
  
  addReward: (reward) => {
    const { rewards, unclaimedRewards } = get();
    const newRewards = [reward, ...rewards];
    const newUnclaimedRewards = reward.claimed 
      ? unclaimedRewards 
      : [reward, ...unclaimedRewards];
    
    set({ 
      rewards: newRewards, 
      unclaimedRewards: newUnclaimedRewards 
    });
  },
  
  claimReward: (rewardId) => {
    const { rewards, unclaimedRewards } = get();
    const updatedRewards = rewards.map(reward => 
      reward.rewardId === rewardId ? { ...reward, claimed: true } : reward
    );
    const updatedUnclaimedRewards = unclaimedRewards.filter(
      reward => reward.rewardId !== rewardId
    );
    
    set({ 
      rewards: updatedRewards, 
      unclaimedRewards: updatedUnclaimedRewards 
    });
  },
  
  setLoadingState: (state) => set({ loadingState: state }),
  
  setError: (error) => set({ error }),
  
  reset: () => set({
    rewards: [],
    unclaimedRewards: [],
    loadingState: 'idle',
    error: null,
  }),
}));

// Settings store
interface SettingsStore {
  soundEnabled: boolean;
  animationsEnabled: boolean;
  autoPlay: boolean;
  theme: 'dark' | 'light';
  
  // Actions
  setSoundEnabled: (enabled: boolean) => void;
  setAnimationsEnabled: (enabled: boolean) => void;
  setAutoPlay: (enabled: boolean) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  reset: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      // Initial state
      soundEnabled: true,
      animationsEnabled: true,
      autoPlay: false,
      theme: 'dark',

      // Actions
      setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),
      setAnimationsEnabled: (enabled) => set({ animationsEnabled: enabled }),
      setAutoPlay: (enabled) => set({ autoPlay: enabled }),
      setTheme: (theme) => set({ theme }),
      
      reset: () => set({
        soundEnabled: true,
        animationsEnabled: true,
        autoPlay: false,
        theme: 'dark',
      }),
    }),
    {
      name: STORAGE_KEYS.settings,
    }
  )
);

// Selector hooks for computed values
export const useSelectedNFTsCount = () => useAppStore(state => state.selectedNFTs.length);
export const useCanStartBattle = () => useAppStore(state => state.selectedNFTs.length === 2);
export const useUnclaimedRewardsCount = () => useRewardStore(state => state.unclaimedRewards.length);
export const useActiveBattleExists = () => useBattleStore(state => state.activeBattle !== null);

// Reset all stores
export const resetAllStores = () => {
  useAppStore.getState().reset();
  useWalletStore.getState().reset();
  useNFTStore.getState().reset();
  useBattleStore.getState().reset();
  useTournamentStore.getState().reset();
  useRewardStore.getState().reset();
  useSettingsStore.getState().reset();
};
