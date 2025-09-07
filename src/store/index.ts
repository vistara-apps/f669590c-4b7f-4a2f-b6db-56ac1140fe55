import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { User, NFT, Battle, Reward, GameState, WalletState, Tournament } from '@/types';

// Game Store
interface GameStore extends GameState {
  // Actions
  setUser: (user: User | null) => void;
  setSelectedNFTs: (nfts: NFT[]) => void;
  addSelectedNFT: (nft: NFT) => void;
  removeSelectedNFT: (tokenId: string) => void;
  setCurrentBattle: (battle: Battle | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  reset: () => void;
}

export const useGameStore = create<GameStore>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        user: null,
        selectedNFTs: [],
        currentBattle: null,
        isLoading: false,
        error: null,

        // Actions
        setUser: (user) => set({ user }, false, 'setUser'),
        
        setSelectedNFTs: (nfts) => set({ selectedNFTs: nfts }, false, 'setSelectedNFTs'),
        
        addSelectedNFT: (nft) => {
          const { selectedNFTs } = get();
          if (selectedNFTs.length < 2 && !selectedNFTs.find(n => n.tokenId === nft.tokenId)) {
            set({ selectedNFTs: [...selectedNFTs, nft] }, false, 'addSelectedNFT');
          }
        },
        
        removeSelectedNFT: (tokenId) => {
          const { selectedNFTs } = get();
          set(
            { selectedNFTs: selectedNFTs.filter(nft => nft.tokenId !== tokenId) },
            false,
            'removeSelectedNFT'
          );
        },
        
        setCurrentBattle: (battle) => set({ currentBattle: battle }, false, 'setCurrentBattle'),
        
        setLoading: (loading) => set({ isLoading: loading }, false, 'setLoading'),
        
        setError: (error) => set({ error }, false, 'setError'),
        
        clearError: () => set({ error: null }, false, 'clearError'),
        
        reset: () => set({
          user: null,
          selectedNFTs: [],
          currentBattle: null,
          isLoading: false,
          error: null,
        }, false, 'reset'),
      }),
      {
        name: 'game-store',
        partialize: (state) => ({
          selectedNFTs: state.selectedNFTs,
          // Don't persist user data or current battle for security
        }),
      }
    ),
    { name: 'GameStore' }
  )
);

// Wallet Store
interface WalletStore extends WalletState {
  // Actions
  setAddress: (address: string | null) => void;
  setConnected: (connected: boolean) => void;
  setConnecting: (connecting: boolean) => void;
  setChainId: (chainId: number | null) => void;
  setBalance: (balance: string | null) => void;
  connect: (address: string, chainId: number) => void;
  disconnect: () => void;
}

export const useWalletStore = create<WalletStore>()(
  devtools(
    persist(
      (set) => ({
        // Initial state
        address: null,
        isConnected: false,
        isConnecting: false,
        chainId: null,
        balance: null,

        // Actions
        setAddress: (address) => set({ address }, false, 'setAddress'),
        
        setConnected: (connected) => set({ isConnected: connected }, false, 'setConnected'),
        
        setConnecting: (connecting) => set({ isConnecting: connecting }, false, 'setConnecting'),
        
        setChainId: (chainId) => set({ chainId }, false, 'setChainId'),
        
        setBalance: (balance) => set({ balance }, false, 'setBalance'),
        
        connect: (address, chainId) => set({
          address,
          chainId,
          isConnected: true,
          isConnecting: false,
        }, false, 'connect'),
        
        disconnect: () => set({
          address: null,
          isConnected: false,
          isConnecting: false,
          chainId: null,
          balance: null,
        }, false, 'disconnect'),
      }),
      {
        name: 'wallet-store',
        partialize: (state) => ({
          address: state.address,
          chainId: state.chainId,
          // Don't persist connection state for security
        }),
      }
    ),
    { name: 'WalletStore' }
  )
);

// NFT Store
interface NFTStore {
  nfts: NFT[];
  loading: boolean;
  error: string | null;
  
  // Actions
  setNFTs: (nfts: NFT[]) => void;
  addNFT: (nft: NFT) => void;
  updateNFT: (tokenId: string, updates: Partial<NFT>) => void;
  removeNFT: (tokenId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  reset: () => void;
}

export const useNFTStore = create<NFTStore>()(
  devtools(
    (set, get) => ({
      // Initial state
      nfts: [],
      loading: false,
      error: null,

      // Actions
      setNFTs: (nfts) => set({ nfts }, false, 'setNFTs'),
      
      addNFT: (nft) => {
        const { nfts } = get();
        if (!nfts.find(n => n.tokenId === nft.tokenId && n.contractAddress === nft.contractAddress)) {
          set({ nfts: [...nfts, nft] }, false, 'addNFT');
        }
      },
      
      updateNFT: (tokenId, updates) => {
        const { nfts } = get();
        set({
          nfts: nfts.map(nft => 
            nft.tokenId === tokenId ? { ...nft, ...updates } : nft
          )
        }, false, 'updateNFT');
      },
      
      removeNFT: (tokenId) => {
        const { nfts } = get();
        set({ nfts: nfts.filter(nft => nft.tokenId !== tokenId) }, false, 'removeNFT');
      },
      
      setLoading: (loading) => set({ loading }, false, 'setLoading'),
      
      setError: (error) => set({ error }, false, 'setError'),
      
      clearError: () => set({ error: null }, false, 'clearError'),
      
      reset: () => set({
        nfts: [],
        loading: false,
        error: null,
      }, false, 'reset'),
    }),
    { name: 'NFTStore' }
  )
);

// Battle Store
interface BattleStore {
  battles: Battle[];
  currentBattle: Battle | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  setBattles: (battles: Battle[]) => void;
  addBattle: (battle: Battle) => void;
  updateBattle: (battleId: string, updates: Partial<Battle>) => void;
  setCurrentBattle: (battle: Battle | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  reset: () => void;
}

export const useBattleStore = create<BattleStore>()(
  devtools(
    (set, get) => ({
      // Initial state
      battles: [],
      currentBattle: null,
      loading: false,
      error: null,

      // Actions
      setBattles: (battles) => set({ battles }, false, 'setBattles'),
      
      addBattle: (battle) => {
        const { battles } = get();
        set({ battles: [battle, ...battles] }, false, 'addBattle');
      },
      
      updateBattle: (battleId, updates) => {
        const { battles, currentBattle } = get();
        const updatedBattles = battles.map(battle => 
          battle.battleId === battleId ? { ...battle, ...updates } : battle
        );
        
        const updatedCurrentBattle = currentBattle?.battleId === battleId 
          ? { ...currentBattle, ...updates }
          : currentBattle;
          
        set({ 
          battles: updatedBattles,
          currentBattle: updatedCurrentBattle 
        }, false, 'updateBattle');
      },
      
      setCurrentBattle: (battle) => set({ currentBattle: battle }, false, 'setCurrentBattle'),
      
      setLoading: (loading) => set({ loading }, false, 'setLoading'),
      
      setError: (error) => set({ error }, false, 'setError'),
      
      clearError: () => set({ error: null }, false, 'clearError'),
      
      reset: () => set({
        battles: [],
        currentBattle: null,
        loading: false,
        error: null,
      }, false, 'reset'),
    }),
    { name: 'BattleStore' }
  )
);

// Reward Store
interface RewardStore {
  rewards: Reward[];
  unclaimedRewards: Reward[];
  loading: boolean;
  error: string | null;
  
