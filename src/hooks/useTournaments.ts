import { useCallback, useEffect } from 'react';
import { useTournamentStore, useWalletStore } from '@/store';
import { tournamentOperations } from '@/lib/supabase';

export const useTournaments = () => {
  const { address } = useWalletStore();
  const {
    tournaments,
    activeTournament,
    loading,
    error,
    setTournaments,
    setActiveTournament,
    setLoading,
    setError,
    clearError,
  } = useTournamentStore();

  useEffect(() => {
    fetchActiveTournaments();
  }, []);

  const fetchActiveTournaments = useCallback(async () => {
    setLoading(true);
    clearError();

    try {
      const activeTournaments = await tournamentOperations.getActiveTournaments();
      setTournaments(activeTournaments);
    } catch (error) {
      console.error('Error fetching tournaments:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch tournaments');
    } finally {
      setLoading(false);
    }
  }, [setTournaments, setLoading, setError, clearError]);

  const joinTournament = useCallback(async (tournamentId: string, nftTokenId: string) => {
    if (!address) {
      throw new Error('Wallet not connected');
    }

    setLoading(true);
    clearError();

    try {
      await tournamentOperations.joinTournament(tournamentId, address, nftTokenId);
      // Refresh tournaments to get updated participant count
      await fetchActiveTournaments();
    } catch (error) {
      console.error('Error joining tournament:', error);
      setError(error instanceof Error ? error.message : 'Failed to join tournament');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [address, fetchActiveTournaments, setLoading, setError, clearError]);

  return {
    tournaments,
    activeTournament,
    loading,
    error,
    fetchActiveTournaments,
    joinTournament,
    setActiveTournament,
    clearError,
  };
};
