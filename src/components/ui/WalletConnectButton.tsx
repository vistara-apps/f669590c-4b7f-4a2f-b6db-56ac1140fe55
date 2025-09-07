'use client';

import { useWallet } from '@/hooks';
import { formatAddress } from '@/utils';
import { LoadingSpinner } from './LoadingSpinner';

export function WalletConnectButton() {
  const { isConnected, address, isConnecting, connect, disconnect } = useWallet();

  if (isConnecting) {
    return (
      <button disabled className="btn btn-primary btn-md">
        <LoadingSpinner size="sm" />
        Connecting...
      </button>
    );
  }

  if (isConnected && address) {
    return (
      <div className="flex items-center space-x-2">
        <div className="flex items-center space-x-2 px-3 py-2 bg-surface rounded-md border border-border">
          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
          <span className="text-sm font-medium">{formatAddress(address)}</span>
        </div>
        <button
          onClick={disconnect}
          className="btn btn-ghost btn-sm"
          title="Disconnect wallet"
        >
          ✕
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={connect}
      className="btn btn-primary btn-md glow"
    >
      Connect Wallet
    </button>
  );
}
