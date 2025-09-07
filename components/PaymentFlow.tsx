'use client'

import { useAccount } from 'wagmi'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useX402Payment } from '@/hooks/useX402Payment'
import { formatUnits } from 'viem'
import { x402Config } from '@/lib/x402-config'

export function PaymentFlow() {
  const { isConnected } = useAccount()
  const { paymentStatus, initiatePayment, resetPayment } = useX402Payment()

  const getStatusMessage = () => {
    switch (paymentStatus.status) {
      case 'idle':
        return 'Ready to process payment'
      case 'preparing':
        return 'Preparing payment request...'
      case 'pending':
        return 'Please confirm the transaction in your wallet'
      case 'confirming':
        return `Waiting for confirmations... (${paymentStatus.confirmations || 0}/3)`
      case 'confirmed':
        return 'Payment confirmed! Welcome to NFT Arena Masters!'
      case 'failed':
        return `Payment failed: ${paymentStatus.error}`
      default:
        return ''
    }
  }

  const getStatusColor = () => {
    switch (paymentStatus.status) {
      case 'confirmed':
        return 'text-green-600 dark:text-green-400'
      case 'failed':
        return 'text-red-600 dark:text-red-400'
      case 'preparing':
      case 'pending':
      case 'confirming':
        return 'text-blue-600 dark:text-blue-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }

  const isLoading = ['preparing', 'pending', 'confirming'].includes(paymentStatus.status)

  return (
    <div className="payment-card max-w-md mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-center">NFT Arena Masters</h2>
      
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2">Payment Details</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Amount:</span>
            <span>{formatUnits(BigInt(x402Config.amount), 6)} USDC</span>
          </div>
          <div className="flex justify-between">
            <span>Network:</span>
            <span>Base</span>
          </div>
          <div className="flex justify-between">
            <span>Service:</span>
            <span>Arena Access</span>
          </div>
        </div>
      </div>

      {!isConnected ? (
        <div className="text-center">
          <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
            Connect your wallet to proceed with payment
          </p>
          <ConnectButton />
        </div>
      ) : (
        <div className="space-y-4">
          <div className={`text-center text-sm ${getStatusColor()}`}>
            {getStatusMessage()}
          </div>

          {paymentStatus.txHash && (
            <div className="text-center">
              <a
                href={`https://basescan.org/tx/${paymentStatus.txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 text-sm underline"
              >
                View Transaction
              </a>
            </div>
          )}

          <div className="flex gap-3">
            {paymentStatus.status === 'idle' && (
              <button
                onClick={initiatePayment}
                className="payment-button flex-1"
                disabled={isLoading}
              >
                Pay with USDC
              </button>
            )}

            {paymentStatus.status === 'confirmed' && (
              <button
                onClick={resetPayment}
                className="payment-button flex-1 bg-green-600 hover:bg-green-700"
              >
                Make Another Payment
              </button>
            )}

            {paymentStatus.status === 'failed' && (
              <button
                onClick={resetPayment}
                className="payment-button flex-1 bg-red-600 hover:bg-red-700"
              >
                Try Again
              </button>
            )}

            {isLoading && (
              <button
                disabled
                className="payment-button flex-1"
              >
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Processing...
                </div>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="mt-6 text-xs text-gray-500 dark:text-gray-400 text-center">
        <p>Powered by x402 Payment Protocol</p>
        <p>Secure payments on Base network</p>
      </div>
    </div>
  )
}
