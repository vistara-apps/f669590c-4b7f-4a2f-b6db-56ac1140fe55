import { createClient } from '@supabase/supabase-js';
import { config } from './config';
import { User, NFT, Battle, Reward, Tournament, UserStats } from '@/types';

// Create Supabase client
export const supabase = createClient(
  config.supabaseUrl,
  config.supabaseAnonKey
);

// Database table names
export const TABLES = {
  USERS: 'users',
  NFTS: 'nfts',
  BATTLES: 'battles',
  REWARDS: 'rewards',
  TOURNAMENTS: 'tournaments',
  USER_STATS: 'user_stats',
  BATTLE_TURNS: 'battle_turns',
  TRAIT_UPGRADES: 'trait_upgrades',
} as const;

// User operations
export const userOperations = {
  async getUser(walletAddress: string): Promise<User | null> {
    const { data, error } = await supabase
      .from(TABLES.USERS)
      .select(`
        *,
        user_stats(*),
        nfts(*),
        achievements:user_achievements(*)
      `)
      .eq('wallet_address', walletAddress.toLowerCase())
      .single();

    if (error) {
      console.error('Error fetching user:', error);
      return null;
    }

    return data;
  },

  async createUser(walletAddress: string): Promise<User | null> {
    const { data, error } = await supabase
      .from(TABLES.USERS)
      .insert({
        wallet_address: walletAddress.toLowerCase(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating user:', error);
      return null;
    }

    // Create initial user stats
    await supabase
      .from(TABLES.USER_STATS)
      .insert({
        wallet_address: walletAddress.toLowerCase(),
        total_battles: 0,
        wins: 0,
        losses: 0,
        win_rate: 0,
        total_rewards_earned: 0,
        current_streak: 0,
        best_streak: 0,
        rank: 0,
        experience: 0,
        level: 1,
      });

    return data;
  },

  async updateUserStats(walletAddress: string, stats: Partial<UserStats>): Promise<boolean> {
    const { error } = await supabase
      .from(TABLES.USER_STATS)
      .update({
        ...stats,
        updated_at: new Date().toISOString(),
      })
      .eq('wallet_address', walletAddress.toLowerCase());

    if (error) {
      console.error('Error updating user stats:', error);
      return false;
    }

    return true;
  },
};

// NFT operations
export const nftOperations = {
  async getUserNFTs(walletAddress: string): Promise<NFT[]> {
    const { data, error } = await supabase
      .from(TABLES.NFTS)
      .select('*')
      .eq('owner', walletAddress.toLowerCase());

    if (error) {
      console.error('Error fetching NFTs:', error);
      return [];
    }

    return data || [];
  },

  async getNFT(tokenId: string, contractAddress: string): Promise<NFT | null> {
    const { data, error } = await supabase
      .from(TABLES.NFTS)
      .select('*')
      .eq('token_id', tokenId)
      .eq('contract_address', contractAddress.toLowerCase())
      .single();

    if (error) {
      console.error('Error fetching NFT:', error);
      return null;
    }

    return data;
  },

  async upsertNFT(nft: Partial<NFT>): Promise<NFT | null> {
    const { data, error } = await supabase
      .from(TABLES.NFTS)
      .upsert({
        token_id: nft.tokenId,
        contract_address: nft.contractAddress?.toLowerCase(),
        traits: nft.traits,
        metadata_uri: nft.metadataURI,
        owner: nft.owner?.toLowerCase(),
        status: nft.status,
        image_url: nft.imageUrl,
        name: nft.name,
        description: nft.description,
        rarity: nft.rarity,
        total_battles: nft.totalBattles || 0,
        wins: nft.wins || 0,
        losses: nft.losses || 0,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('Error upserting NFT:', error);
      return null;
    }

    return data;
  },

  async updateNFTStatus(tokenId: string, contractAddress: string, status: string): Promise<boolean> {
    const { error } = await supabase
      .from(TABLES.NFTS)
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('token_id', tokenId)
      .eq('contract_address', contractAddress.toLowerCase());

    if (error) {
      console.error('Error updating NFT status:', error);
      return false;
    }

    return true;
  },

  async updateNFTTraits(tokenId: string, contractAddress: string, traits: any[]): Promise<boolean> {
    const { error } = await supabase
      .from(TABLES.NFTS)
      .update({
        traits,
        updated_at: new Date().toISOString(),
      })
      .eq('token_id', tokenId)
      .eq('contract_address', contractAddress.toLowerCase());

    if (error) {
      console.error('Error updating NFT traits:', error);
      return false;
    }

    return true;
  },
};

// Battle operations
export const battleOperations = {
  async createBattle(battle: Partial<Battle>): Promise<Battle | null> {
    const { data, error } = await supabase
      .from(TABLES.BATTLES)
      .insert({
        battle_id: battle.battleId,
        player1_nft_id: battle.player1NFTId,
        player2_nft_id: battle.player2NFTId,
        player1_address: battle.player1Address?.toLowerCase(),
        player2_address: battle.player2Address?.toLowerCase(),
        status: battle.status,
        battle_type: battle.battleType,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating battle:', error);
      return null;
    }

    return data;
  },

  async getBattle(battleId: string): Promise<Battle | null> {
    const { data, error } = await supabase
      .from(TABLES.BATTLES)
      .select(`
        *,
        battle_turns(*),
        rewards(*)
      `)
      .eq('battle_id', battleId)
      .single();

    if (error) {
      console.error('Error fetching battle:', error);
      return null;
    }

    return data;
  },

  async updateBattle(battleId: string, updates: Partial<Battle>): Promise<boolean> {
    const { error } = await supabase
      .from(TABLES.BATTLES)
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('battle_id', battleId);

    if (error) {
      console.error('Error updating battle:', error);
      return false;
    }

    return true;
  },

  async getUserBattles(walletAddress: string, limit = 10): Promise<Battle[]> {
    const { data, error } = await supabase
      .from(TABLES.BATTLES)
      .select('*')
      .or(`player1_address.eq.${walletAddress.toLowerCase()},player2_address.eq.${walletAddress.toLowerCase()}`)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching user battles:', error);
      return [];
    }

    return data || [];
  },

  async addBattleTurn(battleId: string, turn: any): Promise<boolean> {
    const { error } = await supabase
      .from(TABLES.BATTLE_TURNS)
      .insert({
        battle_id: battleId,
        turn_number: turn.turnNumber,
        acting_nft_id: turn.actingNFTId,
        action: turn.action,
        damage: turn.damage,
        critical_hit: turn.criticalHit,
        remaining_hp: turn.remainingHP,
        timestamp: new Date().toISOString(),
      });

    if (error) {
      console.error('Error adding battle turn:', error);
      return false;
    }

    return true;
  },
};

// Reward operations
export const rewardOperations = {
  async createReward(reward: Partial<Reward>): Promise<Reward | null> {
    const { data, error } = await supabase
      .from(TABLES.REWARDS)
      .insert({
        reward_id: reward.rewardId,
        type: reward.type,
        amount: reward.amount,
        token_address: reward.tokenAddress?.toLowerCase(),
        nft_token_id: reward.nftTokenId,
        recipient_nft_id: reward.recipientNFTId,
        recipient_address: reward.recipientAddress?.toLowerCase(),
        claimed: reward.claimed || false,
        distribution_date: reward.distributionDate?.toISOString() || new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating reward:', error);
      return null;
    }

    return data;
  },

  async getUserRewards(walletAddress: string, claimed?: boolean): Promise<Reward[]> {
    let query = supabase
      .from(TABLES.REWARDS)
      .select('*')
      .eq('recipient_address', walletAddress.toLowerCase());

    if (typeof claimed === 'boolean') {
      query = query.eq('claimed', claimed);
    }

    const { data, error } = await query.order('distribution_date', { ascending: false });

    if (error) {
      console.error('Error fetching user rewards:', error);
      return [];
    }

    return data || [];
  },

  async claimReward(rewardId: string, transactionHash: string): Promise<boolean> {
    const { error } = await supabase
      .from(TABLES.REWARDS)
      .update({
        claimed: true,
        claimed_at: new Date().toISOString(),
        transaction_hash: transactionHash,
      })
      .eq('reward_id', rewardId);

    if (error) {
      console.error('Error claiming reward:', error);
      return false;
    }

    return true;
  },
};

// Tournament operations
export const tournamentOperations = {
  async getActiveTournaments(): Promise<Tournament[]> {
    const { data, error } = await supabase
      .from(TABLES.TOURNAMENTS)
      .select('*')
      .in('status', ['upcoming', 'registration_open', 'in_progress'])
      .order('start_time', { ascending: true });

    if (error) {
      console.error('Error fetching tournaments:', error);
      return [];
    }

    return data || [];
  },

  async getTournament(tournamentId: string): Promise<Tournament | null> {
    const { data, error } = await supabase
      .from(TABLES.TOURNAMENTS)
      .select('*')
      .eq('id', tournamentId)
      .single();

    if (error) {
      console.error('Error fetching tournament:', error);
      return null;
    }

    return data;
  },

  async joinTournament(tournamentId: string, walletAddress: string, nftTokenId: string): Promise<boolean> {
    // This would typically involve more complex logic to handle tournament registration
    const { error } = await supabase
      .from('tournament_participants')
      .insert({
        tournament_id: tournamentId,
        wallet_address: walletAddress.toLowerCase(),
        nft_token_id: nftTokenId,
        entry_time: new Date().toISOString(),
        eliminated: false,
      });

    if (error) {
      console.error('Error joining tournament:', error);
      return false;
    }

    return true;
  },
};

// Utility functions
export const dbUtils = {
  async healthCheck(): Promise<boolean> {
    try {
      const { error } = await supabase
        .from(TABLES.USERS)
        .select('count')
        .limit(1);

      return !error;
    } catch (error) {
      console.error('Database health check failed:', error);
      return false;
    }
  },

  async clearUserData(walletAddress: string): Promise<boolean> {
    try {
      // This would be used for testing/development only
      await supabase.from(TABLES.BATTLES).delete().or(`player1_address.eq.${walletAddress.toLowerCase()},player2_address.eq.${walletAddress.toLowerCase()}`);
      await supabase.from(TABLES.REWARDS).delete().eq('recipient_address', walletAddress.toLowerCase());
      await supabase.from(TABLES.NFTS).delete().eq('owner', walletAddress.toLowerCase());
      await supabase.from(TABLES.USER_STATS).delete().eq('wallet_address', walletAddress.toLowerCase());
      await supabase.from(TABLES.USERS).delete().eq('wallet_address', walletAddress.toLowerCase());

      return true;
    } catch (error) {
      console.error('Error clearing user data:', error);
      return false;
    }
  },
};
