import { createX402Client } from 'x402-axios'
import { base } from 'viem/chains'

// USDC contract address on Base
export const USDC_CONTRACT_ADDRESS = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'

// x402 payment configuration
export const x402Config = {
  chainId: base.id,
  tokenAddress: USDC_CONTRACT_ADDRESS,
  recipientAddress: process.env.NEXT_PUBLIC_RECIPIENT_ADDRESS || '0x742d35Cc6634C0532925a3b8D0C9e3e0C0e0e0e0',
  amount: '10000000', // 10 USDC (6 decimals)
  metadata: {
    service: 'NFT Arena Masters',
    description: 'Payment for NFT Arena access'
  }
}

// Create x402 client instance
export const x402Client = createX402Client({
  baseURL: process.env.NEXT_PUBLIC_X402_API_URL || 'https://api.x402.com',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  }
})

// Payment verification settings
export const PAYMENT_VERIFICATION = {
  confirmations: 3, // Number of confirmations required
  timeout: 300000, // 5 minutes timeout
  retryInterval: 5000, // Check every 5 seconds
}
