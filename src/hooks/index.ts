import { useState, useEffect, useCallback, useRef } from 'react';
import { useWalletStore, useNFTStore, useBattleStore, useRewardStore } from '@/store';
import { BlockchainService } from '@/lib/blockchain';
import { DatabaseService } from '@/lib/supabase';
import { BattleEngine } from '@/lib/battle-engine';
import { generateId, retry } from '@/utils';
import type { NFT, Battle, Reward, LoadingState } from '@/types';
import toast from 'react-hot-toast';

// Hook for wallet connection
export function useWallet() {
  const {
    address,
    isConnected,
    chainId,
    balance,
    setAddress,
    setConnected,
    setChainId,
    setBalance,
    reset,
  } = useWalletStore();

  const [isConnecting, setIsConnecting] = useState(false);

  const connect = useCallback(async () => {
    if (typeof window === 'undefined' || !window.ethereum) {
      toast.error('Please install a Web3 wallet');
      return;
    }

    setIsConnecting(true);
    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length > 0) {
        const account = accounts[0];
        setAddress(account);
        setConnected(true);

        // Get chain ID
        const chainId = await window.ethereum.request({
          method: 'eth_chainId',
        });
        setChainId(parseInt(chainId, 16));

        // Get balance
        const balance = await BlockchainService.getTokenBalance(account);
        setBalance(balance);

        toast.success('Wallet connected successfully');
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      toast.error('Failed to connect wallet');
    } finally {
      setIsConnecting(false);
    }
  }, [setAddress, setConnected, setChainId, setBalance]);

  const disconnect = useCallback(() => {
    reset();
    toast.success('Wallet disconnected');
  }, [reset]);

  // Listen for account changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.ethereum) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        disconnect();
      } else {
        setAddress(accounts[0]);
      }
    };

    const handleChainChanged = (chainId: string) => {
      setChainId(parseInt(chainId, 16));
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [setAddress, setChainId, disconnect]);

  return {
    address,
    isConnected,
    chainId,
    balance,
    isConnecting,
    connect,
    disconnect,
  };
}

// Hook for loading user NFTs
export function useNFTs() {
  const { address } = useWalletStore();
  const {
    nfts,
    loadingState,
    error,
    setNFTs,
    setLoadingState,
    setError,
  } = useNFTStore();

  const loadNFTs = useCallback(async () => {
    if (!address) return;

    setLoadingState('loading');
    setError(null);

    try {
      const userNFTs = await retry(() => BlockchainService.getUserNFTs(address));
      
      // Save NFTs to database
      for (const nft of userNFTs) {
        try {
          await DatabaseService.saveNFT({
            token_id: nft.tokenId,
            contract_address: nft.contractAddress,
            owner: nft.owner,
            metadata_uri: nft.metadataURI,
            traits: nft.traits,
            image_url: nft.imageUrl,
            name: nft.name,
            description: nft.description,
            rarity: nft.rarity,
          });
        } catch (error) {
          console.warn('Failed to save NFT to database:', error);
        }
      }

      setNFTs(userNFTs);
      setLoadingState('success');
    } catch (error) {
      console.error('Failed to load NFTs:', error);
      setError('Failed to load NFTs');
      setLoadingState('error');
      toast.error('Failed to load your NFTs');
    }
  }, [address, setNFTs, setLoadingState, setError]);

  // Auto-load NFTs when wallet connects
  useEffect(() => {
    if (address && nfts.length === 0) {
      loadNFTs();
    }
  }, [address, nfts.length, loadNFTs]);

  return {
    nfts,
    loadingState,
    error,
    loadNFTs,
  };
}

// Hook for battle management
export function useBattle() {
  const { address } = useWalletStore();
  const {
    activeBattle,
    loadingState,
    error,
    addBattle,
    setActiveBattle,
    setLoadingState,
    setError,
  } = useBattleStore();

  const initiateBattle = useCallback(async (nft1: NFT, nft2: NFT) => {
    if (!address) {
      toast.error('Please connect your wallet');
      return;
    }

    setLoadingState('loading');
    setError(null);

    try {
      const battleId = generateId('battle_');
      
      // Create battle in database
      await DatabaseService.createBattle({
        battle_id: battleId,
        player1_nft_id: nft1.tokenId,
        player2_nft_id: nft2.tokenId,
        battle_type: 'casual',
        status: 'active',
      });

      // Simulate battle using battle engine
      const battle = BattleEngine.simulateBattle(nft1, nft2, battleId);
      
      // Update battle in database
      await DatabaseService.updateBattle(battleId, {
        winner_nft_id: battle.winnerNFTId,
        status: 'completed',
        completed_at: new Date().toISOString(),
      });

      // Add battle turns to database
      for (const turn of battle.turnLog) {
        await DatabaseService.addBattleTurn({
          battle_id: battleId,
          turn_number: turn.turnNumber,
          acting_nft_id: turn.actingNFTId,
          action: turn.action,
          damage: turn.damage,
          effect: turn.effect,
        });
      }

      addBattle(battle);
      setActiveBattle(battle);
      setLoadingState('success');

      // Show battle result
      const winnerNFT = battle.winnerNFTId === nft1.tokenId ? nft1 : nft2;
      const winnerName = winnerNFT.name || `NFT #${winnerNFT.tokenId}`;
      toast.success(`${winnerName} wins the battle!`);

    } catch (error) {
      console.error('Failed to initiate battle:', error);
      setError('Failed to initiate battle');
      setLoadingState('error');
      toast.error('Failed to start battle');
    }
  }, [address, addBattle, setActiveBattle, setLoadingState, setError]);

  return {
    activeBattle,
    loadingState,
    error,
    initiateBattle,
  };
}

