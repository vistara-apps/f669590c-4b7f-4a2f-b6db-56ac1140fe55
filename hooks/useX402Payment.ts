'use client'

import { useState, useCallback } from 'react'
import { useWalletClient, useAccount, usePublicClient } from 'wagmi'
import { parseUnits, formatUnits } from 'viem'
import { x402Client, x402Config, PAYMENT_VERIFICATION } from '@/lib/x402-config'

export interface PaymentStatus {
  status: 'idle' | 'preparing' | 'pending' | 'confirming' | 'confirmed' | 'failed'
  txHash?: string
  error?: string
  confirmations?: number
}

export interface UseX402PaymentReturn {
  paymentStatus: PaymentStatus
  initiatePayment: () => Promise<void>
  verifyPayment: (txHash: string) => Promise<boolean>
  resetPayment: () => void
}

export function useX402Payment(): UseX402PaymentReturn {
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>({ status: 'idle' })
  const { data: walletClient } = useWalletClient()
  const { address, isConnected } = useAccount()
  const publicClient = usePublicClient()

  const resetPayment = useCallback(() => {
    setPaymentStatus({ status: 'idle' })
  }, [])

  const initiatePayment = useCallback(async () => {
    if (!walletClient || !address || !isConnected) {
      setPaymentStatus({ 
        status: 'failed', 
        error: 'Wallet not connected' 
      })
      return
    }

    try {
      setPaymentStatus({ status: 'preparing' })

      // Create x402 payment request
      const paymentRequest = await x402Client.post('/payment/create', {
        chainId: x402Config.chainId,
        tokenAddress: x402Config.tokenAddress,
        recipientAddress: x402Config.recipientAddress,
        amount: x402Config.amount,
        senderAddress: address,
        metadata: x402Config.metadata
      })

      const { paymentId, signature } = paymentRequest.data

      setPaymentStatus({ status: 'pending' })

      // Execute the payment transaction using wagmi
      const txHash = await walletClient.sendTransaction({
        to: x402Config.tokenAddress as `0x${string}`,
        data: `0xa9059cbb${x402Config.recipientAddress.slice(2).padStart(64, '0')}${parseInt(x402Config.amount).toString(16).padStart(64, '0')}`,
        value: 0n,
      })

      setPaymentStatus({ 
        status: 'confirming', 
        txHash 
      })

      // Verify payment with x402
      const verified = await verifyPayment(txHash)
      
      if (verified) {
        setPaymentStatus({ 
          status: 'confirmed', 
          txHash,
          confirmations: PAYMENT_VERIFICATION.confirmations 
        })
      } else {
        setPaymentStatus({ 
          status: 'failed', 
          txHash,
          error: 'Payment verification failed' 
        })
      }

    } catch (error: any) {
      console.error('Payment failed:', error)
      setPaymentStatus({ 
        status: 'failed', 
        error: error.message || 'Payment failed' 
      })
    }
  }, [walletClient, address, isConnected])

  const verifyPayment = useCallback(async (txHash: string): Promise<boolean> => {
    if (!publicClient) return false

    try {
      let confirmations = 0
      const startTime = Date.now()

      while (confirmations < PAYMENT_VERIFICATION.confirmations) {
        // Check if timeout exceeded
        if (Date.now() - startTime > PAYMENT_VERIFICATION.timeout) {
          throw new Error('Payment verification timeout')
        }

        // Get transaction receipt
        const receipt = await publicClient.getTransactionReceipt({ 
          hash: txHash as `0x${string}` 
        })

        if (receipt) {
          // Get current block number
          const currentBlock = await publicClient.getBlockNumber()
          confirmations = Number(currentBlock - receipt.blockNumber)

          setPaymentStatus(prev => ({ 
            ...prev, 
            confirmations 
          }))

          if (confirmations >= PAYMENT_VERIFICATION.confirmations) {
            // Verify with x402 service
            const verificationResponse = await x402Client.post('/payment/verify', {
              txHash,
              chainId: x402Config.chainId,
              expectedAmount: x402Config.amount,
              expectedRecipient: x402Config.recipientAddress,
              expectedToken: x402Config.tokenAddress
            })

            return verificationResponse.data.verified === true
          }
        }

        // Wait before next check
        await new Promise(resolve => setTimeout(resolve, PAYMENT_VERIFICATION.retryInterval))
      }

      return false
    } catch (error: any) {
      console.error('Payment verification failed:', error)
      return false
    }
  }, [publicClient])

  return {
    paymentStatus,
    initiatePayment,
    verifyPayment,
    resetPayment
  }
}
