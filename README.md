# NFT Arena Masters

**Battle, Upgrade, Conquer: Your NFTs' Ultimate Arena**

A turn-based NFT combat game built on Base blockchain where players engage in on-chain battles, upgrade their characters' traits, and earn rewards.

## 🎮 Features

- **On-Chain NFT Combat**: Provably fair turn-based battles between NFTs
- **Mutable Character Traits**: Upgrade and customize NFT attributes
- **In-Game Economy**: Earn ERC-20 tokens and NFT rewards
- **Tournament Mode**: Competitive events with prize pools
- **Base Mini App**: Optimized for Base Wallet integration

## 🚀 Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS with custom design system
- **State Management**: Zustand
- **Blockchain**: Base (Ethereum L2)
- **Web3**: Viem, Wagmi
- **Database**: Supabase
- **Storage**: IPFS via Pinata
- **Randomness**: Chainlink VRF

## 🛠 Development Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd nft-arena-masters
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp .env.example .env.local
   ```
   
   Fill in the required environment variables:
   ```env
   # Base Network
   NEXT_PUBLIC_BASE_RPC_URL=https://mainnet.base.org
   NEXT_PUBLIC_BASE_CHAIN_ID=8453
   
   # Alchemy (Enhanced RPC)
   NEXT_PUBLIC_ALCHEMY_API_KEY=your_alchemy_key
   
   # Supabase (Database)
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   
   # Smart Contracts
   NEXT_PUBLIC_GAME_CONTRACT_ADDRESS=0x...
   NEXT_PUBLIC_NFT_CONTRACT_ADDRESS=0x...
   NEXT_PUBLIC_REWARD_TOKEN_ADDRESS=0x...
   
   # External APIs
   NEXT_PUBLIC_PINATA_API_KEY=your_pinata_key
   NEXT_PUBLIC_RESERVOIR_API_KEY=your_reservoir_key
   NEXT_PUBLIC_ZORA_API_KEY=your_zora_key
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗 Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ui/               # Base UI components
│   ├── game/             # Game-specific components
│   └── wallet/           # Wallet components
├── hooks/                # Custom React hooks
├── lib/                  # Core utilities
│   ├── config.ts         # App configuration
│   ├── supabase.ts       # Database client
│   └── web3.ts           # Blockchain utilities
├── store/                # State management
├── types/                # TypeScript definitions
└── utils/                # Helper functions
```

## 🎯 Game Mechanics

### Battle System
- Turn-based combat with trait-based actions
- Deterministic randomness via Chainlink VRF
- On-chain battle resolution
- Reward distribution for winners

### Trait System
- **Strength**: Affects attack damage
- **Agility**: Influences turn order and critical hits
- **Stamina**: Determines health and endurance
- **Equipment**: Provides special abilities

### Economy
- Battle rewards in ERC-20 tokens
- NFT drops for tournament winners
- Trait upgrade costs
- Staking mechanisms

## 🔧 Smart Contracts

The game relies on several smart contracts deployed on Base:

- **GameContract**: Core battle logic and trait management
- **NFTContract**: ERC-721 for game characters
- **RewardToken**: ERC-20 for in-game currency
- **TournamentContract**: Tournament management

## 📱 Base Mini App Integration

This app is optimized for Base Wallet's Mini App platform:

- Farcaster Frame actions for social sharing
- Gasless transactions via account abstraction
- Seamless wallet integration
- Mobile-first responsive design

## 🧪 Testing

```bash
# Run type checking
npm run type-check

# Run linting
npm run lint

# Build for production
npm run build
```

## 🚀 Deployment

The app is configured for deployment on Vercel:

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔗 Links

- [Base Network](https://base.org)
- [Farcaster](https://farcaster.xyz)
- [Supabase](https://supabase.com)
- [Chainlink VRF](https://docs.chain.link/vrf)

## 🆘 Support

For support, please open an issue on GitHub or contact the development team.

---

**Built with ❤️ for the Base ecosystem**