  // Actions
  setRewards: (rewards: Reward[]) => void;
  addReward: (reward: Reward) => void;
  claimReward: (rewardId: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  reset: () => void;
}

export const useRewardStore = create<RewardStore>()(
  devtools(
    (set, get) => ({
      // Initial state
      rewards: [],
      unclaimedRewards: [],
      loading: false,
      error: null,

      // Actions
      setRewards: (rewards) => {
        const unclaimedRewards = rewards.filter(r => !r.claimed);
        set({ rewards, unclaimedRewards }, false, 'setRewards');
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
        }, false, 'addReward');
      },
      
      claimReward: (rewardId) => {
        const { rewards, unclaimedRewards } = get();
        const updatedRewards = rewards.map(reward => 
          reward.rewardId === rewardId 
            ? { ...reward, claimed: true, claimedAt: new Date() }
            : reward
        );
        const updatedUnclaimedRewards = unclaimedRewards.filter(
          reward => reward.rewardId !== rewardId
        );
        
        set({ 
          rewards: updatedRewards,
          unclaimedRewards: updatedUnclaimedRewards 
        }, false, 'claimReward');
      },
      
      setLoading: (loading) => set({ loading }, false, 'setLoading'),
      
      setError: (error) => set({ error }, false, 'setError'),
      
      clearError: () => set({ error: null }, false, 'clearError'),
      
      reset: () => set({
        rewards: [],
        unclaimedRewards: [],
        loading: false,
        error: null,
      }, false, 'reset'),
    }),
    { name: 'RewardStore' }
  )
);

// Tournament Store
interface TournamentStore {
  tournaments: Tournament[];
  activeTournament: Tournament | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  setTournaments: (tournaments: Tournament[]) => void;
  addTournament: (tournament: Tournament) => void;
  updateTournament: (tournamentId: string, updates: Partial<Tournament>) => void;
  setActiveTournament: (tournament: Tournament | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  reset: () => void;
}

export const useTournamentStore = create<TournamentStore>()(
  devtools(
    (set, get) => ({
      // Initial state
      tournaments: [],
      activeTournament: null,
      loading: false,
      error: null,

      // Actions
      setTournaments: (tournaments) => set({ tournaments }, false, 'setTournaments'),
      
      addTournament: (tournament) => {
        const { tournaments } = get();
        set({ tournaments: [tournament, ...tournaments] }, false, 'addTournament');
      },
      
      updateTournament: (tournamentId, updates) => {
        const { tournaments, activeTournament } = get();
        const updatedTournaments = tournaments.map(tournament => 
          tournament.id === tournamentId ? { ...tournament, ...updates } : tournament
        );
        
        const updatedActiveTournament = activeTournament?.id === tournamentId 
          ? { ...activeTournament, ...updates }
          : activeTournament;
          
        set({ 
          tournaments: updatedTournaments,
          activeTournament: updatedActiveTournament 
        }, false, 'updateTournament');
      },
      
      setActiveTournament: (tournament) => set({ activeTournament: tournament }, false, 'setActiveTournament'),
      
      setLoading: (loading) => set({ loading }, false, 'setLoading'),
      
      setError: (error) => set({ error }, false, 'setError'),
      
      clearError: () => set({ error: null }, false, 'clearError'),
      
      reset: () => set({
        tournaments: [],
        activeTournament: null,
        loading: false,
        error: null,
      }, false, 'reset'),
    }),
    { name: 'TournamentStore' }
  )
);

// Combined store selectors for convenience
export const useAppStore = () => ({
  game: useGameStore(),
  wallet: useWalletStore(),
  nft: useNFTStore(),
  battle: useBattleStore(),
  reward: useRewardStore(),
  tournament: useTournamentStore(),
});

// Reset all stores (useful for logout)
export const resetAllStores = () => {
  useGameStore.getState().reset();
  useWalletStore.getState().disconnect();
  useNFTStore.getState().reset();
  useBattleStore.getState().reset();
  useRewardStore.getState().reset();
  useTournamentStore.getState().reset();
};
