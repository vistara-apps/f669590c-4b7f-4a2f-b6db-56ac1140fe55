import { NextRequest, NextResponse } from 'next/server';
import { DatabaseService } from '@/lib/supabase';
import { BattleEngine } from '@/lib/battle-engine';
import { generateId } from '@/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nft1, nft2, battleType = 'casual' } = body;

    if (!nft1 || !nft2) {
      return NextResponse.json(
        { error: 'Both NFTs are required' },
        { status: 400 }
      );
    }

    const battleId = generateId('battle_');

    // Create battle in database
    await DatabaseService.createBattle({
      battle_id: battleId,
      player1_nft_id: nft1.tokenId,
      player2_nft_id: nft2.tokenId,
      battle_type: battleType,
      status: 'active',
    });

    // Simulate battle
    const battle = BattleEngine.simulateBattle(nft1, nft2, battleId);

    // Update battle with results
    await DatabaseService.updateBattle(battleId, {
      winner_nft_id: battle.winnerNFTId,
      status: 'completed',
      completed_at: new Date().toISOString(),
    });

    // Save battle turns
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

    return NextResponse.json({ battle });
  } catch (error) {
    console.error('Failed to create battle:', error);
    return NextResponse.json(
      { error: 'Failed to create battle' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!address) {
      return NextResponse.json(
        { error: 'Address parameter is required' },
        { status: 400 }
      );
    }

    const battles = await DatabaseService.getUserBattles(address, limit);

    return NextResponse.json({ battles });
  } catch (error) {
    console.error('Failed to fetch battles:', error);
    return NextResponse.json(
      { error: 'Failed to fetch battles' },
      { status: 500 }
    );
  }
}
