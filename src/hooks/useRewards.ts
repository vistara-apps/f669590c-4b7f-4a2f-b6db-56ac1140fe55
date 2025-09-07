import { useCallback, useEffect } from 'react';
import { useRewardStore, useWalletStore } from '@/store';
import { rewardOperations } from '@/lib/supabase';

export const useRewards = () => {
  const { address } = useWalletStore();
  const {
    rewards,
    unclaimedRewards,
    loading,
    error,
    setRewards,
    addReward,
    claimReward,
    setLoading,
    setError,
    clearError,
  } = useRewardStore();

  useEffect(() => {
    if (address) {
      fetchRewards();
    }
  }, [address]);

  const fetchRewards = useCallback(async () => {
    if (!address) return;

    setLoading(true);
    clearError();

    try {
      const userRewards = await rewardOperations.getUserRewards(address);
      setRewards(userRewards);
    } catch (error) {
      console.error('Error fetching rewards:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch rewards');
    } finally {
      setLoading(false);
    }
  }, [address, setRewards, setLoading, setError, clearError]);

  const claimRewardById = useCallback(async (rewardId: string) => {
    setLoading(true);
    clearError();

    try {
      const txHash = `0x${Math.random().toString(16).substr(2, 64)}`;
      await rewardOperations.claimReward(rewardId, txHash);
      claimReward(rewardId);
    } catch (error) {
      console.error('Error claiming reward:', error);
      setError(error instanceof Error ? error.message : 'Failed to claim reward');
    } finally {
      setLoading(false);
    }
  }, [claimReward, setLoading, setError, clearError]);

  return {
    rewards,
    unclaimedRewards,
    loading,
    error,
    fetchRewards,
    claimReward: claimRewardById,
    clearError,
  };
};
