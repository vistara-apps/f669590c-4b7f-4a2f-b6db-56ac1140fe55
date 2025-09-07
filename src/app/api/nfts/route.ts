import { NextRequest, NextResponse } from 'next/server';
import { BlockchainService } from '@/lib/blockchain';
import { DatabaseService } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');

    if (!address) {
      return NextResponse.json(
        { error: 'Address parameter is required' },
        { status: 400 }
      );
    }

    // Get NFTs from blockchain
    const nfts = await BlockchainService.getUserNFTs(address);

    // Save NFTs to database for caching
    for (const nft of nfts) {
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

    return NextResponse.json({ nfts });
  } catch (error) {
    console.error('Failed to fetch NFTs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch NFTs' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tokenId, contractAddress, traits } = body;

    if (!tokenId || !contractAddress || !traits) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Update NFT traits in database
    await DatabaseService.updateNFTTraits(tokenId, contractAddress, traits);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to update NFT:', error);
    return NextResponse.json(
      { error: 'Failed to update NFT' },
      { status: 500 }
    );
  }
}
