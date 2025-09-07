# NFT Arena Masters

**Battle, Upgrade, Conquer: Your NFTs' Ultimate Arena**

A turn-based NFT combat game where players engage in on-chain battles, upgrade their characters' traits, and earn rewards, accessible within Base Wallet.

## 🎮 Features

- **Epic Battles**: Engage in turn-based combat with your NFTs using trait-based mechanics
- **Upgrade Traits**: Enhance your NFTs with powerful upgrades between battles
- **Earn Rewards**: Win battles and claim valuable ERC-20 tokens and NFT rewards
- **Farcaster Integration**: Play directly within Farcaster frames
- **Base Chain**: Built on Base for fast, low-cost transactions

## 🚀 Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS with custom design system
- **State Management**: Zustand
- **Blockchain**: Base (Ethereum L2), Viem, Wagmi
- **Database**: Supabase
- **NFT Data**: Alchemy SDK, Reservoir API
- **Wallet**: RainbowKit, WalletConnect
- **Frames**: Farcaster Frame API

## 🏗️ Architecture

### Core Components

1. **Battle Engine** (`src/lib/battle-engine.ts`)
   - Turn-based combat simulation
   - Trait-based damage calculations
   - Status effects and special abilities
   - Deterministic randomness

2. **Blockchain Service** (`src/lib/blockchain.ts`)
   - NFT data fetching
   - Smart contract interactions
   - Transaction handling
   - Base chain integration

3. **Database Service** (`src/lib/supabase.ts`)
   - User data persistence
   - Battle history
   - NFT trait caching
   - Reward tracking

4. **State Management** (`src/store/index.ts`)
   - Zustand stores for app state
   - Wallet connection state
   - NFT collection management
   - Battle and reward tracking

### Data Model

- **Users**: Wallet addresses and game statistics
- **NFTs**: Token metadata, traits, and ownership
- **Battles**: Combat records and turn logs
- **Rewards**: ERC-20 tokens and NFT prizes
- **Tournaments**: Competitive events and leaderboards

## 🎨 Design System

### Colors
- **Primary**: `hsl(240 85% 50%)` - Electric blue
- **Accent**: `hsl(165 70% 45%)` - Teal green
- **Background**: `hsl(220 20% 10%)` - Dark navy
- **Surface**: `hsl(220 20% 15%)` - Lighter navy
- **Text**: `hsl(220 10% 95%)` - Off white

### Typography
- **Display**: `text-4xl font-bold`
- **Headline**: `text-2xl font-semibold`
- **Body**: `text-base leading-7`
- **Caption**: `text-sm text-textSubtle`

## 🛠️ Development

### Prerequisites

- Node.js 18+
- npm or yarn
- Base wallet or compatible Web3 wallet

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd nft-arena-masters

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Fill in your API keys and configuration

# Run development server
npm run dev
```

### Environment Variables

```env
# Base Chain
NEXT_PUBLIC_BASE_RPC_URL=https://mainnet.base.org

# Alchemy (for NFT data)
NEXT_PUBLIC_ALCHEMY_API_KEY=your_alchemy_key

# Supabase (for database)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Optional APIs
NEXT_PUBLIC_RESERVOIR_API_KEY=your_reservoir_key
NEXT_PUBLIC_PINATA_API_KEY=your_pinata_key
```

### Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript checks
```

## 🎯 Game Mechanics

### Battle System

1. **NFT Selection**: Players select 2 NFTs from their collection
2. **Power Calculation**: Based on trait values and rarity multipliers
3. **Turn-Based Combat**: Alternating actions with damage calculations
4. **Victory Conditions**: First NFT to reach 0 HP loses

### Trait System

- **Strength**: Affects attack damage
- **Agility**: Determines turn order and dodge chance
- **Stamina**: Represents health points
- **Equipment**: Provides special abilities

### Upgrade System

- **Trait Points**: Earned from battles and achievements
- **Upgrade Costs**: Exponential scaling based on current values
- **Rarity Bonuses**: Higher rarity NFTs get trait multipliers

## 🔗 API Endpoints

### NFTs
- `GET /api/nfts?address={wallet}` - Get user's NFT collection
- `POST /api/nfts` - Update NFT traits

### Battles
- `POST /api/battles` - Create new battle
- `GET /api/battles?address={wallet}` - Get battle history

### Rewards
- `GET /api/rewards?address={wallet}` - Get user rewards
- `POST /api/rewards/claim` - Claim reward

## 🖼️ Farcaster Frames

The app supports Farcaster Frame integration for social gameplay:

- **Home Frame**: Introduction and call-to-action
- **Battle Frame**: Interactive combat interface
- **Collection Frame**: NFT selection and management
- **Results Frame**: Battle outcomes and rewards

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Deploy to Vercel
vercel --prod

# Set environment variables in Vercel dashboard
```

### Docker

```bash
# Build Docker image
docker build -t nft-arena-masters .

# Run container
docker run -p 3000:3000 nft-arena-masters
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built on [Base](https://base.org) for fast, low-cost transactions
- NFT data powered by [Alchemy](https://alchemy.com)
- Database hosted on [Supabase](https://supabase.com)
- UI components inspired by [shadcn/ui](https://ui.shadcn.com)

## 📞 Support

For support, email support@nftarenamasters.com or join our [Discord](https://discord.gg/nftarenamasters).

---

**Ready to battle? Connect your wallet and let the arena decide your fate! ⚔️**
