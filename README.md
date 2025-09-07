# NFT Arena Masters - x402 Payment Integration

A Next.js application demonstrating the implementation of x402 payment flow for NFT Arena Masters, featuring secure USDC payments on the Base network.

## Features

- ✅ **wagmi useWalletClient + x402-axios integration**
- ✅ **End-to-end payment flow testing**
- ✅ **USDC on Base network integration**
- ✅ **Transaction confirmation tracking (3 confirmations)**
- ✅ **Comprehensive error handling**

## Tech Stack

- **Next.js 14** - React framework with App Router
- **wagmi** - React hooks for Ethereum
- **x402-axios** - Payment protocol client
- **RainbowKit** - Wallet connection UI
- **Viem** - TypeScript interface for Ethereum
- **Tailwind CSS** - Utility-first CSS framework
- **Base Network** - Layer 2 Ethereum scaling solution

## Getting Started

### Prerequisites

- Node.js 18+ 
- A wallet with USDC on Base network for testing

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd nft-arena-masters
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your configuration:
```env
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=your_project_id
NEXT_PUBLIC_RECIPIENT_ADDRESS=0x742d35Cc6634C0532925a3b8D0C9e3e0C0e0e0e0
NEXT_PUBLIC_X402_API_URL=https://api.x402.com
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## x402 Payment Flow Implementation

### Core Components

#### 1. Payment Configuration (`lib/x402-config.ts`)
- USDC contract address on Base: `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`
- Payment amount: 10 USDC (10,000,000 units with 6 decimals)
- Confirmation requirements: 3 block confirmations
- Timeout settings: 5 minutes with 5-second retry intervals

#### 2. Payment Hook (`hooks/useX402Payment.ts`)
- **wagmi useWalletClient** integration for transaction signing
- **x402-axios** client for payment verification
- Real-time transaction confirmation tracking
- Comprehensive error handling and status management

#### 3. Payment Component (`components/PaymentFlow.tsx`)
- User-friendly payment interface
- Real-time status updates
- Transaction hash linking to BaseScan
- Wallet connection via RainbowKit

### Payment Process

1. **Wallet Connection**: User connects wallet using RainbowKit
2. **Payment Initiation**: Creates x402 payment request
3. **Transaction Execution**: Uses wagmi to send USDC transaction
4. **Confirmation Tracking**: Monitors block confirmations (3 required)
5. **Verification**: x402 protocol verifies payment completion

### Error Handling

The implementation includes robust error handling for:
- Wallet connection failures
- Insufficient USDC balance
- Transaction rejection
- Network connectivity issues
- Payment verification timeouts
- Invalid transaction parameters

## Testing the Payment Flow

### Test Scenarios Covered

1. **Happy Path**: Successful payment with proper confirmations
2. **Wallet Disconnection**: Graceful handling of wallet disconnects
3. **Transaction Rejection**: User rejects transaction in wallet
4. **Network Issues**: Timeout and retry mechanisms
5. **Insufficient Balance**: Clear error messaging
6. **Confirmation Delays**: Real-time confirmation tracking

### Manual Testing Steps

1. Connect a wallet with USDC on Base
2. Click "Pay with USDC" 
3. Confirm transaction in wallet
4. Monitor confirmation progress
5. Verify successful completion
6. Test error scenarios (reject transaction, disconnect wallet, etc.)

## USDC on Base Integration

- **Contract Address**: `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`
- **Network**: Base (Chain ID: 8453)
- **Decimals**: 6
- **Amount**: 10 USDC per transaction

## Transaction Confirmations

The system waits for **3 block confirmations** before considering a payment complete:
- Real-time confirmation counter
- 5-second polling interval
- 5-minute timeout protection
- BaseScan transaction links for verification

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID` | WalletConnect project ID | Yes |
| `NEXT_PUBLIC_RECIPIENT_ADDRESS` | Payment recipient address | Yes |
| `NEXT_PUBLIC_X402_API_URL` | x402 API endpoint | No (has default) |

## Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Main page component
│   ├── providers.tsx       # wagmi and RainbowKit setup
│   └── globals.css         # Global styles
├── components/
│   └── PaymentFlow.tsx     # Main payment component
├── hooks/
│   └── useX402Payment.ts   # Payment logic hook
├── lib/
│   └── x402-config.ts      # x402 configuration
└── README.md
```

## Deployment

The application can be deployed to any platform supporting Next.js:

```bash
npm run build
npm start
```

## Security Considerations

- All sensitive operations happen client-side
- No private keys stored in application
- Transaction signing through user's wallet
- x402 protocol handles payment verification
- Environment variables for configuration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.