// Hook for trait upgrades
export function useTraitUpgrade() {
  const { address } = useWalletStore();
  const { updateNFT } = useNFTStore();
  const [loadingState, setLoadingState] = useState<LoadingState>('idle');
  const [error, setError] = useState<string | null>(null);

  const upgradeNFTTrait = useCallback(async (
    nft: NFT,
    traitIndex: number,
    newValue: number
  ) => {
    if (!address) {
      toast.error('Please connect your wallet');
      return;
    }

    setLoadingState('loading');
    setError(null);

    try {
      // Update trait locally
      const updatedTraits = [...nft.traits];
      updatedTraits[traitIndex] = {
        ...updatedTraits[traitIndex],
        value: newValue,
      };

      // Update NFT in database
      await DatabaseService.updateNFTTraits(
        nft.tokenId,
        nft.contractAddress,
        updatedTraits
      );

      // Update local state
      updateNFT(nft.tokenId, { traits: updatedTraits });

      setLoadingState('success');
      toast.success('Trait upgraded successfully!');

    } catch (error) {
      console.error('Failed to upgrade trait:', error);
      setError('Failed to upgrade trait');
      setLoadingState('error');
      toast.error('Failed to upgrade trait');
    }
  }, [address, updateNFT]);

  return {
    loadingState,
    error,
    upgradeNFTTrait,
  };
}

// Hook for rewards management
export function useRewards() {
  const { address } = useWalletStore();
  const {
    rewards,
    unclaimedRewards,
    loadingState,
    error,
    setRewards,
    claimReward,
    setLoadingState,
    setError,
  } = useRewardStore();

  const loadRewards = useCallback(async () => {
    if (!address) return;

    setLoadingState('loading');
    setError(null);

    try {
      const userRewards = await DatabaseService.getUserRewards(address);
      
      const formattedRewards: Reward[] = userRewards.map(reward => ({
        rewardId: reward.reward_id,
        type: reward.type as any,
        amount: reward.amount,
        distributionDate: new Date(reward.created_at),
        recipientNFTId: reward.recipient_nft_id,
        claimed: reward.claimed,
        tokenAddress: reward.token_address,
        metadata: reward.metadata,
      }));

      setRewards(formattedRewards);
      setLoadingState('success');
    } catch (error) {
      console.error('Failed to load rewards:', error);
      setError('Failed to load rewards');
      setLoadingState('error');
    }
  }, [address, setRewards, setLoadingState, setError]);

  const claimRewardById = useCallback(async (rewardId: string) => {
    if (!address) {
      toast.error('Please connect your wallet');
      return;
    }

    try {
      await DatabaseService.claimReward(rewardId);
      claimReward(rewardId);
      toast.success('Reward claimed successfully!');
    } catch (error) {
      console.error('Failed to claim reward:', error);
      toast.error('Failed to claim reward');
    }
  }, [address, claimReward]);

  // Auto-load rewards when wallet connects
  useEffect(() => {
    if (address) {
      loadRewards();
    }
  }, [address, loadRewards]);

  return {
    rewards,
    unclaimedRewards,
    loadingState,
    error,
    loadRewards,
    claimReward: claimRewardById,
  };
}

// Hook for local storage
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setValue] as const;
}

// Hook for debounced value
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Hook for previous value
export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T>();
  
  useEffect(() => {
    ref.current = value;
  });
  
  return ref.current;
}

// Hook for interval
export function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null) return;

    const id = setInterval(() => savedCallback.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}

// Hook for online status
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

// Hook for window size
export function useWindowSize() {
  const [windowSize, setWindowSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return windowSize;
}

// Hook for media query
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const media = window.matchMedia(query);
    setMatches(media.matches);

    const listener = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [query]);

  return matches;
}

// Hook for copy to clipboard
export function useCopyToClipboard() {
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const copy = useCallback(async (text: string) => {
    if (!navigator?.clipboard) {
      console.warn('Clipboard not supported');
      return false;
    }

    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(text);
      toast.success('Copied to clipboard');
      return true;
    } catch (error) {
      console.warn('Copy failed', error);
      setCopiedText(null);
      toast.error('Failed to copy');
      return false;
    }
  }, []);

  return { copiedText, copy };
}
