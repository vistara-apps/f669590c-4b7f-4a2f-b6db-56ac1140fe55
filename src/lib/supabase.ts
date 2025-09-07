import { createClient } from '@supabase/supabase-js';
import { API_CONFIG } from './config';

// Initialize Supabase client
export const supabase = createClient(
  API_CONFIG.supabase.url,
  API_CONFIG.supabase.anonKey
);

// Database table definitions
export const TABLES = {
  users: 'users',
  nfts: 'nfts',
  battles: 'battles',
  battle_turns: 'battle_turns',
  rewards: 'rewards',
  tournaments: 'tournaments',
  tournament_participants: 'tournament_participants',
  user_stats: 'user_stats',
  achievements: 'achievements',
  user_achievements: 'user_achievements',
} as const;

// Database helper functions
export class DatabaseService {
  // User operations
  static async createUser(userData: {
    wallet_address: string;
    username?: string;
    avatar_url?: string;
  }) {
    const { data, error } = await supabase
      .from(TABLES.users)
      .insert(userData)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getUserByWallet(walletAddress: string) {
    const { data, error } = await supabase
      .from(TABLES.users)
      .select(`
        *,
        user_stats(*),
        user_achievements(
          *,
          achievements(*)
        )
      `)
      .eq('wallet_address', walletAddress)
      .single();
    
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  static async updateUserStats(walletAddress: string, stats: {
    battles_won?: number;
    battles_lost?: number;
    total_rewards_earned?: number;
    experience_points?: number;
  }) {
    const { data, error } = await supabase
      .from(TABLES.user_stats)
      .upsert({
        wallet_address: walletAddress,
        ...stats,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  // NFT operations
  static async saveNFT(nftData: {
    token_id: string;
    contract_address: string;
    owner: string;
    metadata_uri: string;
    traits: any;
    image_url?: string;
    name?: string;
    description?: string;
    rarity?: string;
  }) {
    const { data, error } = await supabase
      .from(TABLES.nfts)
      .upsert(nftData, { onConflict: 'token_id,contract_address' })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getUserNFTs(walletAddress: string) {
    const { data, error } = await supabase
      .from(TABLES.nfts)
      .select('*')
      .eq('owner', walletAddress)
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  static async updateNFTTraits(tokenId: string, contractAddress: string, traits: any) {
    const { data, error } = await supabase
      .from(TABLES.nfts)
      .update({ 
        traits,
        updated_at: new Date().toISOString(),
      })
      .eq('token_id', tokenId)
      .eq('contract_address', contractAddress)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  // Battle operations
  static async createBattle(battleData: {
    battle_id: string;
    player1_nft_id: string;
    player2_nft_id: string;
    battle_type: string;
    status: string;
  }) {
    const { data, error } = await supabase
      .from(TABLES.battles)
      .insert(battleData)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async updateBattle(battleId: string, updates: {
    winner_nft_id?: string;
    status?: string;
    completed_at?: string;
  }) {
    const { data, error } = await supabase
      .from(TABLES.battles)
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('battle_id', battleId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getBattle(battleId: string) {
    const { data, error } = await supabase
      .from(TABLES.battles)
      .select(`
        *,
        battle_turns(*)
      `)
      .eq('battle_id', battleId)
      .single();
    
    if (error) throw error;
    return data;
  }

  static async addBattleTurn(turnData: {
    battle_id: string;
    turn_number: number;
    acting_nft_id: string;
    action: any;
    damage?: number;
    effect?: string;
  }) {
    const { data, error } = await supabase
      .from(TABLES.battle_turns)
      .insert(turnData)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  // Reward operations
  static async createReward(rewardData: {
    reward_id: string;
    type: string;
    amount: number;
    recipient_nft_id: string;
    battle_id?: string;
    token_address?: string;
    metadata?: any;
  }) {
    const { data, error } = await supabase
      .from(TABLES.rewards)
      .insert(rewardData)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async claimReward(rewardId: string) {
    const { data, error } = await supabase
      .from(TABLES.rewards)
      .update({ 
        claimed: true,
        claimed_at: new Date().toISOString(),
      })
      .eq('reward_id', rewardId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getUserRewards(walletAddress: string, claimed?: boolean) {
    let query = supabase
      .from(TABLES.rewards)
      .select(`
        *,
        nfts!recipient_nft_id(*)
      `)
      .eq('nfts.owner', walletAddress);
    
    if (claimed !== undefined) {
      query = query.eq('claimed', claimed);
    }
    
    const { data, error } = await query.order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  // Tournament operations
  static async createTournament(tournamentData: {
    tournament_id: string;
    name: string;
    description: string;
    entry_fee: number;
    prize_pool: number;
    max_participants: number;
    start_date: string;
    end_date: string;
  }) {
    const { data, error } = await supabase
      .from(TABLES.tournaments)
      .insert(tournamentData)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async joinTournament(participantData: {
    tournament_id: string;
    wallet_address: string;
    nft_id: string;
  }) {
    const { data, error } = await supabase
      .from(TABLES.tournament_participants)
      .insert(participantData)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getTournaments(status?: string) {
    let query = supabase
      .from(TABLES.tournaments)
      .select(`
        *,
        tournament_participants(count)
      `);
    
    if (status) {
      query = query.eq('status', status);
    }
    
    const { data, error } = await query.order('start_date', { ascending: true });
    
    if (error) throw error;
    return data;
  }

  // Achievement operations
  static async unlockAchievement(walletAddress: string, achievementId: string) {
    const { data, error } = await supabase
      .from(TABLES.user_achievements)
      .insert({
        wallet_address: walletAddress,
        achievement_id: achievementId,
        unlocked_at: new Date().toISOString(),
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  static async getUserAchievements(walletAddress: string) {
    const { data, error } = await supabase
      .from(TABLES.user_achievements)
      .select(`
        *,
        achievements(*)
      `)
      .eq('wallet_address', walletAddress)
      .order('unlocked_at', { ascending: false });
    
    if (error) throw error;
    return data;
  }

  // Leaderboard operations
  static async getLeaderboard(limit = 100) {
    const { data, error } = await supabase
      .from(TABLES.user_stats)
      .select(`
        *,
        users(wallet_address, username, avatar_url)
      `)
      .order('battles_won', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return data;
  }
}
