import { PaymentFlow } from '@/components/PaymentFlow'

export default function Home() {
  return (
    <main className="min-h-screen py-12 px-4">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">NFT Arena Masters</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Experience the ultimate NFT gaming arena with secure x402 payments on Base network. 
            Pay with USDC to unlock exclusive access to our premium gaming features.
          </p>
        </div>

        <PaymentFlow />

        <div className="mt-16 grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <div className="text-3xl mb-4">🎮</div>
            <h3 className="text-xl font-semibold mb-2">Premium Gaming</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Access exclusive NFT battles and tournaments with enhanced rewards
            </p>
          </div>

          <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <div className="text-3xl mb-4">🔒</div>
            <h3 className="text-xl font-semibold mb-2">Secure Payments</h3>
            <p className="text-gray-600 dark:text-gray-400">
              x402 protocol ensures secure and verified USDC transactions on Base
            </p>
          </div>

          <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <div className="text-3xl mb-4">⚡</div>
            <h3 className="text-xl font-semibold mb-2">Fast & Reliable</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Lightning-fast transactions with automatic confirmation tracking
            </p>
          </div>
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold mb-6">How It Works</h2>
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="flex items-center justify-center space-x-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">1</div>
              <p className="text-left">Connect your wallet using RainbowKit</p>
            </div>
            <div className="flex items-center justify-center space-x-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">2</div>
              <p className="text-left">Initiate payment with 10 USDC on Base network</p>
            </div>
            <div className="flex items-center justify-center space-x-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">3</div>
              <p className="text-left">x402 protocol verifies your transaction automatically</p>
            </div>
            <div className="flex items-center justify-center space-x-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
              <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">4</div>
              <p className="text-left">Gain instant access to NFT Arena Masters premium features</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
